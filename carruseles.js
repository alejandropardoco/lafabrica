/* la fábrica. — pantallas de Carruseles y Plantillas (usa laminas.js para dibujar y las utilidades de index.html). */
const L=Laminas;
const CEST={cola_textos:"En cola",escribiendo:"Escribiendo",revision:"Para revisar",cola_ajuste:"En cola · ajuste",ajustando:"Ajustando",cola_final:"En cola · final",exportando:"Exportando",listo:"Listo",publicado:"Publicado",error:"Error",
  pendiente:"En cola",analizando:"Estudiando referentes",borrador:"Para revisar",aprobada:"Aprobado"};
const CCLASE={cola_textos:"cola_guion",cola_ajuste:"cola_guion",cola_final:"cola_guion",pendiente:"cola_guion",escribiendo:"escribiendo",ajustando:"escribiendo",exportando:"escribiendo",analizando:"escribiendo",borrador:"revision",aprobada:"listo"};
const OCUPADO=["cola_textos","escribiendo","cola_ajuste","ajustando","cola_final","exportando","pendiente","analizando"];
const cEstado=e=>`<span class="estado e-${CCLASE[e]||e}">${CEST[e]||e}</span>`;
const anchoMini=()=>Math.min(178,Math.floor((innerWidth-42)/2-22));   // en celular van dos por fila
const nomCar=c=>c.tema||"Desde "+(c.link||"un link").replace(/^https?:\/\/(www\.)?/i,"").split("/")[0];
let E=null, carPlant=null, carFotos=null;   // E = lo que está abierto en el editor

document.head.insertAdjacentHTML("beforeend",`<style>${L.CSS}
.lmini{position:relative;overflow:hidden;flex:none;border-radius:10px}
.lmini>div{position:absolute;left:0;top:0;transform-origin:0 0}
.cgrid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.cc{padding:10px;cursor:pointer;min-width:0}.cc:hover{border-color:var(--tinta)}
.cc h3{font-size:13.5px;margin:9px 0 4px;line-height:1.3;overflow-wrap:anywhere}
.tira{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 10px;scrollbar-width:thin}
.tira button{all:unset;cursor:pointer;flex:none;border-radius:12px;padding:3px;border:2px solid transparent;position:relative}
.tira button:focus-visible{border-color:var(--azul)}
.tira button.sel{border-color:var(--rojo)}
.tira .av{position:absolute;right:7px;top:7px;background:var(--rojo);color:#fff;font-size:11px;font-weight:800;border-radius:99px;padding:2px 8px;z-index:2}
.ced{display:grid;grid-template-columns:minmax(0,440px) minmax(0,1fr);gap:22px;align-items:start}.edizq{position:sticky;top:14px;min-width:0}
.cgran{cursor:grab;touch-action:pan-y;user-select:none}.cgran .el.suelto{touch-action:none;cursor:move}.cgran.mov{cursor:grabbing}
.ctl{display:grid;grid-template-columns:minmax(96px,130px) minmax(0,1fr);gap:10px;align-items:center;margin:9px 0;font-size:13.5px;font-weight:600}
/* Menos y más: un toque es un paso; si se deja oprimido, sigue. */
.mm{display:inline-flex;align-items:center;gap:6px;user-select:none;-webkit-user-select:none}
.mm button{all:unset;box-sizing:border-box;cursor:pointer;width:46px;height:44px;border:1px solid var(--linea);border-radius:11px;background:var(--carta);display:grid;place-items:center;font-size:21px;font-weight:700;line-height:1;touch-action:manipulation;-webkit-touch-callout:none}
.mm button:hover{border-color:var(--tinta)}.mm button:active{background:var(--tinta);color:var(--papel)}.mm button:focus-visible{outline:2px solid var(--azul)}.mm button.tope{opacity:.3}
.mm .val{display:flex;align-items:center;justify-content:center;gap:2px;width:78px;height:44px;border:1px solid var(--linea);border-radius:11px;background:var(--papel);font-weight:700}
.mm .val input{all:unset;width:44px;text-align:right;font-variant-numeric:tabular-nums}.mm .val:not(.u) input{text-align:center}.mm .val:focus-within{outline:2px solid color-mix(in srgb,var(--rojo) 45%,transparent)}
.edt{display:flex;gap:6px;overflow-x:auto;margin:14px -18px 0;padding:0 18px 12px;border-bottom:1px solid var(--linea);scrollbar-width:none}.edt::-webkit-scrollbar{display:none}
.edt button{all:unset;box-sizing:border-box;cursor:pointer;flex:none;padding:10px 15px;border-radius:11px;font-weight:700;font-size:14px;color:var(--suave)}.edt button.on{background:var(--tinta);color:var(--papel)}.edt button:focus-visible{outline:2px solid var(--azul)}
.edc{padding-top:6px;min-height:150px}
.seg{display:flex;flex-wrap:wrap;gap:5px}
.seg button{all:unset;cursor:pointer;padding:10px 13px;border:1px solid var(--linea);border-radius:9px;font-size:12.5px;font-weight:600;background:var(--carta)}
.seg button.on{background:var(--tinta);color:var(--papel);border-color:var(--tinta)}
.seg button:focus-visible{outline:2px solid var(--azul)}
.bank{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;margin-top:10px;max-height:330px;overflow:auto}
.bank button{all:unset;cursor:pointer;font-size:11px;color:var(--suave);line-height:1.3;overflow:hidden}
.bank img{width:100%;height:84px;object-fit:cover;border-radius:8px;display:block;background:#8882}
.partes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}
.parte{border:1.5px dashed var(--linea);border-radius:12px;padding:14px;min-width:0}.parte .sub{margin:4px 0 10px}
.parte .mst{display:flex;gap:6px;overflow-x:auto}.parte .mst img{height:120px;border-radius:7px;flex:none;margin-bottom:10px}
.parte label{position:relative}.parte input[type=file]{position:absolute;inset:0;opacity:0;width:100%;cursor:pointer}.parte label:focus-within{outline:2px solid var(--azul)}
@media (max-width:760px){.partes{grid-template-columns:minmax(0,1fr)}}
.carta details{border-top:1px solid var(--linea);padding:12px 0}.carta details:first-of-type{border-top:0}
.carta summary{cursor:pointer;font-weight:700}
.refsg{display:flex;gap:8px;overflow-x:auto}.refsg img{height:210px;border-radius:9px;flex:none}
@media (max-width:920px){.ced{grid-template-columns:minmax(0,1fr);gap:0}.edizq{display:contents}#edGran{position:sticky;top:0;z-index:5;display:flex;justify-content:center;padding:8px 0;background:var(--papel)}#edPanel{margin-top:12px}.cgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>`);

/* ---------- dibujo en el panel ---------- */
const cargadas=new Set();
function fuentes(...n){n=n.filter(x=>L.FUENTES[x]&&!cargadas.has(x));if(!n.length)return;n.forEach(x=>cargadas.add(x));
  const k=document.createElement("link");k.rel="stylesheet";k.href=L.urlFuentes(n);document.head.append(k)}
document.fonts.addEventListener("loadingdone",()=>ajustarTodo(document));
const urlCar=(id,n)=>n.startsWith("muestras/")?n:`api.php?a=car_archivo&id=${id}&n=${encodeURIComponent(n)}`;
function ctxDe(x,marca,total){const m=marcaDe(marca);return{formato:x.formato,estilo:x.estilo||{},serie:x.serie,total,laminas:x.laminas||[],marca:{id:marca,nombre:m.nombre,logo:m.kit?.logo?logoUrl(m):"",logos:(m.kit?.logos||[]).map(e=>({id:e.id,fondo:e.fondo,quitado:e.quitado,url:elemUrl(marca,e)})),graficos:Object.fromEntries((m.kit?.graficos||[]).map(e=>[e.id,{uso:e.uso,url:elemUrl(marca,e)}]))},url:n=>urlCar(x.id,n)}}
const conMuestra=(l,i)=>({...l,foto:l.foto||`muestras/${i%2?"b":"a"}.jpg`,foto2:l.foto2||(L.sobra2(l.tipo)?"":`muestras/${i%2?"a":"b"}.jpg`),foto3:l.foto3||`muestras/${i%2?"b":"a"}.jpg`});
function mini(l,i,ctx,w){
  const [W,H]=L.FORMATOS[ctx.formato]||L.FORMATOS["4:5"],s=w/W,e=L.limpiar(L.mezclar(ctx.estilo,l.estilo||{}));
  fuentes("Archivo",e.fuente_titulo,e.fuente_cuerpo);
  return`<div class="lmini" style="width:${w}px;height:${Math.round(H*s)}px"><div style="transform:scale(${s})">${L.html(l,i,ctx)}</div></div>`;
}
function ajustarTodo(c){c.querySelectorAll(".lmini").forEach(m=>{if(!m.offsetParent)return;const k=L.ajustar(m);const b=m.closest(".tira button");if(b){b.querySelector(".av")?.remove();if(k<.62)b.insertAdjacentHTML("beforeend",`<span class="av" title="El texto quedó muy pequeño para que quepa">Mucho texto</span>`)}})}

/* ---------- Tipos: creación (el formulario está en perfiles.js) ---------- */
const cuantasDe=s=>s.partes?(s.internas?`${s.internas+1+(s.laminas.some(l=>l.parte==="cierre")?1:0)} láminas`:"láminas según el tema"):`${s.laminas.length} láminas`;
const opCuantas=v=>`<option value="0">Que decida la fábrica</option>`+[1,2,3,4,5,6,7,8,9,10].map(n=>`<option value="${n}" ${n===v?"selected":""}>${n}</option>`).join("");
const parteCaja=(k,t,d,varias)=>`<div class="parte"><b>${t}</b><div class="sub">${d}</div><div class="mst" id="m_${k}"></div><label class="btn sec peq">${varias?"Subir capturas":"Subir captura"}<input type="file" id="p_${k}" accept="image/jpeg,image/png,image/webp" ${varias?"multiple":""} onchange="parteVer('${k}')"></label></div>`;
function parteVer(k){$("#m_"+k).innerHTML=[...$("#p_"+k).files].map(f=>{const u=URL.createObjectURL(f);return`<img src="${u}" alt="${esc(f.name)}" onload="window.URL.revokeObjectURL(this.src)">`}).join("")}
async function crearPlant(pil){
  if(!$("#pNom").value.trim())return toast("Ponle un nombre");if(!$("#p_portada").files.length)return toast("Falta la captura de la portada");if(!$("#p_internas").files.length)return toast("Falta al menos una captura de las internas");if($("#p_internas").files.length>8)return toast("Máximo 8 capturas de internas");
  if(!await guardarSiHace())return;
  const f=new FormData();f.append("marca_id",marcaEdit.id);f.append("pilar",pil);f.append("nombre",$("#pNom").value);f.append("nota",$("#pNota").value);f.append("cuantas",$("#pCuantas").value);["portada","internas","cierre"].forEach(k=>[...$("#p_"+k).files].forEach(x=>f.append(k+"[]",x)));
  const b=$("#pCrear");b.disabled=true;b.textContent="Subiendo…";
  try{await api("plant_crear",f);toast("La fábrica está estudiando el referente");$("#pNom").value=$("#pNota").value="";["portada","internas","cierre"].forEach(k=>$("#p_"+k).value="");["portada","internas","cierre"].forEach(k=>$("#m_"+k).innerHTML="");$("#nuevoTipo").open=false;D=await api("estado");pintarTipos()}
  finally{b.disabled=false;b.textContent="Crear tipo"}
}

/* ---------- Editor (el mismo para carruseles y tipos) ---------- */
function edVista(auto){if(E)return auto?edSeguir():edPintar();vista=PADRE[vista];pintar()}
const edEntrar=()=>{vista=E.modo==="car"?"carruseles":"plantillas";$("#lat").classList.remove("on");pintar();scrollTo(0,0)};
async function abrirCar(id){const c=(await api("car_get&id="+id)).carrusel;
  E={modo:"car",pieza:c.pieza||"carrusel",mensaje:c.mensaje||"",id,marca:c.marca_id,estado:c.estado,paso:c.paso,error:c.error,nombre:nomCar(c),link:c.link||"",formato:c.formato,serie:c.serie||"",estilo:c.estilo||{},laminas:c.laminas||[],copy:c.copy_texto||"",fuentes:c.fuentes||[],fotos:c.fotos||[],finales:+c.finales,version:c.version,drive:c.drive,i:0,alc:"una"};
  if(Array.isArray(E.estilo))E.estilo={};carFotos=null;edEntrar();alistarPost()}
function abrirPlant(id){const p=JSON.parse(JSON.stringify(D.plantillas.find(x=>x.id===id))),s=p.spec||{};
  E={modo:"plant",pieza:p.pieza||"carrusel",id,marca:p.marca_id,estado:p.estado,error:p.error,nombre:p.nombre,formato:s.formato||"4:5",serie:s.serie||"",enfoque:s.enfoque||"",estilo:Array.isArray(s.estilo)?{}:s.estilo||{},laminas:s.laminas||[],refs:p.refs||[],analisis:p.analisis||{},version:p.version,partes:!!s.partes,internas:+s.internas||0,i:0,alc:s.partes?"una":"todas"};
  edEntrar()}
const edSalir=()=>{const t=E.modo==="plant"&&D.plantillas.find(x=>x.id===E.id),m=E.marca;E=null;vista=PADRE[vista]||vista;if(t&&!marcaEdit){marcaEdit=JSON.parse(JSON.stringify(marcaDe(m)));mPil=pilarVigente(m,t.pilar)||null;mTab=mPil?"pilares":"identidad";mFmt="carrusel";mSucia=false}pintar();scrollTo(0,0)};
async function edCerrar(){await edGuardar();D=await api("estado");if(E)edSalir()}
const edCaja=()=>$(E.modo==="car"?"#v-carruseles":"#v-plantillas");
/* portada, interna o cierre. En un tipo por partes lo dice la lámina; en un carrusel, el puesto. */
const edParte=(i=E.i)=>{const l=E.laminas[i]||{},n=E.laminas.length;return E.modo==="plant"&&E.partes?l.parte||"interna":i===0?"portada":i===n-1&&(l.parte==="cierre"||l.tipo==="pregunta")?"cierre":"interna"};
const edInternas=()=>E.laminas.filter((_,i)=>edParte(i)==="interna");
const edTitulo=()=>{if(E.pieza!=="carrusel")return edLam().nombre||PIEZA_T[E.pieza];const p=edParte(),x=edInternas();return p==="portada"?"Portada":p==="cierre"?"Cierre":`Interna ${x.indexOf(edLam())+1} de ${x.length}`};
const edLam=()=>E.laminas[E.i]||E.laminas[0];
const edVer=(l,i)=>E.modo==="plant"||["cola_textos","escribiendo"].includes(E.estado)?conMuestra(l,i):l;
/* Con el editor abierto solo se refresca si la fábrica terminó (o empezó) algo. */
function edSeguir(){
  const x=(E.modo==="car"?D.carruseles:D.plantillas).find(y=>y.id===E.id);
  if(!edCaja().querySelector("#edGran,#edEspera"))return edPintar();
  if(!x||!OCUPADO.includes(E.estado))return;
  if(x.estado!==E.estado){const i=E.i;if(E.modo==="car")abrirCar(E.id).then(()=>{E.i=Math.min(i,E.laminas.length-1);edPintar()});else{abrirPlant(E.id)}}
  else if(x.paso!==E.paso){E.paso=x.paso;const p=$("#edPaso");if(p)p.textContent=x.paso||""}
}
function edPintar(){
  const ocup=OCUPADO.includes(E.estado),car=E.modo==="car",c=edCaja();
  $(car?"#v-plantillas":"#v-carruseles").innerHTML=""; // los dos editores usan los mismos ids
  c.innerHTML=`<div class="fila" style="margin-bottom:14px"><button class="btn sec peq" onclick="edCerrar()">← Volver</button>${cEstado(E.estado)}<span class="sub" id="edGuardado"></span><span class="ml"></span>
    ${ocup?"":car?`${E.estado==="listo"?`<button class="btn sec peq" onclick="edPublicado(true)">Marcar publicado</button>`:E.estado==="publicado"?`<button class="btn sec peq" onclick="edPublicado(false)">Quitar publicado</button>`:""}<button class="btn sec peq" onclick="edBorrar()">Borrar</button><button class="btn rojo" onclick="edFinal()">${E.finales?"Generar final otra vez":"Generar versión final"}</button>`
      :`<button class="btn sec peq" onclick="edBorrar()">Borrar</button><button class="btn sec peq" onclick="edDuplicar()">Duplicar</button>${E.estado!=="aprobada"&&E.laminas.length?`<button class="btn rojo" onclick="edAprobar()">Aprobar este tipo</button>`:""}`}</div>
    <h2 style="font-size:20px;overflow-wrap:anywhere">${esc(E.nombre)}</h2>
    ${E.estado==="error"?`<div class="aviso" style="margin-bottom:14px"><b>No se pudo terminar.</b> ${esc(E.error||"")}<div style="margin-top:8px"><button class="btn peq" onclick="edReintentar()">Reintentar</button></div></div>`:""}
    ${ocup?`<div class="aviso" id="edEspera" style="margin-bottom:14px"><b>La fábrica está trabajando.</b> <span id="edPaso">${esc(E.paso||"Estudiando los referentes")}</span>${D.obrero.conectado?"":" · El obrero está apagado: préndelo en tu PC."}</div>`:""}
    ${car&&["listo","publicado"].includes(E.estado)&&E.finales?E.pieza!=="carrusel"?sueltaFinal():`<div class="carta" style="margin-bottom:14px"><h2>Versión final lista</h2><div class="sub" style="margin-bottom:10px;overflow-wrap:anywhere">${esc(E.drive||"")}</div><div class="fila"><button class="btn peq" onclick="edBajar()">Descargar las ${E.finales}</button>${Array.from({length:E.finales},(_,k)=>`<a class="btn sec peq" style="color:inherit" href="${urlFinal(k+1)}" download>${k+1}</a>`).join("")}</div></div>`:""}
    ${car&&E.link?`<div class="sub" style="margin:-6px 0 14px;overflow-wrap:anywhere">Desde: ${/^https?:\/\//i.test(E.link)?`<a href="${esc(E.link)}" target="_blank" rel="noopener">${esc(E.link)}</a>`:esc(E.link)}</div>`:""}
    ${car&&!ocup&&edDelLink()?`<div class="aviso" style="margin-bottom:14px">${edDelLink()===1?"1 foto viene":edDelLink()+" fotos vienen"} del link. Tienen dueño: antes de publicar, confirma que las puedas usar.<div style="margin-top:8px"><button class="btn sec peq" onclick="edLibres()">Cambiarlas por fotos de licencia libre</button></div></div>`:""}
    ${E.laminas.length?`<div class="ced"><div class="edizq"><div id="edGran" class="cgran"></div><div class="sub" style="margin:8px 0">${!puede(3)?E.pieza==="post"?"":"Toca una lámina para verla grande.":car?"Toca lo que quieras cambiar. La foto también se arrastra."+(E.pieza==="historia"?" El sticker es una muestra: en la imagen final queda su espacio y lo pones en Instagram.":""):E.partes?"Estos son los diseños del tipo, no un carrusel armado. Las fotos y los textos son de ejemplo.":"Las fotos y los textos son de ejemplo."}</div><div class="tira" id="edTira" ${E.laminas.length<2&&E.pieza!=="carrusel"?"hidden":""}></div>
      ${ocup||E.pieza!=="carrusel"?"":`<div class="fila"><button class="btn sec peq" onclick="edMover(-1)" aria-label="Mover lámina a la izquierda">←</button><button class="btn sec peq" onclick="edMover(1)" aria-label="Mover lámina a la derecha">→</button><button class="btn sec peq" onclick="edDuplicarLam()">Duplicar lámina</button><button class="btn sec peq" onclick="edQuitarLam()">Quitar lámina</button></div>`}</div>
    <div class="carta" id="edPanel"></div></div>`:""}
    ${!car&&E.laminas.length&&!ocup&&E.pieza==="carrusel"?`<div class="carta" style="margin-top:14px"><h2>Capturas por parte</h2><div class="sub">Cambia una parte y la fábrica rehace solo esa. Después apruebas el tipo otra vez.${E.partes?"":" Si subes internas, este tipo deja de tener láminas fijas y la fábrica escoge entre esos diseños."}</div>
      <div class="partes">${[["portada","Portada"],["interna","Internas"],["cierre","Cierre"]].map(([k,t])=>{const r=E.refs.filter(x=>x.parte===k);return`<div class="parte"><b>${t}</b><div class="sub">${r.length?"":k==="cierre"&&E.partes?"Usa el diseño de las internas.":"Sin captura propia."}</div><div class="mst">${r.map(x=>`<img src="${urlCar(E.id,x.archivo)}" alt="Captura de ${t.toLowerCase()}">`).join("")}</div><div class="fila">${edBotRef(k,r.length?(k==="interna"?"Cambiar todas":"Cambiar"):"Subir",0)}${k==="interna"&&E.partes?edBotRef(k,"Agregar diseño",1):""}</div></div>`}).join("")}</div>
      ${E.partes?`<label class="l" for="edCuantas">¿Cuántas internas lleva cada carrusel?</label><select class="i" id="edCuantas" style="max-width:260px" onchange="E.internas=+this.value;edSucio()">${opCuantas(E.internas)}</select>`:""}</div>`:""}
    ${!car&&(E.analisis.resumen||(!E.partes&&E.refs.some(r=>!r.parte)))?`<div class="carta" style="margin-top:14px"><h2>${E.partes?"Lo que aprendió":"Referente"}</h2><div class="refsg">${(E.partes?[]:E.refs.filter(r=>!r.parte)).map(r=>`<img src="${urlCar(E.id,r.archivo)}" alt="Captura del referente">`).join("")}</div>
      ${E.analisis.resumen?`<p style="font-size:14px;margin:12px 0 0">${esc(E.analisis.resumen)}</p>`:""}${(E.analisis.no_se_pudo||[]).length?`<p style="font-size:14px"><b>Lo que esta versión no puede imitar:</b> ${E.analisis.no_se_pudo.map(esc).join(" · ")}</p>`:""}</div>`:""}`;
  if(E.laminas.length){edGran();edTira();ocup?$("#edPanel").remove():edPanel();edArrastre()}
}
const edDelLink=()=>{if(E.marca==="soymotero"&&/^https?:\/\/(www\.)?soymotero\.net\//i.test(E.link||""))return 0;const d=new Set((E.fotos||[]).filter(f=>f.link).map(f=>f.archivo));return new Set(E.laminas.flatMap(l=>[l.foto,l.foto2,l.foto3]).filter(a=>d.has(a))).size};
const edBotRef=(k,t,mas)=>`<label class="btn sec peq">${t}<input type="file" aria-label="${t}: ${k}" accept="image/jpeg,image/png,image/webp" ${k==="interna"?"multiple":""} onchange="edRefs(this,'${k}',${mas})"></label>`;
async function edRefs(inp,parte,mas){
  const a=[...inp.files];if(!a.length)return;if(a.length>8)return toast("Máximo 8 capturas");
  if(parte==="interna"&&!mas&&!confirm("¿Cambiar todas las internas por los diseños de estas capturas?")){inp.value="";return}
  const f=new FormData();f.append("id",E.id);f.append("parte",parte);if(mas)f.append("agregar",1);a.forEach(x=>f.append("capturas[]",x));
  toast("Subiendo…");await edGuardar();await api("plant_refs",f);D=await api("estado");abrirPlant(E.id);toast("La fábrica está estudiando esa parte")}
const edCtx=()=>ctxDe(E,E.marca,E.laminas.length);
function edGran(){const g=$("#edGran"),[W,H]=L.FORMATOS[E.formato]||L.FORMATOS["4:5"],cel=innerWidth<=920,w=Math.round(Math.min(440,g.closest(".ced").clientWidth,Math.max(cel?150:260,(cel?innerHeight*.4:innerHeight-270)*W/H)));g.innerHTML=mini(edVer(edLam(),E.i),E.i,edCtx(),w);ajustarTodo(g);edK=L.ajustar(g.querySelector(".lmini"))}
function edTira(){const t=$("#edTira"),x=t.scrollLeft;t.innerHTML=E.laminas.map((l,i)=>`<button type="button" class="${i===E.i?"sel":""}" aria-label="Lámina ${i+1}" onclick="edIr(${i})">${mini(edVer(l,i),i,edCtx(),104)}</button>`).join("");t.scrollLeft=x;ajustarTodo(t)}
function edIr(i){E.i=i;if(E.alc==="internas"&&edParte()!=="interna")E.alc="una";carFotos=null;edGran();edTira();if($("#edPanel"))edPanel()}
let edT1;
function edCambio(todo){edGran();clearTimeout(edT1);edT1=setTimeout(()=>E&&edTira(),todo?0:250);edSucio()}

/* guardado automático */
let edT2=null,edEnv=Promise.resolve();
function edSucio(){if(!puede(3))return;if($("#edGuardado"))$("#edGuardado").textContent="Guardando…";clearTimeout(edT2);edT2=setTimeout(edGuardar,900)}
function edGuardar(){
  if(!E||edT2===null)return edEnv;clearTimeout(edT2);edT2=null;const x=E;
  const d=x.modo==="car"?["car_guardar",{id:x.id,laminas:x.laminas,serie:x.serie,copy_texto:x.copy,mensaje:x.mensaje}]:["plant_guardar",{id:x.id,nombre:x.nombre,spec:{formato:x.formato,serie:x.serie,enfoque:x.enfoque,estilo:x.estilo,laminas:x.laminas,partes:x.partes,internas:x.internas}}];
  edEnv=edEnv.catch(()=>{}).then(()=>api(d[0],d[1])).then(()=>{if(E===x){if($("#edGuardado")&&edT2===null)$("#edGuardado").textContent="Guardado ✓";if(x.modo==="car"&&x.estado!=="revision"){x.estado="revision";edPintar()}}},e=>{if($("#edGuardado"))$("#edGuardado").textContent="No se guardó";throw e});
  return edEnv;
}

/* controles */
const TXT={ante:"Antetítulo",numero:"Cifra o palabra",titulo:"Título",cuerpo:"Texto",a:"Rival A",b:"Rival B",nombre_a:"Nombre A",nombre_b:"Nombre B"};
const leer=(o,r)=>r.split(".").reduce((x,k)=>x?.[k],o);
function poner(o,r,v){const k=r.split(".");let x=o;k.slice(0,-1).forEach(p=>{if(!x[p]||typeof x[p]!=="object"||Array.isArray(x[p]))x[p]={};x=x[p]});if(v===undefined)delete x[k.at(-1)];else x[k.at(-1)]=v}
function edEst(r,v){
  const una=E.alc==="una",pon=l=>{if(!l.estilo||Array.isArray(l.estilo))l.estilo={};poner(l.estilo,r,v)};
  if(una)pon(edLam());else if(E.alc==="internas")edInternas().forEach(pon);else if(E.modo==="plant"){poner(E.estilo,r,v);E.laminas.forEach(l=>l.estilo&&leer(l.estilo,r)!==undefined&&poner(l.estilo,r,undefined))}else E.laminas.forEach(pon);
  edCambio();
}
let edK=1; // cuánto tuvo que encoger la lámina para que el texto quepa (1 = nada)
const edAhora=()=>L.limpiar(L.mezclar(E.estilo,edLam().estilo||{}));
const mm=(t,v,a,b,p,f,u="",k=1)=>`<div class="ctl"><span>${t}</span><div class="mm" role="group" aria-label="${t}" data-v="${v}" data-a="${a}" data-b="${b}" data-p="${p}" data-k="${k}" data-f='${JSON.stringify(f)}'><button type="button" data-d="-1" aria-label="${t}: menos" class="${v<=a?"tope":""}">−</button><span class="val ${u?"u":""}"><input inputmode="decimal" aria-label="${t}" value="${+(v*k).toFixed(1)}" onchange="mmEscribe(this)">${u}</span><button type="button" data-d="1" aria-label="${t}: más" class="${v>=b?"tope":""}">+</button></div></div>`;
const MMF={edEst:(...x)=>edEst(...x),edEnc:(...x)=>edEnc(...x),elPon:(...x)=>elPon(...x)};
function mmPon(c,v){const d=c.dataset,a=+d.a,b=+d.b;v=Math.round(Math.min(b,Math.max(a,v))*100)/100;d.v=v;c.querySelector("input").value=+(v*d.k).toFixed(1);const B=c.querySelectorAll("button");B[0].className=v<=a?"tope":"";B[1].className=v>=b?"tope":"";const [f,...x]=JSON.parse(d.f);MMF[f](...x,v)}
/* La lámina encoge sola el texto que no cabe: aquí se frena en lo que de verdad se ve. */
function mmPaso(c,s){
  const d=c.dataset,v=+d.v,p=+d.p,letra=/(titulo|cuerpo|cifra)\.tam/.test(d.f);
  if(!letra)return mmPon(c,v+s*p);
  if(s<0)return mmPon(c,(edK<.99?Math.round(v*edK):v)-p);
  if(edK<.99){mmTope();return false}
  mmPon(c,v+p);if(edK<.99){mmPon(c,v);mmTope();return false}
}
let mmT0=0;const mmTope=()=>{if(Date.now()-mmT0>1500){mmT0=Date.now();toast("Más grande ya no cabe. Acorta el texto")}};
function mmEscribe(i){const c=i.closest(".mm"),v=parseFloat(i.value.replace(",","."));mmPon(c,isNaN(v)?+c.dataset.v:v/c.dataset.k)}
function edMovFoto(enc,x,y){const o={x:50,y:50,z:1,...edLam()[enc]},v=n=>Math.min(100,Math.max(0,n));edLam()[enc]={...o,x:v(o.x-x),y:v(o.y-y)};edCambio()}
const mmFoto=enc=>`<div class="ctl"><span>Mover la foto</span><div class="mm" role="group" aria-label="Mover la foto">${[["←",-5,0,"a la izquierda"],["→",5,0,"a la derecha"],["↑",0,-5,"arriba"],["↓",0,5,"abajo"]].map(([t,x,y,n])=>`<button type="button" aria-label="Mover la foto ${n}" data-mov='["${enc}",${x},${y}]'>${t}</button>`).join("")}</div></div>`;
let mmReloj=null;const mmSuelta=()=>{clearTimeout(mmReloj);clearInterval(mmReloj);mmReloj=null};
function mmToque(b){if(!b.isConnected)return mmSuelta();if(b.dataset.mov)return edMovFoto(...JSON.parse(b.dataset.mov));if(mmPaso(b.closest(".mm"),+b.dataset.d)===false)mmSuelta()}
document.addEventListener("pointerdown",e=>{const b=e.target.closest?.(".mm button");if(!b||e.button)return;mmSuelta();mmReloj=setTimeout(()=>{mmReloj=setInterval(()=>mmToque(b),110)},420);mmToque(b)});
["pointerup","pointercancel","blur"].forEach(x=>addEventListener(x,mmSuelta));
document.addEventListener("click",e=>{const b=e.target.closest?.(".mm button");if(b&&!e.detail)mmToque(b)}); // teclado
document.addEventListener("contextmenu",e=>{if(e.target.closest?.(".mm"))e.preventDefault()});
/* Un control solo sale si en esta lámina cambia algo. */
function edSirve(r,vals){const b=JSON.stringify(edVer(edLam(),E.i)),x=edCtx(),h=v=>{const l=JSON.parse(b);if(!l.estilo||Array.isArray(l.estilo))l.estilo={};poner(l.estilo,r,v);return L.html(l,E.i,x)};const a=h(vals[0]);return vals.slice(1).some(v=>h(v)!==a)}
const cR=(r,t,a,b,p=1,u="")=>edSirve(r,[a,b])?mm(t,leer(edAhora(),r),a,b,p,["edEst",r],u):"";
const cS=(r,t,ops)=>{const v=leer(edAhora(),r);return!edSirve(r,ops.map(x=>x[0]))?"":`<div class="ctl"><span>${t}</span><div class="seg">${ops.map(([k,n])=>`<button type="button" class="${k===v?"on":""}" onclick='edEst("${r}",${JSON.stringify(k)});edPanel()'>${n}</button>`).join("")}</div></div>`};
const cC=(r,t)=>!edSirve(r,["#123456","#fedcba"])?"":`<div class="ctl"><label>${t}</label><input type="color" aria-label="${t}" value="${leer(edAhora(),r)}" oninput="edEst('${r}',this.value)" style="width:74px;height:44px;padding:3px;border:1px solid var(--linea);border-radius:8px;background:var(--carta)"></div>`;
const cF=(r,t)=>!edSirve(r,Object.keys(L.FUENTES).slice(0,2))?"":`<div class="ctl"><label>${t}</label><select class="i" aria-label="${t}" onchange="edEst('${r}',this.value)">${Object.keys(L.FUENTES).map(f=>`<option ${f===leer(edAhora(),r)?"selected":""}>${f}</option>`).join("")}</select></div>`;
let edTab="txt";
const edAlcance=()=>`<div class="ctl"><span>Aplicar a</span><div class="seg"><button type="button" class="${E.alc==="una"?"on":""}" onclick="E.alc='una';edPanel()">Solo esta lámina</button>${edParte()==="interna"&&edInternas().length>1?`<button type="button" class="${E.alc==="internas"?"on":""}" onclick="E.alc='internas';edPanel()">Todas las internas</button>`:""}<button type="button" class="${E.alc==="todas"?"on":""}" onclick="E.alc='todas';edPanel()">Todas</button></div></div>`;
function edPanel(){
  if(!puede(3)){$("#edPanel").innerHTML=`${E.pieza==="historia"?"":`<h2>${E.pieza==="post"?"Copy de Facebook":"Copy de la publicación"}</h2><div style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px">${esc(edCopy()||"Todavía no hay copy.")}</div><button class="btn sec peq" style="margin-top:10px" onclick="copiar(edCopy())">Copiar con créditos</button>`}${E.pieza==="post"?`<h2 style="margin-top:18px">Mensaje de WhatsApp</h2><div style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px">${esc(E.mensaje||"Todavía no hay mensaje.")}</div><button class="btn sec peq" style="margin-top:10px" onclick="copiar(E.mensaje)">Copiar</button>`:""}
    ${puede(2)?`<label class="l" for="edPide">Pedir un ajuste escrito</label><textarea class="i" id="edPide" placeholder="Ej.: en la 3 usa otra foto y acorta el texto"></textarea><button class="btn" style="margin-top:8px" onclick="edPedir()">Pedir ajuste</button>`:""}`;return}
  const l=edLam(),car=E.modo==="car",dob=L.doble(l.tipo),esp=L.especial(l.tipo),lug=L.sitio(l.tipo),rot=L.ROTULOS[l.tipo]||{},e=edAhora(),fijo=/^h_|^m_(post|vs|tips|meme|invita|horario)$/.test(l.tipo);
  const campo=k=>`<label class="l" for="ed_${k}">${k==="ante"&&l.tipo==="round"?"Nombre del round":rot[k]||TXT[k]}</label>${(["cuerpo","titulo"].includes(k)||(l.tipo==="m_lados"&&["a","b"].includes(k))||(["h_respuesta","m_tips"].includes(l.tipo)&&k==="a"))?`<textarea class="i" id="ed_${k}" style="min-height:${k==="cuerpo"?84:58}px" oninput="edTxt('${k}',this.value)">${esc(l[k])}</textarea>`:`<input class="i" id="ed_${k}" value="${esc(l[k])}" oninput="edTxt('${k}',this.value)">`}`;
  const filas=()=>`<label class="l">${rot.filas||"Datos"}</label>${(l.filas||[]).map((f,i)=>`<div class="fila" style="flex-wrap:nowrap;margin-bottom:6px"><input class="i" style="flex:1;min-width:0" aria-label="Dato ${i+1}, nombre" value="${esc(f[0])}" oninput="edFila(${i},0,this.value)"><input class="i" style="flex:2;min-width:0" aria-label="Dato ${i+1}, valor" value="${esc(f[1])}" oninput="edFila(${i},1,this.value)"><button class="btn sec peq" aria-label="Quitar dato" onclick="edLam().filas.splice(${i},1);edCambio();edPanel()">×</button></div>`).join("")}<button class="btn sec peq" onclick="(edLam().filas=edLam().filas||[]).push(['','']);edPanel()">＋ Dato</button>`;
  const fotoCtl=(f,enc,bus,cred,t)=>{const x=l[enc]||{};return`${t?`<label class="l">${t}</label>`:""}<div class="fila"><label class="btn sec peq">Subir foto<input type="file" hidden accept="image/jpeg,image/png,image/webp" onchange="edSubir(this,'${f}')"></label>${l[f]?`<button class="btn sec peq" onclick="edQuitarFoto('${f}')">Quitar</button>`:""}</div>
    <div class="fila" style="margin-top:8px;flex-wrap:nowrap"><input class="i" style="min-width:0" id="q_${f}" aria-label="Buscar foto con licencia libre" value="${esc(l[bus]||"")}" placeholder="Ej.: Yamaha RX 115" onkeydown="if(event.key==='Enter')edBuscar('${f}')"><button class="btn peq" onclick="edBuscar('${f}')">Buscar</button></div><div id="r_${f}"></div>
    ${l[f]?`<div style="margin-top:12px">${mmFoto(enc)}${mm("Acercar",x.z??1,1,4,.1,["edEnc",enc,"z"],"%",100)}</div>${l[cred]?`<div class="sub">Crédito: ${esc(l[cred])}</div>`:""}`:""}`};
  const otras=E.fotos?.length?`<label class="l">Fotos ya cargadas</label><div class="bank" style="max-height:190px">${E.fotos.map((f,i)=>`<button type="button" aria-label="Usar foto ${i+1}" title="${esc(f.credito||f.original||"")}" onclick="edPoner(${i})"><img loading="lazy" src="${urlCar(E.id,f.archivo)}" alt="">${f.link?"Del link":""}</button>`).join("")}</div>`:"";
  const T=[["txt","Texto",()=>L.TIPOS[l.tipo].map(k=>k==="filas"?filas():campo(k)).join("")+(["h_duelo","m_vs"].includes(l.tipo)?`<div class="ctl"><span>Nombre de la moto de abajo</span><div class="seg">${[["izq","Izquierda"],["der","Derecha"]].map(([v,n])=>`<button type="button" class="${(l.lado||"der")===v?"on":""}" onclick="edLam().lado='${v}';edCambio();edPanel()">${n}</button>`).join("")}</div></div>`:"")+(car?"":`<label class="l" for="edGuia">Qué debe decir esta lámina (guía para la fábrica)</label><textarea class="i" id="edGuia" style="min-height:58px" oninput="edLam().guia=this.value;edSucio()">${esc(l.guia)}</textarea>`)+(stkTipo(l)?`<label class="l" style="margin-top:22px">Sticker de ${L.STICKERS[stkTipo(l)].toLowerCase()}</label>`+stkEditor(l):"")],
    car&&!L.sinFoto(l.tipo)&&["foto","Foto",()=>(L.recortada(l.tipo)||(!esp&&e.foto.modo==="recorte")?`<div class="sub">El fondo se quita solo al sacar la versión final. Si subes un PNG ya recortado, se usa tal cual.</div>`:"")+fotoCtl("foto","enc","buscar","credito",dob?lug[0]:"")+(dob?fotoCtl("foto2","enc2","buscar2","credito2",lug[1]):"")+(L.triple(l.tipo)?fotoCtl("foto3","enc3","buscar3","credito3",lug[2]):"")+otras],
    !fijo&&["dis","Tamaño y lugar",()=>{const h=`${cR("titulo.tam","Tamaño del título",28,200,4)}${cR("cuerpo.tam","Tamaño del texto",20,64,2)}${["numero","veredicto"].includes(l.tipo)?cR("cifra.tam","Tamaño de la cifra",60,420,10):""}
      ${dob||esp?"":cS("bloque.pos","Texto",[["arriba","Arriba"],["centro","Centro"],["abajo","Abajo"]])+cS("bloque.alinea","Alineación",[["izq","Izquierda"],["centro","Centrada"]])+cS("bloque.caja","Caja del texto",[["ninguna","Sin caja"],["fondo","Oscura"],["clara","Blanca"],["acento","Acento"]])+cS("foto.modo","Foto",[["fondo","Completa"],["arriba","Arriba"],["abajo","Abajo"],["tarjeta","Enmarcada arriba"],["tarjeta_abajo","Enmarcada abajo"],["recorte","Sin fondo"],["ninguna","Sin foto"]])}
      ${!dob&&!esp&&!["fondo","ninguna"].includes(e.foto.modo)?cR("foto.alto","Alto de la foto",25,75,5,"%"):""}${esp?"":cS("foto.tono","Color de la foto",[["bn","Blanco y negro"],["color","A color"]])+cR("foto.brillo","Brillo de la foto",30,130,10,"%")}
      ${esp?"":dob||e.foto.modo==="fondo"?(dob?"":cS("velo.tipo","Sombra",[["abajo","Abajo"],["arriba","Arriba"],["completo","Toda"],["ninguno","Ninguna"]]))+cR("velo.fuerza","Fuerza de la sombra",0,100,10,"%"):""}`;return h.trim()?edAlcance()+h:`<div class="sub" style="padding:14px 0">En esta lámina el tamaño se ajusta solo al texto.</div>`}],
    ["ele","Logo",()=>secMarca()],
    !fijo&&["mar","Letra y color",()=>edAlcance()+cF("fuente_titulo","Letra del título")+cF("fuente_cuerpo","Letra del texto")+cS("titulo.mayus","Título",[[true,"MAYÚSCULAS"],[false,"Normal"]])+cS("titulo.cursiva","Inclinado",[[true,"Sí"],[false,"No"]])+cC("fondo","Fondo")+cC("texto","Texto")+cC("acento","Acento")
      +cS("detalle","Detalle",[["linea","Línea corta"],["barra","Línea larga"],["vertical","Barra al lado"],["ninguno","Ninguno"]])+cS("resalte","Palabras entre *asteriscos*",[["color","De color"],["caja","Con caja"]])+cS("pie.mono","Logo",[[false,"Sus colores"],[true,"Un solo color"]])+cS("pie.paginador","Paginador",[["numero","Número"],["puntos","Puntos"],["flecha","Flecha"],["ninguno","Ninguno"]])
      +`<label class="l" for="edSerie">Nombre de la serie (arriba)</label><input class="i" id="edSerie" value="${esc(E.serie)}" oninput="E.serie=this.value;edCambio()">`
      +(car?"":`<label class="l" for="edNom">Nombre de este tipo</label><input class="i" id="edNom" value="${esc(E.nombre)}" oninput="E.nombre=this.value;edSucio()"><div class="ctl"><span>Formato</span><div class="seg">${["4:5","3:4","1:1"].map(f=>`<button type="button" class="${f===E.formato?"on":""}" onclick="E.formato='${f}';edCambio(true);edPanel()">${f}</button>`).join("")}</div></div>`)],
    car&&E.pieza!=="historia"&&["copy",E.pieza==="post"?"Copy de Facebook":"Copy",()=>`<textarea class="i" aria-label="Copy" style="min-height:190px" oninput="E.copy=this.value;edSucio()">${esc(E.copy)}</textarea><button class="btn sec peq" style="margin-top:8px" onclick="copiar(edCopy())">Copiar con créditos</button>`+(E.fuentes.length?`<label class="l">Fuentes</label>`+`<div class="fuentes">${E.fuentes.map(f=>/^https?:\/\//i.test(f.url||"")?`<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.titulo||f.url)}</a>`:"").join("")}</div>`:"")],
    car&&E.pieza==="post"&&["wa","WhatsApp",()=>`<textarea class="i" aria-label="Mensaje de WhatsApp" style="min-height:150px" oninput="E.mensaje=this.value;edSucio()">${esc(E.mensaje)}</textarea><div class="sub" style="margin-top:6px">Lo que va entre *asteriscos* sale en negrilla en WhatsApp.</div><button class="btn sec peq" style="margin-top:8px" onclick="copiar(E.mensaje)">Copiar</button>`],
    !car&&["enf","Guía",()=>`<label class="l">Cómo cuenta este tipo</label>`+`<textarea class="i" aria-label="Forma de contar" style="min-height:130px" oninput="E.enfoque=this.value;edSucio()">${esc(E.enfoque)}</textarea><div class="sub" style="margin-top:6px">Tono, gancho y remate. La fábrica lo sigue en cada carrusel de este tipo.</div>`+(fijo?`<label class="l" for="edNom">Nombre de este tipo</label><input class="i" id="edNom" value="${esc(E.nombre)}" oninput="E.nombre=this.value;edSucio()">`:"")]].filter(Boolean);
  if(!T.some(x=>x[0]===edTab))edTab="txt";const tx=$("#edPanel .edt")?.scrollLeft||0;
  $("#edPanel").innerHTML=`<div class="fila"><h2 style="margin:0">${edTitulo()}</h2><select class="i ml" style="width:auto" aria-label="Tipo de lámina" onchange="edLam().tipo=this.value;edCambio(true);edPanel()">${Object.keys(L.TIPOS).filter(t=>t===l.tipo||(L.deHis(t)===L.deHis(l.tipo)&&(E.pieza==="post")===["m_post","m_vs","m_tips"].includes(t)&&(!L.deSM(t)||E.marca==="soymotero"))).map(t=>`<option value="${t}" ${t===l.tipo?"selected":""}>${L.NOMBRES[t]}</option>`).join("")}</select></div>
    <div class="edt" role="tablist" aria-label="Qué cambiar">${T.map(([k,t])=>`<button type="button" role="tab" data-t="${k}" aria-selected="${k===edTab}" class="${k===edTab?"on":""}" onclick="edIrTab('${k}')">${t}</button>`).join("")}</div>
    <div class="edc" role="tabpanel">${T.find(x=>x[0]===edTab)[2]()}</div>
    <label class="l" for="edPide" style="border-top:1px solid var(--linea);padding-top:16px">O pídele el cambio a la fábrica</label><textarea class="i" id="edPide" aria-label="Ajuste" style="margin-top:8px" placeholder="${car?E.pieza==="carrusel"?"Ej.: en la 3 usa otra foto y acorta el texto; la portada más directa":"Ej.: otra foto y un título con más curiosidad":"Ej.: el texto más pequeño y la foto más alta"}"></textarea><button class="btn" style="margin-top:8px" onclick="edPedir()">Pedir ajuste</button>`;
  $("#edPanel .edt").scrollLeft=tx;
}
function edIrTab(k){edTab=k;edPanel();$(`#edPanel .edt [data-t="${k}"]`)?.scrollIntoView({block:"nearest",inline:"nearest"})}
/* Tocar la lámina abre lo que se tocó: el texto en su casilla, la foto o el logo. */
function edBajo(x,y){ // qué hay bajo el dedo: lo más pequeño que lo contenga (los textos no reciben toques, así que se busca por posición)
  const v=[...$("#edGran").querySelectorAll(".lam *")].map(e=>({e,r:e.getBoundingClientRect()})).filter(({r})=>r.width&&r.height&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom);
  return v.filter(({e})=>e.matches("[data-el]")||(e.tagName==="IMG"&&(e.closest(".pie")||/car_elem|obrero_logo|f=logo/.test(e.src)))||[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).sort((a,b)=>a.r.width*a.r.height-b.r.width*b.r.height)[0]?.e}
function edTocar(x,y){
  const t=edBajo(x,y),l=edLam();if(!t)return E.modo==="car"&&!L.sinFoto(l.tipo)?edIrTab("foto"):0;
  if(t.closest(".pie,[data-el]")||t.tagName==="IMG")return edIrTab("ele");
  const n=v=>String(v??"").replace(/\*/g,"").replace(/\s+/g," ").trim().toLowerCase(),q=n(t.textContent),m=edVer(l,E.i);
  const k=L.TIPOS[l.tipo].filter(k=>k!=="filas"&&n(m[k])).find(k=>n(m[k]).includes(q)||q.includes(n(m[k])));
  edIrTab("txt");if(k&&!matchMedia("(pointer:coarse)").matches){const c=$("#ed_"+k);c?.focus({preventScroll:true});c?.select()}
}
function edTxt(k,v){edLam()[k]=v;edCambio()}
function edFila(i,j,v){edLam().filas[i][j]=v;edCambio()}
function edEnc(enc,k,v){const l=edLam();l[enc]={x:50,y:50,z:1,...l[enc],[k]:v};edCambio()}
const edCopy=()=>{const c=[...new Set(E.laminas.flatMap(l=>[l.foto&&l.credito,l.foto2&&l.credito2,l.foto3&&l.credito3]).filter(x=>x&&!(E.pieza==="post"&&/soymotero/i.test(x))))];return E.copy+(c.length?"\n\nFotos:\n"+c.map(x=>"- "+x).join("\n"):"")};
function edMover(d){const j=E.i+d;if(j<0||j>=E.laminas.length)return;if(edFijo()&&(edParte()!=="interna"||edParte(j)!=="interna"))return toast("La portada y el cierre no cambian de puesto");[E.laminas[E.i],E.laminas[j]]=[E.laminas[j],E.laminas[E.i]];E.i=j;edCambio(true);edPanel()}
const edFijo=()=>E.modo==="plant"&&E.partes;
function edDuplicarLam(){if(edFijo()&&edParte()!=="interna")return toast("Solo se duplican las internas");if(edFijo()&&edInternas().length>=8)return toast("Máximo 8 diseños de internas");if(E.laminas.length>=20)return toast("Máximo 20 láminas");{const c=JSON.parse(JSON.stringify(edLam()));if(c.parte)c.parte="interna";E.laminas.splice(E.i+1,0,c)}E.i++;edCambio(true);edPanel()}
function edQuitarLam(){if(edFijo()&&(edParte()==="portada"||(edParte()==="interna"&&edInternas().length<2)))return toast("Un tipo necesita portada y al menos una interna");if(E.laminas.length<2)return toast("Debe quedar al menos una");if(!confirm("¿Quitar esta lámina?"))return;E.laminas.splice(E.i,1);E.i=Math.min(E.i,E.laminas.length-1);edCambio(true);edPanel()}

/* fotos */
const EN={foto:["enc","credito","buscar"],foto2:["enc2","credito2","buscar2"],foto3:["enc3","credito3","buscar3"]};
function edAsignar(f,archivo,credito,l=edLam()){const [enc,cred]=EN[f];l[f]=archivo;delete l[enc];if(credito)l[cred]=credito;else delete l[cred];edCambio(true);edPanel()}
function edQuitarFoto(f){const l=edLam();EN[f].concat(f).forEach(k=>delete l[k]);edCambio(true);edPanel()}
async function edSubir(inp,f){const a=inp.files[0];if(!a)return;const x=E,l=edLam(),d=new FormData();d.append("id",E.id);d.append("foto",a);toast("Subiendo…");await edGuardar();const r=await api("car_foto",d);if(E!==x)return;E.fotos.push({archivo:r.archivo,original:a.name});edAsignar(f,r.archivo,"",l)}
async function edBuscar(f){const q=$("#q_"+f).value.trim(),c=$("#r_"+f);if(!q)return toast("Escribe qué foto buscar");edLam()[EN[f][2]]=q;edSucio();c.innerHTML=`<div class="sub" style="padding:10px 0">Buscando…</div>`;
  try{carFotos=(await api("car_buscar",{q})).fotos}catch(e){c.innerHTML="";return}
  c.innerHTML=carFotos.length?`<div class="bank">${carFotos.map((x,i)=>`<button type="button" onclick="edUsar(${i},'${f}')" title="${esc(x.credito)}"><img loading="lazy" src="${esc(x.mini)}" alt="${esc(x.titulo.replace(/^File:/,""))}" onerror="this.style.display='none'">${esc(x.medidas)}</button>`).join("")}</div>`:`<div class="sub" style="padding:10px 0">No hay fotos libres con ese nombre. Prueba en inglés o con menos palabras.</div>`}
async function edUsar(i,f){const x=carFotos[i],ed=E,l=edLam();toast("Trayendo la foto…");await edGuardar();const r=await api("car_usar_foto",{id:E.id,ref:x.ref});if(E!==ed)return;E.fotos.push({archivo:r.archivo,original:x.titulo,credito:x.credito});edAsignar(f,r.archivo,x.credito,l)}
function edPoner(i){const f=E.fotos[i],l=edLam();let c=f.credito;E.laminas.forEach(x=>{if(x.foto===f.archivo)c=c||x.credito;if(x.foto2===f.archivo)c=c||x.credito2;if(x.foto3===f.archivo)c=c||x.credito3});
  edAsignar(L.doble(l.tipo)&&l.foto&&!l.foto2?"foto2":L.triple(l.tipo)&&l.foto&&!l.foto3?"foto3":"foto",f.archivo,c)}
function edArrastre(){
  const g=$("#edGran");if(!puede(3)||OCUPADO.includes(E.estado))return;let p=null,toque=null;
  g.onpointerdown=e=>{toque=e.button?null:{x:e.clientX,y:e.clientY};const l=edLam(),r=g.firstElementChild.getBoundingClientRect();
    const k=e.target.closest?.("[data-el]")?.dataset.el;
    if(k!==undefined){const o=l.elementos[k];if(elSel!==+k){elSel=+k;edPanel()}p={el:o,x:e.clientX,y:e.clientY,i:{x:o.x??50,y:o.y??50},w:r.width,h:r.height};g.setPointerCapture(e.pointerId);g.classList.add("mov");return}
    if(E.modo!=="car")return;
    const py=(e.clientY-r.top)/r.height,px=(e.clientX-r.left)/r.width,f=l.tipo==="m_podio"?(py<.33?"foto":py<.67?"foto2":"foto3"):l.tipo==="m_lupa"?(px<.36&&py<.29?"foto2":"foto"):L.doble(l.tipo)&&(L.especial(l.tipo)&&!["m_duelo","m_vs"].includes(l.tipo)&&!L.deHis(l.tipo)?e.clientX>r.left+r.width/2:e.clientY>r.top+r.height/2)?"foto2":"foto";if(!l[f])return;
    p={x:e.clientX,y:e.clientY,enc:EN[f][0],i:{x:50,y:50,z:1,...l[EN[f][0]]},w:r.width,h:r.height};g.setPointerCapture(e.pointerId);g.classList.add("mov")};
  g.onpointermove=e=>{if(toque&&Math.hypot(e.clientX-toque.x,e.clientY-toque.y)>6)toque=null;if(!p||toque)return;if(p.el){const v=(a,d)=>Math.round(Math.min(120,Math.max(-20,a+d*100))*10)/10;p.el.x=v(p.i.x,(e.clientX-p.x)/p.w);p.el.y=v(p.i.y,(e.clientY-p.y)/p.h);return edCambio()}const v=(a,d)=>Math.round(Math.min(100,Math.max(0,a-d*130))*10)/10,l=edLam();l[p.enc]={x:v(p.i.x,(e.clientX-p.x)/p.w),y:v(p.i.y,(e.clientY-p.y)/p.h),z:p.i.z};edCambio()};
  g.onpointerup=()=>{p=null;g.classList.remove("mov");const t=toque;toque=null;if(t&&$("#edPanel"))edTocar(t.x,t.y)};g.onpointercancel=()=>{p=toque=null;g.classList.remove("mov")};
}

/* acciones */
async function edIrA(a,d,estado,msg){await edGuardar();await api(a,{id:E.id,...d});E.estado=estado;E.paso="En cola";toast(msg);D=await api("estado");edPintar();scrollTo(0,0)}
async function edLibres(){if(confirm("¿Cambiar todas las fotos del link? Las del link quedan guardadas por si quieres volver a ponerlas."))await edIrA("car_fotos_libres",{},"cola_ajuste","Buscando fotos libres")}
async function edPedir(){const t=$("#edPide").value.trim();if(!t)return toast("Escribe qué hay que cambiar");await edIrA(E.modo==="car"?"car_pedir":"plant_pedir",{feedback:t},E.modo==="car"?"cola_ajuste":"pendiente","Ajuste en cola")}
async function edFinal(){
  const sin=E.laminas.map((l,i)=>{const m=L.limpiar(L.mezclar(E.estilo,l.estilo||{})).foto.modo;return (L.sinFoto(l.tipo)?false:L.sobra2(l.tipo)?!l.foto:L.doble(l.tipo)?!l.foto||!l.foto2||(L.triple(l.tipo)&&!l.foto3):m!=="ninguna"&&!l.foto)?i+1:0}).filter(Boolean);
  if(sin.length){edIr(sin[0]-1);return toast(`Falta la foto en la lámina ${sin.join(", ")}`)}
  await edIrA("car_final",{},"cola_final","Generando la versión final")}
async function edReintentar(){const a=E.modo==="car";await api(a?"car_reintentar":"plant_reintentar",{id:E.id});D=await api("estado");if(a)await abrirCar(E.id);else abrirPlant(E.id)}
async function edAprobar(){await edGuardar();await api("plant_aprobar",{id:E.id});E.estado="aprobada";toast("Aprobado: ya lo puedes usar en Crear");D=await api("estado");edPintar()}
async function edDuplicar(){await edGuardar();const r=await api("plant_duplicar",{id:E.id});D=await api("estado");abrirPlant(r.id);toast("Copia lista")}
async function edBorrar(){if(!confirm(E.modo==="car"?"¿Borrar esta pieza del panel? (Lo que ya está en Drive no se toca)":"¿Borrar este tipo? Los carruseles que ya lo usaron no cambian."))return;clearTimeout(edT2);edT2=null;await api(E.modo==="car"?"car_borrar":"plant_borrar",{id:E.id});edSalir();D=await api("estado");pintar()}
async function edPublicado(v){await api("car_publicado",{id:E.id,valor:v});E.estado=v?"publicado":"listo";edPintar()}
const urlFinal=n=>`${urlCar(E.id,`final-${n}.png`)}&v=${E.version}&bajar=1`;
async function edBajar(){for(let n=1;n<=E.finales;n++){const a=document.createElement("a");a.href=urlFinal(n);a.download=`${nomFinal(n)}.png`;document.body.append(a);a.click();a.remove();await new Promise(r=>setTimeout(r,450))}}
addEventListener("beforeunload",e=>{if(edT2!==null&&E){edGuardar();e.preventDefault()}});
