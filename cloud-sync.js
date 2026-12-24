/* Preserve local seed catalog and merge remote additions/edits by vehicle ID. */
(() => {
 const cloud=window.dealerFirebase; if(!cloud)return;
 const base=(window.CARS||[]).map(c=>({...c})); let first=true;
 cloud.db.collection('public').doc('game').onSnapshot(s=>{
  if(!s.exists)return; const d=s.data()||{};
  if(Array.isArray(d.vehicles)&&d.vehicles.length&&Array.isArray(window.CARS)){
   const merged=new Map(base.map(c=>[c.id,c]));
   d.vehicles.forEach(v=>{const allowed=Number(v.year)>=2000||(window.STRADALE_GLOBAL_SALES_CLASSICS||[]).includes(v.id);if(allowed&&v&&typeof v.id==='string'&&v.brand&&v.model)merged.set(v.id,{...merged.get(v.id),...v});});
   window.CARS.splice(0,window.CARS.length,...merged.values());
  }
  if(d.market&&d.market.trends&&window.S)window.S.trends={...window.S.trends,...d.market.trends};
  if(Array.isArray(d.categories))window.DEALER_CATEGORIES=d.categories.filter(x=>typeof x==='string'&&x.trim());
  if(d.site&&typeof d.site==='object')window.DEALER_SITE=d.site;
  if(Array.isArray(d.events))window.DEALER_EVENTS=d.events;
  if(Array.isArray(d.rotatingEvents))window.DEALER_EVENTS=d.rotatingEvents;
  if(Array.isArray(d.collections))window.DEALER_COLLECTIONS=d.collections;
  if(Array.isArray(d.leaderboard))window.DEALER_LEADERBOARD=d.leaderboard;
  if(typeof window.render==='function'&&!document.querySelector('#modal:not(:empty)'))window.render();
  first=false;
 },e=>console.warn('Firestore indisponível; catálogo local preservado.',e));
})();