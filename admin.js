(() => {
  const cloud=window.dealerFirebase, $=s=>document.querySelector(s);
  if(!cloud){$("#loginMsg").textContent="Firebase não inicializado.";return;}
  const ref=cloud.db.collection("public").doc("game");
  let state={vehicles:[],market:{trends:{}},categories:["Populares","Esportivos","Luxo","Superesportivos","Clássicos","SUVs","Exclusivos"],site:{brandName:"STRADALE",bannerTitle:"Seu próximo ícone começa aqui.",bannerText:"Encontre veículos extraordinários.",accent:"#dce63e"},settings:{dailySalesLimit:50}};
  const status=m=>$("#status").textContent=m;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function render(){
    const term=($("#catalogSearch")?.value||"").trim().toLowerCase();
    const visible=state.vehicles.filter(v=>[v.id,v.brand,v.model,v.category,v.body].some(x=>String(x||"").toLowerCase().includes(term)));
    $("#catalogSummary").textContent=state.vehicles.length+" veículos publicados · "+state.vehicles.filter(v=>v.tag==="pass"||v.tag==="frag").length+" exclusivos · "+visible.length+" exibidos";
    $("#vehicleRows").innerHTML=visible.map(v=>"<tr><td><b>"+esc(v.brand)+" "+esc(v.model)+"</b><br><small>"+esc(v.id)+"</small></td><td>"+esc(v.category||v.body)+"</td><td>R$ "+Number(v.price||0).toLocaleString("pt-BR")+"</td><td><button data-edit='"+esc(v.id)+"'>Editar</button><button class='ghost' data-delete='"+esc(v.id)+"'>Excluir</button></td></tr>").join("");
    $("#marketRows").innerHTML=Object.entries(state.market?.trends||{}).map(([id,n])=>"<p><b>"+esc(id)+"</b>: "+(Number(n)*100).toFixed(1)+"%</p>").join("")||"<p>Nenhuma tendência personalizada.</p>";
    const categorySelect=$("#vehicleForm").elements.category, selectedCategory=categorySelect.value;
    categorySelect.innerHTML=(state.categories||[]).map(name=>"<option>"+esc(name)+"</option>").join("");
    if((state.categories||[]).includes(selectedCategory))categorySelect.value=selectedCategory;
    $("#categoryRows").innerHTML=(state.categories||[]).map((name,i)=>`<div class="category-admin-row"><b>${esc(name)}</b><button type="button" class="ghost" data-category-delete="${i}">Remover</button></div>`).join("")||"<p>Nenhuma categoria cadastrada.</p>";
    const sf=$("#siteForm");Object.entries(state.site||{}).forEach(([k,v])=>{if(sf.elements[k])sf.elements[k].value=v;});previewSite();
    $("#settingsForm").elements.dailySalesLimit.value=state.settings?.dailySalesLimit??50;
  }
  async function publish(patch){try{await ref.set({...patch,updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});status("Alterações publicadas para todos os jogadores.");}catch(e){status("Falha ao publicar: "+e.message);}}
  async function load(user){
    if(user.uid!=="x30qwCumZybB9E2C2TMyocohrOA2"){await cloud.auth.signOut();$("#loginMsg").textContent="Esta conta não possui permissão administrativa.";return;}
    $("#login").hidden=true;$("#app").hidden=false;$("#who").textContent=user.email||user.uid;
    try{const snap=await ref.get();if(snap.exists)state={...state,...snap.data()};render();
      ref.onSnapshot(s=>{if(s.exists){state={...state,...s.data()};render();}},e=>status("Erro Firestore: "+e.message));
    }catch(e){status("Acesso negado ou erro Firestore: "+e.message);}
  }
  cloud.auth.onAuthStateChanged(async user=>{if(!user){$("#login").hidden=false;$("#app").hidden=true;return;}await user.getIdToken(true);load(user);});
  $("#loginForm").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.currentTarget);$("#loginMsg").textContent="Autenticando…";try{await cloud.auth.signInWithEmailAndPassword(f.get("email"),f.get("password"));}catch(err){$("#loginMsg").textContent="Falha no login: "+err.message;}});
  $("#logout").onclick=()=>cloud.auth.signOut();
  document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));["vehicles","market","categories","site","settings"].forEach(id=>$("#"+id).hidden=id!==b.dataset.tab);});
  const imageInput=$("#imageUrl"), imagePreview=$("#imagePreview"), imageHint=$("#imagePreviewHint");
  function previewImage(){const url=imageInput.value.trim();imagePreview.hidden=!url;imageHint.textContent=url?"Carregando prévia…":"Cole uma URL para visualizar a foto.";if(url){imagePreview.src=url;imagePreview.onload=()=>imageHint.textContent="Imagem carregada.";imagePreview.onerror=()=>imageHint.textContent="Não foi possível carregar esta imagem. Confira a URL ou use outra hospedagem.";}}
  imageInput.addEventListener("input",previewImage);
  $("#catalogSearch").addEventListener("input",render);
  $("#vehicleForm").addEventListener("submit",async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.currentTarget).entries());if(!v.file&&!v.imageUrl)return status("Informe um arquivo Wikimedia ou uma URL direta de imagem.");["year","cv","price"].forEach(k=>v[k]=Number(v[k]));state.vehicles=state.vehicles.filter(x=>x.id!==v.id).concat(v);await publish({vehicles:state.vehicles});e.currentTarget.reset();previewImage();render();});
  $("#vehicleRows").addEventListener("click",async e=>{const id=e.target.dataset.edit||e.target.dataset.delete;if(!id)return;const v=state.vehicles.find(x=>x.id===id);if(!v)return;
    if(e.target.dataset.edit!==undefined){Object.entries(v).forEach(([k,val])=>{if($("#vehicleForm").elements[k])$("#vehicleForm").elements[k].value=val;});previewImage();$("#vehicleForm").scrollIntoView({behavior:"smooth"});return;}
    if(confirm("Excluir "+v.brand+" "+v.model+" do catálogo global?")){state.vehicles=state.vehicles.filter(x=>x.id!==id);await publish({vehicles:state.vehicles});render();}
  });
  $("#seed").onclick=async()=>{if(!Array.isArray(window.CARS)||!confirm("Publicar catálogo local como catálogo global?"))return;state.vehicles=window.CARS.map(c=>({...c,category:c.category||(c.tag==="pass"?"Exclusivos":c.body==="SUV"?"SUVs":c.body==="Cupê"||c.body==="Conversível"?"Esportivos":"Populares")}));await publish({vehicles:state.vehicles});render();};
  $("#marketForm").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.currentTarget),id=String(f.get("id")).trim(),trend=Number(f.get("trend"));if(!state.vehicles.some(v=>v.id===id))return status("ID de veículo não encontrado.");state.market=state.market||{trends:{}};state.market.trends={...(state.market.trends||{}),[id]:trend};await publish({market:state.market});e.currentTarget.reset();render();});
  $("#categoryForm").addEventListener("submit",async e=>{e.preventDefault();const name=String(new FormData(e.currentTarget).get("name")||"").trim();if(!name)return;if((state.categories||[]).some(x=>x.toLowerCase()===name.toLowerCase()))return status("Essa categoria já existe.");state.categories=[...(state.categories||[]),name];await publish({categories:state.categories});e.currentTarget.reset();render();});
  $("#categoryRows").addEventListener("click",async e=>{const i=e.target.dataset.categoryDelete;if(i===undefined)return;const name=state.categories[Number(i)];if(state.vehicles.some(v=>v.category===name))return status("Há veículos nesta categoria. Reclassifique-os antes de remover.");if(!confirm("Remover a categoria "+name+"?"))return;state.categories=state.categories.filter((_,n)=>n!==Number(i));await publish({categories:state.categories});render();});
  function previewSite(){const f=$("#siteForm"),v=Object.fromEntries(new FormData(f).entries()),p=$("#sitePreview");p.style.setProperty("--accent",v.accent||"#dce63e");p.style.backgroundImage=v.bannerImage?"linear-gradient(90deg,#071b17dd,#071b1770),url("+JSON.stringify(v.bannerImage)+")":"linear-gradient(120deg,#0b211b,#163b31)";p.innerHTML="<small>"+esc(v.brandName||"STRADALE")+"</small><h1>"+esc(v.bannerTitle||"Sua vitrine")+"</h1><p>"+esc(v.bannerText||"")+"</p><b>"+esc(v.announcement||"")+"</b>";}
  $("#siteForm").addEventListener("input",previewSite);
  $("#siteForm").addEventListener("submit",async e=>{e.preventDefault();state.site=Object.fromEntries(new FormData(e.currentTarget).entries());await publish({site:state.site});status("Site publicado. Atualize o jogo para conferir.");});
  $("#settingsForm").addEventListener("submit",async e=>{e.preventDefault();state.settings={...state.settings,dailySalesLimit:Number(new FormData(e.currentTarget).get("dailySalesLimit"))};await publish({settings:state.settings});});
})();