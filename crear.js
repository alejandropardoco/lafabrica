/* la fábrica. — Crear (marca → pilar → formato) y Piezas (todo lo hecho en una sola lista). */
let crFmt="carrusel",crListo=false,crPend=null,crModo=null,pzTab="todo",pzPilar="",pzFirma="";
const conGrabado=()=>(marcaDe(repoMarca()).kit.pilares||[]).some(p=>(p.formatos?.reel?.montajes||[]).some(conClips));
/* Si el primer montaje del pilar se arma con clips, abre ahí. */
const modosDe=()=>{const id=repoMarca(),l=(pilarDe(id,pilarSel).formatos?.reel?.montajes||[]).filter(k=>montajesDe(id).some(x=>x[0]===k)),clips=l.some(conClips);
  return[...(!l.length||l.some(k=>!conClips(k))?["fabrica"]:[]),...(clips||id!=="soymotero"&&conGrabado()?["propio"]:[]),"grabar"]}; // solo las formas que ese pilar puede hacer
const modoDe=()=>{const v=modosDe();if(v.includes(crModo))return crModo;const r=pilarDe(repoMarca(),pilarSel).formatos?.reel,m=r?.modo==="grabar"?"grabar":conClips((r?.montajes||[])[0])?"propio":"fabrica";return v.includes(m)?m:v[0]};
const crForma=()=>crFmt==="reel"?modoDe():crFmt;
/* Si el pilar no hace el formato escogido, se escoge otra vez; si solo hace uno, queda puesto. */
function crCuadra(){if(!pilarSel)return;const l=formatosDe(repoMarca(),pilarSel).map(x=>x[0]);if(l.length===1){crFmt=l[0];crListo=true}else if(!l.includes(crFmt)){crFmt=l[0]||"carrusel";crListo=false}}
/* Llega desde Ideas o Guardadas con el tema puesto. */
function aCrear(o){crPend={tema:o.tema||"",link:o.link||""};if(o.formato){crFmt=o.formato;crListo=true}crModo=o.modo||null;if(o.pilar)pilarSel=pilarVigente(repoMarca(),o.pilar);$("#v-crear").innerHTML="";ir("crear");($("#crTema")||$("#crFm")||$("#crPil"))?.focus()}
const aGuion=t=>aCrear({formato:"reel",modo:"grabar",tema:t});

function vCrear(){
  const m=marcaDe(repoMarca()),pil=m.kit.pilares||[];
  if(!pil.length){$("#v-crear").innerHTML=`<div class="carta vacio">Esta marca no tiene pilares. <a href="#" onclick="abrirMarca('${m.id}');return false">Agrégalos en su perfil</a>.</div>`;return}
  if(!pil.some(p=>p.id===pilarSel)){pilarSel=null;if(!crPend)crListo=false}
  if(!$("#crPaso"))$("#v-crear").innerHTML=`<div class="carta" id="crPaso"></div><div class="carta" id="crForm" style="margin-top:14px"></div>`;
  crPasos();crForm();
}
/* Paso a paso: primero el pilar, luego el formato y ahí sí los datos y el diseño. */
function crPasos(){
  crCuadra();
  const id=repoMarca(),m=marcaDe(id),ops=(v,l,vacio)=>(vacio?`<option value="" ${v?"":"selected"} disabled>${vacio}</option>`:"")+l.map(([k,n])=>`<option value="${esc(k)}" ${k===v?"selected":""}>${esc(n)}</option>`).join("");
  const p=pilarSel?pilarDe(id,pilarSel):null,fm=crListo?(crFmt==="reel"?"reel":crForma()):"";
  $("#crPaso").innerHTML=`<div class="pasosg"><div><label class="l" for="crPil">1 · Pilar</label><select class="i" id="crPil" onchange="pilarSel=this.value;crModo=null;crVer('#crFm')">${ops(pilarSel||"",(m.kit.pilares||[]).map(x=>[x.id,`${x.emoji||"•"} ${x.nombre}`]),"Escoge el pilar")}</select></div>
    ${p?`<div><label class="l" for="crFm">2 · Formato</label><select class="i" id="crFm" onchange="crFmt=this.value;crListo=true;crVer('${"#crRl,#crTema"}')">${ops(fm,formatosDe(id,pilarSel),"Escoge el formato")}</select></div>
    ${fm==="reel"?`<div><label class="l" for="crRl">Cómo se hace</label><select class="i" id="crRl" onchange="crModo=this.value;crVer('#crTema')">${ops(crForma(),[["fabrica","Lo arma la fábrica"],["propio",id==="soymotero"?"Con mis clips (entrevistas)":"Lo grabé yo"],["grabar","Guion para grabar"]].filter(([k])=>modosDe().includes(k)),"")}</select></div>`:""}`:""}</div>
    ${p?`<div class="sub" style="margin-top:10px">${esc(p.descripcion||"")} <a href="#" onclick="abrirMarca('${id}','${esc(pilarSel)}','${!fm||fm==="post"?"general":fm}');return false">Personalizar</a></div>`:""}`;
}
function crVer(sig){crPasos();crForm();document.querySelector(sig)?.focus({preventScroll:true})}
/* Montajes de reel que arma la fábrica: id, nombre, qué es. "narrado" es el de siempre. */
const MONTAJES=[["narrado","Narrado","Voz, fotos, clips y cifras animadas"],["frase","Una frase","Una toma con ambiente y la frase. Sin voz"],["suma","Frases que se suman","Se acumulan una a una. Sin voz"],["titular","Titular fijo","Titular arriba y el clip completo, con su sonido"],["versus","Versus animado","Dos rivales en un ring, con voz"],["explicado","Explicado animado","Dibujos, velocímetros y barras, con voz"],["grabado","Lo grabé yo","Tus clips y tu voz, armados"],
  ["sm_frase","Frase fija","Una frase arriba y tomas que cambian. Sin voz"],["sm_partida","Pantalla partida","Dos situaciones a la vez. Sin voz"],["sm_marco","Marco amarillo","El clip en el marco, con remate. Sin voz"],["sm_entrevista","Entrevista","Arriba la persona, abajo lo que cuenta"],["sm_persona","Persona hablando","A cámara, con título y subtítulos"],["sm_destacadas","Palabras destacadas","A cámara, con las palabras fuertes en grande"]];
const CON_CLIPS=["grabado","sm_entrevista","sm_persona","sm_destacadas"],conClips=k=>CON_CLIPS.includes(k); // igual que en app/perfiles.php
/* Los sm_ son la estética de SoyMotero y solo ella los ve; los demás se dibujaron para Cultura Octano. */
const montajesDe=id=>MONTAJES.filter(([k])=>(id==="soymotero")===k.startsWith("sm_"));
const nomMontaje=k=>(MONTAJES.find(x=>x[0]===(k||"narrado"))||MONTAJES[0])[1];
let crMont=null,crMontP="";
function crMontajes(){const c=$("#cMt");if(!c)return;const id=repoMarca(),p=pilarDe(id,pilarSel),todos=montajesDe(id).map(x=>x[0]).filter(k=>conClips(k)===(crForma()==="propio")),fav=(p.formatos?.reel?.montajes||[]).filter(k=>todos.includes(k)),l=fav.length?fav:todos; // si el pilar tiene los suyos, solo esos
  if(crMontP!==id+pilarSel||!l.includes(crMont)){crMontP=id+pilarSel;crMont=l[0]}
  c.innerHTML=l.map(k=>{const[,t,d]=MONTAJES.find(x=>x[0]===k);return`<button type="button" class="${k===crMont?"sel":""}" aria-pressed="${k===crMont}" onclick="crMont='${k}';crMontajes()"><img loading="lazy" alt="" src="muestras/montajes/${k}.webp" width="132" height="235" style="display:block;border-radius:8px;background:#111"><div style="width:132px;font-size:12.5px;font-weight:700;margin-top:6px">${t}</div><div class="sub" style="width:132px;font-size:11.5px;white-space:normal">${d}</div></button>`}).join("");
  const av=$("#cMtAv");if(av)av.textContent=["soymotero","cultura-octano"].includes(id)?"":`Son muestras de Cultura Octano: los montajes de ${marcaDe(id).nombre} todavía no están diseñados.`;
  $("#crTema").placeholder={frase:"Ej.: el orgullo de tener un carro viejo",suma:"Ej.: madrugar un domingo a rodar",titular:"Ej.: el récord que rompió este carro",versus:"Ej.: MT-03 contra 390 Duke",explicado:"Ej.: por qué a 120 gastas más que a 90",sm_frase:"Ej.: David Alonso superó a dos campeones en su primer test",sm_partida:"Ej.: salir a rodar solo contra salir con el parche",sm_marco:"Ej.: el grupo quedó de salir a las 6",sm_entrevista:"Ej.: Diana cuenta por qué salió a la marcha",sm_persona:"Ej.: la marcha por el SOAT",sm_destacadas:"Ej.: la marcha por el SOAT"}[crMont]||"Ej.: "+((p.ganchos||[])[0]||"¿De qué se trata?")}
/* El tema y el link van en la misma casilla: se separan solos. */
const RED=/(^|\.)(tiktok\.com|instagram\.com|youtube\.com|youtu\.be|facebook\.com|fb\.watch|twitter\.com|x\.com|threads\.net|threads\.com)$/i,CIERRA=/(^|\.)(tiktok\.com|instagram\.com|facebook\.com|fb\.watch|threads\.net|threads\.com)$/i;
const crHost=l=>{try{return new URL(/^https?:/i.test(l)?l:"https://"+l).hostname}catch(e){return""}};
function crLee(){
  const t=$("#crTema")?.value||"",m=t.match(/https?:\/\/\S+|(?:[\w-]+\.)+[a-z]{2,}\/\S+/i);if(!m)return{tema:t.trim(),link:""};
  const link=m[0].replace(/[).,;»"”]+$/,"");return{tema:(t.slice(0,m.index)+t.slice(m.index+m[0].length)).replace(/[ \t]{2,}/g," ").replace(/\n{2,}/g,"\n").trim(),link};
}
const crPlan=()=>D.plantillas.find(x=>x.id===carPlant);
function crPista(){
  const c=$("#crPista");if(!c)return;const f=crForma(),{link}=crLee(),h=crHost(link),p=crPlan();
  c.textContent=f==="fabrica"?!link?"Si sale de una noticia, pega aquí también el link.":RED.test(h)?"Bajo ese video y lo uso en el reel."+(/youtu/.test(h)?" YouTube a veces no lo permite: si pasa, súbelo tú.":""):"Leo ese link y saco de ahí la información.":
    link?CIERRA.test(h)?"Esa red a veces no deja leer sus publicaciones. Lo seguro es pegar la noticia o escribir el tema.":"Leo ese link y saco de ahí la información y las fotos."
    :pideLink(p)?"Esta historia lleva a una nota: pega el link.":f==="post"?"Pega el link de la nota. Si no tienes, escribe el tema.":conHorario(p)?"":"Escribe el tema o pega un link: una noticia o la página de una moto.";
}
/* El formulario solo se rehace si cambia la forma; al cambiar de pilar se conserva lo escrito. */
const crSubir=(id,t,tipos,f,sub)=>`<label class="subir"><b>${t}</b><span class="sub">${sub}</span><input id="${id}" type="file" multiple accept="${tipos}" aria-label="${t}" onchange="${f}"></label>`,crMas=(t,h)=>`<details class="crmas"><summary>${t}</summary>${h}</details>`,crBoton=(id,t,f)=>`<div class="crfin"><button class="btn rojo" id="${id}" onclick="${f}">${t}</button></div>`;
function crForm(){
  const c=$("#crForm");c.hidden=!pilarSel||!crListo;if(c.hidden)return;
  const f=crForma(),t=$("#crTema")?.value||"",n=$("#crNotas")?.value||"",id=repoMarca(),p=pilarDe(id,pilarSel);
  if(c.dataset.f!==f+id){
    c.dataset.f=f+id;crF=[];
    const notas=ej=>`<label class="l" for="crNotas">Notas</label><textarea class="i" id="crNotas" style="min-height:64px" placeholder="${ej}">${esc(n)}</textarea>`;
    const tema=l=>`<div class="crtit"><label class="l" for="crTema" id="kTemaL">${l}</label><button type="button" class="enl" id="crIdeas" onclick="pedirIdeas()">¿Sin tema? Pide ideas</button></div><textarea class="i" id="crTema" oninput="crPista()">${esc(t)}</textarea>${f==="propio"||f==="grabar"?"":`<div class="sub" id="crPista" aria-live="polite" style="margin-top:6px"></div>`}`;
    c.innerHTML=f==="carrusel"||esSuelta(f)?`${tema("3 · Tema")}<label class="l">4 · ${f==="historia"?"Tipo de historia":"Diseño"}</label><div id="cPl"></div>
      ${crMas("Agregar notas o mis fotos",`${notas("Datos, enfoque u opinión que debe llevar")}<label class="l" for="cFotos">Tus fotos</label><input class="i" type="file" id="cFotos" accept="image/jpeg,image/png,image/webp" multiple><div class="sub" style="margin-top:6px">Se usan primero. Las que falten se buscan en bancos con licencia libre.</div>`)}
      ${crBoton("cCrear",{carrusel:"Crear carrusel",historia:"Crear historia",post:"Crear imagen"}[f],"crearCar()")}`
    :f==="propio"?grForm(tema,notas)
    :f==="fabrica"?`${tema("3 · Tema")}<label class="l" for="cMedios">4 · Tu video o un link (opcional)</label>${crSubir("cMedios","Subir videos o fotos","image/*,video/*","crAgregar(this)","Llegan completos, sin comprimir")}<div id="crSube"></div>
      <textarea class="i" id="cClips" aria-label="Link del video" style="min-height:62px;margin-top:10px" placeholder="O pega el link de TikTok o Instagram"></textarea>
      <label class="l">5 · Montaje</label><div class="tira" id="cMt"></div><div class="sub" id="cMtAv" style="margin-top:6px"></div>
      ${crMas("Más opciones",`${notas("Enfoque, datos que quieres que diga, qué evitar…")}<div class="sub" style="margin-top:12px">¿Solo un pedazo del video? Escríbelo después del link: <b>0:12-0:20</b>. Un link por línea, máximo 8. El crédito al autor queda en el copy; aun así, el dueño puede reclamar.</div><label class="sw" style="margin-top:14px"><input type="checkbox" id="cRev" checked><i></i>Revisar el guion antes de armarlo</label>`)}
      ${crBoton("bCrear","Crear reel","crear()")}`
    :`${tema("3 · ¿De qué va el video?")}
      ${crMas("Más opciones",`<div class="fila" style="gap:8px"><label class="l">Intención<select class="i" id="wInt"><option value="comunidad">Comunidad</option><option value="marca">Marca</option><option value="vender">Vender</option></select></label>
        <label class="l">Duración<select class="i" id="wDur">${[15,30,45,60].map(x=>`<option value="${x}" ${x===30?"selected":""}>${x} s</option>`).join("")}</select></label>
        <label class="l">Tipo de video<select class="i" id="wTipo"><option value="">El que mejor sirva</option>${TIPOS_VIDEO.map(x=>`<option>${x}</option>`).join("")}</select></label>
        <label class="l">Lo escribe<select class="i" id="wEsc"><option value="claude">Claude (mejor, usa tu plan)</option><option value="gemini">Gemini (gratis, más flojo)</option></select></label></div>
      <label class="l" for="wCta">Llamado a la acción</label><input class="i" id="wCta">`)}
      ${crBoton("wCrear","Escribir guion","guionPedir()")}`;
    if(crPend){const q=crPend;crPend=null;$("#crTema").value=[q.tema,q.link].filter(Boolean).join("\n")}
  }
  $("#crTema").placeholder=f==="propio"?"Ej.: los carros más chimba del Salón del Automóvil":"Ej.: "+((p.ganchos||[])[0]||"¿De qué se trata?");
  if($("#wCta"))$("#wCta").placeholder=p.formatos?.reel?.cta||p.cta||"Si lo dejas vacío, lo propone según la intención";
  if(f==="carrusel"||esSuelta(f))crTipos();else if(f==="fabrica"){crMontajes();crListaF()}else if(f==="propio"){grLista();crMontajes()}
  crPista();
}
/* Archivos de un reel que arma la fábrica: suben por pedazos, como los de «Lo grabé yo». */
let crF=[];
function crAgregar(i){const malos=[];for(const f of i.files){if(!GR_EXT.test(f.name))malos.push(f.name);else if(!crF.some(x=>x.name===f.name&&x.size===f.size))crF.push(f)}i.value="";if(malos.length)toast("No sirve: "+malos.slice(0,2).join(", "));crListaF()}
function crListaF(){const c=$("#crSube");if(!c)return;const s=grSube;
  c.innerHTML=crF.length?`<div style="margin-top:10px">${s?`<div class="barra" style="margin-bottom:10px"><i style="width:${s.pct}%"></i></div>`:""}${crF.map((f,i)=>grFila(f.name,s?i<s.i?"Listo":i===s.i?s.txt||s.p+" %":"En espera":grPeso(f.size),s?"":`<button type="button" class="btn sec peq" aria-label="Quitar ${esc(f.name)}" onclick="crF.splice(${i},1);crListaF()">✕</button>`)).join("")}</div>`:""}
let crTipoP="";
function crTipos(){
  const id=repoMarca(),ok=p=>p.estado==="aprobada",pz=crForma(),propios=tiposDe(id,pilarSel,pz).filter(ok),c=$("#cPl"),
    T=sirven(id,pilarSel,pz).filter(p=>ok(p)&&!(propios.length&&p.nombre==="Una idea por lámina")); // el comodín solo sale si el pilar no tiene diseño propio
  const donde=id+pilarSel+pz;if(donde!==crTipoP||!T.some(p=>p.id===carPlant)){crTipoP=donde;carPlant=T[0]?.id||null} // al cambiar de pilar arranca en el más propio
  if(propios.length&&!propios.some(p=>p.id===carPlant))carPlant=T[0].id; // el propio del pilar va primero
  $("#cCrear").disabled=!T.length;
  c.innerHTML=T.length?`<select class="i" aria-label="Diseño" onchange="carPlant=this.value;crTipos()">${T.map(p=>`<option value="${p.id}" ${p.id===carPlant?"selected":""}>${esc(p.nombre)}</option>`).join("")}</select>${crEjemplo(T.find(p=>p.id===carPlant))}`
    :`<div class="sub">No hay diseños aprobados para este pilar. <a href="#" onclick="abrirMarca('${id}','${esc(pilarSel)}','carrusel');return false">Crea uno con un referente</a>.</div>`;
  ajustarTodo(c);pistaTema();crPista();
}
/* El diseño escogido, con todas sus láminas. */
function crEjemplo(p){
  const S=p.spec,n=S.laminas.length,x=ctxDe({id:p.id,...S},p.marca_id,n),w=innerWidth<620?170:194,que=p.pieza==="carrusel"?`${p.pilar?"De este pilar":"Toda la marca"} · ${cuantasDe(S)}${S.partes&&cuantasDe(S)!==`${n} láminas`?`. Abajo están sus ${n} diseños: los del medio se repiten según el tema`:""}`:queEs(p);
  return`<div class="sub" style="margin:8px 0">${esc(que)}</div><div class="tira ejem" tabindex="0" role="group" aria-label="Ejemplo de ${esc(p.nombre)}">${S.laminas.map((l,i)=>`<div style="flex:none">${mini(conMuestra(l,i),i,x,w)}<div class="sub" style="width:${w}px;margin-top:6px;font-size:12px">${n>1?`${i+1}. `:""}${esc(l.nombre||(l.parte==="portada"?"Portada":l.parte==="cierre"?"Cierre":""))}</div></div>`).join("")}</div>`;
}
async function enviando(b,txt,f){const t=b.textContent;b.disabled=true;b.textContent=txt;try{return await f()}finally{b.disabled=false;b.textContent=t}}
const aviso=t=>toast(D.obrero.conectado?t:"En cola: prende el obrero en tu PC");
function creado(t,tab){crListo=false;pilarSel=null;$("#v-crear").innerHTML="";pzTab=tab;aviso(t);ir("piezas")}
async function crearCar(){
  const {tema:t,link:k}=crLee(),p=crPlan();if(!k&&pideLink(p))return toast("Pega el link de la nota");if(!k&&!t&&!conHorario(p))return toast("Escribe el tema o pega un link");
  const f=new FormData();f.append("plantilla_id",carPlant);f.append("pilar",pilarSel);f.append("tema",t);f.append("link",k);f.append("notas",$("#crNotas").value);[...$("#cFotos").files].forEach(x=>f.append("fotos[]",x));
  await enviando($("#cCrear"),"Subiendo…",async()=>{await api("car_crear",f);D=await api("estado")});creado("En camino: aparece en Piezas para revisar",crForma())
}
async function crear(){
  let {tema,link}=crLee(),clips=$("#cClips").value.trim();if(link&&RED.test(crHost(link))){clips=[/^https?:/i.test(link)?link:"https://"+link,clips].filter(Boolean).join("\n");link=""}
  if(clips&&!/https?:\/\/\S+/i.test(clips))return toast("El link del video no está completo");
  if(!tema)if(clips||crF.length)tema="Lo que se ve en el video";else if(link)tema="Lo que cuenta la nota de "+crHost(link).replace(/^www\./,"");else return toast("Escribe el tema o pega un link");
  const f=new FormData();f.append("marca_id",repoMarca());f.append("pilar",pilarSel);f.append("montaje",crMont||"");f.append("tema",tema);f.append("referencia",link);
  f.append("notas",$("#crNotas").value);f.append("revisar",$("#cRev").checked?"1":"0");f.append("clips",clips);if(crF.length)f.append("subir","1");
  let id=null;
  try{await enviando($("#bCrear"),crF.length?"Subiendo…":"Enviando…",async()=>{id=(await api("video_crear",f)).id;if(crF.length){grF=crF;await grTodos(id,crListaF);await api("video_armar",{id})}D=await api("estado")})}
  catch(e){grSube=null;grF=[];if(!id||!crF.length){crListaF();throw e}crF=[];$("#v-crear").innerHTML="";await cargar();toast(e.message||"Se cortó la subida");ir("piezas");return abrir(id)}
  crF=[];grF=[];creado("En cola. La fábrica arranca sola.","reel")
}
async function guionPedir(){const tema=$("#crTema").value.trim();if(!tema)return toast("Escribe de qué va el video");
  await enviando($("#wCrear"),"Enviando…",async()=>{await api("guion_pedir",{marca_id:repoMarca(),pilar:pilarSel,tema,intencion:$("#wInt").value,duracion:$("#wDur").value,tipo:$("#wTipo").value,cta:$("#wCta").value,escritor:$("#wEsc").value});D=await api("estado")});
  pag["guion"+marcaSel]=0;creado("Escribiendo el guion. Aparece aquí.","grabar")}
async function pedirIdeas(){await api("ideas_pedir",{marca_id:repoMarca(),pilar:pilarSel,pista:crLee().tema});await cargar();aviso("Pedidas. Aparecen en un minuto.");ir("ideas")}

/* =================== piezas =================== */
const GRUPOS=[["Para revisar",["revision","error"]],["En proceso",["subiendo","cola_guion","cola_render","renderizando",...OCUPADO]],["Listas",["listo"]],["Publicadas",["publicado"]]];
const cartaCar=c=>`<div class="carta cc" role="button" tabindex="0" onclick="abrirCar('${c.id}')" onkeydown="if(event.key==='Enter')abrirCar('${c.id}')">
  ${c.portada?mini(["cola_textos","escribiendo"].includes(c.estado)?conMuestra(c.portada,0):c.portada,0,ctxDe(c,c.marca_id,c.total),anchoMini()):""}<h3>${esc(nomCar(c))}</h3>${pzPie(c,piezaT(c),cEstado(c.estado))}</div>`;
const cartaVid=v=>`<div class="carta cc" role="button" tabindex="0" onclick="abrir('${v.id}')" onkeydown="if(event.key==='Enter')abrir('${v.id}')">
  ${v.miniatura?`<img loading="lazy" alt="" src="${arch(v.id,"miniatura")}&r=${v.version}" style="width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:10px;display:block">`:`<div style="aspect-ratio:4/5;display:grid;place-items:center;font-size:42px;border-radius:10px;background:var(--papel)">${esc(pilarDe(v.marca_id,v.pilar).emoji||"•")}</div>`}
  <h3>${esc(titulo(v))}</h3>${["escribiendo","renderizando"].includes(v.estado)?`<div class="barra" style="margin-bottom:8px"><i style="width:${v.progreso}%"></i></div>`:""}${pzPie(v,(v.montaje?nomMontaje(v.montaje):"Reel")+(v.duracion?` ${Math.round(v.duracion)} s`:""),`<span class="estado e-${v.estado}">${ESTADOS[v.estado]}</span>`)}</div>`;
const pzPie=(x,t,e)=>`<div class="fila">${e}</div><div class="sub" style="margin-top:6px"><span class="mdot" style="display:inline-block;width:8px;height:8px;background:${marcaDe(x.marca_id).color}"></span> ${t}${x.pilar?" · "+esc(pilarDe(x.marca_id,x.pilar).nombre):""} · ${hace(x.actualizado||x.creado)}</div>`;
function vPiezas(auto){
  const una=marcaSel!=="todas";if(!una||!(marcaDe(marcaSel).kit.pilares||[]).some(p=>p.id===pzPilar))pzPilar="";
  const de=x=>deMarca(x)&&(!pzPilar||pilarVigente(x.marca_id,x.pilar)===pzPilar);
  const C=D.carruseles.filter(de).map(x=>({...x,h:cartaCar})),V=D.videos.filter(de).map(x=>({...x,h:cartaVid})),G=D.solicitudes.filter(s=>s.tipo==="grabar"&&de(s));
  const f=JSON.stringify([marcaSel,pzTab,pzPilar,pag,D.marcas.length,G.length,[...C,...V].map(x=>[x.id,x.estado,x.progreso,x.version,x.actualizado])]);
  if(!auto||f!==pzFirma||!$("#pzCab")){
    pzFirma=f;const n={todo:C.length+V.length,...Object.fromEntries(["carrusel","post","historia"].map(k=>[k,C.filter(x=>(x.pieza||"carrusel")===k).length])),reel:V.length,grabar:G.length};
    if(!$("#pzCab"))$("#v-piezas").innerHTML=`<div id="pzCab" class="fila" style="margin-bottom:6px"></div><div id="pzCuerpo"></div>`;
    $("#pzCab").innerHTML=`${[["todo","Todo"],["carrusel","Carruseles"],["reel","Reels"],...(n.historia||pzTab==="historia"?[["historia","Historias"]]:[]),...(n.post||pzTab==="post"?[["post","Imágenes"]]:[]),["grabar","Guiones para grabar"]].map(([k,t])=>`<button class="chip ${pzTab===k?"activo":""}" aria-pressed="${pzTab===k}" onclick="pzTab='${k}';guionClave='';vPiezas()">${t} ${n[k]||""}</button>`).join("")}
      ${una?`<select class="i ml" style="width:auto;max-width:100%;padding:7px 10px;font-size:13px" aria-label="Pilar" onchange="pzPilar=this.value;guionClave='';vPiezas()"><option value="">Todos los pilares</option>${(marcaDe(marcaSel).kit.pilares||[]).map(p=>`<option value="${esc(p.id)}" ${p.id===pzPilar?"selected":""}>${esc(p.nombre)}</option>`).join("")}</select>`:""}`;
    if(pzTab!=="grabar"){
      const X=(["carrusel","post","historia"].includes(pzTab)?C.filter(x=>(x.pieza||"carrusel")===pzTab):pzTab==="reel"?V:[...C,...V]).sort((a,b)=>String(b.actualizado||b.creado).localeCompare(String(a.actualizado||a.creado)));
      $("#pzCuerpo").innerHTML=GRUPOS.map(([t,es])=>{const g=X.filter(x=>es.includes(x.estado));if(!g.length)return"";const h=cortar(g,"pz"+t+pzTab+marcaSel+pzPilar,15);return`<h2 style="margin:20px 0 10px">${t} · ${g.length}</h2><div class="cgrid">${h.items.map(x=>x.h(x)).join("")}</div>${h.pie}`}).join("")||`<div class="carta vacio" style="margin-top:14px">No hay piezas aquí. <a href="#" onclick="ir('crear');return false">Crea una</a>.</div>`;
      ajustarTodo($("#pzCuerpo"));
    }
  }
  if(pzTab==="grabar")vGuion(G);
}

/* =================== revisar el guion de un montaje =================== */
const ACC={cara_a_cara:"se miden",barras:"barras",balanza:"balanza",golpe:"embestida",comer:"se lo come",dato:"dato grande",fuera:"sale uno",ganador:"ganador"};
const DIB={vehiculo:"vehículo rodando",dos_vehiculos:"dos vehículos",tanques:"dos tanques",velocimetro:"velocímetro",gasolina:"aguja de gasolina",barras:"barras",motor:"motor por dentro",carretera:"carretera desde arriba",cantidad:"iconos",formula:"esto produce aquello",sello:"sello",foto:"foto real",cifra:"cifra grande"};
function guionMontaje(E,ok){
  const dis=ok?"":"disabled",ed=(ruta,val,ph,x="")=>`<input class="i" ${x} ${dis} placeholder="${ph}" value="${esc(val??"")}" oninput="edit.guion.${ruta}=this.value">`;
  const imgs=(det.medios||[]).filter(m=>m.tipo!=="audio"),nom=m=>m.tipo==="red"?"Clip "+m.archivo.replace("red",""):m.original;
  /* de dónde sale la imagen: un archivo suyo o lo que se busca */
  const origen=(ruta,o,l)=>`<label class="l">${l}</label><div class="fila" style="flex-wrap:nowrap;gap:8px">${imgs.length?`<select class="i" style="flex:1;min-width:0" ${dis} aria-label="Archivo" onchange="ponOrigen('${ruta}',this.value)"><option value="">Buscar foto</option>${imgs.map(m=>`<option value="${esc(m.archivo)}" ${o?.archivo===m.archivo?"selected":""}>${esc(nom(m))}</option>`).join("")}</select>`:""}${o?.archivo?"":ed(ruta+".buscar",o?.buscar,"Qué foto se busca",'style="flex:2;min-width:0" aria-label="Qué foto se busca"')}</div>`;
  if(E.montaje==="grabado")return grGuion(E,dis,ok);
  if(E.montaje.startsWith("sm_"))return smGuion(E,dis,ok);
  const m=E.montaje,tit=`Encierra entre *asteriscos* lo que va en naranja.`;let h="";
  if(m==="versus")h=["a","b"].map(l=>`<div class="esc"><div class="cab"><span class="tag">${l==="a"?"Izquierda":"Derecha"}</span></div>${ed(l+".nombre",E[l].nombre,"Nombre corto",'style="font-weight:700" aria-label="Nombre"')}${origen(l,E[l],"Foto")}<label class="sw" style="margin-top:10px"><input type="checkbox" ${dis} ${E[l].espejo?"checked":""} onchange="edit.guion.${l}.espejo=this.checked"><i></i>Voltear la foto</label></div>`).join("");
  else if(m!=="explicado")h=`<div class="esc">${m==="titular"?`<label class="l" style="margin-top:0">Etiqueta</label>${ed("etiqueta",E.etiqueta,"RÉCORD")}`:""}
    <label class="l" ${m==="titular"?"":'style="margin-top:0"'}>${{frase:"La frase",suma:"Encabezado",titular:"Titular"}[m]}</label><textarea class="i" style="font-weight:700" ${dis} oninput="edit.guion.titulo=this.value">${esc(E.titulo||"")}</textarea>
    ${m==="suma"?`<label class="l">Frases, una por línea</label><textarea class="i" style="min-height:130px" ${dis} oninput="edit.guion.lineas=this.value.split('\\n').map(x=>x.trim()).filter(Boolean)">${esc((E.lineas||[]).join("\n"))}</textarea><label class="l">Remate</label>${ed("remate",E.remate,"La que rompe el patrón")}`:""}
    <div class="sub" style="margin-top:6px">${tit}</div>${m==="frase"?`<label class="l">Duración en segundos</label><input class="i" type="number" min="6" max="15" ${dis} value="${esc(E.segundos||10)}" style="width:110px" oninput="edit.guion.segundos=+this.value">`:""}</div>`;
  if(m==="titular"&&E.escenas[0]?.visual?.tipo!=="propio")h+=`<div class="aviso" style="margin-bottom:12px">Falta el clip. Sin él va una foto quieta en el centro.</div>`;
  if(ok)h+=`<label class="btn sec peq" style="margin-bottom:12px;cursor:pointer">Subir fotos o clips<input type="file" multiple accept="image/*,video/*" style="position:absolute;opacity:0;width:1px;height:1px" onchange="subirMedios(this)"></label>`;
  return h+E.escenas.map((e,i)=>{
    if(e.visual)return`<div class="esc"><div class="cab"><span class="tag">${esc(e.parte)}</span></div>${origen(`escenas[${i}].visual`,e.visual,"Imagen")}</div>`;
    const k=e.accion?"accion":"dibujo",x=e[k]||{},R=x.tipo==="dato"||x.tipo==="cifra"?[["grande","Texto grande"],["pequeno","Texto pequeño"]]:x.tipo==="barras"&&k==="accion"?[["dato","Qué se compara"]]:[["rotulo","Rótulo"]];
    return`<div class="esc"><div class="cab"><span class="tag">${esc(e.parte||"")}</span><span class="tag v">${esc((ACC[x.tipo]&&k==="accion"?ACC:DIB)[x.tipo]||x.tipo||"")}${x.va!=null?`: ${esc(x.va)} contra ${esc(x.vb)} ${esc(x.unidad||"")}`:x.gana?`: ${x.gana==="empate"?"empate":esc(E[x.gana]?.nombre||"")}`:""}</span></div>
      <textarea class="i" ${dis} oninput="edit.guion.escenas[${i}].voz=this.value">${esc(e.voz||"")}</textarea>
      <div class="fila" style="flex-wrap:nowrap;gap:8px;margin-top:6px">${R.map(([c,l])=>ed(`escenas[${i}].${k}.${c}`,x[c],l,`aria-label="${l}" style="font-weight:700;min-width:0"`)).join("")}</div>${x.tipo==="foto"?origen(`escenas[${i}].dibujo`,x,"Foto"):""}</div>`}).join("");
}
function ponOrigen(ruta,a){const o=ruta.replace(/\[(\d+)\]/g,".$1").split(".").reduce((x,k)=>x[k],edit.guion);if(a)o.archivo=a;else delete o.archivo;delete o.segundo;if(ruta.endsWith("visual"))o.tipo=a?"propio":"foto";pintarDetalle()}
async function subirMedios(i){const id=abierto,F=[...i.files].filter(f=>GR_EXT.test(f.name));i.value="";if(!F.length)return;grF=F;
  try{await grTodos(id,()=>grSube&&toast(`Subiendo ${grSube.pct} %`))}catch(e){toast(e.message||"Se cortó la subida");return}finally{grF=[]}
  if(abierto!==id)return;det.medios=(await api("video_get&id="+id)).video.medios;pintarDetalle();toast("Listo: escógelo en la imagen que quieras")}
