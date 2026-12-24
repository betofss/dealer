'use strict';

/* ---------- Utilidades ---------- */
const $ = s => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const int = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[int(0, a.length - 1)];
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const round = n => Math.round(n / 100) * 100;
const byId = id => CARS.find(c => c.id === id);
const name = c => `${c.brand} ${c.model}`;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number = (n, d = 1) => n.toLocaleString('pt-BR', { maximumFractionDigits:d });
function money(n) {
  const sign = n < 0 ? '-' : '', a = Math.abs(n);
  if (a >= 1e6) return `${sign}R$ ${number(a / 1e6, 2)} mi`;
  if (a >= 1000) return `${sign}R$ ${number(a / 1000)} mil`;
  return `${sign}R$ ${number(a, 0)}`;
}
function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function weekKey() {
  const d = new Date();
  d.setDate(d.getDate() - (d.getDay() + 6) % 7);
  return dateKey(d);
}

/* ---------- Estado e gravação ---------- */
const SAVE = 'garagem44-v1', WEEK = 7 * 864e5;
const fresh = () => ({
  cash:120000, pist:200, stock:[], fav:[], trophies:0, claimed:[], club:false, pass:false,
  ipva:3, boost:3, undo:5, frags:0, seller:false, sold:0, profit:0, defaults:0, best:0, brands:{},
  trends:{}, visits:0, client:null, last:null, chats:[], theme:'estudio', season:Date.now(), nextId:1,
  comp:{ day:{k:dateKey(),n:0}, week:{k:weekKey(),n:0}, pop:{k:weekKey(),n:0} },
  staff:[], lastBillDay:dateKey(), billHistory:[], vipLastClaim:Date.now(), vipPartCursor:0, vipActive:false, vipRewardLevel:0, parts:{}, collection:[], eventProgress:{}, eventClaimed:[], ferrariEvent:null, nextEventAt:Date.now()+8*60000, auctionHistory:[]
});
let S = fresh();
Object.defineProperty(window, 'S', { configurable:true, get:() => S, set:v => { S = v; } });
try { S = { ...S, ...JSON.parse(localStorage.getItem(SAVE) || '{}') }; } catch { /* save inválido */ }
S.staff = Array.isArray(S.staff) ? S.staff : []; S.billHistory = Array.isArray(S.billHistory) ? S.billHistory : []; S.lastBillDay = S.lastBillDay || dateKey(); S.parts=S.parts||{}; S.collection=Array.isArray(S.collection)?S.collection:[]; S.auctionHistory=Array.isArray(S.auctionHistory)?S.auctionHistory:[]; S.vipLastClaim=S.vipLastClaim||Date.now(); S.vipPartCursor=Number(S.vipPartCursor)||0; S.vipActive=!!S.vipActive; S.vipRewardLevel=Number(S.vipRewardLevel)||0; S.eventProgress=S.eventProgress||{}; S.eventClaimed=Array.isArray(S.eventClaimed)?S.eventClaimed:[]; S.nextEventAt=S.nextEventAt||Date.now()+8*60000;
let page = 'vendas', marketTab='mercado', filter = { q:'', body:'', category:'', sort:'price' }, N = null, chatId = null, crate = null;
const order={price:(a,b)=>price(a)-price(b),deal:(a,b)=>(price(b)-b.price)-(price(a)-a.price),cv:(a,b)=>(b.cv||0)-(a.cv||0),fav:(a,b)=>Number(S.fav.includes(b.id))-Number(S.fav.includes(a.id))};
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch { /* sem armazenamento */ } if(window.playerCloudSave)window.playerCloudSave(S); };

/* ---------- Economia ---------- */
const price = c => round(c.price * (1 + (S.trends[c.id] || 0)));
const PLAYER_LEVELS=[0,50000,150000,350000,700000,1200000,2000000,3500000,6000000,10000000,18000000,30000000,50000000,80000000,120000000,180000000,260000000,360000000,500000000,700000000,950000000,1300000000,1800000000,2500000000,3500000000,5000000000,7000000000,10000000000,15000000000,22000000000,32000000000];
const playerLevel=()=>Math.max(1,Math.min(30,PLAYER_LEVELS.filter(x=>Math.max(0,S.profit)+Math.max(0,S.sold)*2500>=x).length));
const levelName=l=>l>=26?'Magnata':l>=21?'Lenda':l>=16?'Ícone':l>=11?'Empresário':l>=6?'Revendedor':'Novato';
const nextPlayerLevel=()=>Math.min(30,playerLevel()+1);
const eloTier=r=>r>=2400?'Global · Mundo':r>=2100?'Diamante · Continente':r>=1800?'Platina · País':r>=1500?'Ouro · Estado':r>=1200?'Prata · Cidade':'Bronze · Bairro';
const fragmentCost=c=>Math.max(6,Math.min(120,Math.ceil(c.price/2500000)));
const VIP_THRESHOLDS=[0,100000,500000,2000000,8000000,20000000,50000000,100000000,200000000,400000000];
const VIP_PARTS=window.STRADALE_VIP_PARTS||[];
const vipLevel=()=>Math.max(1,Math.min(10,VIP_THRESHOLDS.filter(x=>worth()>=x).length));
const itemValue=(item,c)=>round(price(c)*(1+Math.max(0,Math.min(20,Number(item.condition)||0))/100));
const isCarPass=c=>c.tag==='pass'||c.tag==='frag'||c.category==='CarPass'||Number(c.carpassPrice)>0;
const isUnlocked=c=>(!c.unlockAt||worth()>=c.unlockAt)&&playerLevel()>=Math.max(Number(c.requiredLevel)||1,Math.min(30,Math.max(1,Math.ceil(Math.log10(Math.max(1,c.price/45000))*4))));
const VIP_LEVEL_REWARDS=[null,{cash:25000,pist:50,parts:1},{cash:50000,pist:100,frags:1,parts:1},{cash:100000,pist:150,parts:2},{cash:250000,pist:250,parts:2},{cash:500000,pist:500,frags:2,parts:3},{cash:1000000,pist:750,parts:3},{cash:2000000,pist:1000,frags:3,parts:4},{cash:5000000,pist:1500,parts:4},{cash:10000000,pist:2500,frags:5,parts:5},{cash:25000000,pist:5000,frags:10,parts:8}];
function grantVipLevelRewards(){
 if(!S.vipActive)return false;
 const level=vipLevel(),last=Math.max(0,Number(S.vipRewardLevel)||0);
 if(level<=last)return false;
 for(let n=last+1;n<=level;n++){const r=VIP_LEVEL_REWARDS[n]||{};S.cash+=r.cash||0;S.pist+=r.pist||0;S.frags+=r.frags||0;for(let j=0;j<(r.parts||0);j++){const idx=((n*7)+(j*11)+S.vipPartCursor)%VIP_PARTS.length;S.parts[idx]=(S.parts[idx]||0)+1;S.vipPartCursor++;}}
 S.vipRewardLevel=level;toast('VIP evoluiu para o nível '+level+'! Recompensas de evolução creditadas.');return true;
}
function tierForWorth(v=worth()){return v>=400e6?9:v>=200e6?8:v>=100e6?7:v>=50e6?6:v>=20e6?5:v>=8e6?4:v>=2e6?3:v>=500e3?2:1;}
function tierLabel(t){return ['','Inicial','Regional','Premium','Executivo','Prestígio','Luxo','Superluxo','Colecionador','Elite'][t]||'Elite';}
function valueBand(t){const bands=[[0,180000],[90000,650000],[350000,2200000],[1200000,9000000],[5000000,30000000],[18000000,90000000],[50000000,180000000],[100000000,320000000],[180000000,600000000],[350000000,1200000000]];return bands[Math.max(0,Math.min(9,t))];}
function newTrends() { CARS.forEach(c => S.trends[c.id] = Math.random() < .25 ? 0 : rand(-.07, .09)); S.marketCycle=(S.marketCycle||0)+1; }
function addCar(id, cost, extra={}) { const item = { uid:S.nextId++, id, cost, condition:0, paint:'Original', ...extra }; S.stock.push(item); return item; }
const worth = () => S.cash + S.stock.reduce((t, x) => t + itemValue(x,byId(x.id)), 0);
const available = c => !isCarPass(c) && c.tag!=='auction' && isUnlocked(c);

function makeClient() {
  const tier=tierForWorth(),band=valueBand(tier-1),eligible=CARS.filter(c=>available(c)&&price(c)>=band[0]&&price(c)<=band[1]);
  const fallback=CARS.filter(c=>available(c)&&price(c)<=Math.max(180000,band[1]));
  const pool=eligible.length?eligible:fallback;let target;
  if(S.stock.length&&Math.random()<.58){const tierStock=S.stock.filter(x=>{const c=byId(x.id);return c&&!x.auctionOnly&&!isCarPass(c)&&price(c)>=band[0]*.65&&price(c)<=band[1]*1.35;});if(tierStock.length)target=byId(pick(tierStock).id);}
  if(!target)target=pick(pool.length?pool:CARS.filter(c=>available(c)));
  const p=price(target),risk=pick([0,0,0,0,3,5,8]),special=Math.random()<Math.min(.55,.12+S.staff.filter(x=>x.role==='Vendedor').length*.07+((S.business?.employees||[]).length*.02)+tier*.025);
  const mood=pick([[1.03,'Justo'],[1.08,'Na média'],[1.13,'Acima do mercado'],[1.19,'Colecionador'],[1.24,'Investidor']]);
  return {name:pick(NAMES),special,risk,target:target.id,tier,mood:mood[0]+(special?0.04:0),label:mood[1],cv:Math.floor(target.cv*.78/10)*10,year:target.year-int(0,3),min:Math.floor(p*.62/5000)*5000,max:Math.ceil(p*1.42/5000)*5000,body:Math.random()<.22?target.body:'',bonus:int(6,14),patience:int(3,4)};
}
const fits = (q, c) => !isCarPass(c)&&c.tag!=='auction'&&c.cv>=q.cv&&c.year>=q.year&&price(c)>=q.min&&price(c)<=q.max&&(!q.body||q.body===c.body);
const reference = (q, c) => price(c) * q.mood * (c.id === q.target ? 1 + q.bonus / 100 : 1);
function chance() {
  const item=S.stock.find(x=>x.uid===N.uid),c=byId(item.id),ratio=N.price/(itemValue(item,c)*S.client.mood*(c.id===S.client.target?1+S.client.bonus/100:1));
  return Math.round(clamp(96-Math.max(0,ratio-1.02)*115+(N.ipva?8:0),58,98));
}
function nextClient() {
  S.client = makeClient();
  if (++S.visits % 8 === 0) { newTrends(); toast('📈 Os preços do Mercado mudaram.'); }
}

function sell(uid, value, risk, special, boosted) {
  const i = S.stock.findIndex(x => x.uid === uid);
  if (i < 0) return false;
  const dailyLimit = 50 + Math.max(0,Number(window.STRADALE_ALLIANCE_DAILY_LIMIT)||0);
  if (!S.club && S.comp.day.n >= dailyLimit) { toast('Limite diário de '+dailyLimit+' vendas atingido.'); clubModal(); return false; }
  const item = S.stock[i], c = byId(item.id);
  if(item.auctionOnly){toast('Este modelo só pode ser vendido na Casa de Leilões.');return false;}
  S.stock.splice(i,1);
  const defaulted = Math.random() * 100 < risk;
  const allianceBonus = Math.max(0,Math.min(20,Number(window.STRADALE_ALLIANCE_SALES_BONUS)||0));
  const marketingBonus=Math.max(0,Math.min(5,((Number(S.business?.marketing)||1)-1)*0.5));
  const specializationBonus=Math.max(0,Math.min(3,(S.business?.specializations||[]).length*0.5));
  let received = defaulted ? round(value * .5) : round(value * (1 + (allianceBonus+marketingBonus+specializationBonus) / 100));
  if (boosted && S.boost > 0) {
    S.boost--;
    if (!defaulted && value > item.cost) received += Math.round((value - item.cost) * (S.club ? 1 : .5));
  }
  const gain = received - item.cost;
  if(S.ferrariEvent&&c.brand==='Ferrari')S.ferrariEvent.playerSales=(S.ferrariEvent.playerSales||0)+1;
  recordConfiguredEventSale(c);
  if(window.STRADALE_RECORD_SEASON_ACTIVITY){window.STRADALE_RECORD_SEASON_ACTIVITY('sales',1);if(gain>0)window.STRADALE_RECORD_SEASON_ACTIVITY('profit',gain);if(c.tag==='pop')window.STRADALE_RECORD_SEASON_ACTIVITY('popular',1);if(Number(c.price)>=500000)window.STRADALE_RECORD_SEASON_ACTIVITY('luxury',1);}
  S.cash += received; S.profit += gain; S.sold++; S.soldValue = Math.max(0,Number(S.soldValue)||0) + received; S.bestSale=Math.max(Number(S.bestSale)||0,received); S.elo=Math.max(600,Number(S.elo||1000)+Math.max(-12,Math.min(28,Math.round(gain/Math.max(1,item.cost)*18)+(special?5:0)))); S.best = Math.max(S.best, gain);
  S.trophies += special ? 3 : 1; S.brands[c.brand] = (S.brands[c.brand] || 0) + 1;
  S.comp.day.n++; S.comp.week.n++; if (c.tag === 'pop') S.comp.pop.n++;
  if (defaulted) S.defaults++;
  toast(defaulted ? `⚠️ Calote! Você recebeu só 50%. Resultado: ${money(gain)}` : `🤝 ${name(c)} vendido! Resultado: ${money(gain)}`);
  // Evita que uma sequência de prejuízos impeça o jogador de continuar.
  if (!S.stock.length && S.cash < 45000) { S.cash = 45000; toast('🏦 O banco completou seu caixa até R$ 45 mil.'); }
  return true;
}

/* ---------- Componentes ---------- */
window.stradaleResolveImage=window.stradaleResolveImage||async function(img,query){if(!img||img.dataset.fallbackTried)return;img.dataset.fallbackTried='1';try{const endpoint='https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(query+' filetype:bitmap')+'&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url&iiurlwidth=900&format=json&origin=*';const response=await fetch(endpoint);if(!response.ok)throw new Error('Commons indisponível');const data=await response.json(),pages=Object.values(data.query?.pages||{}),match=pages.find(p=>p.imageinfo&&p.imageinfo[0]&&(p.imageinfo[0].thumburl||p.imageinfo[0].url));if(!match)throw new Error('Imagem não encontrada');img.onerror=()=>{img.style.display='none';img.parentElement.classList.add('photo-missing');};img.src=match.imageinfo[0].thumburl||match.imageinfo[0].url;}catch(e){img.style.display='none';img.parentElement.classList.add('photo-missing');}};
function photo(c) {
  const raw=c.imageUrl||c.image||c.file||'';const direct=/^https?:\/\//i.test(raw);const src=direct?raw:'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(raw)+'?width=900';const credit=direct?raw:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(raw);const query=esc(name(c)+' car');
  return `<div class="photo">🚗<img loading="lazy" referrerpolicy="no-referrer" draggable="false" src="${esc(src)}" alt="${esc(name(c))}" onerror="window.stradaleResolveImage(this,'${query}')"><a href="${esc(credit)}" target="_blank" rel="noopener">Foto e licença</a></div>`;
}
function trend(c) {
  const d = price(c) - c.price;
  return d ? `<span class="badge ${d < 0 ? 'down' : ''}">${d > 0 ? '▲' : '▼'} ${money(Math.abs(d))}</span>` : '';
}
const specs = c => `<div class="specs"><span><small>POTÊNCIA</small>⚡ ${c.cv} cv</span><span><small>CARROCERIA</small>${c.body}</span><span><small>ANO</small>${c.year}</span></div>`;
const btn = (a, text, v = '', cls = '', disabled = false) => `<button class="${cls}" data-a="${a}" data-v="${v}" ${disabled ? 'disabled' : ''}>${text}</button>`;
function toast(text) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = text;
  $('#toasts').append(el); setTimeout(() => el.remove(), 4500);
}
function modal(html, cls = '') { $('#modal').innerHTML = `<section class="box ${cls}" role="dialog" aria-modal="true">${btn('close','✕','','x')}${html}</section>`; }
function closeModal() { $('#modal').innerHTML = ''; N = null; crate = null; }

function shell() {
  const link = (id, text, n = '') => `<button class="nav ${page === id ? 'on' : ''}" data-a="go" data-v="${id}">${text}${n ? `<i>${n}</i>` : ''}</button>`;
  $('#nav').innerHTML = `<div class="logo"><span>S</span>${esc((window.DEALER_SITE||{}).brandName||'STRADALE')}</div>
    <div class="group">JOGAR</div>${link('vendas','💵 Vendas')}${link('chat','💬 Chat',S.chats.length)}${link('mercado','🚗 Mercado')}${link('carpass','✨ CarPass')}${link('colecoes','🏆 Coleções')}${link('garagem','🏠 Estoque',S.stock.length)}${link('estetica','✨ Estética')}${link('leilao','🔨 Leilões')}${link('vip','👑 VIP')}${link('funcionarios','👥 Funcionários',S.staff.length)}${link('contas','🧾 Contas')}${link('loja','🛍️ Loja')}
    <div class="group">COMUNIDADE</div>${link('ranking','🏆 Ranking')}${link('eventos','📅 Eventos')}${link('club','👑 Club')}
    <div class="group">MAIS</div>${link('wrapped','✨ Wrapped')}${link('config','⚙️ Configurações')}${btn('account','🔐 Entrar / Conta')}<a class="nav" href="./admin.html">🛠️ Painel ADM / GM</a>`;
  const stat = (a, b) => `<div class="stat"><small>${a}</small><b>${b}</b></div>`;
  $('#top').innerHTML = stat('CAIXA',money(S.cash)) + stat('PATRIMÔNIO',money(worth())) + stat('PISTÕES',S.pist) + stat('FRAGMENTOS',S.frags) + stat('NÍVEL',playerLevel()+' · '+levelName(playerLevel())) + stat('NÍVEL',playerLevel()) +
    btn('track','🏆 Prêmios') + btn('account',window.PLAYER_USER?'👤 '+(window.PLAYER_USER.email||'Conta'):'🔐 Entrar','','') + btn('pass',S.pass ? '✓ CarPass ativo' : '✨ CarPass','','dark',S.pass);
}

/* ---------- Páginas ---------- */
const views = {
  vendas() {
    const q = S.client, c = byId(q.target), count = S.stock.filter(x => fits(q, byId(x.id))).length;
    return `<div class="sales"><div class="challenge"><div class="row between"><b>Desafio de 50 vendas</b><span>${Math.min(50,S.sold)}/50</span></div>
      <div class="bar"><i style="width:${Math.min(100,S.sold * 2)}%"></i></div>${S.club ? 'Vendas ilimitadas' : `${S.comp.day.n}/50 vendas hoje`} ${S.club ? '' : btn('club','Liberar jogo','','lime')}</div>
      <article class="client ${q.special ? 'special' : ''}" id="client"><div class="row between"><div class="row"><div class="avatar">${q.name.split(' ').map(x => x[0]).join('')}</div><div><small>${q.special ? 'CLIENTE ESPECIAL · 3 TROFÉUS' : 'NOVO CLIENTE'}</small><h2>${q.name}</h2></div></div>
      ${btn('undo',`↶ Voltar (${S.club ? '∞' : S.undo})`,'','',!S.last || (!S.club && !S.undo))}</div>
      <div class="split"><div class="need"><small>OBRIGATÓRIO PARA NEGOCIAR</small><p>⚡ Pelo menos ${q.cv} cv</p><p>📅 Ano ${q.year} ou mais novo</p><p>🏷️ Entre ${money(q.min)} e ${money(q.max)}</p>${q.body ? `<p>🚘 Carroceria ${q.body}</p>` : ''}</div>
      <div class="bonus"><small>BÔNUS OPCIONAL</small><h3>+${q.bonus}% na oferta</h3><b>Quero um ${name(c)}.</b>${photo(c)}</div></div>
      <div class="facts"><div><b>${q.label}</b><br>Disposição para pagar</div><div><b>${q.risk ? 'Atenção' : 'Confiável'}</b><br>${q.risk}% de chance de calote</div><div><b>${count} compatíveis</b><br>No seu estoque</div></div></article>
      <div class="row between" style="margin-top:18px">${btn('dismiss','← Dispensar')}<small>Arraste ou use as setas</small>${btn('accept','Aceitar →','','primary')}</div></div>`;
  },
  mercado() {
    const tabs=[['mercado','🚗 Mercado'],['estoque','🏠 Estoque'],['carpass','👑 CarPass']];
    const nav='<div class="market-tabs">'+tabs.map(([id,label])=>'<button data-a="marketTab" data-v="'+id+'" class="'+(marketTab===id?'active':'')+'">'+label+'</button>').join('')+'</div>';
    if(marketTab==='estoque')return nav+stockPanel();
    if(marketTab==='carpass')return nav+carpassPanel();
    const bodies=[...new Set(CARS.filter(c=>!isCarPass(c)&&c.tag!=='auction'&&isUnlocked(c)).map(c=>c.body))];
    const categories=[...new Set([...(window.DEALER_CATEGORIES||[]),'Populares','Esportivos','Luxo','Superesportivos','Clássicos','SUVs',...CARS.filter(c=>!isCarPass(c)&&c.tag!=='auction').map(c=>c.category).filter(Boolean)])];
    const site=window.DEALER_SITE||{};
    const bannerImage=((site.bannerImage||'').startsWith('https://')||(site.bannerImage||'').startsWith('http://'))?'background-image:linear-gradient(110deg,#09231be8,#1d483a80),url(&quot;'+esc(site.bannerImage)+'&quot;);background-size:cover;background-position:center;':'';
    return (site.bannerTitle?'<section class="site-banner" style="--site-accent:'+esc(site.accent||'#dce63e')+';'+bannerImage+'"><small>'+esc(site.brandName||'STRADALE')+' / CONCESSIONÁRIA</small><h1>'+esc(site.bannerTitle)+'</h1><p>'+esc(site.bannerText||'Encontre seu próximo ícone automotivo.')+'</p>'+(site.announcement?'<b>'+esc(site.announcement)+'</b>':'')+'</section>':'')+nav+'<h1>Mercado</h1><div class="category-strip">'+['Todas',...categories].map(c=>'<button data-a="category" data-v="'+(c==='Todas'?'':c)+'" class="category-chip '+(filter.category===(c==='Todas'?'':c)?'selected':'')+'">'+esc(c)+'</button>').join('')+'</div><div class="row market-filters" style="margin-bottom:22px"><input id="search" placeholder="Buscar carros" value="'+esc(filter.q)+'"><select id="body"><option value="">Todas as carrocerias</option>'+bodies.map(b=>'<option '+(filter.body===b?'selected':'')+'>'+esc(b)+'</option>').join('')+'</select><select id="sort">'+[['price','Menor preço'],['deal','Maior desconto'],['cv','Mais potência'],['fav','Favoritos primeiro']].map(([v,t])=>'<option value="'+v+'" '+(filter.sort===v?'selected':'')+'>'+t+'</option>').join('')+'</select></div><div class="grid" id="cars">'+marketCards()+'</div>';
  },
  carpass() { return '<div class="market-tabs"><button data-a="go" data-v="mercado">🚗 Mercado</button><button data-a="go" data-v="garagem">🏠 Estoque</button><button class="active">👑 CarPass</button></div>'+carpassPanel(); },
  editor(){if(!window.PLAYER_USER||window.PLAYER_USER.uid!=='x30qwCumZybB9E2C2TMyocohrOA2')return '<section class="card"><h1>Editor visual</h1><p>Esta área é exclusiva da conta administrativa.</p>'+btn('account','Entrar na conta','','primary')+'<a href="./admin.html">Abrir painel administrativo</a></section>';const site=window.DEALER_SITE||{};return '<section class="pass-hero"><small>STRADALE / SITE BUILDER</small><h1>Editor imersivo</h1><p>Personalize a vitrine e publique sem sair do jogo. A prévia acompanha suas alterações.</p></section><div class="grid"><section class="card"><h2>Conteúdo da vitrine</h2><form id="inGameSiteForm" class="site-edit-form"><label>Nome da marca<input name="brandName" value="'+esc(site.brandName||'STRADALE')+'"></label><label>Título principal<input name="bannerTitle" value="'+esc(site.bannerTitle||'Seu próximo ícone começa aqui.')+'"></label><label>Descrição<textarea name="bannerText">'+esc(site.bannerText||'Encontre veículos extraordinários.')+'</textarea></label><label>Aviso<input name="announcement" value="'+esc(site.announcement||'')+'"></label><label>Cor de destaque<input name="accent" type="color" value="'+esc(site.accent||'#dce63e')+'"></label><label>Imagem do banner<input name="bannerImage" type="url" value="'+esc(site.bannerImage||'')+'" placeholder="https://..."></label><button class="primary" type="submit">Publicar no site</button></form></section><section class="card"><small>PRÉVIA AO VIVO</small><div id="inGameSitePreview" class="site-live-preview"><h1>'+esc(site.bannerTitle||'Seu próximo ícone começa aqui.')+'</h1><p>'+esc(site.bannerText||'Encontre veículos extraordinários.')+'</p></div><p class="muted">A publicação é global e atualiza a vitrine de todos os jogadores.</p></section></div>';},
  estetica(){return '<h1>Estética automotiva</h1><p>Personalize pintura, envelopamento e acabamento para valorizar seus veículos.</p><div class="grid">'+S.stock.map(x=>{const c=byId(x.id);return '<article class="card">'+photo(c)+'<h3>'+esc(name(c))+'</h3><p>Condição +'+(x.condition||0)+'% · '+esc(x.paint||'Original')+'</p>'+btn('detail','Personalizar',x.uid,'primary wide')+'</article>';}).join('')+'</div>'+(S.stock.length?'':'<p>Compre um veículo para acessar a estética.</p>');},
  leilao(){const items=S.stock.filter(x=>x.auctionOnly);return '<h1>Casa de leilões</h1><p>Veículos de coleção só podem ser negociados aqui. Lance inicial de 110% da referência; resultados podem chegar a 1.500%.</p><div class="grid">'+(items.map(x=>{const c=byId(x.id);return '<article class="card">'+photo(c)+'<div class="brand">'+esc(c.brand)+'</div><h3>'+esc(c.model)+'</h3><p>Referência '+money(price(c))+'<br>Lance inicial '+money(round(price(c)*1.1))+'</p>'+btn('auctionSell','Abrir leilão',x.uid,'primary wide')+'</article>';}).join('')||'<p>Nenhum veículo de leilão na coleção. Participe dos eventos Ferrari!</p>')+'</div><h2 style="margin-top:28px">Últimos resultados</h2>'+(S.auctionHistory||[]).slice(0,8).map(x=>'<div class="item"><b>'+esc(x.model)+'</b><span>'+money(x.amount)+' · '+esc(x.buyer||'Colecionador')+' · '+esc(x.day)+'</span></div>').join('');},
  vip(){
    const level=vipLevel(),next=VIP_THRESHOLDS[level]||VIP_THRESHOLDS[9],prev=VIP_THRESHOLDS[level-1]||0,progress=Math.min(100,Math.round((worth()-prev)/Math.max(1,next-prev)*100)),parts=Object.values(S.parts||{}).reduce((n,x)=>n+Number(x||0),0),cycle=15*60000,remaining=Math.max(0,Math.ceil((cycle-(Date.now()-S.vipLastClaim))/60000));
    const head='<section class="pass-hero vip-hero"><small>STRADALE / PROGRAMA DE MEMBROS</small><h1>'+(S.vipActive?'VIP Nível '+level:'Clube VIP STRADALE')+'</h1><p>'+(S.vipActive?'Seu nível acompanha o patrimônio da concessionária.':'Ative sua assinatura VIP simulada para desbloquear evolução, coleção de peças e recompensas periódicas.')+'</p><div class="pass-pills"><span>'+money(worth())+' patrimônio</span><span>'+parts+' peças</span><span>'+S.pist+' pistões</span></div></section>';
    const membership=S.vipActive?'<section class="card"><div class="row between"><h2>Nível '+level+' / 10</h2><b>'+progress+'%</b></div><div class="bar"><i style="width:'+progress+'%"></i></div><p>'+(next>worth()?'Faltam '+money(next-worth())+' para o próximo nível.':'Nível máximo atingido.')+'</p><p>Último nível premiado: '+S.vipRewardLevel+'</p></section><div class="grid"><article class="card"><h2>Recompensa periódica</h2><p>Próxima em '+remaining+' min · '+(1+Math.floor(level/3))+' peça(s), '+(100*level)+' pistões e '+money(5000*level)+'.</p><small>Um ciclo acelerado equivale a 15 minutos reais. Até quatro ciclos acumulam entre acessos.</small></article><article class="card"><h2>Recompensas por evolução</h2><p>Ao alcançar cada nível, você recebe automaticamente dinheiro, pistões, fragmentos e peças especiais.</p><b>10 marcos de evolução</b></article></div>':'<section class="card vip-purchase"><h2>Ativar VIP permanentemente</h2><p>Compra simulada única. Não há cobrança real.</p><h2>R$ 29,90</h2>'+btn('vipBuy','✨ Comprar VIP simulado','','primary wide')+'</section>';
    return head+membership+'<h2 style="margin:28px 0 12px">Coleção de 50 peças</h2><p>Peças de fabricantes de alta performance. As recompensas são adicionadas ao seu inventário.</p><div class="grid">'+VIP_PARTS.map((p,i)=>'<article class="card"><small>'+String(i+1).padStart(2,'0')+' · '+esc(p[0])+'</small><h3>'+esc(p[1])+'</h3><span class="badge ok">'+esc(p[2])+'</span><p>Quantidade: <b>'+(S.parts[i]||0)+'</b></p></article>').join('')+'</div>';
  },
  funcionarios() {
    const roles = [{id:'seller',name:'Vendedor',wage:220,desc:'Aumenta a chance de receber clientes especiais.'},{id:'detailer',name:'Especialista em estética',wage:160,desc:'Melhora o valor de venda rápida dos veículos.'},{id:'manager',name:'Gerente',wage:300,desc:'Reduz em 5% as contas fixas por ciclo (até 20%).'}];
    return '<div class="row between"><div><h1>Funcionários</h1><p>Monte sua equipe. Salários são debitados a cada ciclo de 24 horas.</p></div><span class="badge ok">'+S.staff.length+'/4 contratados</span></div><div class="staff-grid">'+roles.map(r=>'<article class="card staff-card"><div class="staff-icon">'+(r.id==='seller'?'🤝':r.id==='detailer'?'✨':'📋')+'</div><h2>'+r.name+'</h2><p>'+r.desc+'</p><div class="staff-wage">'+money(r.wage)+' <small>/ ciclo</small></div>'+btn('hire','Contratar · '+money(2500),r.id,'primary wide',S.staff.length>=4||S.cash<2500)+'</article>').join('')+'</div><h2 style="margin-top:28px">Sua equipe</h2><div class="staff-list">'+(S.staff.map((x,i)=>'<div class="item"><span><b>'+esc(x.name)+'</b><br><small>'+esc(x.role)+' · salário '+money(x.wage)+'/ciclo</small></span>'+btn('fire','Demitir',i,'','')+'</div>').join('')||'<p class="muted">Você ainda não contratou ninguém.</p>')+'</div>';
  },
  contas() {
    const discount=Math.min(.2,S.staff.filter(x=>x.role==='Gerente').length*.05), bills=[['Água','Consumo e esgoto',160,'💧'],['Luz','Iluminação e climatização',305,'⚡'],['Limpeza','Salão e áreas comuns',348,'🧹'],['Impostos','Tributos da operação',450,'▤'],['Manutenção do prédio','Reparos e conservação',261,'🏢'],['Estética automotiva','Lavagem e polimento do estoque',0,'✨']].map(x=>[x[0],x[1],Math.round(x[2]*(1-discount)),x[3]]);
    const total=bills.reduce((n,x)=>n+x[2],0), payroll=S.staff.reduce((n,x)=>n+x.wage,0);
    return '<section class="accounts-hero"><small>OPERAÇÃO / CICLO DE 24 HORAS</small><h1>'+money(total+payroll)+'</h1><p>Total previsto por ciclo, incluindo '+money(payroll)+' de folha salarial.</p><div class="accounts-progress"><span>Próximo fechamento</span><b>Na virada do dia</b></div></section><div class="accounts-grid">'+bills.map(x=>'<article class="account-card"><span class="account-icon">'+x[3]+'</span><h3>'+x[0]+'</h3><small>'+x[1]+'</small><b>'+money(x[2])+'</b></article>').join('')+'</div><section class="panel-lite"><h2>Último fechamento</h2><p>'+(S.billHistory[0]?'Data: '+esc(S.billHistory[0].day)+' · Despesas: '+money(S.billHistory[0].bills)+' · Folha: '+money(S.billHistory[0].payroll):'Nenhum fechamento registrado ainda.')+'</p><small>As contas são lançadas automaticamente a cada novo dia do jogo. Valores são simulados e não envolvem pagamentos reais.</small></section>';
  },
  garagem() {
    return `<div class="row between"><h1>Garagem</h1><div class="row">${Object.entries(THEMES).map(([id,t]) => btn('theme',`${t[2] && !S.club ? '🔒 ' : ''}${t[0]}`,id,S.theme === id ? 'primary' : '')).join('')}</div></div>
      <div class="garage" style="background:${THEMES[S.theme][1]}">${S.stock.length ? `<div class="grid">${S.stock.map(x => { const c = byId(x.id); return `<article class="card">${photo(c)}<div class="brand">${c.brand}</div><h3>${c.model}</h3>${specs(c)}<p>Custo ${money(x.cost)}<br>Valor atual <b>${money(itemValue(x,c))}</b></p>${btn('quick',`Venda rápida ${money(round(itemValue(x,c) * .96))}`,x.uid,'wide')}</article>`; }).join('')}</div>` : `<div class="card"><h2>Seu pátio está vazio</h2>${btn('go','Ir ao Mercado','mercado','primary')}</div>`}</div>`;
  },
  chat() {
    const h = S.chats.find(x => x.id === chatId) || S.chats[0];
    if (!h) return `<h1>Chat</h1><p>Tenha um carro no estoque para receber interessados.</p>${btn('newchat','Buscar interessado','','primary')}`;
    chatId = h.id; const item = S.stock.find(x => x.uid === h.uid);if(!item)return '<h1>Chat</h1><p>Este veículo não está mais no estoque.</p>';const c = byId(item.id);
    return `<div class="row between"><h1>Chat</h1>${btn('newchat','+ Buscar interessado','','primary')}</div><div class="chat"><div>${S.chats.map(x => btn('openchat',`<span><b>${x.name}</b><br><small>${name(byId(S.stock.find(i => i.uid === x.uid).id))}</small></span>`,x.id,`pick ${x.id === h.id ? 'on' : ''}`)).join('')}</div>
      <section><div class="row between"><div><h3>${h.name}</h3><small>${name(c)} · custo ${money(item.cost)}</small></div><span class="badge ok">Paciência ${'●'.repeat(h.patience)}</span></div>
      <div class="messages" id="messages">${h.messages.map(m => `<div class="msg ${m[0] ? 'me' : ''}">${esc(m[1])}</div>`).join('')}</div>
      <div class="row" style="margin-top:10px">${btn('ask','❓ O que importa?','','',h.asked)}${Object.entries(ARGUMENTS).map(([id,a]) => btn('argue',a[0],id,'',h.used.includes(id))).join('')}${btn('deal',`Aceitar ${money(h.offer)}`,'','lime')}</div>
      <form id="chatform"><input name="text" autocomplete="off" maxlength="160" placeholder="Ex.: faço por 64,5 mil"><button class="primary">Enviar</button></form></section></div>`;
  },
  loja() {
    const item = (title, text, a, v, label, off = false) => `<article class="card"><h2>${title}</h2><p>${text}</p>${btn(a,label,v,'primary wide',off)}</article>`;
    return `<h1>Loja</h1><p class="speech"><b>Modo simulação:</b> nenhum pagamento real acontece aqui.</p><div class="grid">
      ${item('🔩 1.000 Pistões','Pacote inicial','fake','p1000','Simular R$ 4,90')}${item('🔩 5.000 Pistões','Pacote grande','fake','p5000','Simular R$ 14,90')}
      ${item('✨ CarPass','Libera seis supercarros no Mercado.','pass','',S.pass ? 'Ativo' : `Simular R$ ${S.club ? '8,50' : '20,00'}`,S.pass)}
      ${item('📄 5 IPVAs pagos',`+15 pontos na chance. Você tem ${S.ipva}.`,'spend','ipva','100 pistões',S.pist < 100)}
      ${item('🚀 3 Super Lucros',`Você tem ${S.boost}.`,'spend','boost','180 pistões',S.pist < 180)}
      ${item('🧰 Caixa premiada','Dinheiro e pistões com três toques.','spend','box','150 pistões',S.pist < 150)}</div>`;
  },
  club() {
    return `<section class="club pad"><small>MODO SIMULAÇÃO</small><h1>Garagem Club</h1><ul><li>Vendas e “Voltar” ilimitados</li><li>Até 25 conversas no Chat</li><li>30.000 pistões e 6 fragmentos</li><li>Super Lucro dobra o lucro da venda</li><li>Pista de prêmios premium</li><li>Vendedor automático</li><li>Garagens exclusivas e desconto no CarPass</li></ul>
      ${S.club ? `<h3>✓ Você é membro</h3>${btn('seller',`Vendedor automático: ${S.seller ? 'ligado' : 'desligado'}`,'','lime')}<p>Com o jogo aberto, ele vende um carro a cada 45 segundos com pequena margem.</p>` : btn('fake','Simular adesão por R$ 12,90','club','lime')}</section>`;
  },
  colecoes(){
    const rows=(window.DEALER_COLLECTIONS||[]).filter(x=>x.enabled!==false).map(col=>{const cars=(col.vehicleIds||[]).map(byId).filter(Boolean);return '<section class="pass-hero"><small>COLEÇÃO STRADALE</small><h1>'+esc(col.name||'Coleção especial')+'</h1><p>'+esc(col.description||'')+'</p>'+(col.image?'<img class="collection-cover" src="'+esc(col.image)+'" alt="'+esc(col.name||'Coleção')+'">':'')+'<div class="pass-pills"><span>'+cars.length+' veículos</span></div></section><div class="grid">'+cars.map(c=>'<article class="card">'+photo(c)+'<div class="brand">'+esc(c.brand)+'</div><h3>'+esc(c.model)+'</h3><p>'+money(price(c))+'</p></article>').join('')+'</div>';}).join('');
    return '<h1>Coleções</h1><p>Séries especiais publicadas pela administração.</p>'+(rows||'<p>Nenhuma coleção publicada no momento.</p>');
  },
  eventos() {
    const clock=ms=>{if(ms<=0)return 'ENCERRADO';const total=Math.floor(ms/1000),h=Math.floor(total/3600),m=Math.floor(total%3600/60),s=total%60;return (h?String(h).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');};
    const live=S.ferrariEvent?'<article class="card event"><h2>🏎️ Desafio Ferrari ATIVO</h2><p>Venda Ferraris antes do encerramento. Seu placar: '+S.ferrariEvent.playerSales+' · Concorrentes: '+S.ferrariEvent.botSales+'</p><h2 class="event-clock" data-countdown="'+S.ferrariEvent.endsAt+'">'+clock(S.ferrariEvent.endsAt-Date.now())+'</h2><b>Tempo restante</b></article>':'<article class="card event"><h2>Eventos surpresa</h2><p>Próximo evento em aproximadamente '+Math.max(1,Math.ceil((S.nextEventAt-Date.now())/60000))+' minutos.</p></article>';
    const configured=(window.DEALER_EVENTS||[]).filter(ev=>ev.enabled!==false).map(ev=>{const uid=window.PLAYER_USER?.uid,serverEvent=!!ev.kind,n=serverEvent?Number(ev.progressByUid?.[uid])||0:Number(S.eventProgress[ev.id])||0,goal=Math.max(1,Number(ev.goal)||1),done=serverEvent?(ev.completedBy||[]).includes(uid):S.eventClaimed.includes(ev.id),start=Number(ev.startsAt)||0,end=Number(ev.endsAt)||0,remaining=end-Date.now(),status=done?(serverEvent?'Objetivo concluído · pontos creditados':'Prêmio recebido'):start>Date.now()?'Começa em breve':end&&remaining<=0?'Encerrado':n>=goal?'Meta concluída':'Em andamento',targets=(ev.targetVehicleIds||[]).map(id=>{const c=byId(id);return c?c.brand+' '+c.model:id;}).join(', '),rewards=[ev.rewardCash?money(ev.rewardCash):'',ev.rewardFrags?ev.rewardFrags+' fragmentos':'',ev.rewardPistons?ev.rewardPistons+' pistões':'',(ev.rewardVehicleIds||[]).map(id=>{const c=byId(id);return c?c.brand+' '+c.model:id;}).join(', '),ev.kind?(Number(ev.points||0)+' pontos de temporada'):''].filter(Boolean).join(' · ');return '<article class="card event"><h2>'+esc(ev.title||'Evento especial')+'</h2><p>'+esc(ev.description||'')+'</p><p>Marca: '+esc(ev.brand||'Todas')+(targets?' · Modelos: '+esc(targets):'')+' · Progresso '+Math.min(n,goal)+'/'+goal+'</p><div class="bar"><i style="width:'+Math.min(100,n/goal*100)+'%"></i></div><b>'+status+'</b>'+(end&&remaining>0?'<h2 class="event-clock" data-countdown="'+end+'">'+clock(remaining)+'</h2><small>Tempo restante — conclua antes do prazo!</small>':start>Date.now()?'<p>Início: '+new Date(start).toLocaleString('pt-BR')+'</p>':'')+'<p>Recompensas: '+(rewards||'A definir')+'</p></article>';}).join('');
    return live+configured+`<h1>Eventos</h1><p>O relógio é atualizado em tempo real. Complete os objetivos antes do prazo e confira os prêmios em dinheiro, pistões, fragmentos e veículos.</p><div class="grid">${Object.entries(COMPS).map(([id,e]) => `<article class="card event"><h2>${e.title}</h2><p>${e.text}</p>${standings(id).map((x,i) => `<div class="line"><span>${i + 1}º ${x[0]}<br>${x[1]} vendas</span><b>${e.prizes[i] ? money(e.prizes[i]) : ''}</b></div>`).join('')}</article>`).join('')}</div>`;
  },
  ranking() {
    const rows=[...(window.DEALER_LEADERBOARD||[])];const uid=window.PLAYER_USER?.uid||'guest-local';
    const me={uid,name:window.PLAYER_USER?.playerName||window.PLAYER_USER?.displayName||window.PLAYER_USER?.email?.split('@')[0]||'Você',dealerName:window.PLAYER_USER?.dealerName||'',elo:Number(S.elo||1000),level:playerLevel(),worth:worth(),sales:Number(S.sold||0),salesValue:Number(S.soldValue||0),bestSale:Number(S.bestSale||0),bestProfit:Number(S.best||0),stockCount:S.stock.length,tier:eloTier(Number(S.elo||1000))};
    if(!rows.some(x=>x.uid===uid))rows.push(me);
    const rankable=rows.map(x=>({...x,elo:Number(x.elo)||1000,worth:Number(x.worth)||0,sales:Number(x.sales)||0,salesValue:Number(x.salesValue)||0,bestSale:Number(x.bestSale)||0,bestProfit:Number(x.bestProfit)||0,stockCount:Number(x.stockCount)||0}));
    const sameTier=rankable.filter(x=>eloTier(x.elo)===eloTier(me.elo)).sort((a,b)=>b.elo-a.elo);
    const place=sameTier.findIndex(x=>x.uid===uid)+1;
    const metric=(key,label)=>{const list=[...rankable].sort((a,b)=>b[key]-a[key]).slice(0,10);return '<section class="card event"><h3>'+label+'</h3>'+list.map((x,i)=>'<div class="line"><span>'+ (i+1)+'º '+esc(x.dealerName||x.name||'Concessionária')+'</span><b>'+(['worth','salesValue','bestSale','bestProfit'].includes(key)?money(x[key]):x[key].toLocaleString('pt-BR'))+'</b></div>').join('')+'</section>';};
    const current=sameTier.slice(0,50).map((x,i)=>'<div class="item"><b>'+(i+1)+'º '+esc(x.dealerName||x.name||'Concessionária')+'</b><span>'+x.elo+' ELO · '+money(x.worth)+'</span></div>').join('');
    return '<h1>Ranking competitivo</h1><section class="pass-hero"><small>DIVISÃO POR ELO · '+esc(me.tier)+'</small><h1>'+(place?place+'º lugar':'Sem posição')+'</h1><p>'+me.elo+' ELO · '+sameTier.length+' concessionárias nesta divisão</p><div class="pass-pills"><span>Nível '+playerLevel()+'</span><span>'+money(me.worth)+' patrimônio</span></div></section><h2>Classificação da sua divisão</h2>'+(current||'<p>Nenhum concorrente nesta divisão ainda.</p>')+'<h2>Rankings por desempenho</h2><div class="grid">'+metric('worth','Maior patrimônio')+metric('sales','Maior número de vendas')+metric('salesValue','Maior faturamento')+metric('bestSale','Maior valor em uma venda')+metric('bestProfit','Maior lucro em uma venda')+metric('stockCount','Maior estoque de veículos')+'</div>';
  },
  wrapped() {
    const b = Object.entries(S.brands).sort((a,b) => b[1] - a[1])[0];
    return `<h1>Seu Wrapped</h1><div class="grid">${[['Vendas',S.sold],['Resultado total',money(S.profit)],['Melhor venda',money(S.best)],['Calotes',S.defaults],['Marca favorita',b ? b[0] : 'Nenhuma ainda']].map(x => `<article class="card event"><small>${x[0]}</small><h1>${x[1]}</h1></article>`).join('')}</div>`;
  },
  config() { return `<h1>Configurações</h1><p>O progresso fica salvo somente neste navegador.</p>${btn('reset','Apagar progresso')}`; }
};
function stockPanel(){
 const rows=S.stock.map(x=>{const c=byId(x.id);if(!c)return '';const value=itemValue(x,c);return '<article class="card">'+photo(c)+'<div class="brand">'+esc(c.brand)+'</div><h3>'+esc(c.model)+'</h3>'+specs(c)+'<p>Custo '+money(x.cost)+'<br>Valor atual <b>'+money(value)+'</b><br><small>'+esc(x.paint||'Original')+' · Condição +'+(x.condition||0)+'%</small></p><div class="row">'+(x.auctionOnly?btn('auctionSell','Leiloar',x.uid,'lime wide'):btn('quick','Venda rápida '+money(round(value*.96)),x.uid,'primary')+btn('detail','Preparar',x.uid,''))+'</div></article>';}).join('');
 return '<div class="row between"><div><h1>Seu estoque</h1><p>'+S.stock.length+' veículos · patrimônio '+money(worth())+'</p></div>'+btn('go','Ir ao mercado','mercado','primary')+'</div><div class="grid">'+(rows||'<article class="card"><h2>Estoque vazio</h2><p>Compre veículos no Mercado para começar.</p></article>')+'</div>';
}
function carpassPanel(){
 const premium=CARS.filter(c=>isCarPass(c)&&c.tag!=='auction');
 return '<section class="pass-hero"><small>STRADALE / EXPERIÊNCIA EXCLUSIVA</small><h1>CarPass</h1><p>Ícones automotivos, séries especiais e máquinas extraordinárias. Modelos exclusivos e condições especiais para membros.</p><div class="pass-pills"><span>🏁 Superesportivos</span><span>💎 Edições raras</span><span>⚡ Alta performance</span></div></section><div class="pass-toolbar"><div><small>COLEÇÃO PREMIUM</small><h2>'+premium.length+' veículos exclusivos</h2></div><span class="badge vip-badge">'+(S.pass?'CARPASS ATIVO':'ACESSO RESTRITO')+'</span></div><div class="pass-grid">'+premium.map(c=>{const base=price(c),special=Number(c.carpassPrice)||round(base*(c.carpassDiscount?1-c.carpassDiscount:.82)),discount=Math.max(0,Math.round((1-special/base)*100)),label=c.tag==='frag'?'💜 Resgatar · '+S.frags+'/6 fragmentos':(S.pass?'Adicionar ao estoque':'Desbloquear CarPass'),action=c.tag==='frag'?'buy':(S.pass?'buy':'pass'),disabled=c.tag==='frag'&&S.frags<6;return '<article class="pass-card">'+photo(c)+'<div class="pass-card-body"><div class="pass-kicker">'+esc(c.brand)+' · '+c.year+'</div><h2>'+esc(c.model)+'</h2><div class="pass-specs"><span><b>'+number(c.cv,0)+' cv</b><small>POTÊNCIA</small></span><span><b>'+esc(c.body)+'</b><small>CARROCERIA</small></span><span><b>'+money(base)+'</b><small>REFERÊNCIA</small></span></div><div class="pass-price">'+money(special)+'</div><div class="badge vip-badge">'+discount+'% abaixo do mercado</div>'+btn(action,label,c.id,'pass-buy',disabled)+'</div><span class="pass-rarity">'+(c.tag==='frag'?'EDIÇÃO MÍTICA':'CARPASS EXCLUSIVE')+'</span></article>';}).join('')+'</div>';
}
function detailingModal(uid){
 const x=S.stock.find(i=>i.uid===Number(uid));if(!x)return;const c=byId(x.id),base=price(c);
 modal('<div class="pad"><h2>Estética automotiva</h2><p>'+esc(c.brand+' '+c.model)+' · valor atual '+money(itemValue(x,c))+'</p><h3>Pintura e envelopamento</h3><div class="detail-colors">'+[['Original','#aeb8b4'],['Rosso Corsa','#c61e2d'],['Nero','#15191b'],['Blu Tour de France','#173c70'],['Giallo Modena','#e8c72e'],['Verde British','#174b3c'],['Prata Nurburgring','#aab2ba']].map(([n,col])=>'<button data-a="paint" data-v="'+uid+'" data-color="'+n+'" style="--paint:'+col+'">'+n+'</button>').join('')+'</div><p>Polimento profissional: '+money(round(base*.012))+' · +3% de valorização (até +20%).</p>'+btn('polish','Polir veículo',uid,'primary')+btn('close','Fechar','','')+'</div>');
}
function marketCards() {
  const list = CARS.filter(c => (!isCarPass(c)||c.tag==='frag')&&c.tag!=='auction'&&isUnlocked(c)&&name(c).toLowerCase().includes(filter.q.toLowerCase()) && (!filter.body || c.body === filter.body) && (!filter.category || (c.category || (c.body === 'SUV' ? 'SUVs' : c.body === 'Cupê' || c.body === 'Conversível' ? 'Esportivos' : c.price >= 500000 ? 'Luxo' : c.year < 1990 ? 'Clássicos' : 'Populares')) === filter.category));
  return list.sort(order[filter.sort]||order.price).map(c => {
    let label = '🛒 Comprar', off = S.cash < price(c), a = 'buy';
    if (c.tag === 'pass' && !S.pass) { label = '🔒 Liberar com CarPass'; a = 'pass'; off = false; }
    if (c.tag === 'frag') { const cost=fragmentCost(c);label = `💜 Trocar ${cost} fragmentos (${S.frags}/${cost})`; off = S.frags < cost; }
    return `<article class="card">${btn('fav',S.fav.includes(c.id) ? '❤️' : '♡',c.id,'heart')}${photo(c)}<div class="brand">${c.brand}</div><h3>${c.model}</h3>${specs(c)}<small>PREÇO DE COMPRA</small> ${trend(c)}<div class="price">${money(price(c))}</div>${btn(a,label,c.id,'primary wide',off)}</article>`;
  }).join('') || '<p>Nenhum carro encontrado.</p>';
}
function render() {
  grantVipLevelRewards();
  shell(); $('#main').innerHTML = views[page](); save();
  if (page === 'vendas') enableDrag();
  const m = $('#messages'); if (m) m.scrollTop = m.scrollHeight;
}

/* ---------- Negociação ---------- */
function openNegotiation(uid) {
  const list = S.stock.filter(x => !x.auctionOnly&&fits(S.client,byId(x.id)));
  if (!list.length) {
    const cars = CARS.filter(c => available(c) && fits(S.client,c) && price(c) <= S.cash).slice(0,6);
    return modal(`<div class="pad"><h2>Nenhum carro compatível no estoque</h2><p>${cars.length ? 'Compre um destes e continue a negociação:' : 'Você também não tem caixa para um compatível no Mercado. Dispense o cliente ou venda um carro.'}</p>${cars.map(c => btn('buyneg',`${photo(c)}<span>${name(c)}<br>${money(price(c))}</span>`,c.id,'pick')).join('')}</div>`);
  }
  const item = list.find(x => x.uid === uid) || list.find(x => x.id === S.client.target) || list[0];
  N = { uid:item.uid, price:round(itemValue(item,byId(item.id))*1.04), ipva:false, boost:false, speech:'', counter:0 };
  drawNegotiation();
}
function drawNegotiation() {
  const list=S.stock.filter(x=>!x.auctionOnly&&fits(S.client,byId(x.id))),item=S.stock.find(x=>x.uid===N.uid),c=byId(item.id),p=itemValue(item,c);
  modal(`<div class="neg"><div class="pad"><h2>${S.client.name}</h2><span class="badge ${S.client.risk ? 'down' : 'ok'}">Calote: ${S.client.risk}%</span> <span class="badge ok">Paciência ${'●'.repeat(S.client.patience)}</span>
    <div class="stock">${list.map(x => { const k = byId(x.id); return btn('choose',`${photo(k)}<span>${name(k)} ${k.id === S.client.target ? `<span class="badge ok">+${S.client.bonus}%</span>` : ''}<br><small>Custo ${money(x.cost)} · mercado ${money(price(k))}</small></span>`,x.uid,`pick ${x.uid === N.uid ? 'on' : ''}`); }).join('')}</div>
    ${N.speech ? `<div class="speech">💬 “${N.speech}” ${N.counter ? btn('counter',`Aceitar ${money(N.counter)}`,'','lime') : ''}</div>` : ''}
    <div class="offer" id="offer"></div><input id="slider" aria-label="Valor da proposta" type="range" min="${round(p * .85)}" max="${round(p * 1.4)}" step="100" value="${N.price}">
    <label class="option"><input id="ipva" type="checkbox" ${N.ipva ? 'checked' : ''} ${S.ipva ? '' : 'disabled'}><span><b>IPVA pago (${S.ipva})</b><br><small>+15 pontos na chance. Usado ao enviar a proposta.</small></span></label>
    <label class="option"><input id="boost" type="checkbox" ${N.boost ? 'checked' : ''} ${S.boost ? '' : 'disabled'}><span><b>Super Lucro (${S.boost})</b><br><small>${S.club ? 'Dobra' : 'Aumenta em 50%'} o lucro se vender.</small></span></label></div>
    <aside class="side"><small style="color:#cde4de">CHANCE DE FECHAR</small><div class="chance" id="chance"></div><div class="bar"><i id="chancebar"></i></div><p>Lucro potencial<br><b id="gain"></b></p>${btn('propose','Fazer proposta →','','lime wide')}</aside></div>`);
  updateNegotiation();
}
function updateNegotiation() {
  const item = S.stock.find(x => x.uid === N.uid), v = chance();
  $('#offer').textContent = money(N.price); $('#chance').textContent = v + '%'; $('#chancebar').style.width = v + '%'; $('#gain').textContent = money(N.price - item.cost);
}
function finishNegotiation(value) {
  if (!sell(N.uid, value, S.client.risk, S.client.special, N.boost)) return render();
  S.chats = S.chats.filter(h => S.stock.some(x => x.uid === h.uid));
  closeModal(); S.last = null; nextClient(); render();
}

/* ---------- Chat ---------- */
function reply(h, text, mine = 0) { h.messages.push([mine, text]); }
function closeChat(h) { S.chats = S.chats.filter(x => x !== h); chatId = null; }
function impatient(h, text) {
  h.patience--;
  if (h.patience <= 0) { toast(`${h.name} desistiu da negociação.`); closeChat(h); } else reply(h, text);
}
function chatSale(h, value) {
  if (sell(h.uid, value, 0, false, false)) S.chats = S.chats.filter(x => x.uid !== h.uid);
  render();
}
function parseMoney(text) {
  const m = text.toLowerCase().match(/(\d[\d.]*)(?:,(\d+))?\s*(milh(?:ão|ões|oes|ao)|mil|mi|k)?/);
  if (!m) return 0;
  // Ponto seguido de três dígitos é milhar; nos demais casos é decimal.
  const whole = /^\d{1,3}(\.\d{3})+$/.test(m[1]) ? m[1].replace(/\./g,'') : m[1];
  let n = parseFloat(m[2] ? `${whole.replace(/\./g,'')}.${m[2]}` : whole);
  if (m[3]) n *= m[3] === 'mil' || m[3] === 'k' ? 1000 : 1e6; else if (n < 1000) n *= 1000;
  return Math.round(n);
}
function chatText(text) {
  const h = S.chats.find(x => x.id === chatId); if (!h || !text.trim()) return;
  reply(h, text.trim(), 1); const n = parseMoney(text);
  if (!n) {const t=text.toLowerCase();if(/hist[oó]rico|laudo|revis|proced[eê]ncia/.test(t))reply(h,'Isso é importante para mim. Tem os comprovantes e o laudo para conferir?');else if(/garantia|document|ipva/.test(t))reply(h,'Perfeito. Se estiver tudo regular, fico mais confortável para fechar.');else if(/obrigad|ol[aá]|bom dia|boa tarde/.test(t))reply(h,'Obrigado pela atenção! Qual seria sua melhor condição?');else reply(h,'Entendi seu ponto. Qual sua melhor condição e o que está incluso?');}
  else if (n <= h.max) { toast(`${h.name}: “Fechado!”`); return chatSale(h, n); }
  else {
    h.offer = Math.max(h.offer, round(h.offer + (h.max - h.offer) * rand(.35,.7)));
    impatient(h, n > h.max * 1.2 ? `Esse valor ficou acima do que reservei. Meu limite é ${money(h.max)}. Podemos chegar a um meio-termo?` : pick([`Estamos perto. Consigo chegar a ${money(h.offer)}.`,`Se a documentação estiver em dia, consigo ${money(h.offer)}.`,`Tenho aprovação para ${money(h.offer)} e posso fechar agora.`]));
  }
  render();
}

/* ---------- Prêmios, premium e eventos ---------- */
function rewardText(r) {
  return [r.cash && money(r.cash), r.pist && `${r.pist} pistões`, r.ipva && `${r.ipva} IPVAs`, r.frags && `${r.frags} fragmentos`, r.box && 'Caixa premiada', r.car && name(byId(r.car))].filter(Boolean).join(' + ');
}
function trackModal() {
  const cell = (row, i, vip) => {
    const key = `${vip}-${i}`, done = S.claimed.includes(key), left = row[0] - S.trophies;
    const button = done ? btn('', '✓ Recebido','','wide',true) : left > 0 ? btn('',`🔒 Faltam ${left}`,'','wide',true) : vip && !S.club ? btn('club','Liberar com Club','','primary wide') : btn('claim','Coletar',key,'primary wide');
    return `<div class="card ${vip ? 'vip' : ''}"><small>${vip ? '👑 CLUB' : 'GRÁTIS'}</small><h3>${rewardText(row[vip + 1])}</h3>${button}</div>`;
  };
  modal(`<div class="challenge" style="border-radius:0;padding:28px"><small style="color:#cde4de">TEMPORADA DE 7 DIAS</small><h1>Pistas de prêmios</h1>🏆 ${S.trophies} troféus · venda normal +1 · especial +3</div><div class="pad">${TRACK.map((r,i) => `<div class="track">${cell(r,i,0)}<b>🏆<br>${r[0]}</b>${cell(r,i,1)}</div>`).join('')}</div>`);
}
function openCrate() { crate = { taps:0, level:0 }; drawCrate(); }
function drawCrate() {
  const r = RARITIES[crate.level], done = crate.taps >= 3;
  modal(`<div class="crate pad"><h2>Caixa Garagem</h2><b style="color:${r[3]}">${r[0]}</b><br><button class="${crate.taps ? 'shake' : ''}" data-a="tap" aria-label="Abrir caixa" ${done ? 'disabled' : ''}>🧰</button>${done ? `<h2>${money(r[1])} + ${r[2]} pistões</h2>${btn('collect','✓ Coletar prêmio','','primary wide')}` : `<p>Toque mais ${3 - crate.taps} vez(es)</p>`}</div>`,'small');
}
function clubModal() { modal(views.club()); }
function pix(id) {
  const cost = { club:'12,90', pass:S.club ? '8,50' : '20,00', vip:'29,90', p1000:'4,90', p5000:'14,90' }[id];
  modal(`<div class="pad"><h2>Pix simulado</h2><div class="offer">R$ ${cost}</div><p>Isto é uma demonstração. Não há cobrança, chave Pix ou coleta de dados.</p>${btn('paid','Simular pagamento aprovado',id,'primary wide')}</div>`,'small');
}
function standings(id, final = false) {
  const now = new Date(), day = (now.getHours() * 60 + now.getMinutes()) / 1440;
  const part = final ? 1 : id === 'day' ? day : ((now.getDay() + 6) % 7 + day) / 7;
  return [...COMPS[id].bots.map(b => [b[0], Math.floor(b[1] * part)]), ['Você',S.comp[id].n]].sort((a,b) => b[1] - a[1]);
}
function tickVip(){
 if(!S.vipActive)return false;const now=Date.now(),cycle=15*60000;if(now-S.vipLastClaim<cycle)return false;const elapsed=Math.min(4,Math.floor((now-S.vipLastClaim)/cycle)),level=vipLevel();
 for(let n=0;n<elapsed;n++){const count=1+Math.floor(level/3);for(let i=0;i<count;i++){const idx=S.vipPartCursor%VIP_PARTS.length;S.parts[idx]=(S.parts[idx]||0)+1;S.vipPartCursor++;}S.cash+=5000*level;S.pist+=100*level;S.frags+=Math.max(1,Math.floor(level/4));}
 S.vipLastClaim+=elapsed*cycle;toast('👑 VIP nível '+level+': recompensa recebida!');return true;
}
function recordConfiguredEventSale(vehicle){
 const brand=typeof vehicle==='string'?vehicle:vehicle&&vehicle.brand,vehicleId=typeof vehicle==='object'&&vehicle?vehicle.id:null;
 (window.DEALER_EVENTS||[]).forEach(ev=>{
  const targets=Array.isArray(ev.targetVehicleIds)?ev.targetVehicleIds:[];
  if(ev.kind||ev.enabled===false||(ev.brand&&ev.brand!==brand)||(targets.length&&!targets.includes(vehicleId)))return;
  const now=Date.now();if((ev.startsAt&&now<Number(ev.startsAt))||(ev.endsAt&&now>Number(ev.endsAt)))return;
  if(S.eventClaimed.includes(ev.id))return;
  S.eventProgress[ev.id]=(Number(S.eventProgress[ev.id])||0)+1;const goal=Math.max(1,Number(ev.goal)||1);
  if(S.eventProgress[ev.id]>=goal){S.cash+=Number(ev.rewardCash)||0;S.frags+=Number(ev.rewardFrags)||0;S.pist+=Number(ev.rewardPistons)||0;
   (ev.rewardVehicleIds||[]).forEach(id=>{const car=byId(id);if(car){addCar(id,0,{eventReward:true,auctionOnly:car.tag==='auction'});if(!S.collection.includes(id))S.collection.push(id);}});
   S.eventClaimed.push(ev.id);if(window.STRADALE_RECORD_SEASON_ACTIVITY)window.STRADALE_RECORD_SEASON_ACTIVITY('events',1);toast('🏆 Evento '+(ev.title||'especial')+' concluído! Recompensas recebidas.');
  }
 });
}
function tickEvents(){
 const now=Date.now();let changed=false;
 if(S.ferrariEvent&&now>=S.ferrariEvent.endsAt){
  const won=(S.ferrariEvent.playerSales||0)>=(S.ferrariEvent.botSales||2);
  if(won){const ids=CARS.filter(c=>c.tag==='auction').map(c=>c.id);ids.forEach(id=>{if(!S.collection.includes(id))S.collection.push(id);if(!S.stock.some(x=>x.id===id&&x.auctionOnly))addCar(id,0,{auctionOnly:true});});toast('🏆 Vitória no Desafio Ferrari! 10 modelos exclusivos chegaram à sua coleção.');}
  else toast('🏁 Desafio Ferrari encerrado. Tente novamente no próximo evento.');
  S.ferrariEvent=null;S.nextEventAt=now+rand(12,22)*60000;changed=true;
 }
 if(!S.ferrariEvent&&now>=S.nextEventAt){S.ferrariEvent={name:'Desafio Ferrari',startedAt:now,endsAt:now+8*60000,playerSales:0,botSales:int(1,3)};toast('🏎️ Evento aleatório: Desafio Ferrari! Venda Ferraris antes do encerramento.');changed=true;}
 return changed;
}
function rollover() {
  let changed = false;
  if(tickVip())changed=true;if(tickEvents())changed=true;
  const today=dateKey();
  if(S.lastBillDay!==today){
    const managers=(S.staff||[]).filter(x=>x.role==='Gerente').length, bills=Math.round(1524*(1-Math.min(.2,managers*.05))), payroll=(S.staff||[]).reduce((n,x)=>n+(Number(x.wage)||0),0), total=bills+payroll;
    S.cash-=total; S.lastBillDay=today; S.billHistory=[{day:today,bills,payroll,total},...(S.billHistory||[])].slice(0,14);
    toast('🧾 Contas do ciclo pagas: '+money(total)); changed=true;
  }
  for (const id of Object.keys(COMPS)) {
    const key = id === 'day' ? dateKey() : weekKey();
    if (S.comp[id].k === key) continue;
    const place = standings(id,true).findIndex(x => x[0] === 'Você'), prize = COMPS[id].prizes[place];
    if (prize && S.comp[id].n) { S.cash += prize; toast(`🏆 ${COMPS[id].title}: ${place + 1}º lugar, ${money(prize)}!`); }
    S.comp[id] = { k:key, n:0 }; changed = true;
  }
  if (Date.now() - S.season > WEEK) { S.season = Date.now(); S.trophies = 0; S.claimed = []; changed = true; toast('Nova temporada iniciada.'); }
  return changed;
}

/* ---------- Ações dos botões ---------- */
const act = {
  go(v) { if(v==='garagem'){page='mercado';marketTab='estoque';}else{page=v;if(v==='mercado')marketTab='mercado';}render();scrollTo(0,0); },
  marketTab(v){marketTab=v;render();},
  playerLogout(){if(window.dealerFirebase)window.dealerFirebase.auth.signOut();closeModal();toast('Sessão encerrada.');render();},
  restoreGuest(){if(!confirm('Restaurar o progresso visitante deste dispositivo? Isso substituirá o progresso atual da conta.'))return;if(window.restoreGuestProgress&&window.restoreGuestProgress()){closeModal();toast('Progresso visitante restaurado e sincronizado.');}else toast('Não foi encontrado um backup visitante.');},
  category(v) { filter.category = v; render(); },
  account(){modal('<div class="pad"><h2>Conta STRADALE</h2><p>Crie uma conta ou entre para sincronizar seu progresso entre dispositivos. Você também pode continuar como visitante.</p><form id="playerAuthForm" class="account-form"><label>E-mail<input name="email" type="email" autocomplete="email" required></label><label>Senha<input name="password" type="password" minlength="6" autocomplete="current-password" required></label><div class="row"><button name="mode" value="signin" class="primary">Entrar</button><button name="mode" value="signup" class="lime">Criar conta</button></div></form><p id="playerAuthStatus" class="muted"></p>'+(window.PLAYER_USER?'<p>Conectado como '+esc(window.PLAYER_USER.email||'jogador')+'</p><button data-a="playerLogout">Sair da conta</button>':'')+(window.HAS_GUEST_BACKUP?'<button data-a="restoreGuest">Restaurar progresso visitante deste dispositivo</button>':'')+'<button data-a="close">Fechar</button></div>');},
  close: closeModal, club: clubModal, track: trackModal,
  dismiss() { S.last = S.client; nextClient(); render(); }, accept() { openNegotiation(); },
  undo() { if (!S.last || (!S.club && !S.undo)) return; if (!S.club) S.undo--; S.client = S.last; S.last = null; render(); },
  fav(id) { S.fav = S.fav.includes(id) ? S.fav.filter(x => x !== id) : [...S.fav,id]; render(); },
  buy(id) {
    const c=byId(id);if(!c)return;
    if(c.tag==='frag'){const cost=fragmentCost(c);if(S.frags<cost)return toast('Fragmentos insuficientes.');S.frags-=cost;addCar(id,0,{fragmentPurchase:true});}
    else {const cost=isCarPass(c)?(Number(c.carpassPrice)||round(price(c)*(c.carpassDiscount?1-c.carpassDiscount:.82))):price(c);if(isCarPass(c)&&!S.pass)return;if((!isCarPass(c)&&!available(c))||S.cash<cost)return;S.cash-=cost;addCar(id,cost);}
    toast(name(c)+' entrou no estoque.');render();
  },
  buyneg(id) { const c = byId(id); if (S.cash < price(c)) return; S.cash -= price(c); const x = addCar(id,price(c)); render(); openNegotiation(x.uid); },
  choose(v) { N.uid=+v;const item=S.stock.find(x=>x.uid===N.uid);N.price=round(itemValue(item,byId(item.id))*1.04);N.counter=0;N.speech='';drawNegotiation(); },
  propose() {
    const success = Math.random() * 100 < chance();
    if (N.ipva) { S.ipva--; N.ipva = false; }
    if (success) return finishNegotiation(N.price);
    S.client.patience--;
    if (S.client.patience <= 0) { toast(`${S.client.name} encerrou a conversa.`); closeModal(); nextClient(); return render(); }
    const c = byId(S.stock.find(x => x.uid === N.uid).id);
    N.counter = Math.min(N.price, round(reference(S.client,c) * rand(.94,1)));
    N.speech = pick(['Gostei do carro, mas esse valor pesa.','Vi um parecido por menos. Vamos ajustar?','Estou perto de fechar, me ajuda no preço.']);
    save(); drawNegotiation();
  },
  counter() { finishNegotiation(N.counter); },
  quick(v) { const x=S.stock.find(i=>i.uid===+v);if(!x||x.auctionOnly)return;const margin=S.staff.some(s=>s.role==='Especialista em estética')?.98:.96,p=round(itemValue(x,byId(x.id))*margin);if(sell(x.uid,p,0,false,false)){S.chats=S.chats.filter(h=>h.uid!==x.uid);render();} },
  detail(v){detailingModal(v);},
  paint(v,color){const x=S.stock.find(i=>i.uid===Number(v));if(!x)return;const c=byId(x.id),cost=round(price(c)*.025);if(S.cash<cost)return toast('Caixa insuficiente para a pintura.');S.cash-=cost;x.paint=color||'Rosso Corsa';x.condition=Math.min(20,(x.condition||0)+2);toast('Pintura aplicada por '+money(cost)+'.');closeModal();render();},
  polish(v){const x=S.stock.find(i=>i.uid===Number(v));if(!x)return;const c=byId(x.id),cost=round(price(c)*.012);if(S.cash<cost)return toast('Caixa insuficiente para o polimento.');if((x.condition||0)>=20)return toast('Este veículo já está no acabamento máximo.');S.cash-=cost;x.condition=Math.min(20,(x.condition||0)+3);toast('Polimento concluído. +3% de valorização.');closeModal();render();},
  auctionSell(v){const x=S.stock.find(i=>i.uid===Number(v));if(!x||!x.auctionOnly)return;const c=byId(x.id),roll=Math.random(),mult=roll<.55?rand(1.1,1.8):roll<.88?rand(1.8,4):roll<.98?rand(4,8):rand(8,15),amount=round(price(c)*mult);S.stock=S.stock.filter(i=>i.uid!==x.uid);S.cash+=amount;S.profit+=amount-(x.cost||0);S.sold++;S.comp.day.n++;S.comp.week.n++;S.brands[c.brand]=(S.brands[c.brand]||0)+1;if(S.ferrariEvent&&c.brand==='Ferrari')S.ferrariEvent.playerSales=(S.ferrariEvent.playerSales||0)+1;recordConfiguredEventSale(c.brand);const rival=pick(['NinaMotors','Garagem Sul','TurboLéo','Lia Garage','V8 Collection','Prime Motors','Blackline Autos']);S.auctionHistory.unshift({model:name(c),amount,day:dateKey(),multiplier:mult,buyer:rival});S.auctionHistory=S.auctionHistory.slice(0,30);toast(rival+' venceu a disputa com '+money(amount)+' ('+Math.round(mult*100)+'% da referência).');render();},
  theme(id) { if (THEMES[id][2] && !S.club) return clubModal(); S.theme = id; render(); },
  newchat() {
    if (!S.stock.some(x=>!x.auctionOnly)) return toast('Tenha um veículo negociável no estoque primeiro.');
    if (S.chats.length >= (S.club ? 25 : 3)) return toast('Sua lista de conversas está cheia.');
    const eligible=S.stock.filter(x=>!x.auctionOnly);if(!eligible.length)return toast('Veículos de coleção só podem ser negociados em leilão.');const x=pick(eligible),c=byId(x.id),profile=int(0,2),max=round(itemValue(x,c)*rand(1.08,1.28)),offer=round(itemValue(x,c)*rand(.96,1.06));
    const openings=[`Olá! Vi o anúncio do ${name(c)}. Ainda está disponível?`,`Boa tarde! Estou procurando um ${name(c)}. Tem histórico de manutenção e laudo?`,`Oi! Acompanho esse modelo há algum tempo. Consideraria ${money(offer)} à vista?`,`Sou colecionador e gostei desse ${name(c)}. Podemos conversar sobre procedência?`];const h = { id:S.nextId++, uid:x.uid, name:pick(NAMES), profile, max, offer, patience:5, asked:false, used:[], messages:[[0,pick(openings)]] };
    S.chats.push(h); chatId = h.id; render();
  },
  openchat(v) { chatId = +v; render(); },
  ask() { const h = S.chats.find(x => x.id === chatId); h.asked = true; reply(h,'Antes de avançarmos, me conta o que é decisivo para você nessa compra.',1); reply(h,PROFILES[h.profile].hint); render(); },
  argue(id) {
    const h = S.chats.find(x => x.id === chatId); h.used.push(id); reply(h,ARGUMENTS[id][1],1);
    if (PROFILES[h.profile].likes === id) { h.max = round(h.max * 1.05); h.offer = round(h.offer * 1.04); reply(h,pick([`É exatamente esse cuidado que procuro. Consigo melhorar para ${money(h.offer)}.`,`Gostei da transparência. Se fecharmos hoje, chego a ${money(h.offer)}.`,`Isso me deixa mais seguro. Minha proposta agora é ${money(h.offer)}.`])); }
    else impatient(h,'Certo, mas isso não pesa muito na minha decisão.');
    render();
  },
  deal() { const h = S.chats.find(x => x.id === chatId); chatSale(h,h.offer); },
  fake: pix, pass() { if (!S.pass) pix('pass'); },
  vipBuy(){if(!S.vipActive)pix('vip');},
  paid(id) {
    if (id === 'club' && !S.club) { S.club = true; S.pist += 30000; S.frags += 6; }
    if (id === 'pass') S.pass = true;
    if (id === 'vip'&&!S.vipActive){S.vipActive=true;S.vipLastClaim=Date.now();S.vipRewardLevel=Number(S.vipRewardLevel)||0;}
    if (id === 'p1000') S.pist += 1000;
    if (id === 'p5000') S.pist += 5000;
    closeModal(); toast(id==='vip'?'Assinatura VIP ativada!':'Compra simulada aprovada.'); render();
  },
  spend(id) {
    const cost = { ipva:100, boost:180, box:150 }[id]; if (S.pist < cost) return;
    S.pist -= cost; if (id === 'ipva') S.ipva += 5; if (id === 'boost') S.boost += 3;
    render(); if (id === 'box') openCrate();
  },
  claim(key) {
    const [vip,i] = key.split('-').map(Number), row = TRACK[i];
    if (S.claimed.includes(key) || S.trophies < row[0] || (vip && !S.club)) return;
    const r = row[vip + 1]; S.claimed.push(key);
    ['cash','pist','ipva','frags'].forEach(k => S[k] += r[k] || 0); if (r.car) addCar(r.car,0);
    render(); if (r.box) openCrate(); else trackModal();
  },
  tap() { if (!crate || crate.taps >= 3) return; crate.taps++; if (crate.level < 3 && Math.random() < .38) crate.level++; drawCrate(); },
  collect() { if (!crate || crate.taps < 3) return; const r = RARITIES[crate.level]; S.cash += r[1]; S.pist += r[2]; closeModal(); render(); },
  seller() { S.seller = !S.seller; render(); },
  hire(role) {
    const specs={seller:['Vendedor',220],detailer:['Especialista em estética',160],manager:['Gerente',300]};
    const spec=specs[role]; if(!spec||S.staff.length>=4||S.cash<2500)return;
    S.cash-=2500; S.staff.push({id:S.nextId++,name:pick(NAMES),role:spec[0],wage:spec[1]}); toast(spec[0]+' contratado por '+money(2500)+'.'); render();
  },
  fire(index) { const x=S.staff.splice(Number(index),1)[0]; if(x)toast(x.name+' saiu da equipe.'); render(); },
  reset() { if (confirm('Apagar todo o progresso?')) { S = fresh(); newTrends(); S.client = makeClient(); chatId = null; page = 'vendas'; closeModal(); render(); } }
};

/* ---------- Entradas do usuário ---------- */
document.addEventListener('click', e => {
  if (e.target.id === 'modal' && !crate) return closeModal();
  const b = e.target.closest('[data-a]');
  if (b && !b.disabled && act[b.dataset.a]) act[b.dataset.a](b.dataset.v,b.dataset.color);
});
document.addEventListener('input', e => {
  if(e.target.closest('#inGameSiteForm')){const f=document.querySelector('#inGameSiteForm'),v=Object.fromEntries(new FormData(f).entries()),p=document.querySelector('#inGameSitePreview');if(p){p.style.setProperty('--accent',v.accent||'#dce63e');p.style.backgroundImage=v.bannerImage?'linear-gradient(110deg,#09231be8,#1d483a80),url('+JSON.stringify(v.bannerImage)+')':'linear-gradient(120deg,#0b211b,#163b31)';p.innerHTML='<h1>'+esc(v.bannerTitle||'Sua vitrine')+'</h1><p>'+esc(v.bannerText||'')+'</p><b>'+esc(v.announcement||'')+'</b>';}}
  if (e.target.id === 'slider') { N.price = +e.target.value; updateNegotiation(); }
  if (e.target.id === 'search') { filter.q = e.target.value; $('#cars').innerHTML = marketCards(); }
});
document.addEventListener('change', e => {
  const { id, value, checked } = e.target;
  if (id === 'ipva' || id === 'boost') { N[id] = checked; updateNegotiation(); }
  if (id === 'body' || id === 'sort') { filter[id] = value; $('#cars').innerHTML = marketCards(); }
});
document.addEventListener('submit', async e => {
  if (e.target.id === 'chatform') { e.preventDefault(); chatText(e.target.elements.text.value); }
  if (e.target.id === 'inGameSiteForm') { e.preventDefault(); if(!window.PLAYER_USER||window.PLAYER_USER.uid!=='x30qwCumZybB9E2C2TMyocohrOA2')return toast('Acesso administrativo necessário.'); const site=Object.fromEntries(new FormData(e.target).entries()); try{await window.dealerFirebase.db.collection('public').doc('game').set({site,updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});window.DEALER_SITE=site;toast('Vitrine publicada com sucesso.');render();}catch(err){toast('Falha ao publicar: '+err.message);} }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !crate) return closeModal();
  if (page !== 'vendas' || $('#modal').innerHTML || e.repeat) return;
  if (e.key === 'ArrowLeft') act.dismiss();
  if (e.key === 'ArrowRight') act.accept();
});
function enableDrag() {
  const el = $('#client'); let start = null, dx = 0;
  el.onpointerdown = e => { if (!e.target.closest('button,a')) { start = e.clientX; dx = 0; el.setPointerCapture(e.pointerId); } };
  el.onpointermove = e => { if (start !== null) { dx = e.clientX - start; el.style.transform = `translateX(${dx}px) rotate(${dx / 35}deg)`; } };
  el.onpointerup = () => { if (start === null) return; start = null; el.style.transform = ''; if (dx > 110) act.accept(); else if (dx < -110) act.dismiss(); };
  el.onpointercancel = () => { start = null; el.style.transform = ''; };
}

/* ---------- Início e relógio ---------- */
if (!Object.keys(S.trends).length) newTrends();
if (!S.client) S.client = makeClient();
rollover(); render();
setInterval(() => { if (rollover()) { save(); if (!$('#modal').innerHTML && page !== 'chat') render(); } if(page==='eventos'&&!$('#modal').innerHTML)document.querySelectorAll('[data-countdown]').forEach(el=>{const ms=Number(el.dataset.countdown)-Date.now();if(ms<=0){el.textContent='ENCERRADO';return;}const t=Math.floor(ms/1000),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;el.textContent=(h?String(h).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');}); }, 1000);
setInterval(() => {
  if (!S.club || !S.seller || !S.stock.some(x=>!x.auctionOnly) || $('#modal').innerHTML || page === 'chat') return;
  const x = pick(S.stock.filter(x=>!x.auctionOnly));
  if (sell(x.uid, round(itemValue(x,byId(x.id)) * rand(1.01,1.06)),0,false,false)) { S.chats = S.chats.filter(h => h.uid !== x.uid); render(); }
}, 45000);

// Exposto para a camada de sincronização global.
window.render = render;
