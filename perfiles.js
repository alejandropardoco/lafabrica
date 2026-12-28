/* la fábrica. — Marcas: identidad + pilares, y cada pilar con lo propio de carrusel, reel e historia. Lo vacío se hereda. */
let mTab="pilares",mPil=null,mFmt="general",mSucia=false;
const FMT={general:"General",carrusel:"Carrusel",reel:"Reel",historia:"Historia"};
const mk=()=>marcaEdit.kit,pilAct=()=>(mk().pilares||[]).find(p=>p.id===mPil);
const fmtDe=(p,f)=>{p.formatos=p.formatos&&!Array.isArray(p.formatos)?p.formatos:{};if(!p.formatos[f]||Array.isArray(p.formatos[f]))p.formatos[f]={};return p.formatos[f]};
const lineas=t=>t.split("\n").map(s=>s.trim()).filter(Boolean);
const aEstructura=t=>lineas(t).map(s=>{const i=s.indexOf(":");return i<0?{parte:s,instruccion:""}:{parte:s.slice(0,i).trim(),instruccion:s.slice(i+1).trim()}});
const deEstructura=e=>(e||[]).map(x=>x.instruccion?`${x.parte}: ${x.instruccion}`:x.parte).join("\n");
/* Un diseño es de un pilar, de varios (pilares) o de toda la marca. */
const enPilares=p=>(p.pilares||"").split(",").filter(Boolean).map(x=>pilarVigente(p.marca_id,x));
const tiposDe=(marca,pilar,pieza="carrusel")=>D.plantillas.filter(p=>p.marca_id===marca&&p.pieza===pieza&&(pilarVigente(marca,p.pilar)===pilar||!!pilar&&!p.pilar&&enPilares(p).includes(pilar)));
/* Los que sirven en un pilar. En «pilares» el orden dice qué tan propio es: el primero es su casa. */
const sirven=(marca,pilar,pieza)=>[...tiposDe(marca,pilar,pieza).sort((a,b)=>enPilares(a).indexOf(pilar)-enPilares(b).indexOf(pilar)),...(pilar?tiposDe(marca,"",pieza).filter(p=>!p.pilares):[])];
document.head.insertAdjacentHTML("beforeend",`<style>
.mbar{position:sticky;top:0;z-index:20;background:var(--papel);padding:10px 0;margin-bottom:6px}
.pfila{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;padding:13px 14px;border:1px solid var(--linea);border-radius:13px;background:var(--carta);margin-bottom:8px}
.pfila:hover,.pfila:focus-visible{border-color:var(--tinta)}.pfila .em{font-size:21px;width:28px;text-align:center;flex:none}
.pfila .tx{flex:1;min-width:0}.pfila .tx b{display:block}.pfila .tx .sub{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pfila .cu{font-size:12px;color:var(--suave);white-space:nowrap;text-align:right}
@media (max-width:760px){.pfila .cu{display:none}.pfila .tx .sub{white-space:normal}}
</style>`);
document.addEventListener("input",e=>{if(marcaEdit&&e.target.closest("#mForm")){mSucia=true;pintarSucia()}});
document.addEventListener("change",e=>{if(marcaEdit&&e.target.closest("#mForm")&&e.target.type!=="file"){mSucia=true;pintarSucia()}});
addEventListener("beforeunload",e=>{if(mSucia&&marcaEdit)e.preventDefault()});
function pintarSucia(){const b=$("#mGuardar");if(b){b.disabled=!mSucia;b.textContent=mSucia?"Guardar cambios":"Guardado"}}

function abrirMarca(id,pil,fmt){marcaEdit=JSON.parse(JSON.stringify(D.marcas.find(x=>x.id===id)));mSucia=false;mTab="pilares";mPil=pil||null;mFmt=fmt||"general";if(vista!=="marcas")ir("marcas");else vMarcas();scrollTo(0,0)}
function cerrarMarca(){if(mSucia&&!confirm("Hay cambios sin guardar. ¿Salir de todas formas?"))return;marcaEdit=null;mPil=null;mSucia=false;vMarcas()}
function vMarcas(){
  if(marcaEdit){editorMarca();return}
  $("#v-marcas").innerHTML=`<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(270px,1fr))">${D.marcas.map(m=>{const P=m.kit.pilares||[];return`<div class="carta">
    <div class="fila">${m.kit.logo?`<img src="${logoUrl(m)}" alt="" style="height:38px;max-width:110px;object-fit:contain;border-radius:8px;background:#191919;padding:4px">`:`<span class="mdot" style="background:${m.color};width:14px;height:14px"></span>`}<h3>${esc(m.nombre)}</h3></div>
    <div class="sub" style="margin:8px 0 12px">${P.length} pilares · ${D.plantillas.filter(t=>t.marca_id===m.id).length} tipos de carrusel · ${(D.referencias||[]).filter(r=>r.marca_id===m.id).length} referentes de reel</div>
    <div class="fila" style="gap:5px">${P.map(p=>`<button class="chip" style="font-size:12px;padding:5px 10px" onclick="abrirMarca('${m.id}','${p.id}')">${esc(p.emoji||"•")} ${esc(p.nombre)}</button>`).join("")}</div>
    <button class="btn sec" style="margin-top:14px;width:100%" onclick="abrirMarca('${m.id}')">Abrir perfil</button></div>`}).join("")}
    <button class="btn sec" style="min-height:160px;border-style:dashed;border-radius:16px" onclick="nuevaMarca()">＋ Nueva marca</button></div>`;
}
const logoUrl=m=>`api.php?a=archivo&f=logo&m=${m.id}&r=${m.kit.logo_v||0}`;
function nuevaMarca(){const b=D.marcas[0]?.kit||{};
  marcaEdit={id:"",nombre:"",color:"#CD2A18",kit:{voz:b.voz||VOCES[0],voz2:b.voz2||VOCES[1],velocidad:b.velocidad||"+8%",marca_video:"",acento:"#CD2A18",fondo:"#111111",reglas:[],cta:"",hashtags:[],carpeta_drive:"",tono:"",pilares:[]}};mTab="identidad";mPil=null;mSucia=true;vMarcas()}
const campo=(l,html,nota)=>`<label class="l">${l}</label>${html}${nota?`<div class="sub" style="margin-top:5px">${nota}</div>`:""}`;

function editorMarca(){
  const m=marcaEdit,p=mPil&&pilAct();if(mPil&&!p)mPil=null;
  $("#v-marcas").innerHTML=`<div class="mbar fila"><button class="btn sec peq" onclick="${p?"mPil=null;editorMarca()":"cerrarMarca()"}">← ${p?"Pilares":"Marcas"}</button>
      <span class="mdot" style="background:${m.color}"></span><b style="min-width:0">${esc(m.nombre||"Nueva marca")}${p?` · ${esc(p.emoji||"")} ${esc(p.nombre)}`:""}</b>
      <button class="btn rojo peq" style="margin-left:auto" id="mGuardar" onclick="guardarMarca()"></button></div>
    ${p?`<div class="tabs" role="group" aria-label="Formato">${Object.entries(FMT).filter(([k])=>k==="general"||marcados(p).some(x=>x[0]===k)).map(([k,t])=>`<button class="chip ${mFmt===k?"activo":""}" aria-pressed="${mFmt===k}" onclick="mFmt='${k}';editorMarca()">${t}</button>`).join("")}</div>`
      :m.id?`<div class="tabs" role="group" aria-label="Sección">${[["pilares","Pilares"],["identidad","Identidad"]].map(([k,t])=>`<button class="chip ${mTab===k?"activo":""}" aria-pressed="${mTab===k}" onclick="mTab='${k}';editorMarca()">${t}</button>`).join("")}</div>`:""}
    <div id="mForm">${p?({general:pilGeneral,carrusel:pilCarrusel,reel:pilReel,historia:pilHistoria})[mFmt](p):mTab==="identidad"||!m.id?identidad(m):listaPilares(m)}</div>`;
  pintarSucia();pintarRefs();pintarTipos();if(!p)pintarElems();
}

/* ---------- identidad ---------- */
const caja=(k,c,t,ej,alto)=>campo(t,`<textarea class="i" id="f_${c}" style="min-height:${alto||64}px" placeholder="${ej}" oninput="mk().${c}=this.value">${esc(k[c]||"")}</textarea>`);
function identidad(m){const k=m.kit;return`<div class="carta" style="margin-bottom:14px"><h2>La marca en pocas palabras</h2><div class="sub">La IA lee esto antes de escribir cualquier pieza.</div><div class="grid dos"><div>${caja(k,"que_es","Qué es","Medio, tienda, marca personal… y de qué")}${caja(k,"lema","Lema","La frase de la marca")}</div><div>${caja(k,"publico","A quién le habla","Edad, dónde vive y qué le interesa")}${caja(k,"promesa","Qué promete","Qué se lleva quien la sigue")}</div></div></div>
  <div class="carta"><div class="grid dos"><div>
    ${campo("Nombre",`<input class="i" value="${esc(m.nombre)}" oninput="marcaEdit.nombre=this.value">`)}
    ${campo("Nombre que sale en el video",`<input class="i" value="${esc(k.marca_video||"")}" oninput="mk().marca_video=this.value">`)}
    <div class="fila"><div style="flex:1">${campo("Color en el panel",`<input class="i" type="color" style="height:44px;padding:4px" value="${m.color}" oninput="marcaEdit.color=this.value">`)}</div>
    <div style="flex:1">${campo("Color de acento",`<input class="i" type="color" style="height:44px;padding:4px" value="${k.acento||"#FFB000"}" oninput="mk().acento=this.value.toUpperCase()">`)}</div></div>
    <div class="fila"><div style="flex:1">${campo("Voz principal",selVoz("voz",k.voz))}</div><div style="flex:1">${campo("Voz 2 (diálogos)",selVoz("voz2",k.voz2))}</div></div>
    <div class="fila"><div style="flex:1">${campo("Velocidad de voz",`<input class="i" value="${esc(k.velocidad||"+8%")}" oninput="mk().velocidad=this.value">`)}</div>
    <div style="flex:1">${campo("Carpeta en Drive",`<input class="i" value="${esc(k.carpeta_drive||"")}" oninput="mk().carpeta_drive=this.value">`)}</div></div>
  </div><div>
    ${campo("Tono",`<textarea class="i" oninput="mk().tono=this.value">${esc(k.tono||"")}</textarea>`)}
    ${campo("Reglas (una por línea) · se cumplen siempre",`<textarea class="i" style="min-height:130px" oninput="mk().reglas=lineas(this.value)">${esc((k.reglas||[]).join("\n"))}</textarea>`)}
    ${campo("Llamado a la acción",`<input class="i" value="${esc(k.cta||"")}" oninput="mk().cta=this.value">`)}
    ${campo("Hashtags (separados por coma, sin #)",`<input class="i" value="${esc((k.hashtags||[]).join(", "))}" oninput="mk().hashtags=this.value.split(',').map(s=>s.trim().replace(/^#/,'')).filter(Boolean)">`)}
    <label class="sw" style="margin-top:16px"><input type="checkbox" ${k.clips_sin_credito?"":"checked"} onchange="mk().clips_sin_credito=!this.checked"><i></i>Poner el crédito del autor en los clips de otros</label>
  </div></div></div>
  ${m.id?`<div class="carta" style="margin-top:14px"><h2>Logo principal</h2>
    <div class="sub" style="margin-bottom:10px">Sale arriba en cada video, en lugar del nombre, y es el respaldo en los carruseles. Ideal: PNG con fondo transparente.</div>
    <div class="fila">${k.logo?`<img src="${logoUrl(m)}" alt="Logo" style="height:70px;max-width:220px;object-fit:contain;background:#191919;border-radius:12px;padding:8px">`:`<div class="sub">Sin logo (sale el nombre de la marca).</div>`}</div>
    <div class="fila" style="margin-top:10px"><input class="i" type="file" id="mLogo" accept="image/png,image/jpeg,image/webp" style="flex:1;min-width:0"><button class="btn peq" onclick="subirLogo()">Subir</button>${k.logo?`<button class="btn sec peq" onclick="quitarLogo()">Quitar</button>`:""}</div></div>
  <div id="elemMarca"></div>${cajaRefs("","Referentes de reel para toda la marca")}
  <div class="carta" style="margin-top:14px"><h2>Tipos de carrusel para toda la marca</h2><div class="sub" style="margin-bottom:12px">Se pueden usar en cualquier pilar. Los propios de un pilar se crean dentro de ese pilar.</div><div class="tiposLista" data-p=""></div>${formTipo("")}</div>${D.plantillas.some(t=>t.marca_id===m.id&&t.pieza==="post")?`<div class="carta" style="margin-top:14px"><h2>Imagen para Facebook y WhatsApp</h2><div class="sub" style="margin-bottom:12px">Escoge en qué pilares sale.</div><div class="tiposLista" data-p="" data-t="post"></div></div>`:""}
  <button class="btn sec" style="margin-top:18px;color:#a31d0e" onclick="archivarMarca()">Archivar marca</button>`:`<div class="aviso" style="margin-top:14px">Guarda la marca para poder agregar pilares, logo y referentes.</div>`}`}

/* ---------- pilares ---------- */
function listaPilares(m){
  const nota=p=>{const t=tiposDe(m.id,p.id).length,r=(D.referencias||[]).filter(x=>x.marca_id===m.id&&x.pilar&&pilarVigente(m.id,x.pilar)===p.id).length;return`${t} ${t===1?"tipo propio":"tipos propios"}<br>${r} ${r===1?"referente":"referentes"}`};
  return`${(m.kit.pilares||[]).map(p=>`<button class="pfila" onclick="mPil='${esc(p.id)}';mFmt='general';editorMarca();scrollTo(0,0)"><span class="em">${esc(p.emoji||"•")}</span><span class="tx"><b>${esc(p.nombre)}</b><span class="sub">${esc(p.descripcion||"")}</span></span><span class="cu">${nota(p)}</span><span aria-hidden="true">›</span></button>`).join("")||`<div class="carta vacio">Esta marca todavía no tiene pilares.</div>`}
  <button class="btn sec" style="margin-top:6px" onclick="nuevoPilar()">＋ Pilar</button>`}
function nuevoPilar(){const id="p"+Date.now().toString(36);(mk().pilares=mk().pilares||[]).push({id,nombre:"Nuevo pilar",emoji:"•",descripcion:"",para_que:"",regla:"",cta:"",ganchos:[],formatos:{reel:{palabras:[80,130],visual:"fotos",estructura:[{parte:"HOOK",instruccion:""},{parte:"CTA",instruccion:""}]},carrusel:{},historia:{}}});mPil=id;mFmt="general";mSucia=true;editorMarca()}
function quitarPilar(){const n=pilAct().nombre;if(!confirm(`¿Quitar el pilar «${n}»? Lo que ya se hizo con él no se borra.`))return;mk().pilares=mk().pilares.filter(p=>p.id!==mPil);mPil=null;mSucia=true;editorMarca()}
function moverPilar(d){const L=mk().pilares,i=L.findIndex(p=>p.id===mPil),j=i+d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];mSucia=true;pintarSucia();toast(`Ahora va en el puesto ${j+1}`)}
const hereda=(v,de)=>v?`Hereda de ${de}: ${v}`:"Opcional";
function usaPilar(k){const p=pilAct(),l=marcados(p).map(x=>x[0]),n=l.includes(k)?l.filter(x=>x!==k):[...l,k];if(!n.length)return toast("Deja al menos un formato");p.usa=n.length===FORMATOS.length?[]:n;mSucia=true;editorMarca()}
function pilGeneral(p){return`<div class="carta"><div class="grid dos"><div>
    <div class="fila" style="flex-wrap:nowrap"><div style="width:74px">${campo("Ícono",`<input class="i" style="text-align:center" value="${esc(p.emoji||"")}" oninput="pilAct().emoji=this.value">`)}</div><div style="flex:1;min-width:0">${campo("Nombre",`<input class="i" style="font-weight:700" value="${esc(p.nombre)}" oninput="pilAct().nombre=this.value">`)}</div></div>
    ${campo("De qué habla",`<textarea class="i" oninput="pilAct().descripcion=this.value">${esc(p.descripcion||"")}</textarea>`)}
    ${campo("Para qué sirve",`<textarea class="i" style="min-height:58px" oninput="pilAct().para_que=this.value">${esc(p.para_que||"")}</textarea>`)}
  </div><div>
    ${campo("Regla del pilar",`<textarea class="i" oninput="pilAct().regla=this.value">${esc(p.regla||"")}</textarea>`,"Se cumple siempre, en todos los formatos.")}
    ${campo("Ganchos de ejemplo (uno por línea)",`<textarea class="i" oninput="pilAct().ganchos=lineas(this.value)">${esc((p.ganchos||[]).join("\n"))}</textarea>`)}
    ${campo("Llamado a la acción",`<input class="i" placeholder="${esc(hereda(mk().cta,"la marca"))}" value="${esc(p.cta||"")}" oninput="pilAct().cta=this.value">`)}
    ${campo("Formatos que hace este pilar",`<div class="seg" id="pUsa" style="flex-wrap:wrap">${FORMATOS.map(([k,t])=>{const s=marcados(p).some(x=>x[0]===k);return`<button type="button" class="${s?"on":""}" aria-pressed="${s}" onclick="usaPilar('${k}')">${t}</button>`}).join("")}</div>`,"En Crear solo salen los marcados.")}
  </div></div></div>
  <div class="fila" style="margin-top:14px"><button class="btn sec peq" onclick="moverPilar(-1)">Subir en la lista</button><button class="btn sec peq" onclick="moverPilar(1)">Bajar</button><button class="btn sec peq" style="color:#a31d0e;margin-left:auto" onclick="quitarPilar()">Quitar pilar</button></div>`}
/* lo común de los tres formatos */
const f0=k=>`fmtDe(pilAct(),'${k}')`;
function fmtTexto(p,k,ej){const f=fmtDe(p,k),F=(mk().formas||[]).filter(x=>(x.estructura||[]).length);return`
    ${campo("Cómo se cuenta · una parte por línea, PARTE: instrucción",`<textarea class="i" id="fEst" style="min-height:170px" oninput="${f0(k)}.estructura=aEstructura(this.value)">${esc(deEstructura(f.estructura))}</textarea>`)}
    ${F.length?`<select class="i" style="margin-top:8px" aria-label="Traer una estructura anterior" onchange="traerForma(this,'${k}')"><option value="">Traer una estructura anterior…</option>${F.map((x,i)=>`<option value="${i}">${esc(x.nombre)}</option>`).join("")}</select>`:""}
    ${campo("Indicaciones solo para este formato",`<textarea class="i" placeholder="${ej}" oninput="${f0(k)}.notas=this.value">${esc(f.notas||"")}</textarea>`)}
    ${campo("Llamado a la acción",`<input class="i" placeholder="${esc(hereda(p.cta||mk().cta,p.cta?"el pilar":"la marca"))}" value="${esc(f.cta||"")}" oninput="${f0(k)}.cta=this.value">`)}`}
function traerForma(s,k){const x=(mk().formas||[]).filter(y=>(y.estructura||[]).length)[+s.value];if(!x)return;if((fmtDe(pilAct(),k).estructura||[]).length&&!confirm(`¿Cambiar la estructura actual por la de «${x.nombre}»?`)){s.value="";return}fmtDe(pilAct(),k).estructura=JSON.parse(JSON.stringify(x.estructura));mSucia=true;editorMarca()}
function pilCarrusel(p){return`<div class="carta"><h2>Diseños de este pilar</h2><div class="sub" style="margin-bottom:12px">Cada tipo copia el diseño de tus referentes. Si no hay propios, se usan los de toda la marca.</div><div class="tiposLista" data-p="${esc(p.id)}"></div>${formTipo(p.id)}</div>
  <div class="carta" style="margin-top:14px"><h2>Cómo se escribe</h2>${fmtTexto(p,"carrusel","Ej.: máximo 6 láminas, una idea por lámina")}</div>`}
const chipsMontaje=f=>montajesDe(marcaEdit.id).map(([k,t])=>{const n=(f.montajes||[]).indexOf(k);return`<button type="button" class="chip ${n>=0?"activo":""}" aria-pressed="${n>=0}" onclick="ponMontaje('${k}')">${n>=0?n+1+" · ":""}${t}</button>`}).join("");
function ponMontaje(k){const f=fmtDe(pilAct(),"reel"),l=f.montajes=[...(f.montajes||[])],i=l.indexOf(k);i<0?l.push(k):l.splice(i,1);mSucia=true;$("#pMt").innerHTML=chipsMontaje(f)}
function pilReel(p){const f=fmtDe(p,"reel"),k=mk();return`<div class="grid dos"><div class="carta"><h2>Cómo se cuenta</h2>${fmtTexto(p,"reel","Ej.: frases de máximo 8 palabras, sin introducción")}</div>
  <div class="carta" style="align-self:start"><h2>Cómo se produce</h2>
    ${campo("Al crear, empieza en",`<select class="i" onchange="${f0("reel")}.modo=this.value"><option value="fabrica">Lo arma la fábrica</option><option value="grabar" ${f.modo==="grabar"?"selected":""}>Guion para grabar</option></select>`)}
    ${campo("Montajes de este pilar",`<div class="fila" id="pMt" style="gap:6px">${chipsMontaje(f)}</div>`,"Al crear salen solo los que marques aquí, en ese orden. El 1 queda escogido.")}
    ${campo("Palabras de voz (mínimo–máximo)",`<input class="i" value="${(f.palabras||[]).join("-")}" placeholder="80-130" onchange="{const n=this.value.split('-').map(x=>parseInt(x)).filter(x=>x>0);${f0("reel")}.palabras=n.length===2?n.sort((a,b)=>a-b):[]}">`,"Unas 2,6 palabras por segundo: 130 son 50 segundos.")}
    ${campo("Qué se ve",`<input class="i" value="${esc(f.visual||"")}" oninput="${f0("reel")}.visual=this.value">`)}
    ${campo("Voz",`<div class="fila" style="flex-wrap:nowrap"><select class="i" style="flex:1;min-width:0" onchange="${f0("reel")}.voz=this.value;oirVoz(this.value||mk().voz)"><option value="">La de la marca (${esc((k.voz||"").replace("Neural",""))})</option>${VOCES.map(x=>`<option value="${x}" ${x===f.voz?"selected":""}>${x}</option>`).join("")}</select><button type="button" class="btn sec peq" aria-label="Escuchar la voz" onclick="oirVoz(${f0("reel")}.voz||mk().voz)">▶</button></div>`)}
    ${campo("Color de acento",`<div class="fila"><input class="i" type="color" style="height:44px;width:90px;padding:4px" value="${f.acento||k.acento||"#FFB000"}" oninput="${f0("reel")}.acento=this.value.toUpperCase();$('#acN').textContent='Propio de este pilar'"><span class="sub" id="acN">${f.acento?"Propio de este pilar":"El de la marca"}</span>${f.acento?`<button class="btn sec peq" onclick="delete ${f0("reel")}.acento;mSucia=true;editorMarca()">Usar el de la marca</button>`:""}</div>`)}
  </div></div>${cajaRefs(p.id,"Referentes de reel de este pilar")}`}
function pilHistoria(p){return`${sueltosDe(marcaEdit.id).includes("historia")?`<div class="carta" style="margin-bottom:14px"><h2>Historias con stickers</h2><div class="sub" style="margin-bottom:12px">Estas son las de este pilar. Para quitar una o ponerla en otro, abre «Sale en».</div><div class="tiposLista" data-p="${esc(p.id)}" data-t="historia"></div></div>`:`<div class="aviso" style="margin-bottom:14px">Esta marca todavía no tiene diseños de historia. Lo que llenes aquí queda guardado para cuando los tenga.</div>`}<div class="carta">${fmtTexto(p,"historia","Ej.: 3 historias seguidas y una encuesta al final")}</div>`}

/* ---------- tipos de carrusel dentro del perfil ---------- */
const formTipo=pil=>`<details style="border-top:1px solid var(--linea);margin-top:16px;padding-top:14px" id="nuevoTipo"><summary style="cursor:pointer;font-weight:700">＋ Nuevo tipo desde un referente</summary>
  <div class="sub" style="margin-top:8px">Sube por separado la portada, las internas y el cierre. Cada parte copia solo su captura, con los colores, la letra y el logo de tu marca.</div>
  <div class="grid dos"><div><label class="l" for="pNom">Nombre</label><input class="i" id="pNom" placeholder="Ej.: Foto grande, Comedia, Datos"><label class="l" for="pCuantas">¿Cuántas internas lleva?</label><select class="i" id="pCuantas">${opCuantas(0)}</select></div>
  <div><label class="l" for="pNota">¿Qué te gusta y cómo debe contar?</label><textarea class="i" id="pNota" placeholder="Ej.: la foto grande con el texto abajo; frases cortas y remate en la última"></textarea></div></div>
  <div class="partes">${parteCaja("portada","Portada","La primera lámina. 1 captura.")}${parteCaja("internas","Internas","Las del medio. Cada captura es un diseño distinto (hasta 8).",true)}${parteCaja("cierre","Cierre (opcional)","La última. Si no la subes, usa el diseño de las internas.")}</div>
  <button class="btn rojo" style="margin-top:14px" id="pCrear" onclick="crearPlant('${esc(pil)}')">Crear tipo</button></details>`;
function pintarTipos(auto){if(marcaEdit?.id)document.querySelectorAll(".tiposLista").forEach(c=>pintarLista(c,auto))}
function pintarLista(c,auto){
  const pil=c.dataset.p,pz=c.dataset.t||"carrusel",m=marcaEdit,propios=tiposDe(m.id,pil,pz),gen=pil?tiposDe(m.id,"",pz).filter(t=>t.estado==="aprobada"&&!t.pilares):[];
  const f=JSON.stringify([m.id,pil,...propios,...gen].map(t=>t.id?[t.id,t.estado,t.actualizado,t.pilar,t.pilares]:t));if(auto&&f===c.dataset.f)return;c.dataset.f=f;
  const op=t=>`<option value="">Toda la marca</option>${(m.kit.pilares||[]).map(p=>`<option value="${esc(p.id)}" ${p.id===pilarVigente(m.id,t.pilar)?"selected":""}>${esc(p.nombre)}</option>`).join("")}`;
  const sale=t=>{const v=enPilares(t);return`<details style="margin-top:8px" ${saleAb===t.id?"open":""} ontoggle="if(this.open)saleAb='${t.id}';else if(saleAb==='${t.id}')saleAb=''"><summary class="sub" style="cursor:pointer">Sale en ${v.length?`${v.length} ${v.length===1?"pilar":"pilares"}`:"todos los pilares"}</summary><div class="fila" style="gap:5px;margin-top:8px">${(m.kit.pilares||[]).map(p=>`<button type="button" class="chip ${v.includes(p.id)?"activo":""}" style="font-size:12px;padding:5px 9px" aria-pressed="${v.includes(p.id)}" onclick="ponPilar('${t.id}','${esc(p.id)}')">${esc(p.nombre)}</button>`).join("")}</div></details>`};
  const carta=t=>`<div class="carta cc" style="cursor:default"><div role="button" tabindex="0" style="cursor:pointer" onclick="abrirPlant('${t.id}')" onkeydown="if(event.key==='Enter')abrirPlant('${t.id}')">
      ${t.spec?.laminas?.length?mini(conMuestra(t.spec.laminas[0],0),0,ctxDe({id:t.id,...t.spec},t.marca_id,t.spec.laminas.length),Math.min(anchoMini(),Math.floor((innerWidth-78)/2-24))):t.refs?.[0]?`<img src="${urlCar(t.id,t.refs[0].archivo)}" alt="Referente" style="width:178px;max-width:100%;border-radius:10px;opacity:.6">`:""}
      <h3>${esc(t.nombre)}</h3><div class="fila">${cEstado(t.estado)}<span class="sub">${t.spec?.laminas?.length&&t.pieza==="carrusel"?cuantasDe(t.spec):""}</span></div></div>
      ${t.pieza!=="carrusel"?sale(t):`<label class="sub" style="display:block;margin-top:8px">Se usa en<select class="i" style="padding:7px 9px;font-size:12.5px;margin-top:4px" onchange="moverTipo('${t.id}',this)">${op(t)}</select></label>`}</div>`;
  c.innerHTML=(propios.length?`<div class="cgrid">${propios.map(carta).join("")}</div>`:`<div class="sub"><b>${pil?"Este pilar no tiene tipos propios.":"Todavía no hay."}</b></div>`)
    +(gen.length?`<details style="margin-top:14px" ${propios.length?"":"open"}><summary style="cursor:pointer;font-weight:700">También puede usar los de toda la marca (${gen.length})</summary><div class="cgrid" style="margin-top:12px">${gen.map(carta).join("")}</div></details>`:"");
  ajustarTodo(c);
}
let saleAb="";
async function ponPilar(id,p){const t=D.plantillas.find(x=>x.id===id),v=enPilares(t),l=v.includes(p)?v.filter(x=>x!==p):[...v,p];try{await api("plant_pilares",{id,pilares:l})}catch(e){return}D=await api("estado");toast(l.length?"Guardado":"Ahora sale en todos los pilares");pintarTipos()}
async function moverTipo(id,s){try{await api("plant_pilar",{id,pilar:s.value})}catch(e){pintarTipos();return}D=await api("estado");toast(s.value?"Ahora es de ese pilar":"Ahora sirve para toda la marca");pintarTipos()}

/* ---------- referentes de reel ---------- */
const cajaRefs=(pil,t)=>`<div class="carta" style="margin-top:14px"><h2>${t}</h2>
  <div class="sub" style="margin-bottom:10px">La fábrica estudia el gancho, el ritmo, el tono y los textos, y los guiones lo siguen sin copiarlo. Por ahora guían el guion, no la edición.</div>
  <div class="grid dos"><div><input class="i" id="rUrl" aria-label="Link del referente" placeholder="Link de YouTube, TikTok o Instagram"><div class="sub" style="margin:8px 0 0">…o sube el video: <input type="file" id="rArch" aria-label="Video del referente" accept="video/*"></div></div>
  <div><input class="i" id="rNota" aria-label="Qué te gusta" placeholder="¿Qué te gusta? (ritmo, gancho, textos…)"><button class="btn rojo" style="margin-top:8px;width:100%" id="bRef" onclick="agregarRef('${esc(pil)}')">Agregar referente</button></div></div>
  <div id="refsLista" data-p="${esc(pil)}" style="margin-top:14px"></div></div>`;
let refsFirma="";
function pintarRefs(auto){
  const c=$("#refsLista");if(!c||!marcaEdit)return;const pil=c.dataset.p;
  const R=(D.referencias||[]).filter(r=>r.marca_id===marcaEdit.id&&pilarVigente(marcaEdit.id,r.pilar)===pil);
  const f=JSON.stringify([marcaEdit.id,pil,R.map(r=>[r.id,r.estado])]);if(auto&&f===refsFirma)return;refsFirma=f;
  const EST={pendiente:"En cola",analizando:"Analizando…",lista:"Lista",error:"Error"};
  c.innerHTML=R.length?R.map(r=>{const a=r.analisis||{};return `<div class="esc"><div class="cab">
    <span class="estado ${r.estado==="lista"?"e-listo":r.estado==="error"?"e-error":"e-escribiendo"}">${EST[r.estado]||r.estado}</span>
    <span class="sub" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${/^https?:\/\//i.test(r.url||"")?`<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a>`:"Video subido"}</span>
    ${r.estado==="error"?`<button class="btn sec peq" onclick="refAccion('ref_reanalizar','${r.id}')">Reintentar</button>`:""}
    <button class="btn sec peq" onclick="refAccion('ref_borrar','${r.id}')">Quitar</button></div>
    ${r.nota?`<div class="sub">Tu nota: ${esc(r.nota)}</div>`:""}
    ${r.estado==="error"?`<div class="sub" style="color:#a31d0e">${esc(r.error||"")}</div>`:""}
    ${r.estado==="lista"?`<details><summary style="cursor:pointer;font-weight:700">${esc(a.resumen||"Lo que aprendió")}</summary><div style="display:grid;grid-template-columns:minmax(0,1fr) 180px;gap:12px;margin-top:8px"><div style="font-size:13.5px;line-height:1.5">
      ${[["Gancho",a.gancho],["Ritmo",a.ritmo],["Voz y tono",a.voz],["Textos en pantalla",a.texto_pantalla],["Visual",a.visual],["Imitar",(a.copiar||[]).join(" · ")],["Evitar",(a.evitar||[]).join(" · ")]].filter(x=>x[1]).map(([t,x])=>`<b>${t}:</b> ${esc(x)}`).join("<br>")}</div>
      <img src="api.php?a=archivo&f=refcuadro&r=${r.id}" alt="" loading="lazy" style="width:100%;border-radius:10px" onerror="this.remove()"></div></details>`:""}</div>`}).join(""):`<div class="sub">Todavía no hay.</div>`;
}
async function agregarRef(pil){
  if(!await guardarSiHace())return;
  const f=new FormData();f.append("marca_id",marcaEdit.id);f.append("url",$("#rUrl").value.trim());f.append("pilar",pil);f.append("nota",$("#rNota").value);
  if($("#rArch").files[0])f.append("archivo",$("#rArch").files[0]);
  const b=$("#bRef");b.disabled=true;b.textContent="Subiendo…";
  try{await api("ref_agregar",f);toast("Referente en cola: el obrero lo estudia");$("#rUrl").value=$("#rNota").value="";$("#rArch").value="";D=await api("estado");pintarRefs()}
  finally{b.disabled=false;b.textContent="Agregar referente"}
}
async function refAccion(a,id){if(a==="ref_borrar"&&!confirm("¿Quitar este referente?"))return;await api(a,{id});D=await api("estado");pintarRefs()}
async function subirLogo(){const x=$("#mLogo").files[0];if(!x)return toast("Elige una imagen");const f=new FormData();f.append("id",marcaEdit.id);f.append("logo",x);
  await api("marca_logo",f);D=await api("estado");const m=D.marcas.find(z=>z.id===marcaEdit.id);mk().logo=m.kit.logo;mk().logo_v=m.kit.logo_v;toast("Logo listo");editorMarca()}
async function quitarLogo(){await api("marca_logo_quitar",{id:marcaEdit.id});delete mk().logo;delete mk().logo_v;D=await api("estado");editorMarca()}
/* Guarda y se queda en la misma pantalla, sin borrar lo que haya en los formularios. */
async function guardarMarca(){const m=marcaEdit;if(!m.nombre.trim())return toast("Ponle nombre a la marca");if((m.kit.pilares||[]).some(p=>!String(p.nombre||"").trim()))return toast("Hay un pilar sin nombre");
  if(!m.kit.marca_video)m.kit.marca_video=m.nombre.toUpperCase();if(!m.kit.carpeta_drive)m.kit.carpeta_drive=m.nombre.toUpperCase();
  const nueva=!m.id,antes=JSON.stringify([m.nombre,m.color,m.kit]);const r=await api("marca_guardar",{id:m.id,nombre:m.nombre,color:m.color,kit:m.kit});
  m.id=r.id;mSucia=JSON.stringify([m.nombre,m.color,m.kit])!==antes;D=await api("estado");if(nueva){mk().v=marcaDe(m.id).kit.v;mTab="pilares";editorMarca()}else pintarSucia();toast("Guardado");return true}
const guardarSiHace=async()=>!mSucia||!!await guardarMarca();
async function archivarMarca(){if(!confirm("¿Archivar esta marca? Lo que ya hizo se conserva."))return;await api("marca_archivar",{id:marcaEdit.id});marcaEdit=null;mSucia=false;cargar()}
