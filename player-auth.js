/* STRADALE cloud persistence: authenticated progress is stored in Firestore. */
(() => {
  const cloud = window.dealerFirebase;
  if (!cloud) {
    console.error('Firebase não inicializado; o progresso permanece apenas local.');
    return;
  }

  const SAVE_KEY = 'garagem44-v1';
  let saveTimer = null;
  let pendingState = null;
  let saveQueue = Promise.resolve();
  let loading = false;
  let activeUid = null;
  let lastSavedAt = 0;
  let cloudRevision = 0;
  let cloudConflict = false;
  let unsubscribePlayer = null;

  window.PLAYER_USER = null;
  window.HAS_GUEST_BACKUP = false;
  window.PLAYER_CLOUD_STATUS = 'offline';

  const setStatus = message => {
    const el = document.querySelector('#playerAuthStatus');
    if (el) el.textContent = message;
    window.PLAYER_CLOUD_STATUS = message;
  };
  const cloneState = state => JSON.parse(JSON.stringify(state || {}));

  window.restoreGuestProgress = () => {
    try {
      const raw = localStorage.getItem('stradale-guest-backup');
      if (!raw) return false;
      window.S = { ...window.S, ...JSON.parse(raw) };
      localStorage.removeItem('stradale-guest-backup');
      window.HAS_GUEST_BACKUP = false;
      if (typeof window.render === 'function') window.render();
      return true;
    } catch (e) {
      console.warn('Falha ao restaurar o progresso visitante.', e);
      return false;
    }
  };

  async function writeProgress(uid, state) {
    const snapshot = cloneState(state);
    const playerRef = cloud.db.collection('players').doc(uid);
    const user = window.PLAYER_USER;
    let nextRevision = cloudRevision;
    await cloud.db.runTransaction(async tx => {
      const current = await tx.get(playerRef);
      const remoteRevision = current.exists ? Number(current.data().revision || 0) : 0;
      if (remoteRevision !== cloudRevision) {
        cloudConflict = true;
        throw new Error('CONFLICT: existe um progresso mais recente salvo em outro dispositivo. Recarregue a página antes de continuar para evitar sobrescrever dados.');
      }
      nextRevision = remoteRevision + 1;
      tx.set(playerRef, {
        uid,
        email: user && user.email || null,
        state: snapshot,
        schemaVersion: 3,
        revision: nextRevision,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    });
    cloudRevision = nextRevision;

    // Mantém o ranking derivado do mesmo snapshot salvo, sem atrasar o save principal.
    let playerProfile = {};
    try {
      const profileSnap = await cloud.db.collection('playerProfiles').doc(uid).get();
      if (profileSnap.exists) playerProfile = profileSnap.data() || {};
    } catch (e) { console.warn('Perfil não pôde ser carregado para o ranking.', e); }
    const elo = Math.max(600, Number(snapshot.elo || 1000));
    const profit = Math.max(0, Number(snapshot.profit || 0));
    const inventory = Array.isArray(snapshot.stock) ? snapshot.stock : [];
    const stockValue = inventory.reduce((sum, item) => sum + Math.max(0, Number(item.cost || 0)), 0);
    const worth = Math.max(0, Number(snapshot.cash || 0)) + stockValue;
    const division = elo >= 2400 ? 'Global · Mundo' : elo >= 2100 ? 'Diamante · Continente' : elo >= 1800 ? 'Platina · País' : elo >= 1500 ? 'Ouro · Estado' : elo >= 1200 ? 'Prata · Cidade' : 'Bronze · Bairro';
    const sold = Math.max(0, Number(snapshot.sold || 0));
    const thresholds = [0,50000,150000,350000,700000,1200000,2000000,3500000,6000000,10000000,18000000,30000000,50000000,80000000,120000000,180000000,260000000,360000000,500000000,700000000,950000000,1300000000,1800000000,2500000000,3500000000,5000000000,7000000000,10000000000,15000000000,22000000000,32000000000];
    const level = Math.max(1, Math.min(30, thresholds.filter(x => profit + sold * 2500 >= x).length));
    await cloud.db.collection('leaderboard').doc(uid).set({
      uid,
      name: playerProfile.playerName || (user && (user.displayName || (user.email || '').split('@')[0])) || 'Concessionária',
      playerName: playerProfile.playerName || '',
      dealerName: playerProfile.dealerName || '',
      logoUrl: playerProfile.logoUrl || '',
      allianceId: playerProfile.allianceId || null,
      elo, division, level, worth,
      salesValue: Math.max(0, Number(snapshot.soldValue || 0)),
      sales: sold,
      bestSale: Math.max(0, Number(snapshot.bestSale || 0)),
      bestProfit: Math.max(0, Number(snapshot.best || 0)),
      stockCount: inventory.length,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    lastSavedAt = Date.now();
  }

  function flushSave() {
    clearTimeout(saveTimer);
    if (!activeUid || loading || !pendingState) return saveQueue;
    const uid = activeUid;
    const state = pendingState;
    pendingState = null;
    saveQueue = saveQueue.catch(() => {}).then(async () => {
      if (activeUid !== uid) return;
      try {
        await writeProgress(uid, state);
        setStatus('☁️ Progresso salvo na nuvem.');
      } catch (e) {
        console.error('Falha ao salvar o progresso na nuvem.', e);
        // Retém o snapshot para uma nova tentativa, sem perder o save local.
        if (activeUid === uid) pendingState = state;
        setStatus(cloudConflict
          ? '⚠️ Conflito de sincronização: há progresso mais recente em outro dispositivo. Recarregue a página para carregar a versão da nuvem.'
          : '⚠️ Não foi possível salvar na nuvem. O progresso continua salvo neste navegador; tente novamente.');
        if (!cloudConflict && navigator.onLine) setTimeout(flushSave, 5000);
      }
    });
    return saveQueue;
  }

  window.playerCloudFlush = async () => { if (cloudConflict) throw new Error('Sincronização em conflito. Recarregue a página antes de operar.'); await flushSave(); if (cloudConflict) throw new Error('Sincronização em conflito. Recarregue a página antes de operar.'); };
  window.playerCloudReload = async () => {
    if (!activeUid) return false;
    const snap = await cloud.db.collection('players').doc(activeUid).get();
    if (!snap.exists || !snap.data().state) return false;
    cloudRevision = Number(snap.data().revision || 0);
    pendingState = null;
    cloudConflict = false;
    window.S = { ...window.S, ...snap.data().state };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(window.S)); } catch (e) {}
    return true;
  };

  window.playerCloudSave = state => {
    if (!activeUid || loading) return;
    try { pendingState = cloneState(state); }
    catch (e) { console.warn('Estado não pôde ser preparado para sincronização.', e); return; }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, 700);
  };

  // Tenta concluir uma gravação quando o jogador troca de aba ou fecha a página.
  window.addEventListener('online', () => { if (pendingState && !cloudConflict) flushSave(); });
  setInterval(() => { if (pendingState && activeUid && !cloudConflict) flushSave(); }, 15000);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSave();
  });
  window.addEventListener('pagehide', () => { flushSave(); });

  cloud.auth.onAuthStateChanged(async user => {
    clearTimeout(saveTimer);
    if (unsubscribePlayer) { unsubscribePlayer(); unsubscribePlayer = null; }
    activeUid = user ? user.uid : null;
    window.PLAYER_USER = user || null;
    pendingState = null;
    cloudRevision = 0;
    cloudConflict = false;

    if (!user) {
      setStatus('Visitante: progresso salvo somente neste navegador. Entre na conta para salvar na nuvem.');
      if (typeof window.render === 'function') window.render();
      return;
    }

    loading = true;
    setStatus('☁️ Carregando progresso da sua conta…');
    try {
      const ref = cloud.db.collection('players').doc(user.uid);
      const snap = await ref.get();
      if (activeUid !== user.uid) return;

      if (snap.exists && snap.data().state) {
        // Preserva uma cópia do progresso local antes de carregar o progresso da conta.
        try {
          const local = localStorage.getItem(SAVE_KEY);
          if (local) {
            localStorage.setItem('stradale-guest-backup', local);
            window.HAS_GUEST_BACKUP = true;
          }
        } catch (e) {}
        cloudRevision = Number(snap.data().revision || 0);
        window.S = { ...window.S, ...snap.data().state };
        setStatus('☁️ Progresso da nuvem carregado. Suas próximas alterações serão salvas automaticamente.');
      } else {
        // Primeiro login: migra o progresso local atual para a conta.
        cloudRevision = 0;
        await writeProgress(user.uid, window.S);
        setStatus('☁️ Seu progresso local foi migrado para a nuvem.');
      }
    } catch (e) {
      console.error('Falha ao carregar o progresso da conta.', e);
      setStatus('⚠️ Não foi possível acessar a nuvem. Confira sua conexão e as regras do Firestore.');
    } finally {
      loading = false;
    }

    unsubscribePlayer = cloud.db.collection('players').doc(user.uid).onSnapshot(remote => {
      if (!remote.exists || activeUid !== user.uid) return;
      const data = remote.data() || {}, revision = Number(data.revision || 0);
      if (pendingState && revision !== cloudRevision) {
        cloudConflict = true;
        setStatus('⚠️ O servidor atualizou seu progresso em outra operação. Recarregue para sincronizar antes de continuar.');
        return;
      }
      cloudRevision = revision;
      if (data.state && !pendingState) {
        window.S = { ...window.S, ...data.state };
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(window.S)); } catch (e) {}
      }
    }, error => console.warn('Sincronização em tempo real indisponível.', error));

    try {
      const lb = await cloud.db.collection('leaderboard').orderBy('elo', 'desc').limit(50).get();
      window.DEALER_LEADERBOARD = lb.docs.map(d => d.data());
    } catch (e) { console.warn('Ranking global indisponível.', e); }

    if (typeof window.render === 'function') window.render();
  });

  document.addEventListener('submit', async e => {
    if (e.target.id !== 'playerAuthForm') return;
    e.preventDefault();
    const form = e.target;
    const values = new FormData(form);
    const email = String(values.get('email') || '').trim();
    const password = String(values.get('password') || '');
    const mode = e.submitter && e.submitter.value || 'signin';
    setStatus('Conectando…');
    try {
      if (mode === 'signup') await cloud.auth.createUserWithEmailAndPassword(email, password);
      else await cloud.auth.signInWithEmailAndPassword(email, password);
      setStatus('Conta conectada. Sincronizando seu progresso…');
      setTimeout(() => {
        const modal = document.querySelector('#modal');
        if (modal) modal.innerHTML = '';
      }, 500);
    } catch (err) {
      setStatus(err.message || 'Não foi possível entrar.');
    }
  });
})();