/* Global systems dashboard. Mutations are server-authoritative callable functions. */
(() => {
 const cloud=window.dealerFirebase;if(!cloud||!firebase.functions)return;
 const db=cloud.db,api=firebase.app().functions('southamerica-east1');
 const $=s=>document.querySelector(s),esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const call=(n,d)=>api.httpsCallable(n)(d),user=()=>cloud.auth.currentUser;
 let tab='home',busy=false;
 const eventOptions=[['sales-rush','Corrida de vendas'],['profit-hunt','Caça ao lucro'],['popular-cars','Ícones populares'],['luxury-deals','Negócios de luxo'],['alliance-drive','Força coletiva'],['auction-bidder','Disputa global'],['bank-saver','Reserva financeira'],['showroom','Vitrine de prestígio'],['branch-growth','Expansão comercial'],['npc-trader','Mercado aquecido']];
 const tabs=['home','alliance','auction','contract','bank','business','collection','shop','npc','season'];
 function nav(){const n=$('#nav');if(!n||$('#globalSystemsNav'))return;const b=document.createElement('button');b.id='globalSystemsNav';b.className='nav';b.textContent='🌐 Sistemas globais';b.onclick=open;n.append(b);}
 async function open(){if(!user()){document.querySelector('[data-a="account"]')?.click();return;}tab='home';await render();}
 async function render(){
  nav();const main=$('#main');if(!main)return;
  const uid=user().uid,s=window.S||{};
  const [aa,au,co,lo,np,se,ev]=await Promise.all([
   db.collection('alliances').limit(50).get(),db.collection('globalAuctions').where('status','==','open').limit(30).get(),
   db.collection('playerContracts').where('buyerUid','==',uid).limit(20).get(),db.collection('bankLoans').doc(uid).get(),
   db.collection('npcListings').doc('current').get(),db.collection('seasons').doc('current').get(),db.collection('public').doc('game').get()
  ]);
  const money=n=>'R$ '+Number(n||0).toLocaleString('pt-BR');
  let body='';
  if(tab==='home')body='<h2>Servidor global STRADALE</h2><p>Caixa: '+money(s.cash)+' · Estoque: '+(s.stock||[]).length+'</p><h3>Eventos ativos</h3>'+((ev.data()?.rotatingEvents||[]).map(x=>'<p>'+esc(x.title)+' — '+esc(x.description)+'</p>').join('')||'Aguardando rotação de eventos.');
  if(tab==='alliance')body='<h2>Alianças</h2><form id="sysAlliance"><input name="name" placeholder="Nome da aliança" required><input name="description" placeholder="Descrição"><button>Criar aliança</button></form>'+aa.docs.map(d=>'<p>'+esc(d.data().name)+' · '+(d.data().memberUids||[]).length+' membros <button data-op="apply" data-id="'+d.id+'">Solicitar entrada</button></p>').join('');
  if(tab==='auction')body='<h2>Leilões globais</h2><form id="sysAuction"><select name="vehicleUid"><option value="">Veículo do estoque</option>'+((s.stock||[]).map(x=>'<option value="'+x.uid+'">'+esc(x.id)+'</option>').join(''))+'</select><button>Anunciar</button></form>'+au.docs.map(d=>'<p>'+esc(d.data().vehicleName)+' · '+money(d.data().currentBid)+' <button data-op="bid" data-id="'+d.id+'">Dar lance</button></p>').join('');
  if(tab==='contract')body='<h2>Contratos entre jogadores</h2><form id="sysContract"><input name="targetUid" placeholder="UID do comprador" required><select name="vehicleUid">'+((s.stock||[]).map(x=>'<option value="'+x.uid+'">'+esc(x.id)+'</option>').join(''))+'</select><input name="price" type="number" placeholder="Preço" required><button>Enviar contrato</button></form>'+co.docs.map(d=>'<p>'+esc(d.data().vehicle?.id)+' · '+money(d.data().price)+' · '+esc(d.data().status)+'</p>').join('');
  if(tab==='bank')body='<h2>Banco</h2><p>Saldo devedor: '+money(lo.data()?.balance)+'</p><form id="sysLoan"><input name="amount" type="number" placeholder="Valor do empréstimo"><button>Solicitar</button></form><form id="sysRepay"><input name="amount" type="number" placeholder="Valor para pagar"><button>Amortizar</button></form><form id="sysInvest"><input name="amount" type="number" placeholder="Investimento"><button>Investir por 7 dias</button></form>';
  if(tab==='business')body='<h2>Concessionária</h2><p>Expanda filiais, especializações, equipe e marketing.</p>'+[['branch',250000,'Nova filial'],['specialization',100000,'Especialização'],['employee',50000,'Funcionário'],['marketing',75000,'Marketing']].map(x=>'<button data-op="upgrade" data-kind="'+x[0]+'" data-cost="'+x[1]+'">'+x[2]+' · '+money(x[1])+'</button>').join(' ');
  if(tab==='collection')body='<h2>Colecionáveis</h2>'+[['property','imovel-01',500000,'Imóvel'],['yacht','iate-01',1500000,'Iate'],['jet','jato-01',5000000,'Jato'],['personalCar','carro-pessoal-01',250000,'Carro pessoal']].map(x=>'<button data-op="collect" data-kind="'+x[0]+'" data-id="'+x[1]+'" data-price="'+x[2]+'">'+x[3]+' · '+money(x[2])+'</button>').join(' ');
  if(tab==='shop')body='<h2>Loja</h2>'+[['pistons','cash',1000,'10 pistões'],['fragments','cash',5000,'1 fragmento'],['boost','pist',20,'Boost'],['repair','frags',2,'Kit reparo'],['crate','cash',25000,'Caixa']].map(x=>'<button data-op="shop" data-item="'+x[0]+'" data-currency="'+x[1]+'" data-price="'+x[2]+'">'+x[3]+' · '+x[2]+' '+x[1]+'</button>').join(' ');
  if(tab==='npc')body='<h2>Mercado NPC</h2>'+((np.data()?.offers||[]).map(x=>'<p>'+esc(x.vehicleName)+' · '+money(x.price)+' <button data-op="npc" data-id="'+esc(x.id)+'">Comprar</button></p>').join('')||'NPCs preparando ofertas.');
  if(tab==='season'){body='<h2>Temporada global</h2><p>'+(se.data()?.status||'Aguardando temporada')+'</p>'+Object.entries(se.data()?.scores||{}).map(([id,x])=>'<p>'+esc(id)+' — '+(Number(x.sales||0)*10+Math.floor(Number(x.profit||0)/1000)+Number(x.events||0)*25)+'</p>').join('');if(uid==='x30qwCumZybB9E2C2T2MocohrOA2')body+='<h3>Administrador · rotação de eventos</h3><p>Selecione os dez eventos que serão alternados a cada dez minutos.</p>'+eventOptions.map(x=>'<label><input type=\"checkbox\" name=\"globalEvent\" value=\"'+x[0]+'\"> '+x[1]+'</label>').join(' ')+'<button data-op=\"save-events\">Salvar os dez eventos</button>';}
  main.innerHTML='<h1>Sistemas globais</h1><div class="market-tabs">'+tabs.map(x=>'<button data-tab="'+x+'" class="'+(x===tab?'active':'')+'">'+x+'</button>').join('')+'</div><section class="card" style="padding:22px">'+body+'</section><p id="sysStatus" class="muted"></p>';
 }
 document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-tab],[data-op]');if(!b)return;
  if(b.dataset.tab){tab=b.dataset.tab;await render();return;}if(busy)return;busy=true;
  try{const op=b.dataset.op,id=b.dataset.id;if(op==='apply')await call('applyAlliance',{allianceId:id});if(op==='save-events'){const ids=[...document.querySelectorAll('input[name=\"globalEvent\"]:checked')].map(x=>x.value);await call('adminSelectEvents',{eventIds:ids});}if(op==='bid')await call('placeAuctionBid',{auctionId:id});if(op==='upgrade')await call('upgradeDealership',{kind:b.dataset.kind,cost:Number(b.dataset.cost)});if(op==='collect')await call('buyCollectible',{kind:b.dataset.kind,itemId:id,price:Number(b.dataset.price),currency:'cash'});if(op==='shop')await call('buyShopItem',{item:b.dataset.item,currency:b.dataset.currency,price:Number(b.dataset.price),quantity:1});if(op==='npc')await call('buyNpcVehicle',{listingId:id});await render();}catch(x){$('#sysStatus').textContent=x.message||'Falha.';}finally{busy=false;}
 });
 document.addEventListener('submit',async e=>{
  const f=e.target;if(!['sysAlliance','sysAuction','sysContract','sysLoan','sysRepay','sysInvest'].includes(f.id))return;e.preventDefault();if(busy)return;busy=true;
  try{const v=new FormData(f);if(f.id==='sysAlliance')await call('createAlliance',{name:v.get('name'),description:v.get('description')});if(f.id==='sysAuction'){const id=Number(v.get('vehicleUid')),item=(window.S.stock||[]).find(x=>Number(x.uid)===id),car=(window.CARS||[]).find(x=>x.id===item?.id);await call('createAuction',{vehicleUid:id,vehicleName:car?car.brand+' '+car.model:item?.id,basePrice:item?.cost});}if(f.id==='sysContract')await call('createPlayerContract',{targetUid:v.get('targetUid'),vehicleUid:Number(v.get('vehicleUid')),price:Number(v.get('price'))});if(f.id==='sysLoan')await call('requestBankLoan',{amount:Number(v.get('amount'))});if(f.id==='sysRepay')await call('repayBankLoan',{amount:Number(v.get('amount'))});if(f.id==='sysInvest')await call('investBank',{amount:Number(v.get('amount'))});await render();}catch(x){$('#sysStatus').textContent=x.message||'Falha.';}finally{busy=false;}
 });
 const old=window.render;if(typeof old==='function')window.render=function(){old();nav();};cloud.auth.onAuthStateChanged(nav);window.STRADALE_RECORD_SEASON_ACTIVITY=(kind,amount)=>{if(user())call('recordSeasonActivity',{kind,amount}).catch(e=>console.warn('Pontuação de temporada indisponível:',e));};window.STRADALE_GLOBAL_SYSTEMS={open};
})();
