/* STRADALE solo systems: the player interacts only with game-controlled NPCs. */
(() => {
 const cloud=window.dealerFirebase;
 if(!cloud||!firebase.functions)return;
 const db=cloud.db,api=firebase.app().functions('southamerica-east1');
 const $=s=>document.querySelector(s);
 const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const money=n=>'R$ '+Number(n||0).toLocaleString('pt-BR');
 const user=()=>cloud.auth.currentUser;
 const call=(name,data)=>api.httpsCallable(name)(data);
 const mutate=async(name,data)=>{if(window.playerCloudFlush)await window.playerCloudFlush();const r=await call(name,data);if(window.playerCloudReload)await window.playerCloudReload();return r;};
 const eventOptions=[['sales-rush','Corrida de vendas'],['profit-hunt','Caça ao lucro'],['popular-cars','Ícones populares'],['luxury-deals','Negócios de luxo'],['npc-trader','Mercado aquecido'],['bank-saver','Reserva financeira'],['showroom','Vitrine de prestígio'],['branch-growth','Expansão comercial'],['repair-shop','Oficina em dia'],['npc-rival','Rivalidade de garagem']];
 const tabs=[['home','Visão geral'],['npc','Concessionárias NPC'],['factions','Alianças NPC'],['auctions','Leilões NPC'],['contracts','Contratos NPC'],['bank','Banco'],['business','Minha concessionária'],['collection','Colecionáveis'],['shop','Loja'],['season','Temporada']];
 let tab='home',busy=false,auctionUnsub=null;
 function nav(){const n=$('#nav');if(!n||$('#globalSystemsNav'))return;const b=document.createElement('button');b.id='globalSystemsNav';b.className='nav';b.textContent='🏁 Sistemas da garagem';b.onclick=open;n.append(b);}
 async function open(){if(!user()){document.querySelector('[data-a="account"]')?.click();return;}tab='home';await render();}
 async function render(){
  nav();const main=$('#main');if(!main||!user())return;
  const uid=user().uid,state=window.S||{};
  if(tab==='auctions'&&!auctionUnsub)auctionUnsub=db.collection('soloAuctions').doc(uid).onSnapshot(()=>{if(tab==='auctions'&&!busy)render().catch(console.error);});
  if(tab!=='auctions'&&auctionUnsub){auctionUnsub();auctionUnsub=null;}
  if(tab==='factions'&&(await db.collection('npcFactions').where('uid','==',uid).limit(1).get()).empty)await call('refreshSoloFactions',{});
  if(tab==='auctions'){const auctionSnap=await db.collection('soloAuctions').doc(uid).get(),lots=auctionSnap.data()?.lots||[];if(!auctionSnap.exists||!lots.some(x=>x.status==='open'&&Number(x.endsAt)>Date.now())){await call('refreshNpcMarket',{});await call('refreshNpcAuctions',{});}}
  const [loan,npcInitial,season,gameInitial,profile]=await Promise.all([
   db.collection('bankLoans').doc(uid).get(),
   db.collection('npcListings').doc(uid).get(),
   db.collection('seasons').doc(uid).get(),
   db.collection('public').doc('game').get(),
   db.collection('playerProfiles').doc(uid).get()
  ]);
  let npc=npcInitial,game=gameInitial;
  if(!(npc.data()?.offers||[]).some(x=>Number(x.endsAt)>Date.now())){await call('refreshNpcMarket',{});npc=await db.collection('npcListings').doc(uid).get();}
  if(!(game.data()?.rotatingEvents||[]).some(x=>Number(x.endsAt)>Date.now())){await call('refreshSoloEvents',{});game=await db.collection('public').doc('game').get();}
  const offers=npc.data()?.offers||[],stats=season.data()?.stats||{},board=tab==='season'?await call('getSoloSeasonBoard',{}):null,eventBoard=tab==='home'?await call('getSoloEventBoard',{}):null;
  const points=Number(stats.sales||0)*10+Math.floor(Number(stats.profit||0)/1000)+Number(stats.events||0)+Number(stats.npc||0)*15;
  let body='';
  if(tab==='home')body='<h2>Sua garagem, seu ritmo</h2><p>Caixa: '+money(state.cash)+' · Veículos em estoque: '+(state.stock||[]).length+'</p><p>Negocie com concessionárias controladas pelo jogo, expanda seu negócio e dispute temporadas contra rivais NPC.</p><h3>Eventos ativos</h3>'+((game.data()?.rotatingEvents||[]).map(e=>'<article class="card"><b>'+esc(e.title)+'</b><p>'+esc(e.description)+'</p><p>Seu progresso: '+Number(e.progressByUid?.[uid]||0)+'/'+Number(e.goal||1)+'</p></article>').join('')||'Os próximos desafios estão sendo preparados.')+'<h3>Classificação dos eventos</h3>'+((eventBoard?.ranking||[]).map(x=>'<p>'+esc(x.name)+' · '+Number(x.points||0)+' pontos</p>').join(''))+'<h3>Sua vitrine</h3>'+((profile.data()?.showcase||[]).map(x=>'<span class="badge">'+esc(x.kind)+' · '+esc(x.id)+'</span> ').join('')||'Adquira colecionáveis para exibir no perfil.');
  if(tab==='npc')body='<h2>Concessionárias controladas pelo jogo</h2><p>Compre ofertas ou venda seus veículos a uma das garagens NPC. Nenhum outro jogador é necessário.</p><div class="grid">'+offers.map(x=>'<article class="card"><b>'+esc(x.vehicleName)+'</b><p>'+money(x.price)+'</p><p>'+esc(x.seller||'Concessionária NPC')+'</p><button data-op="npc-buy" data-id="'+esc(x.id)+'">Comprar veículo</button></article>').join('')+'</div><form id="sysNpcSell"><label>Seu veículo<select name="vehicleUid" required><option value="">Selecione do estoque</option>'+(state.stock||[]).map(x=>'<option value="'+x.uid+'">'+esc(x.id)+' · '+money(x.cost)+'</option>').join('')+'</select></label><label>Comprador NPC<select name="dealerId">'+['Nina Motors','Turbo Léo','Garagem Sul','Dudu V8','Lia Garage','Box 44','Rota Premium','Pátio Central'].map((n,i)=>'<option value="npc-'+i+'">'+n+'</option>').join('')+'</select></label><button>Receber oferta de compra NPC</button></form>';
  if(tab==='factions')body='<h2>Alianças de concessionárias NPC</h2><p>Entre em um grupo de NPCs com aprovação automática, tesouraria, pesquisas e missões. A participação é individual, sem outros jogadores.</p><p>Suas insígnias: '+((state.factionBadges||[]).map(esc).join(', ')||'Nenhuma')+' · Tokens: '+Number(state.factionTokens||0)+'</p>'+((await db.collection('npcFactions').where('uid','==',uid).get()).docs.map(d=>{const x=d.data();return '<article class="card"><b>'+esc(x.name)+'</b><p>'+esc(x.theme)+' · Tesouraria '+money(x.treasury)+' · Pesquisas '+Number(x.research||0)+'</p><p>Missão: '+esc(x.mission)+' · Recompensa '+money(x.reward)+' · Insígnia exclusiva</p><p>Especialidade: '+esc(x.perk)+'</p><button data-op="faction-join" data-id="'+x.id+'">Entrar na aliança NPC</button><button data-op="faction-contribute" data-id="'+x.id+'">Contribuir R$ 25.000</button><button data-op="faction-research" data-id="'+x.id+'">Financiar pesquisa</button><button data-op="faction-mission" data-id="'+x.id+'">Resgatar missão</button></article>';}).join('')||'Preparando alianças NPC...');
  if(tab==='auctions'){const auction=(await db.collection('soloAuctions').doc(uid).get()).data()||{};body='<h2>Leilões do mundo NPC</h2><p>Lance contra concessionárias NPC. O dinheiro fica reservado até o encerramento; a transferência é automática.</p>'+((auction.lots||[]).map(x=>'<article class="card"><b>'+esc(x.vehicleName)+'</b><p>Lance atual: '+money(x.currentBid)+' · '+(x.highestBidder==='player'?'Você está vencendo':'NPC está vencendo')+'</p><p>Encerra: '+new Date(x.endsAt).toLocaleTimeString('pt-BR')+'</p><button data-op="auction-bid" data-id="'+x.id+'" data-min="'+Math.ceil(x.currentBid*1.05)+'">Lance mínimo '+money(Math.ceil(x.currentBid*1.05))+'</button></article>').join('')||'Nenhum lote ativo.')+'<button data-op="auction-refresh">Atualizar leilões</button>';}
  if(tab==='contracts'){const contracts=(await db.collection('npcContracts').where('uid','==',uid).limit(20).get()).docs;body='<h2>Contratos com concessionárias NPC</h2><p>Propostas de compra e venda com prazo, reserva de dinheiro quando aplicável e confirmação transacional.</p><form id="sysContract"><select name="kind"><option value="sell">Oferecer meu veículo para venda</option><option value="buy">Propor compra de um veículo do NPC</option></select><select name="vehicleUid">'+(state.stock||[]).map(x=>'<option value="'+x.uid+'">'+esc(x.id)+' · '+money(x.cost)+'</option>').join('')+'</select><select name="dealerId">'+['Nina Motors','Turbo Léo','Garagem Sul','Dudu V8','Lia Garage','Box 44','Rota Premium','Pátio Central'].map((n,i)=>'<option value="npc-'+i+'">'+n+'</option>').join('')+'</select><button>Criar proposta</button></form>'+contracts.map(d=>{const x=d.data();return '<article class="card"><b>'+esc(x.kind==='sell'?'Venda':'Compra')+' · '+money(x.price)+'</b><p>'+esc(x.status)+' · '+esc(x.dealerId)+'</p>'+(x.status==='pending-npc'?'<button data-op="contract-accept" data-id="'+d.id+'">Confirmar</button><button data-op="contract-reject" data-id="'+d.id+'">Recusar</button>':'');}).join('');}
  if(tab==='bank')body='<h2>Banco</h2><p>Saldo devedor: '+money(loan.data()?.balance)+' · Situação: '+esc(loan.data()?.status||'Sem empréstimo ativo')+'</p><form id="sysLoan"><input name="amount" type="number" min="1" placeholder="Valor do empréstimo" required><button>Solicitar empréstimo</button></form><form id="sysRepay"><input name="amount" type="number" min="1" placeholder="Valor para amortizar" required><button>Amortizar dívida</button></form><form id="sysInvest"><input name="amount" type="number" min="1" placeholder="Valor do investimento" required><select name="risk"><option value="conservative">Conservador · menor risco</option><option value="balanced" selected>Equilibrado</option><option value="aggressive">Agressivo · maior risco e chance de perda</option></select><button>Investir por 7 dias</button></form>';
  if(tab==='business')body='<h2>Sua concessionária</h2><p>Invista no crescimento da sua própria operação.</p>'+[['branch',250000,'Abrir filial'],['specialization',100000,'Nova especialização'],['employee',50000,'Contratar funcionário'],['marketing',75000,'Campanha de marketing']].map(x=>'<button data-op="upgrade" data-kind="'+x[0]+'">'+x[2]+' · '+money(x[1])+'</button>').join(' ');
  if(tab==='collection')body='<h2>Colecionáveis e patrimônio</h2>'+[['property','apartment-01',500000,'Imóvel'],['yacht','yacht-01',1500000,'Iate'],['jet','jet-01',5000000,'Jato'],['personalCar','personal-car-01',250000,'Carro pessoal']].map(x=>'<button data-op="collect" data-kind="'+x[0]+'" data-id="'+x[1]+'">Comprar '+x[3]+' · '+money(x[2])+'</button>').join(' ');
  if(tab==='shop')body='<h2>Loja da garagem</h2>'+[['pistons','cash',1000,'10 pistões'],['fragments','cash',5000,'1 fragmento'],['boost','pist',20,'Boost'],['repair','frags',2,'Kit de reparo'],['crate','cash',25000,'Caixa surpresa']].map(x=>'<button data-op="shop" data-item="'+x[0]+'" data-currency="'+x[1]+'" data-price="'+x[2]+'">'+x[3]+' · '+x[2]+' '+x[1]+'</button>').join(' ');
  if(tab==='season')body='<h2>Sua temporada</h2><p>'+esc(season.data()?.status||'Temporada ativa')+' · <b>'+points+' pontos</b></p><p>Vendas: '+Number(stats.sales||0)+' · Lucro: '+money(stats.profit)+' · Negócios com NPCs: '+Number(stats.npc||0)+'</p><h3>Rivais NPC</h3>'+(board?.npcRanking||[]).map(x=>'<p>'+esc(x.name)+' · '+Number(x.points||0)+' pontos</p>').join('')+'<p class="muted">Os rivais são personagens do jogo. Sua recompensa é calculada pelo seu próprio desempenho, sem ranking de outros jogadores.</p>';
  if(tab==='season'&&uid==='x30qwCumZybB9E2C2T2MocohrOA2')body+='<h3>Administração de eventos</h3><p>Escolha de um a dez desafios para a rotação de dez minutos.</p>'+eventOptions.map(x=>'<label><input type="checkbox" name="globalEvent" value="'+x[0]+'"> '+x[1]+'</label>').join(' ')+'<button data-op="save-events">Salvar seleção de eventos</button>';
  main.innerHTML='<h1>Sistemas da garagem</h1><div class="market-tabs">'+tabs.map(([id,label])=>'<button data-tab="'+id+'" class="'+(id===tab?'active':'')+'">'+label+'</button>').join('')+'</div><section class="card" style="padding:22px">'+body+'</section><p id="sysStatus" class="muted"></p>';
 }
 document.addEventListener('click',async e=>{
  const target=e&&e.target;if(!target||typeof target.closest!=='function')return;
  const b=target.closest('[data-tab],[data-op]');if(!b)return;
  if(b.dataset.tab){tab=b.dataset.tab;await render();return;}
  if(busy)return;busy=true;
  try{
   const op=b.dataset.op,id=b.dataset.id;
   if(op==='faction-join'){await call('refreshSoloFactions',{});await mutate('joinNpcFaction',{factionId:id});}
   if(op==='faction-contribute')await mutate('contributeNpcFaction',{factionId:id,amount:25000});
   if(op==='faction-research')await mutate('researchNpcFaction',{factionId:id});
   if(op==='faction-mission')await mutate('completeNpcFactionMission',{factionId:id});
   if(op==='auction-refresh'){await call('refreshNpcAuctions',{});}
   if(op==='auction-bid'){await mutate('placeSoloAuctionBid',{lotId:id,amount:Number(b.dataset.min)});}
   if(op==='contract-accept'){await mutate('respondNpcContract',{contractId:id,decision:'accept'});await call('recordSeasonActivity',{kind:'npc',amount:1});}
   if(op==='contract-reject')await mutate('respondNpcContract',{contractId:id,decision:'reject'});
   if(op==='npc-buy'){await mutate('buyNpcVehicle',{listingId:id});await call('recordSeasonActivity',{kind:'npc',amount:1});}
   if(op==='upgrade'){await mutate('upgradeDealership',{kind:b.dataset.kind});await call('recordSeasonActivity',{kind:'upgrade',amount:1});}
   if(op==='collect'){await mutate('buyCollectible',{kind:b.dataset.kind,itemId:id,currency:'cash'});await call('recordSeasonActivity',{kind:'collectible',amount:1});}
   if(op==='shop')await mutate('buyShopItem',{item:b.dataset.item,currency:b.dataset.currency,price:Number(b.dataset.price),quantity:1});
   if(op==='save-events'){const ids=[...document.querySelectorAll('input[name="globalEvent"]:checked')].map(x=>x.value);await call('adminSelectEvents',{eventIds:ids});}
   await render();
  }catch(err){const status=$('#sysStatus');if(status)status.textContent=err.message||'Não foi possível concluir a operação.';}
  finally{busy=false;}
 });
 document.addEventListener('submit',async e=>{
  const f=e&&e.target;if(!f||typeof f.id!=='string'||!['sysLoan','sysRepay','sysInvest','sysNpcSell','sysContract'].includes(f.id))return;
  e.preventDefault();if(busy)return;busy=true;
  try{
   const v=new FormData(f);
   if(f.id==='sysContract')await mutate('createNpcContract',{kind:v.get('kind'),vehicleUid:Number(v.get('vehicleUid')),dealerId:v.get('dealerId')});
   if(f.id==='sysLoan')await mutate('requestBankLoan',{amount:Number(v.get('amount'))});
   if(f.id==='sysRepay')await mutate('repayBankLoan',{amount:Number(v.get('amount'))});
   if(f.id==='sysInvest')await mutate('investBank',{amount:Number(v.get('amount')),risk:v.get('risk')});
   if(f.id==='sysNpcSell'){await mutate('sellNpcVehicle',{vehicleUid:Number(v.get('vehicleUid')),dealerId:v.get('dealerId')});await call('recordSeasonActivity',{kind:'npc',amount:1});}
   if(f.id==='sysLoan'||f.id==='sysRepay'||f.id==='sysInvest')await call('recordSeasonActivity',{kind:'bank',amount:1});
   if(f.id==='sysContract')await call('recordSeasonActivity',{kind:'npc',amount:1});
   await render();
  }catch(err){const status=$('#sysStatus');if(status)status.textContent=err.message||'Não foi possível concluir a operação.';}
  finally{busy=false;}
 });
 const old=window.render;if(typeof old==='function')window.render=function(){old();nav();};
 cloud.auth.onAuthStateChanged(nav);window.STRADALE_RECORD_SEASON_ACTIVITY=(kind,amount)=>{if(user())call('recordSeasonActivity',{kind,amount}).catch(e=>console.warn('Pontuação da temporada indisponível:',e));};
 window.STRADALE_GLOBAL_SYSTEMS={open};
})();
