/* la fábrica. — imagen para Facebook y WhatsApp e historias con stickers: lo que tienen distinto a un carrusel. Los diseños están en laminas.js. */
const PIEZA_T={carrusel:"Carrusel",post:"Imagen",historia:"Historia"};
const piezaT=x=>PIEZA_T[x?.pieza]||"Carrusel";
/* La letra de SoyMotero es de pago: solo la entrega el panel a quien ya entró. Sin ella sale Montserrat. */
document.head.insertAdjacentHTML("beforeend",`<style>@font-face{font-family:'Gotham SoyMotero';src:url(api.php?a=car_letra);font-weight:700;font-display:swap}
.ejem{align-items:flex-start}@media(min-width:621px){.ejem{flex-wrap:wrap}}.stkp{border:1px solid var(--linea);border-radius:12px;padding:12px 14px;margin-top:10px}.stkp ol{margin:6px 0 10px;padding-left:20px;font-size:14px;line-height:1.5}.stkp .fila{margin-top:6px}</style>`);
/* Formatos que tiene una marca además de carrusel y reel. */
const sueltosDe=(id,pil)=>["post","historia"].filter(t=>(pil?sirven(id,pil,t):D.plantillas.filter(p=>p.marca_id===id&&p.pieza===t)).some(p=>p.estado==="aprobada"));
/* Los formatos de un pilar: los que tenga marcados en su perfil (ninguno = todos) y que la marca ya pueda hacer. */
const FORMATOS=[["carrusel","Carrusel"],["reel","Reel"],["historia","Historia"],["post","Imagen para Facebook y WhatsApp"]];
const marcados=p=>FORMATOS.filter(([k])=>!(p?.usa||[]).length||p.usa.includes(k)),formatosDe=(id,pil)=>marcados(pilarDe(id,pil)).filter(([k])=>!esSuelta(k)||sueltosDe(id,pil).includes(k));
const pilHace=(id,pil,f)=>formatosDe(id,pil).some(([k])=>k===f);
const esSuelta=f=>f==="post"||f==="historia";
/* «Dos motos y una encuesta. Ej.: Himalayan contra V-Strom» → el ejemplo sirve de pista en el tema */
const ejDe=p=>(String(p?.nota||"").split(/\bEj\.:\s*/)[1]||"").trim(),queEs=p=>String(p?.nota||"").split(/\bEj\.:/)[0].trim();
const conHorario=p=>(p?.spec?.laminas||[]).some(l=>l.tipo==="m_horario"),pideLink=p=>(p?.spec?.laminas||[]).some(l=>l.tipo==="h_nota");
function pistaTema(){
  const p=D.plantillas.find(x=>x.id===carPlant),t=$("#crTema"),l=$("#kTemaL");if(!p||!t||!l)return;
  if(conHorario(p)){l.textContent="3 · Gran premio (vacío = el próximo)";t.placeholder="Ej.: Tailandia"}
  else{l.textContent="3 · Tema";if(p.pieza==="historia"&&ejDe(p))t.placeholder="Ej.: "+ejDe(p)}
}

/* ---------- sticker ---------- */
const stkTipo=l=>L.STK_DE[l.tipo];
const STK_AYUDA={encuesta:"Escribe la pregunta y las dos opciones.",cuestionario:"Escribe la pregunta y las opciones, y marca la correcta.",preguntas:"Cambia el texto de arriba por este.",barra:"Escoge el emoji y escribe la pregunta.",enlace:"Pega el enlace y cambia el texto del sticker.",cuenta:"Ponle el nombre y la fecha en que termina.",turno:"Escribe la invitación."};
const fechaTxt=f=>{const d=new Date(f);return isNaN(d)?"":d.toLocaleString("es-CO",{timeZone:"America/Bogota",day:"numeric",month:"long",year:"numeric",hour:"numeric",minute:"2-digit"})+", hora de Colombia"};
function stkEditor(l){
  const k=stkTipo(l);if(!k)return"";const s=l.sticker||{},n=k==="cuestionario"&&l.tipo!=="h_mito"?4:2,ops=s.opciones||[];
  return`<label class="l" for="skT">${k==="cuenta"?"Nombre del evento":k==="enlace"?"Texto del enlace":"Texto"}</label><input class="i" id="skT" maxlength="90" value="${esc(s.texto||"")}" oninput="stkPon('texto',this.value)">
    ${["encuesta","cuestionario"].includes(k)?`<label class="l">Opciones${k==="cuestionario"?" (marca la correcta)":""}</label>${Array.from({length:n},(_,i)=>`<div class="fila" style="flex-wrap:nowrap;margin-bottom:6px">${k==="cuestionario"?`<input type="radio" name="skC" aria-label="Correcta: opción ${i+1}" ${(+s.correcta||1)===i+1?"checked":""} onchange="stkPon('correcta',${i+1})">`:""}<input class="i" style="min-width:0" maxlength="60" aria-label="Opción ${i+1}" value="${esc(ops[i]||"")}" oninput="stkOpcion(${i},this.value)"></div>`).join("")}`:""}
    ${k==="barra"?`<label class="l" for="skE">Emoji</label><input class="i" id="skE" style="width:90px" maxlength="8" value="${esc(s.emoji||"⚡")}" oninput="stkPon('emoji',this.value)">`:""}
    ${k==="cuenta"?`<label class="l" for="skF">Termina (hora de Colombia)</label><input class="i" id="skF" type="datetime-local" value="${esc(fechaLocal(s.fecha))}" onchange="stkPon('fecha',this.value?this.value+':00-05:00':'')">`:""}
    ${s.nota?`<div class="aviso" style="margin-top:10px">${esc(s.nota)}</div>`:""}`;
}
const fechaLocal=f=>{const d=Date.parse(f||"");return isFinite(d)?new Date(d-5*36e5).toISOString().slice(0,16):""};
function stkPon(k,v){const l=edLam();l.sticker={...l.sticker,[k]:v};edCambio()}
function stkOpcion(i,v){const l=edLam(),o=[...(l.sticker?.opciones||[])];while(o.length<=i)o.push("");o[i]=v;stkPon("opciones",o)}

/* ---------- la versión final ---------- */
const nomFinal=n=>E.pieza==="post"?"Imagen":E.pieza==="historia"?(E.finales>1?`Historia ${n}`:"Historia"):String(n);
function sueltaFinal(){
  if(E.pieza==="post")return`<div class="carta" style="margin-bottom:14px"><h2>Imagen lista</h2><div class="sub" style="margin-bottom:10px;overflow-wrap:anywhere">${esc(E.drive||"")}</div>
    <div class="fila"><button class="btn rojo" onclick="mandarWhats(this)">Mandar a WhatsApp</button><button class="btn sec peq" onclick="copiar(edCopy())">Copiar copy de Facebook</button><button class="btn sec peq" onclick="edBajar()">Descargar imagen</button></div>
    <div class="sub" style="margin-top:8px">${enCelular()?"Se abre el menú de compartir con la imagen y el texto: escoge WhatsApp.":"Se abre WhatsApp con el texto escrito y la imagen queda copiada: pégala en el chat con Ctrl + V."}</div></div>`;
  return`<div class="carta" style="margin-bottom:14px"><h2>${E.finales>1?"Historias listas":"Historia lista"}</h2><div class="sub" style="margin-bottom:10px;overflow-wrap:anywhere">${esc(E.drive||"")}</div>
    ${E.laminas.map((l,i)=>{const k=stkTipo(l),s=l.sticker||{},c=(t,v)=>v?`<div class="fila" style="flex-wrap:nowrap"><button class="btn sec peq" aria-label="Copiar ${esc(v)}" onclick="copiar(${esc(JSON.stringify(v))})">Copiar</button><span style="min-width:0;overflow-wrap:anywhere;font-size:14px">${t?`<b>${t}:</b> `:""}${esc(v)}</span></div>`:"";
      return`<div class="stkp"><div class="fila"><b>${esc(l.nombre||`Historia ${i+1}`)}</b><a class="btn sec peq ml" style="color:inherit" href="${urlFinal(i+1)}" download>Descargar</a></div>${k?`<ol><li>Sube la imagen a Instagram: ya trae el espacio del sticker.</li><li>Pon el sticker <b>${L.STICKERS[k]}</b> en ese espacio. ${STK_AYUDA[k]}</li></ol>${c("",s.texto)}${(s.opciones||[]).filter(Boolean).map((o,j)=>c(k==="cuestionario"&&(+s.correcta||1)===j+1?"Correcta":`Opción ${j+1}`,o)).join("")}${k==="enlace"?c("Enlace",E.link):""}${k==="cuenta"?c("Termina",fechaTxt(s.fecha)):""}${k==="barra"?c("Emoji",s.emoji||"⚡"):""}`:`<div class="sub" style="margin-top:4px">Súbela después de la primera. No lleva sticker.</div>`}</div>`}).join("")}</div>`;
}

/* ---------- WhatsApp ---------- */
const enCelular=()=>matchMedia("(pointer:coarse)").matches;
let blobPost=null; // la imagen se trae antes: al tocar el botón el navegador ya no espera
function alistarPost(){blobPost=null;if(E?.pieza!=="post"||!E.finales||!["listo","publicado"].includes(E.estado))return;const k=E.id+E.version;fetch(urlFinal(1).replace("&bajar=1","")).then(r=>r.ok?r.blob():null).then(b=>{if(b&&E&&E.id+E.version===k)blobPost=b}).catch(()=>{})}
async function mandarWhats(){
  const t=(E.mensaje||"").trim(),f=blobPost&&new File([blobPost],"soymotero.png",{type:"image/png"});
  if(enCelular()&&f&&navigator.canShare?.({files:[f]})){
    navigator.clipboard?.writeText(t).catch(()=>{});
    try{await navigator.share({files:[f],text:t})}catch(e){if(e.name!=="AbortError")toast("No se pudo abrir el menú de compartir")}
    return toast("Si el texto no salió, pégalo: quedó copiado");
  }
  let pegada=false;if(blobPost)try{await navigator.clipboard.write([new ClipboardItem({"image/png":blobPost})]);pegada=true}catch(e){}
  open("https://wa.me/?text="+encodeURIComponent(t),"_blank","noopener");
  if(pegada)toast("Imagen copiada: pégala en el chat con Ctrl + V");else{edBajar();toast("Adjunta la imagen que se descargó")}
}
