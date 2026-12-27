/* la fábrica. — Lo grabé yo: el dueño sube sus clips (o una nota de voz) y la fábrica arma el recorrido. Lo monta obrero/motor/grabado.py. */
let grF=[],grSube=null;
const GR_TROZO=8*1024*1024,GR_TIPOS=".mp4,.mov,.m4v,.jpg,.jpeg,.png,.webp,.mp3,.wav,.m4a,.aac,.ogg,.opus,video/*,image/*,audio/*",GR_EXT=/\.(mp4|mov|m4v|jpe?g|png|webp|heic|mp3|wav|m4a|aac|ogg|opus)$/i;
const grPeso=n=>n>1e9?(n/1e9).toFixed(1).replace(".",",")+" GB":n>1e6?Math.round(n/1e6)+" MB":Math.max(1,Math.round(n/1e3))+" KB";
const grClave=f=>{let h=0;for(const c of f.name+f.size+f.lastModified)h=(h*31+c.charCodeAt(0))>>>0;return"k"+h.toString(36).padStart(7,"0")};
function grForm(tema,notas){const sm=repoMarca()==="soymotero";return`<label class="l" for="grArch">3 · Tus clips</label>${crSubir("grArch","Subir clips",GR_TIPOS,"grAgregar(this)","Desde el celular o el computador, hasta 4 GB cada uno")}
  <div class="sub" style="margin-top:6px">${sm?"Los clips donde hablan y las tomas de apoyo, todos juntos. La fábrica escucha, corta y los ordena. Súbelos desde el celular donde se grabaron: por WhatsApp pierden calidad.":"Se ordenan por la hora en que los grabaste. Si no hablas en los clips, agrega una nota de voz."}</div><div id="grLista"></div>
  ${tema("4 · ¿De qué es el video? (opcional)")}${sm?`<label class="l">5 · Montaje</label><div class="tira" id="cMt"></div>`:""}
  <details class="crmas"><summary>Cómo grabarlo</summary><ul class="sub" style="margin:8px 0 0;padding-left:18px;line-height:1.6;white-space:normal">
    ${sm?SM_COMO:`<li>Celular vertical, en gran angular (0.5x). Tú no sales: solo tu voz y, si quieres, tu mano señalando.</li><li>Por cada vehículo, una toma completa mientras hablas y tres detalles de 2 o 3 segundos: rin, farola, tablero.</li>
    <li>Di el nombre, tu opinión y el precio si lo sabes. Para pasar de 60 segundos, entre 5 y 8 vehículos, o uno solo contado a fondo.</li><li>Cierra diciendo con cuál te quedas y pregúntale a la gente.</li>`}</ul></details>
  ${crMas(sm?"Quién habla y otras notas":"Agregar notas",`${notas(sm?"Nombre y rol de quien habla, datos, lo que no puede faltar o lo que hay que quitar":"Lugar, precios, lo que no puede faltar o lo que hay que quitar")}<label class="sw" style="margin-top:14px"><input type="checkbox" id="cRev" checked><i></i>Revisar antes de armar el video</label>`)}
  ${crBoton("grCrear","Subir y armar","grCrear()")}`}
function grAgregar(i){const malos=[];for(const f of i.files){if(!GR_EXT.test(f.name))malos.push(f.name);else if(!grF.some(x=>x.name===f.name&&x.size===f.size))grF.push(f)}i.value="";if(malos.length)toast("No sirve: "+malos.slice(0,2).join(", "));grLista()}
const grFila=(n,d,x="")=>`<div class="fila" style="flex-wrap:nowrap;gap:10px;padding:8px 0;border-top:1px solid var(--linea)"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(n)}</span><span class="sub" style="white-space:nowrap">${d}</span>${x}</div>`;
function grLista(){const c=$("#grLista");if(!c)return;const s=grSube;
  c.innerHTML=grF.length?`<div style="margin-top:10px">${s?`<div class="barra" style="margin-bottom:10px"><i style="width:${s.pct}%"></i></div>`:""}${grF.map((f,i)=>grFila(f.name,s?i<s.i?"Listo":i===s.i?s.txt||s.p+" %":"En espera":grPeso(f.size),s?"":`<button type="button" class="btn sec peq" aria-label="Quitar ${esc(f.name)}" onclick="grF.splice(${i},1);grLista()">✕</button>`)).join("")}</div>`:""}
/* Sube un archivo por pedazos. Si se cae la señal, pregunta en qué iba y sigue. */
async function grSubir(id,f,alPaso){
  let van=0,fallos=0,sabe=false;const clave=grClave(f);
  while(true){
    const d=new FormData();d.append("id",id);d.append("nombre",f.name);d.append("total",f.size);d.append("clave",clave);d.append("desde",van);
    if(sabe)d.append("trozo",f.slice(van,van+GR_TROZO),"trozo");
    try{
      const r=await fetch("api.php?a=video_trozo",{method:"POST",body:d,credentials:"same-origin"}),j=await r.json();
      if(j.error){const e=new Error(j.error);e.fijo=r.status<500;throw e}
      van=j.van;sabe=true;fallos=0;alPaso(van);if(j.listo)return;
    }catch(e){if(e.fijo||++fallos>8)throw e;alPaso(van,"Sin señal, reintentando");await new Promise(r=>setTimeout(r,Math.min(15000,1500*fallos)));sabe=false}
  }
}
const grSale=e=>{e.preventDefault();e.returnValue=""};
async function grTodos(id,pinta){
  const total=grF.reduce((a,f)=>a+f.size,0)||1;let antes=0,luz=null;addEventListener("beforeunload",grSale);
  try{luz=await navigator.wakeLock?.request("screen")}catch(e){}
  try{for(let i=0;i<grF.length;i++){const f=grF[i];await grSubir(id,f,(v,txt)=>{grSube={i,p:Math.round(v/f.size*100),pct:Math.round((antes+v)/total*100),txt};pinta()});antes+=f.size}}
  finally{removeEventListener("beforeunload",grSale);luz?.release?.();grSube=null}
}
async function grCrear(){
  if(!grF.length)return toast("Escoge tus clips");
  if(grF.every(f=>/\.(jpe?g|png|webp|heic)$/i.test(f.name)))return toast("Falta tu voz: un clip donde hables o una nota de voz");
  if(grF.every(f=>/\.(mp3|wav|m4a|aac|ogg|opus)$/i.test(f.name)))return toast("Falta al menos un clip o una foto");
  const b=$("#grCrear");b.disabled=true;b.textContent="Subiendo…";let id=null;
  try{
    const f=new FormData();f.append("marca_id",repoMarca());f.append("pilar",pilarSel);f.append("montaje",repoMarca()==="soymotero"?crMont:"grabado");f.append("tema",$("#crTema").value);f.append("notas",$("#crNotas").value);f.append("revisar",$("#cRev").checked?"1":"0");
    id=(await api("video_crear",f)).id;await grTodos(id,grLista);await api("video_armar",{id});grF=[];await cargar();creado("Subido. La fábrica lo está armando.","reel");
  }catch(e){grSube=null;grLista();if(id){grF=[];$("#v-crear").innerHTML="";await cargar();toast(e.message||"Se cortó la subida");ir("piezas");abrir(id)}else{b.disabled=false;b.textContent="Subir y armar"}}
}
/* ---------- en la pieza ---------- */
const grMedios=v=>(v.medios||[]).filter(m=>m.tipo!=="red");
const grBotonMas=t=>`<label class="btn sec peq" style="cursor:pointer">${t}<input type="file" multiple accept="${GR_TIPOS}" onchange="grMas(this)" style="position:absolute;opacity:0;width:1px;height:1px"></label>`;
function grSubiendo(v){const M=grMedios(v);return`${grSube?`<div class="aviso">Subiendo tus clips. No cierres esta pestaña.</div>`:`<div class="aviso"><b>${M.length?`Llegaron ${M.length} archivo${M.length===1?"":"s"}.`:"Todavía no ha llegado ningún clip."}</b> Si falta alguno, vuelve a escogerlo: sigue donde iba.</div>`}
  <div id="grPieza" style="margin-top:10px">${M.map(m=>grFila(m.original,"Listo")).join("")}</div>
  ${puede(3)&&!grSube?`<div class="fila" style="margin-top:14px">${grBotonMas("Subir clips")}${M.length?`<button class="btn rojo" onclick="grArmar()">Armar con estos</button>`:""}<button class="btn sec peq ml" style="color:#a31d0e" onclick="borrarVideo()">Borrar</button></div>`:""}`}
async function grMas(i){const id=abierto,buenos=[...i.files].filter(f=>GR_EXT.test(f.name));if(!buenos.length)return;grF=buenos;
  try{await grTodos(id,()=>{const c=$("#grPieza,#grSubida");if(c&&grSube)c.innerHTML=`<div class="barra"><i style="width:${grSube.pct}%"></i></div><div class="sub" style="margin-top:6px">${esc(grF[grSube.i].name)}: ${grSube.txt||grSube.p+" %"}</div>`});toast("Clips subidos")}catch(e){toast(e.message||"Se cortó la subida")}
  grF=[];if(abierto===id){det=(await api("video_get&id="+id)).video;pintarDetalle()}}
async function grArmar(){await api("video_armar",{id:abierto});toast("La fábrica lo está armando");await cargar();cerrar()}
const grSeg=e=>(e.trozos||[]).reduce((a,[x,y])=>a+y-x,0),grResumen=E=>`${Math.round(E.escenas.reduce((a,e)=>a+grSeg(e),0))} s · ${E.escenas.length} bloques · ${E.escenas.reduce((a,e)=>a+(e.apoyos||[]).length,0)} detalles`;
const grNom=a=>grMedios(det).find(m=>m.archivo===a)?.original||a;
function grGuion(E,dis,ok){
  const en=(ruta,val,l,x="")=>`<label class="l">${l}</label><input class="i" ${dis} ${x} value="${esc(val??"")}" oninput="edit.guion.${ruta}=this.value">`;
  return`${(E.avisos||[]).length?`<div class="aviso" style="margin-bottom:12px"><b>Revisa esto:</b><ul style="margin:6px 0 0;padding-left:18px">${E.avisos.map(a=>`<li>${esc(a)}</li>`).join("")}</ul></div>`:""}
  <div class="esc">${en("titulo",E.titulo,"Título, los primeros 3 segundos",'style="font-weight:700"')}${en("bajada",E.bajada,"Línea de abajo (opcional)")}${en("portada.titulo",E.portada?.titulo,"Título de la portada",'style="font-weight:700"')}${en("portada.etiqueta",E.portada?.etiqueta,"Etiqueta de la portada (opcional)")}
    <div class="sub" style="margin-top:6px;white-space:normal">Encierra entre *asteriscos* lo que va en el color de la marca.</div></div>
  ${grBloques(E,dis,ok)}`}
/* Los pedazos de voz, en orden. "extra" agrega algo debajo de cada uno (reels de SoyMotero). */
function grBloques(E,dis,ok,extra=()=>""){return`<div class="sub" style="margin:0 0 10px;white-space:normal">La voz queda tal cual: lo que cambies abajo solo cambia el subtítulo. Para cortar una frase, pídelo en los cambios.</div>
  ${E.escenas.map((e,i)=>`<div class="esc"><div class="cab"><span class="tag">${esc(e.parte)}</span><span class="tag v">${Math.round(grSeg(e)*10)/10} s</span>${ok?`<span class="fila ml" style="gap:4px;flex-wrap:nowrap"><button type="button" class="btn sec peq" aria-label="Subir" ${i?"":"disabled"} onclick="grMover(${i},-1)">↑</button><button type="button" class="btn sec peq" aria-label="Bajar" ${i<E.escenas.length-1?"":"disabled"} onclick="grMover(${i},1)">↓</button><button type="button" class="btn sec peq" ${E.escenas.length>1?"":"disabled"} onclick="grQuitar(${i})">Quitar</button></span>`:""}</div>
    ${e.sonido?`<div class="sub">Suena el vehículo, sin voz.</div>`:`<textarea class="i" ${dis} aria-label="Subtítulo de ${esc(e.parte)}" oninput="edit.guion.escenas[${i}].voz=this.value">${esc(e.voz||"")}</textarea>`}
    <div class="sub" style="margin-top:6px;white-space:normal;overflow-wrap:anywhere">${e.tapar?"Voz de ":""}${esc(grNom(e.archivo))}${(e.apoyos||[]).length?" · Detalles: "+[...new Set(e.apoyos.map(a=>grNom(a.archivo)))].map(esc).join(", "):""}</div>${extra(e,i)}</div>`).join("")}
  ${ok?`<div id="grSubida"></div><div class="fila" style="margin-bottom:12px">${grBotonMas("Agregar clips")}<span class="sub" style="white-space:normal">Después pide abajo dónde van.</span></div>`:""}`}
function grMover(i,d){const l=edit.guion.escenas;[l[i],l[i+d]]=[l[i+d],l[i]];pintarDetalle()}
function grQuitar(i){edit.guion.escenas.splice(i,1);pintarDetalle()}
