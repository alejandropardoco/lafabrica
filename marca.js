/* la fábrica. — logos y elementos gráficos de la marca (dentro de Marcas → Editar kit). */
const elemUrl=(m,e)=>`api.php?a=car_elem&m=${encodeURIComponent(m)}&n=${encodeURIComponent(e.archivo)}`;
const elemVivos=(m,cl)=>(m?.kit?.[cl]||[]).filter(e=>!e.quitado);
const ELEM={
  logos:{t:"Logos",d:"Sube todas las versiones: completo, símbolo, una tinta. Los carruseles usan la primera que se lea bien sobre el fondo de cada lámina. Los videos siguen con el logo principal.",campo:"fondo",ops:[["oscuro","Para fondo oscuro"],["claro","Para fondo claro"],["cualquiera","Para cualquier fondo"]]},
  graficos:{t:"Elementos gráficos",d:"Texturas, marcos, flechas, íconos o stickers. Lo mejor es PNG con fondo transparente. Los pones en las láminas desde el editor de Tipos o de Carruseles.",campo:"uso",ops:[["fondo","Fondo o textura"],["marco","Marco"],["adorno","Adorno suelto"]]}
};
document.head.insertAdjacentHTML("beforeend",`<style>
.elg{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-top:14px}
.elx{border:1px solid var(--linea);border-radius:12px;padding:10px;background:var(--carta);min-width:0;display:grid;gap:8px}
.elx .ver{height:120px;border-radius:8px;display:grid;place-items:center;overflow:hidden;padding:10px;background:repeating-conic-gradient(#d9d6cf 0 25%,#f3f1ec 0 50%) 0 0/20px 20px}
.elx .ver.oscuro{background:#191919}.elx .ver.claro{background:#f7f5f0}
.elx .ver img{max-width:100%;max-height:100px;object-fit:contain}
.elx .i{padding:8px 10px;font-size:13px}
</style>`);
function pintarElems(){
  const c=$("#elemMarca");if(!c||!marcaEdit?.id)return;const m=marcaEdit;
  c.innerHTML=Object.entries(ELEM).map(([cl,x])=>{const L=elemVivos(m,cl);return`<div class="carta" style="background:var(--papel);margin-top:14px"><div class="fila"><h2 style="margin:0">${x.t}</h2>
    <label class="btn peq ml" style="position:relative">Subir<input type="file" aria-label="Subir ${x.t.toLowerCase()}" multiple accept="image/png,image/jpeg,image/webp,image/svg+xml" style="position:absolute;inset:0;opacity:0;width:100%;cursor:pointer" onchange="elemSubir(this,'${cl}')"></label></div>
    <div class="sub" style="margin-top:6px">${x.d}</div>
    ${L.length?`<div class="elg">${L.map((e,i)=>`<div class="elx"><div class="ver ${cl==="logos"?e.fondo:""}"><img loading="lazy" src="${elemUrl(m.id,e)}" alt="${esc(e.nombre)}"></div>
      <input class="i" aria-label="Nombre" value="${esc(e.nombre)}" maxlength="60" onchange="elemEditar('${cl}','${e.id}',{nombre:this.value})">
      <select class="i" aria-label="${cl==="logos"?"Para qué fondo":"Cómo se usa"}" onchange="elemEditar('${cl}','${e.id}',{${x.campo}:this.value})">${x.ops.map(([k,t])=>`<option value="${k}" ${k===e[x.campo]?"selected":""}>${t}</option>`).join("")}</select>
      <div class="fila">${cl==="logos"&&i?`<button class="btn sec peq" onclick="elemEditar('${cl}','${e.id}',{primero:1})">Usar primero</button>`:""}<button class="btn sec peq" onclick="elemQuitar('${cl}','${e.id}')">Quitar</button></div></div>`).join("")}</div>`:`<div class="sub" style="margin-top:12px"><b>Todavía no hay.</b></div>`}</div>`}).join("");
}
/* Lee la imagen en el navegador: pasa SVG a PNG y adivina para qué sirve. Todo se puede cambiar después. */
async function elemLeer(f,cl){
  const u=URL.createObjectURL(f);
  try{
    const im=new Image();im.src=u;await im.decode();
    const svg=f.type==="image/svg+xml",r=(im.naturalHeight||1)/(im.naturalWidth||1);
    const w0=im.naturalWidth||1000,k=svg?2000/Math.max(w0,w0*r):1;
    let archivo=f,W=Math.max(1,Math.round(w0*k)),H=Math.max(1,Math.round(w0*r*k));
    if(svg){const g=document.createElement("canvas");g.width=W;g.height=H;g.getContext("2d").drawImage(im,0,0,W,H);
      archivo=new File([await new Promise(o=>g.toBlob(o,"image/png"))],f.name.replace(/\.svg$/i,"")+".png",{type:"image/png"})}
    const n=64,g=document.createElement("canvas");g.width=g.height=n;const x=g.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0,n,n);
    const d=x.getImageData(0,0,n,n).data;let vis=0,luz=0,cen=0,cenT=0;
    for(let i=0;i<n*n;i++){const a=d[i*4+3]/255,px=i%n,py=i/n|0;vis+=a;luz+=a*(d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114);if(px>16&&px<48&&py>16&&py<48){cen+=a;cenT++}}
    const lleno=vis/(n*n),alfa=lleno<.985,media=vis?luz/vis:128,parado=H/W>=.95;
    return{archivo,alfa,valor:cl==="logos"?(!alfa?"cualquiera":media>165?"oscuro":media<90?"claro":"cualquiera")
      :!alfa?"fondo":parado&&cen/cenT<.05&&W>=700?"marco":"adorno"};
  }finally{URL.revokeObjectURL(u)}
}
function elemAplicar(r){["logos","graficos"].forEach(k=>marcaEdit.kit[k]=r[k]);const m=D.marcas.find(x=>x.id===marcaEdit.id);if(m)["logos","graficos"].forEach(k=>m.kit[k]=r[k]);pintarElems()}
async function elemSubir(inp,cl){
  const L=[...inp.files];inp.value="";let ok=0;
  for(const f of L){
    let x;try{x=await elemLeer(f,cl)}catch(e){toast(`No pude abrir ${f.name}`);continue}
    const d=new FormData();d.append("marca",marcaEdit.id);d.append("clase",cl);d.append("nombre",f.name.replace(/\.\w+$/,"").replace(/[_-]+/g," "));d.append(ELEM[cl].campo,x.valor);if(x.alfa)d.append("alfa",1);d.append("archivo",x.archivo);
    toast(`Subiendo ${ok+1} de ${L.length}…`);try{elemAplicar(await api("car_elem_subir",d));ok++}catch(e){break}
  }
  if(ok)toast(ok===1?"Listo. Revisa el nombre y el uso":`${ok} listos. Revisa los nombres y el uso`);
}
async function elemEditar(cl,elem,d){elemAplicar(await api("car_elem_editar",{marca:marcaEdit.id,clase:cl,elem,...d}))}
async function elemQuitar(cl,elem){if(!confirm("¿Quitarlo de la marca? Lo que ya lo usa no cambia."))return;elemAplicar(await api("car_elem_quitar",{marca:marcaEdit.id,clase:cl,elem}))}

/* ---------- en el editor de láminas ---------- */
let elSel=0;
const edGraf=x=>(marcaDe(E.marca).kit?.graficos||[]).find(g=>g.id===x.id);
function secMarca(){
  const m=marcaDe(E.marca),l=edLam(),e=edAhora(),lo=(m.kit?.logos||[]).filter(x=>!x.quitado||x.id===e.pie.logo_id),G=elemVivos(m,"graficos"),X=l.elementos||[];
  elSel=Math.max(0,Math.min(elSel,X.length-1));const s=X[elSel],gs=s&&edGraf(s);
  const rango=(k,t,a,b,p,d)=>`<div class="ctl"><label>${t}</label><input type="range" aria-label="${t}" min="${a}" max="${b}" step="${p}" value="${s[k]??d}" oninput="elPon('${k}',+this.value)"></div>`;
  return`${edAlcance()}${cS("pie.logo","Logo",[[true,"Sí"],[false,"No"]])}
    ${e.pie.logo?`${lo.length?`<div class="ctl"><label>Versión</label><select class="i" aria-label="Versión del logo" onchange="edEst('pie.logo_id',this.value);edPanel()"><option value="">Automática, según el fondo</option>${lo.map(x=>`<option value="${x.id}" ${x.id===e.pie.logo_id?"selected":""}>${esc(x.nombre)}</option>`).join("")}</select></div>`:""}
      <div class="ctl"><label>Posición</label><select class="i" aria-label="Posición del logo" onchange="edEst('pie.logo_pos',this.value)">${[["abajo_izq","Abajo, izquierda"],["abajo_centro","Abajo, centro"],["abajo_der","Abajo, derecha"],["arriba_izq","Arriba, izquierda"],["arriba_centro","Arriba, centro"],["arriba_der","Arriba, derecha"]].map(([k,t])=>`<option value="${k}" ${k===e.pie.logo_pos?"selected":""}>${t}</option>`).join("")}</select></div>
      ${cR("pie.logo_tam","Tamaño del logo",40,180,2)}`:""}
    <label class="l">Elementos en esta lámina</label>
    ${X.length?`<div class="seg">${X.map((x,i)=>`<button type="button" class="${i===elSel?"on":""}" onclick="elSel=${i};edPanel()">${esc(edGraf(x)?.nombre||"Ya no existe")}</button>`).join("")}</div>
      ${gs?`${gs.uso==="adorno"?`<div class="sub" style="margin:8px 0">Arrástralo en la lámina para moverlo.</div>${rango("w","Tamaño",3,150,1,30)}${rango("giro","Giro",-180,180,1,0)}`:""}${rango("op","Opacidad",5,100,1,100)}
        ${gs.uso==="adorno"?`<div class="ctl"><span>Va</span><div class="seg"><button type="button" class="${s.tras?"":"on"}" onclick="elPon('tras',false);edPanel()">Encima del texto</button><button type="button" class="${s.tras?"on":""}" onclick="elPon('tras',true);edPanel()">Detrás del texto</button></div></div>`:""}`:""}
      <div class="fila" style="margin-top:8px"><button class="btn sec peq" onclick="elQuitar()">Quitar de la lámina</button>${edInternas().length>1?`<button class="btn sec peq" onclick="elCopiar(true)">Poner en las internas</button>`:""}<button class="btn sec peq" onclick="elCopiar(false)">Poner en todas</button></div>`:`<div class="sub">Ninguno.</div>`}
    ${G.length?`<label class="l">Agregar</label><div class="bank" style="max-height:200px">${G.map(g=>`<button type="button" onclick="elAgregar('${g.id}')" title="${esc(g.nombre)}"><img loading="lazy" style="object-fit:contain;padding:6px" src="${elemUrl(m.id,g)}" alt="">${esc(g.nombre)}</button>`).join("")}</div>`:`<div class="sub" style="margin-top:8px">Sube tus elementos en Marcas → Editar kit.</div>`}`;
}
function elAgregar(id){const l=edLam(),g=edGraf({id});if((l.elementos||[]).length>=12)return toast("Máximo 12 elementos por lámina");
  (l.elementos=l.elementos||[]).push(g.uso==="adorno"?{id,x:50,y:50,w:30,giro:0,op:100}:{id,op:g.uso==="fondo"&&!g.alfa?30:100});elSel=l.elementos.length-1;edCambio();edPanel()}
function elPon(k,v){const x=edLam().elementos[elSel];if(v===false)delete x[k];else x[k]=v;edCambio()}
function elQuitar(){edLam().elementos.splice(elSel,1);edCambio();edPanel()}
function elCopiar(int){const s=edLam().elementos[elSel];(int?edInternas():E.laminas).forEach(l=>{if(l===edLam())return;const o=(l.elementos||[]).filter(x=>x.id!==s.id);if(o.length<12)l.elementos=[...o,{...s}]});edCambio(true);toast(int?"Puesto en las internas":"Puesto en todas")}
