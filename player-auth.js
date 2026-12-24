/* Optional player accounts: local guest progress remains available. */
(() => {
  const cloud=window.dealerFirebase;
  if(!cloud)return;
  let saveTimer=null, latestState=null, loading=false;
  window.PLAYER_USER=null;
  window.HAS_GUEST_BACKUP=false;
  window.restoreGuestProgress=()=>{try{const raw=localStorage.getItem('stradale-guest-backup');if(!raw)return false;window.S={...window.S,...JSON.parse(raw)};localStorage.removeItem('stradale-guest-backup');window.HAS_GUEST_BACKUP=false;if(typeof window.render==='function')window.render();return true;}catch(e){console.warn('Falha ao restaurar o progresso visitante.',e);return false;}};
  window.playerCloudSave=(state)=>{
    latestState=state;
    const user=window.PLAYER_USER;
    if(!user||loading)return;
    clearTimeout(saveTimer);
    saveTimer=setTimeout(async()=>{
      try{
        await cloud.db.collection('players').doc(user.uid).set({
          email:user.email||null,
          state:latestState,
          updatedAt:firebase.firestore.FieldValue.serverTimestamp()
        },{merge:true});
        const elo=Number(latestState.elo||1000),profit=Math.max(0,Number(latestState.profit||0)),sold=Math.max(0,Number(latestState.sold||0)),level=Math.max(1,Math.min(30,[0,50000,150000,350000,700000,1200000,2000000,3500000,6000000,10000000,18000000,30000000,50000000,80000000,120000000,180000000,260000000,360000000,500000000,700000000,950000000,1300000000,1800000000,2500000000,3500000000,5000000000,7000000000,10000000000,15000000000,22000000000,32000000000].filter(x=>profit+sold*2500>=x).length));
        await cloud.db.collection('leaderboard').doc(user.uid).set({uid:user.uid,name:user.displayName||user.email?.split('@')[0]||'Concessionária',elo,level,worth:Math.max(0,Number(latestState.cash||0))+((latestState.stock||[]).length*10000),tier:elo>=2400?'Lendário':elo>=2100?'Diamante':elo>=1800?'Platina':elo>=1500?'Ouro':elo>=1200?'Prata':'Bronze',updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
      }catch(e){
        console.warn('Não foi possível sincronizar o progresso da conta.',e);
        const status=document.querySelector('#playerAuthStatus');
        if(status)status.textContent='Não foi possível sincronizar agora. Seu progresso local continua salvo.';
      }
    },900);
  };
  cloud.auth.onAuthStateChanged(async user=>{
    window.PLAYER_USER=user||null;
    if(!user){if(typeof window.render==='function')window.render();return;}
    loading=true;
    try{
      const ref=cloud.db.collection('players').doc(user.uid),snap=await ref.get();
      if(snap.exists&&snap.data().state){
        try{const local=localStorage.getItem('garagem44-v1');if(local){localStorage.setItem('stradale-guest-backup',JSON.stringify(window.S));window.HAS_GUEST_BACKUP=true;}}catch(e){}
        window.S={...window.S,...snap.data().state};
        const status=document.querySelector('#playerAuthStatus');
        if(status)status.textContent='Progresso da nuvem carregado.';
      }else{
        await ref.set({email:user.email||null,state:window.S,updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
      }
    }catch(e){console.warn('Falha ao carregar progresso da conta.',e);}
    loading=false;
    try{const lb=await cloud.db.collection('leaderboard').orderBy('elo','desc').limit(50).get();window.DEALER_LEADERBOARD=lb.docs.map(d=>d.data());}catch(e){console.warn('Ranking global indisponível.',e);}
    if(typeof window.render==='function')window.render();
  });
  document.addEventListener('submit',async e=>{
    if(e.target.id!=='playerAuthForm')return;
    e.preventDefault();
    const form=e.target,values=new FormData(form),email=String(values.get('email')||'').trim(),password=String(values.get('password')||''),mode=e.submitter?.value||'signin';
    const status=document.querySelector('#playerAuthStatus');
    if(status)status.textContent='Conectando…';
    try{
      if(mode==='signup')await cloud.auth.createUserWithEmailAndPassword(email,password);
      else await cloud.auth.signInWithEmailAndPassword(email,password);
      if(status)status.textContent='Conta conectada. Sincronizando progresso…';
      setTimeout(()=>{const modal=document.querySelector('#modal');if(modal)modal.innerHTML='';},500);
    }catch(err){if(status)status.textContent=err.message||'Não foi possível entrar.';}
  });
})();