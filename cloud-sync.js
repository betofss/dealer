/* Catálogo/mercado globais. Progresso individual permanece local nesta etapa. */
(() => {
  const cloud = window.dealerFirebase;
  if (!cloud) return;
  let first = true;
  cloud.db.collection("public").doc("game").onSnapshot(snapshot => {
    if (!snapshot.exists) return;
    const data = snapshot.data() || {};
    if (Array.isArray(data.vehicles) && Array.isArray(window.CARS)) {
      const safe = data.vehicles.filter(v => v && typeof v.id === "string" && typeof v.brand === "string" && typeof v.model === "string");
      if (safe.length) window.CARS.splice(0, window.CARS.length, ...safe);
    }
    if (data.market && window.S && data.market.trends) window.S.trends = { ...window.S.trends, ...data.market.trends };
    if (!first && typeof window.render === "function" && !document.querySelector("#modal:not(:empty)")) {
      try { window.render(); } catch (e) { console.warn(e); }
    }
    first = false;
  }, error => console.warn("Usando catálogo local: ", error));
})();