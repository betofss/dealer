/* Firebase Web config. A apiKey identifica o projeto; regras e Auth controlam acesso. */
(() => {
  const firebaseConfig = {
    apiKey: "AIzaSyDIDbCXAbkEA2saFEK2pwoZ78sutKfb9DE",
    authDomain: "dealer-game-dc61a.firebaseapp.com",
    projectId: "dealer-game-dc61a",
    storageBucket: "dealer-game-dc61a.firebasestorage.app",
    messagingSenderId: "517226019281",
    appId: "1:517226019281:web:f38d5efde8fc6322f048f0"
  };
  if (!window.firebase) { console.error("Firebase SDK não foi carregado."); return; }
  if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
  window.dealerFirebase = { app: firebase.app(), auth: firebase.auth(), db: firebase.firestore() };
})();