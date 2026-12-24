/* STRADALE: mandatory Firebase Authentication + per-account Firestore persistence. */
(() => {
 const cloud=window.dealerFirebase,gate=document.getElementById('authGate'),app=document.getElementById('gameApp');
 const flow=document.getElementById('introFlow'),authScreen=document.getElementById('authScreen'),loadingScreen=document.getElementById('authLoading'),statusNode=document.getElementById('playerAuthStatus');
 const INTRO_KEY='stradale-intro-seen-v1';let saveTimer=null,pendingState=null,saveQueue=Promise.resolve(),loading=false,activeUid=null,cloudRevision=0,cloudConflict=false,unsubscribePlayer=null,introIndex=0,authMode='signup',pendingSignupName=null;
 window.PLAYER_USER=null;window.HAS_GUEST_BACKUP=false;window.PLAYER_CLOUD_STATUS='offline';
 const cloneState=state=>JSON.parse(JSON.stringify(state||{}));
 const hasSeenIntro=()=>{try{return localStorage.getItem(INTRO_KEY)==='1';}catch(_){return false;}};
 const markIntroSeen=()=>{try{localStorage.setItem(INTRO_KEY,'1');}catch(_){} };
 function showEntryScreen(){if(hasSeenIntro())showAuth();else showIntro();}
 const setStatus=message=>{if(statusNode)statusNode.textContent=message;window.PLAYER_CLOUD_STATUS=message;};
 function showIntro(){if(gate)gate.hidden=false;if(app)app.hidden=true;if(flow)flow.hidden=false;if(authScreen)authScreen.hidden=true;if(loadingScreen)loadingScreen.hidden=true;
  document.querySelectorAll('[data-intro-slide]').forEach((s,i)=>{s.hidden=i!==introIndex;s.classList.toggle('active',i===introIndex);});
  const c=document.getElementById('introCounter');if(c)c.textContent=String(introIndex+1).padStart(2,'0')+' / 04';
  document.querySelectorAll('.intro-dots i').forEach((d,i)=>d.classList.toggle('active',i===introIndex));
  const b=document.getElementById('introBack');if(b)b.hidden=introIndex===0;const n=document.getElementById('introNext');if(n)n.innerHTML=introIndex===3?'Criar minha conta <span>→</span>':'Continuar <span>→</span>';
 }
 function showAuth(){if(gate)gate.hidden=false;if(app)app.hidden=true;if(flow)flow.hidden=true;if(authScreen)authScreen.hidden=false;if(loadingScreen)loadingScreen.hidden=true;setAuthMode(authMode);}
 function showLoading(message){if(gate)gate.hidden=false;if(app)app.hidden=true;if(flow)flow.hidden=true;if(authScreen)authScreen.hidden=true;if(loadingScreen)loadingScreen.hidden=false;const n=document.getElementById('authLoadingText');if(n)n.textContent=message||'Verificando sua sessão segura…';}
 function showGame(){if(gate)gate.hidden=true;if(app)app.hidden=false;const submit=document.getElementById('authSubmit');if(submit){submit.disabled=false;submit.innerHTML=authMode==='signup'?'Criar minha conta <span>→</span>':'Entrar na STRADALE <span>→</span>';}}
 function setAuthMode(mode){authMode=mode==='signin'?'signin':'signup';const signup=authMode==='signup';
  document.querySelectorAll('[data-auth-mode]').forEach(b=>b.classList.toggle('active',b.dataset.authMode===authMode));
  document.querySelectorAll('.signup-only').forEach(label=>{label.hidden=!signup;const input=label.querySelector('input');if(input)input.required=signup;});
  const title=document.getElementById('authTitle'),sub=document.getElementById('authSubtitle'),submit=document.getElementById('authSubmit'),pw=document.querySelector('#playerAuthForm [name="password"]');
  if(title)title.textContent=signup?'Crie sua conta.':'Bem-vindo de volta.';
  if(sub)sub.textContent=signup?'Seu progresso será salvo na nuvem e ficará disponível quando você voltar.':'Entre para continuar de onde parou. Seu progresso está esperando.';
  if(submit){submit.value=authMode;submit.innerHTML=signup?'Criar minha conta <span>→</span>':'Entrar na STRADALE <span>→</span>';}
  if(pw)pw.autocomplete=signup?'new-password':'current-password';
  setStatus(signup?'Ao continuar, você concorda em jogar seguindo as regras da STRADALE.':'Use o e-mail e a senha cadastrados na STRADALE.');
 }
 function failClosed(message){loading=false;showAuth();const submit=document.getElementById('authSubmit');if(submit){submit.disabled=false;submit.innerHTML=authMode==='signup'?'Criar minha conta <span>→</span>':'Entrar na STRADALE <span>→</span>';}setStatus(message||'Não foi possível validar sua conta e carregar seu progresso. Tente novamente.');}
 document.getElementById('introNext')?.addEventListener('click',()=>{if(introIndex<3){introIndex++;showIntro();}else{markIntroSeen();showAuth();}});
 document.getElementById('introBack')?.addEventListener('click',()=>{introIndex=Math.max(0,introIndex-1);showIntro();});
 document.getElementById('introSkip')?.addEventListener('click',()=>{markIntroSeen();showAuth();});
 document.getElementById('authBackToIntro')?.addEventListener('click',()=>{introIndex=0;showIntro();});
 document.querySelectorAll('[data-auth-mode]').forEach(b=>b.addEventListener('click',()=>setAuthMode(b.dataset.authMode)));
 async function ensurePlayerProfile(user,requestedName){
  const ref=cloud.db.collection('playerProfiles').doc(user.uid);
  const fallback=(user.displayName||(user.email||'').split('@')[0]||'Jogador').trim().slice(0,24);
  const snap=await ref.get(),existing=snap.exists?(snap.data()||{}):{};
  const name=(requestedName||existing.playerName||fallback).trim().slice(0,24);
  const payload={uid:user.uid,playerName:name,dealerName:existing.dealerName||(name+' Motors'),logoUrl:existing.logoUrl||'',updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
  if(!snap.exists)payload.createdAt=firebase.firestore.FieldValue.serverTimestamp();
  await ref.set(payload,{merge:true});
 }
 async function writeProgress(uid,state){
  const snapshot=cloneState(state),playerRef=cloud.db.collection('players').doc(uid);let nextRevision=cloudRevision;
  await cloud.db.runTransaction(async tx=>{const current=await tx.get(playerRef),remote= current.exists?Number(current.data().revision||0):0;
   if(remote!==cloudRevision){cloudConflict=true;throw new Error('CONFLICT: existe um progresso mais recente salvo em outro dispositivo. Recarregue a página antes de continuar.');}
   nextRevision=remote+1;tx.set(playerRef,{uid,email:window.PLAYER_USER&&window.PLAYER_USER.email||null,state:snapshot,schemaVersion:4,revision:nextRevision,updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
  });cloudRevision=nextRevision;
  const profileSnap=await cloud.db.collection('playerProfiles').doc(uid).get(),profile=profileSnap.exists?profileSnap.data()||{}:{};
  const elo=Math.max(600,Number(snapshot.elo||1000)),profit=Math.max(0,Number(snapshot.profit||0)),inventory=Array.isArray(snapshot.stock)?snapshot.stock:[],worth=Math.max(0,Number(snapshot.cash||0))+inventory.reduce((s,x)=>s+Math.max(0,Number(x.cost||0)),0),sold=Math.max(0,Number(snapshot.sold||0));
  const thresholds=[0,50000,150000,350000,700000,1200000,2000000,3500000,6000000,10000000,18000000,30000000,50000000,80000000,120000000,180000000,260000000,360000000,500000000,700000000,950000000,1300000000,1800000000,2500000000,3500000000,5000000000,7000000000,10000000000,15000000000,22000000000,32000000000];
  const division=elo>=2400?'Global · Mundo':elo>=2100?'Diamante · Continente':elo>=1800?'Platina · País':elo>=1500?'Ouro · Estado':elo>=1200?'Prata · Cidade':'Bronze · Bairro';
  try{await cloud.db.collection('leaderboard').doc(uid).set({uid,name:profile.playerName||'Concessionária',playerName:profile.playerName||'',dealerName:profile.dealerName||'',logoUrl:profile.logoUrl||'',allianceId:profile.allianceId||null,elo,division,level:Math.max(1,Math.min(30,thresholds.filter(x=>profit+sold*2500>=x).length)),worth,salesValue:Math.max(0,Number(snapshot.soldValue||0)),sales:sold,bestSale:Math.max(0,Number(snapshot.bestSale||0)),bestProfit:Math.max(0,Number(snapshot.best||0)),stockCount:inventory.length,updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});}catch(error){console.warn('Ranking indisponível; entrada no jogo não será bloqueada.',error);}
 }
 function flushSave(){clearTimeout(saveTimer);if(!activeUid||loading||!pendingState)return saveQueue;const uid=activeUid,state=pendingState;pendingState=null;
  saveQueue=saveQueue.catch(()=>{}).then(async()=>{if(activeUid!==uid)return;try{await writeProgress(uid,state);setStatus('☁️ Progresso salvo na nuvem.');}
   catch(e){console.error('Falha ao salvar o progresso na nuvem.',e);if(activeUid===uid)pendingState=state;setStatus(cloudConflict?'⚠️ Há uma versão mais recente em outro dispositivo. Recarregue a página.':'⚠️ Falha ao salvar na nuvem. Verifique sua conexão.');if(!cloudConflict&&navigator.onLine)setTimeout(flushSave,5000);}
  });return saveQueue;
 }
 window.playerCloudFlush=async()=>{if(cloudConflict)throw new Error('Sincronização em conflito. Recarregue a página antes de operar.');await flushSave();if(cloudConflict)throw new Error('Sincronização em conflito. Recarregue a página antes de operar.');};
 window.playerCloudReload=async()=>{if(!activeUid)return false;const snap=await cloud.db.collection('players').doc(activeUid).get();if(!snap.exists||!snap.data().state)return false;cloudRevision=Number(snap.data().revision||0);pendingState=null;cloudConflict=false;window.S={...window.S,...snap.data().state};return true;};
 window.playerCloudSave=state=>{if(!activeUid||loading)return;try{pendingState=cloneState(state);}catch(e){console.warn('Estado não pôde ser preparado.',e);return;}clearTimeout(saveTimer);saveTimer=setTimeout(flushSave,700);};
 window.addEventListener('online',()=>{if(pendingState&&!cloudConflict)flushSave();});setInterval(()=>{if(pendingState&&activeUid&&!cloudConflict)flushSave();},15000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushSave();});window.addEventListener('pagehide',()=>{flushSave();});
 if(!cloud||!cloud.auth||!cloud.db){showLoading('O serviço de autenticação está indisponível.');setStatus('Falha ao conectar ao Firebase. Atualize a página ou tente novamente mais tarde.');return;}
 async function withTimeout(promise,ms,stage){
  let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>{const e=new Error('Tempo esgotado ao '+stage+'. Verifique as regras e a conexão do Firestore.');e.code='stradale/timeout';reject(e);},ms);})]);}finally{clearTimeout(timer);}
 }
 const bootstrapTasks=new Map();
 function bootstrapUser(user){
  if(!user)return Promise.resolve(false);
  if(bootstrapTasks.has(user.uid))return bootstrapTasks.get(user.uid);
  const task=(async()=>{
   loading=true;activeUid=user.uid;window.PLAYER_USER=user;showLoading('Preparando sua concessionária…');setStatus('☁️ Preparando seu perfil…');
   try{
    await withTimeout(ensurePlayerProfile(user,pendingSignupName||undefined),12000,'criar ou carregar o perfil');pendingSignupName=null;
    if(activeUid!==user.uid)return false;
    setStatus('☁️ Carregando seu progresso…');
    const ref=cloud.db.collection('players').doc(user.uid);
    const snap=await withTimeout(ref.get(),12000,'ler o progresso');
    if(activeUid!==user.uid)return false;
    if(snap.exists&&snap.data().state){
     cloudRevision=Number(snap.data().revision||0);window.S={...window.S,...snap.data().state};
    }else{
     window.S=typeof window.createFreshPlayerState==='function'?window.createFreshPlayerState():window.S;
     cloudRevision=1;
     await withTimeout(ref.set({uid:user.uid,email:user.email||null,state:cloneState(window.S),schemaVersion:4,revision:cloudRevision,updatedAt:firebase.firestore.FieldValue.serverTimestamp()}),12000,'criar o primeiro salvamento');
    }
    
    setStatus('☁️ Carregando recursos da concessionária…');
    try{const lb=await withTimeout(cloud.db.collection('leaderboard').orderBy('elo','desc').limit(50).get(),7000,'consultar o ranking');window.DEALER_LEADERBOARD=lb.docs.map(d=>d.data());}
    catch(error){console.warn('Ranking indisponível durante o login; seguindo sem ele.',error);window.DEALER_LEADERBOARD=[];}
    if(activeUid!==user.uid)return false;
    loading=false;markIntroSeen();showGame();if(typeof window.render==='function')window.render();setStatus('☁️ Conta conectada. Seu progresso está salvo na nuvem.');
    unsubscribePlayer=ref.onSnapshot(remote=>{
     if(!remote.exists||activeUid!==user.uid)return;
     const data=remote.data()||{},revision=Number(data.revision||0);
     if(pendingState&&revision!==cloudRevision){cloudConflict=true;setStatus('⚠️ O servidor atualizou seu progresso em outra operação. Recarregue para sincronizar.');return;}
     cloudRevision=revision;
     if(data.state&&!pendingState){window.S={...window.S,...data.state};if(typeof window.render==='function')window.render();}
    },error=>console.warn('Sincronização em tempo real indisponível.',error));
    return true;
   }catch(error){
    console.error('Falha ao inicializar a conta STRADALE:',error);
    failClosed('Não foi possível preparar sua concessionária. '+(error.message||'Tente novamente.'));
    throw error;
   }
  })();
  bootstrapTasks.set(user.uid,task);
  task.finally(()=>{if(bootstrapTasks.get(user.uid)===task)bootstrapTasks.delete(user.uid);}).catch(()=>{});
  return task;
 }
 const authReady=cloud.auth.setPersistence(firebase.auth.Auth.Persistence.NONE).then(async()=>{
  // A STRADALE starts disconnected on every page load. NONE keeps the authenticated
  // session in memory only; an old browser-persisted session is explicitly cleared.
  if(cloud.auth.currentUser)await cloud.auth.signOut();
  cloud.auth.onAuthStateChanged(user=>{
   clearTimeout(saveTimer);if(unsubscribePlayer){unsubscribePlayer();unsubscribePlayer=null;}
   pendingState=null;cloudRevision=0;cloudConflict=false;
   if(!user){
    activeUid=null;window.PLAYER_USER=null;loading=false;
    window.S=typeof window.createFreshPlayerState==='function'?window.createFreshPlayerState():window.S;
    showEntryScreen();return;
   }
   activeUid=user.uid;window.PLAYER_USER=user;
   bootstrapUser(user).catch(()=>{});
  },error=>{console.error('Falha no estado de autenticação Firebase.',error);failClosed('Não foi possível verificar sua sessão. Recarregue a página para tentar novamente.');});
  return true;
 }).catch(error=>{
  console.error('Não foi possível configurar sessão temporária do Firebase Auth.',error);
  failClosed('Não foi possível preparar o acesso seguro. Verifique a conexão e tente novamente.');
  return false;
 });
 const authForm=document.getElementById('playerAuthForm');
 if(authForm)authForm.addEventListener('submit',async function handlePlayerAuthSubmit(event){
  if(!event||typeof event.preventDefault!=='function')return;
  event.preventDefault();
  const form=event.currentTarget;
  if(!form||form.id!=='playerAuthForm')return;
  const values=new FormData(form),email=String(values.get('email')||'').trim().toLowerCase(),password=String(values.get('password')||''),playerName=String(values.get('playerName')||'').trim().replace(/\s+/g,' ').slice(0,24),confirmPassword=String(values.get('confirmPassword')||''),mode=authMode;
  if(!email||!password)return setStatus('Informe seu e-mail e sua senha.');
  if(mode==='signup'&&playerName.length<2)return setStatus('Escolha um nome de jogador com pelo menos 2 caracteres.');
  if(mode==='signup'&&password!==confirmPassword)return setStatus('As senhas não coincidem.');
  if(mode==='signup'&&password.length<6)return setStatus('A senha precisa ter pelo menos 6 caracteres.');
  const submit=document.getElementById('authSubmit');if(submit){submit.disabled=true;submit.textContent=mode==='signup'?'Criando sua conta…':'Entrando…';}setStatus('Conectando ao Firebase Authentication…');
  try{if(!await authReady)throw new Error('O serviço de autenticação ainda não está pronto. Atualize a página e tente novamente.');if(mode==='signup'){pendingSignupName=playerName;const credential=await cloud.auth.createUserWithEmailAndPassword(email,password);await credential.user.updateProfile({displayName:playerName});await bootstrapUser(credential.user);}else{const credential=await cloud.auth.signInWithEmailAndPassword(email,password);await bootstrapUser(credential.user);}setStatus('☁️ Conta conectada. Seu progresso está salvo na nuvem.');}
  catch(e){pendingSignupName=null;if(cloud.auth.currentUser)await cloud.auth.signOut().catch(()=>{});const messages={'auth/email-already-in-use':'Este e-mail já possui uma conta. Entre em vez de criar outra.','auth/invalid-email':'O endereço de e-mail não é válido.','auth/operation-not-allowed':'O provedor E-mail/senha não está habilitado no Firebase Authentication.','auth/user-not-found':'E-mail ou senha incorretos.','auth/wrong-password':'E-mail ou senha incorretos.','auth/weak-password':'A senha é muito fraca. Use pelo menos 6 caracteres.','auth/invalid-credential':'E-mail ou senha incorretos.','auth/user-disabled':'Esta conta foi desativada.','auth/too-many-requests':'Muitas tentativas. Aguarde um pouco e tente novamente.','auth/network-request-failed':'Falha de conexão. Verifique sua internet.','permission-denied':'O Firebase bloqueou o acesso ao Firestore. Publique as regras atualizadas do arquivo firestore.rules no projeto dealer-game-dc61a e tente novamente.','firestore/permission-denied':'O Firebase bloqueou o acesso ao Firestore. Publique as regras atualizadas do arquivo firestore.rules no projeto dealer-game-dc61a e tente novamente.'};setStatus(messages[e.code]||e.message||'Não foi possível autenticar sua conta.');if(submit){submit.disabled=false;submit.innerHTML=mode==='signup'?'Criar minha conta <span>→</span>':'Entrar na STRADALE <span>→</span>';}}
 });
 window.STRADALE_AUTH={
  getUser:()=>window.PLAYER_USER,
  logout:async()=>{try{await window.playerCloudFlush?.();}catch(error){console.warn('Falha ao concluir salvamento antes de sair:',error);}return cloud.auth.signOut();},
  showLogin:()=>showAuth(),
  showIntro:()=>{introIndex=0;showIntro();}
 };
 showEntryScreen();
})();