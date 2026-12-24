/* STRADALE community: profiles, alliances, research, missions and shared auction board. */
(() => {
  const db = window.dealerFirebase && window.dealerFirebase.db;
  if (!db) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => 'R$ ' + Math.max(0,Number(n)||0).toLocaleString('pt-BR');
  let tab = 'alliance', alliances = [], auctions = [], profile = {}, busy = false;
  const uid = () => window.PLAYER_USER && window.PLAYER_USER.uid;
  const state = () => window.S || {};
  const saveLocal = () => {
    try { localStorage.setItem('garagem44-v1', JSON.stringify(state())); } catch(e) {}
    if (window.playerCloudSave) window.playerCloudSave(state());
  };
  const status = m => { const el=$('#communityStatus'); if(el)el.textContent=m; };
  const memberAlliance = () => alliances.find(a => (a.memberUids||[]).includes(uid()));
  const load = async () => {
    if (!uid()) { status('Entre na sua conta para participar da comunidade.'); return; }
    try {
      const [a,au,p] = await Promise.all([
        db.collection('alliances').orderBy('createdAt','desc').limit(50).get(),
        db.collection('globalAuctions').where('status','==','open').limit(30).get(),
        db.collection('playerProfiles').doc(uid()).get()
      ]);
      alliances=a.docs.map(d=>({id:d.id,...d.data()}));
      auctions=au.docs.map(d=>({id:d.id,...d.data()}));
      profile=p.exists?p.data():{};
      renderPage();
    } catch(e) { status('Não foi possível carregar a comunidade: '+e.message); }
  };
  const shell = () => {
    const nav=$('#nav');
    if(nav&&!$('#communityNav')) {
      const b=document.createElement('button');b.id='communityNav';b.className='nav';b.textContent='🌐 Alianças & Multiplayer';b.onclick=()=>window.STRADALE_GLOBAL_SYSTEMS?window.STRADALE_GLOBAL_SYSTEMS.open():open();
      const group=document.createElement('div');group.className='group';group.textContent='SERVIDOR';
      nav.append(group,b);
    }
  };
  const alliancePanel = () => {
    const mine=memberAlliance();
    if(mine) {
      const research=mine.research||{salesBonus:0,dailyLimit:0},missions=mine.missions||[];
      return '<section class="card"><small>MINHA ALIANÇA</small><h2>'+esc(mine.name)+'</h2><p>'+esc(mine.description||'')+'</p><div class="row"><b>'+((mine.memberUids||[]).length)+' membros</b><b>Tesouraria: '+money(mine.treasury)+'</b></div><p>Pesquisa de vendas: +'+(research.salesBonus||0)+'% · Limite diário adicional: '+(research.dailyLimit||0)+'</p><button data-community="donate">Doar R$ 10.000</button> <button data-community="research">Financiar pesquisa (R$ 25.000)</button><button data-community="mission">Contribuir com minhas vendas</button></section><h3>Missões da aliança</h3><div class="grid">'+(missions.length?missions.map(m=>'<article class="card"><b>'+esc(m.title)+'</b><p>'+esc(m.description)+'</p><p>Progresso: '+(m.progress||0)+' / '+m.goal+'</p><small>Recompensa: '+(m.rewardParts||0)+' peças exclusivas de aliança</small></article>').join(''):'<p>Ainda não há missões ativas.</p>')+'</div><p class="muted">O líder pode criar missões e convidar membros nas próximas entregas.</p>';
    }
    return '<section class="card"><h2>Entre em uma aliança</h2><p>Una concessionárias, financie pesquisas e complete objetivos coletivos.</p><form id="allianceCreate"><input name="name" maxlength="32" required placeholder="Nome da aliança"><input name="description" maxlength="120" placeholder="Identidade e especialidade"><button class="primary">Fundar aliança</button></form></section><h3>Alianças do servidor</h3><div class="grid">'+(alliances.map(a=>'<article class="card"><h3>'+esc(a.name)+'</h3><p>'+esc(a.description||'')+'</p><p>'+((a.memberUids||[]).length)+' membros · Tesouraria '+money(a.treasury)+'</p><button data-community="join" data-id="'+esc(a.id)+'">Solicitar entrada</button></article>').join('')||'<p>Nenhuma aliança criada ainda.</p>')+'</div>';
  };
  const profilePanel = () => '<section class="card"><h2>Identidade da concessionária</h2><form id="profileForm" class="account-form"><label>Nome do jogador<input name="playerName" maxlength="28" required value="'+esc(profile.playerName||'')+'" placeholder="Como aparecerá no ranking"></label><label>Nome da concessionária<input name="dealerName" maxlength="36" required value="'+esc(profile.dealerName||'')+'" placeholder="Nome da sua loja"></label><label>Logotipo (URL de imagem)<input name="logoUrl" type="url" value="'+esc(profile.logoUrl||'')+'" placeholder="https://..."></label><button class="primary">Salvar perfil</button></form></section>';
  const auctionPanel = () => '<section class="card"><h2>Casa de leilões global</h2><p>Publique veículos do seu estoque e dispute lotes de outros jogadores. Lance inicial: 110% do custo/base.</p><form id="auctionCreate"><select name="uid" required><option value="">Escolha um veículo do estoque</option>'+(state().stock||[]).filter(x=>!x.auctionOnly).map(x=>{const c=(window.CARS||[]).find(v=>v.id===x.id);return c?'<option value="'+x.uid+'">'+esc(c.brand+' '+c.model)+'</option>':'';}).join('')+'</select><button class="primary">Anunciar no leilão</button></form></section><div class="grid">'+(auctions.map(a=>'<article class="card"><small>LOTE GLOBAL</small><h3>'+esc(a.vehicleName)+'</h3><p>Vendedor: '+esc(a.sellerName||'Concessionária')+'</p><b>'+money(a.currentBid||a.startBid)+'</b><p>Encerramento: '+new Date(a.endsAt).toLocaleString('pt-BR')+'</p><button data-community="bid" data-id="'+esc(a.id)+'" '+(a.sellerUid===uid()?'disabled':'')+'>Dar lance +5%</button></article>').join('')||'<p>Nenhum lote aberto neste momento.</p>')+'</div>';
  const rankingPanel = () => '<section class="card"><h2>Rankings do servidor</h2><p>Patrimônio e desempenho sincronizados das contas conectadas.</p><div id="globalRanks">Carregando rankings…</div></section>';
  async function ranks() {
    try {
      const keys=['elo','worth','sales','salesValue','bestSale','bestProfit','stockCount'];
      const snaps=await Promise.all(keys.map(key=>db.collection('leaderboard').orderBy(key,'desc').limit(key==='elo'?200:10).get()));
      const lists=Object.fromEntries(keys.map((key,i)=>[key,snaps[i].docs.map(d=>({uid:d.id,...d.data()}))]));
      window.DEALER_LEADERBOARD=lists.elo;
      const metrics=[['worth','Patrimônio',true],['sales','Número de vendas',false],['salesValue','Faturamento acumulado',true],['bestSale','Maior valor de venda',true],['bestProfit','Maior lucro em uma venda',true],['stockCount','Veículos em estoque',false]];
      const el=$('#globalRanks');
      if(el)el.innerHTML=metrics.map(([key,label,currency])=>'<section class="panel-lite"><h3>'+label+'</h3><ol>'+lists[key].map(r=>'<li><b>'+esc(r.dealerName||r.name||'Concessionária')+'</b> — '+(currency?money(r[key]):(Number(r[key])||0).toLocaleString('pt-BR'))+(key==='worth'?' · '+esc(r.division||'Bronze · Bairro'):'')+'</li>').join('')+'</ol></section>').join('');
    } catch(e) { const el=$('#globalRanks');if(el)el.textContent='Ranking indisponível: '+e.message; }
  }
  function renderPage() {
    const main=$('#main');if(!main)return;
    main.innerHTML='<section class="pass-hero"><small>STRADALE / SERVIDOR GLOBAL</small><h1>Construa seu legado.</h1><p>Alianças, reputação, negociações entre jogadores e uma economia conectada.</p><div class="pass-pills"><span>Conta: '+esc(profile.playerName||window.PLAYER_USER.email||'Jogador')+'</span><span>Vendas: '+(state().sold||0)+'</span></div></section><div class="market-tabs"><button data-ctab="alliance" class="'+(tab==='alliance'?'active':'')+'">🤝 Alianças</button><button data-ctab="profile" class="'+(tab==='profile'?'active':'')+'">🏢 Perfil</button><button data-ctab="auction" class="'+(tab==='auction'?'active':'')+'">🔨 Leilão global</button><button data-ctab="ranking" class="'+(tab==='ranking'?'active':'')+'">🏆 Rankings</button></div><div id="communityContent">'+(tab==='alliance'?alliancePanel():tab==='profile'?profilePanel():tab==='auction'?auctionPanel():rankingPanel())+'</div><p id="communityStatus" class="muted" role="status"></p>';
    if(tab==='ranking')ranks();
  }
  async function open() {
    if(!uid()) { if(window.render)window.render(); const account=$('[data-a="account"]');if(account)account.click();return; }
    tab='alliance';shell();await load();
    const b=$('#communityNav');if(b)b.classList.add('on');
  }
  async function createAlliance(form) {
    const name=String(form.get('name')||'').trim(),description=String(form.get('description')||'').trim();
    if(name.length<3)throw new Error('O nome precisa ter ao menos 3 caracteres.');
    const ref=await db.collection('alliances').add({name,description,ownerUid:uid(),memberUids:[uid()],treasury:0,research:{salesBonus:0,dailyLimit:0},missions:[{id:'sales-10',title:'Primeiro giro de estoque',description:'A aliança deve somar 10 vendas.',goal:10,progress:0,rewardParts:2}],memberSales:{},createdAt:firebase.firestore.FieldValue.serverTimestamp()});
    await db.collection('playerProfiles').doc(uid()).set({playerName:profile.playerName||window.PLAYER_USER.email.split('@')[0],dealerName:profile.dealerName||name,allianceId:ref.id,updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
  }
  async function donate() {
    const a=memberAlliance();if(!a)throw new Error('Você não está em uma aliança.');
    const amount=10000;if((Number(state().cash)||0)<amount)throw new Error('Caixa insuficiente para doar.');
    await db.runTransaction(async tx=>{const ar=db.collection('alliances').doc(a.id),pr=db.collection('players').doc(uid()),as=await tx.get(ar),ps=await tx.get(pr);if(!as.exists||!ps.exists)throw new Error('Dados da aliança ou jogador não encontrados.');const st=ps.data().state||{};if(Number(st.cash||0)<amount)throw new Error('Saldo insuficiente.');st.cash-=amount;tx.update(pr,{state:st,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});tx.update(ar,{treasury:Number(as.data().treasury||0)+amount});});
    state().cash-=amount;saveLocal();
  }
  async function research() {
    const a=memberAlliance();if(!a)throw new Error('Você não está em uma aliança.');
    const amount=25000;if((Number(state().cash)||0)<amount)throw new Error('Caixa insuficiente.');
    await db.runTransaction(async tx=>{const ar=db.collection('alliances').doc(a.id),pr=db.collection('players').doc(uid()),as=await tx.get(ar),ps=await tx.get(pr);if(!as.exists||!ps.exists)throw new Error('Dados não encontrados.');const st=ps.data().state||{};if(Number(st.cash||0)<amount||Number(as.data().treasury||0)<amount)throw new Error('A aliança precisa ter saldo suficiente na tesouraria e você precisa ter caixa.');st.cash-=amount;const t=Number(as.data().treasury||0)-amount;const r=as.data().research||{};tx.update(pr,{state:st,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});tx.update(ar,{treasury:t,research:{salesBonus:Math.min(20,(r.salesBonus||0)+2),dailyLimit:(r.dailyLimit||0)+2}});});
    state().cash-=amount;saveLocal();
  }
  async function mission() {
    const a=memberAlliance();if(!a)throw new Error('Você não está em uma aliança.');
    const total=Math.max(0,Number(state().sold)||0),previous=Number((a.memberSales||{})[uid()]||0),delta=Math.max(0,total-previous);if(!delta)throw new Error('Ainda não há novas vendas para contribuir.');
    await db.runTransaction(async tx=>{const ref=db.collection('alliances').doc(a.id),snap=await tx.get(ref);if(!snap.exists)throw new Error('Aliança não encontrada.');const d=snap.data(),ms={...(d.memberSales||{}),[uid()]:total},missions=(d.missions||[]).map(m=>({...m,progress:Math.min(m.goal,(m.progress||0)+delta)}));tx.update(ref,{memberSales:ms,missions});});
  }
  async function join(id) {
    const ref=db.collection('allianceApplications').doc(id+'_'+uid());
    await ref.set({allianceId:id,uid:uid(),status:'pending',createdAt:firebase.firestore.FieldValue.serverTimestamp()});
    status('Solicitação enviada ao líder da aliança.');
  }
  async function createAuction(form) {
    const uidStock=Number(form.get('uid')),item=(state().stock||[]).find(x=>x.uid===uidStock);if(!item)throw new Error('Veículo não encontrado no estoque.');
    const car=(window.CARS||[]).find(c=>c.id===item.id);if(!car)throw new Error('Modelo não encontrado no catálogo.');
    const start=Math.round((Number(item.cost)||Number(car.price)||0)*1.1);
    await db.collection('globalAuctions').add({sellerUid:uid(),sellerName:profile.dealerName||window.PLAYER_USER.email,vehicleId:car.id,vehicleName:car.brand+' '+car.model,startBid:start,currentBid:start,bidderUids:[],status:'open',createdAt:firebase.firestore.FieldValue.serverTimestamp(),endsAt:Date.now()+15*60000});
    state().stock=state().stock.filter(x=>x.uid!==uidStock);saveLocal();
  }
  async function bid(id) {
    await db.runTransaction(async tx=>{const ref=db.collection('globalAuctions').doc(id),snap=await tx.get(ref);if(!snap.exists)throw new Error('Lote encerrado.');const a=snap.data();if(a.status!=='open'||a.endsAt<Date.now())throw new Error('Este leilão já terminou.');const next=Math.ceil((Number(a.currentBid)||0)*1.05);const bidderUids=[...new Set([...(a.bidderUids||[]),uid()])];tx.update(ref,{currentBid:next,highestBidderUid:uid(),bidderUids});});
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-ctab],[data-community]');if(!b)return;
    if(b.dataset.ctab){tab=b.dataset.ctab;renderPage();return;}
    if(busy)return;busy=true;
    try {
      if(b.dataset.community==='donate')await donate();
      if(b.dataset.community==='research')await research();
      if(b.dataset.community==='mission')await mission();
      if(b.dataset.community==='join')await join(b.dataset.id);
      if(b.dataset.community==='bid')await bid(b.dataset.id);
      await load();status('Operação concluída.');
    } catch(err){status(err.message||'Não foi possível concluir a operação.');}
    finally{busy=false;}
  });
  document.addEventListener('submit',async e=>{
    if(e.target.id==='allianceCreate'||e.target.id==='profileForm'||e.target.id==='auctionCreate'){
      e.preventDefault();if(busy)return;busy=true;
      try {
        const f=new FormData(e.target);
        if(e.target.id==='allianceCreate')await createAlliance(f);
        if(e.target.id==='profileForm'){profile={...profile,playerName:String(f.get('playerName')||'').trim(),dealerName:String(f.get('dealerName')||'').trim(),logoUrl:String(f.get('logoUrl')||'').trim()};await db.collection('playerProfiles').doc(uid()).set({...profile,uid:uid(),updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});}
        if(e.target.id==='auctionCreate')await createAuction(f);
        await load();status('Dados salvos no servidor.');
      } catch(err){status(err.message||'Falha ao salvar.');}
      finally{busy=false;}
    }
  });
  const originalRender=window.render;
  if(typeof originalRender==='function')window.render=function(){originalRender();shell();};
  window.addEventListener('load',shell);
})();