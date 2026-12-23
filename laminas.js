/* la fábrica. — motor de láminas.
   Dibuja carruseles (y después historias) a partir de datos. Lo usan el panel (vista previa) y el obrero (PNG final):
   por eso lo que se ve en el panel es lo que sale. No meter aquí nada que dependa del panel. */
(function(raiz){
"use strict";
const FORMATOS={"4:5":[1080,1350],"3:4":[1080,1440],"1:1":[1080,1080],"9:16":[1080,1920]};
/* nombre: [familia en Google Fonts, ancho expandido?] */
const FUENTES={
  "Archivo":"Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900",
  "Inter Tight":"Inter+Tight:ital,wght@0,100..900;1,100..900",
  "Montserrat":"Montserrat:ital,wght@0,100..900;1,100..900",
  "Poppins":"Poppins:ital,wght@0,400;0,600;0,700;0,800;0,900;1,400;1,700;1,900",
  "Oswald":"Oswald:wght@200..700",
  "Anton":"Anton",
  "Bebas Neue":"Bebas+Neue",
  "Barlow Condensed":"Barlow+Condensed:ital,wght@0,400;0,600;0,700;0,800;0,900;1,400;1,700;1,900",
  "Space Grotesk":"Space+Grotesk:wght@300..700",
  "Roboto Slab":"Roboto+Slab:wght@100..900",
  "Playfair Display":"Playfair+Display:ital,wght@0,400..900;1,400..900",
  "DM Serif Display":"DM+Serif+Display:ital@0;1",
  "Permanent Marker":"Permanent+Marker"
};
const BASE={
  fondo:"#0E0E0E",texto:"#F2F0EB",suave:"#A5A29A",acento:"#FF4A1C",
  fuente_titulo:"Archivo",fuente_cuerpo:"Archivo",
  titulo:{tam:62,peso:900,cursiva:true,mayus:true,ancho:125,color:"texto"},
  cuerpo:{tam:30,peso:400,color:"texto"},
  cifra:{tam:120,color:"texto"},
  foto:{modo:"fondo",alto:55,tono:"bn",brillo:98,radio:0},
  velo:{tipo:"abajo",fuerza:80},
  bloque:{pos:"abajo",alinea:"izq",margen:90,caja:"ninguna"},
  detalle:"linea",
  cabecera:true,
  pie:{logo:true,logo_id:"",logo_tam:64,logo_pos:"abajo_izq",paginador:"numero"}
};
const OPC={
  modo:["fondo","arriba","abajo","tarjeta","tarjeta_abajo","ninguna"],tono:["bn","color"],velo:["abajo","arriba","completo","ninguno"],
  pos:["arriba","centro","abajo"],alinea:["izq","centro"],caja:["ninguna","fondo","acento","clara"],
  detalle:["linea","barra","ninguno"],paginador:["numero","puntos","flecha","ninguno"],color:["texto","acento","suave"],
  logo_pos:["abajo_izq","abajo_centro","abajo_der","arriba_izq","arriba_centro","arriba_der"]
};
const TIPOS={
  portada:["titulo","cuerpo"],texto:["ante","titulo","cuerpo"],numero:["numero","titulo","cuerpo"],
  veredicto:["ante","numero","cuerpo"],pregunta:["titulo","cuerpo"],ficha:["titulo","filas"],
  duelo:["titulo","a","b"],round:["ante","nombre_a","a","nombre_b","b"]
};
const NOMBRES={portada:"Portada",texto:"Texto",numero:"Cifra o año",veredicto:"Veredicto",pregunta:"Pregunta final",ficha:"Ficha de datos",duelo:"Duelo: A contra B",round:"Duelo: round"};
const doble=t=>t==="duelo"||t==="round";

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=(v,min,max,d)=>{v=parseFloat(v);return isFinite(v)?Math.min(max,Math.max(min,v)):d};
const op=(v,l,d)=>l.includes(v)?v:d;
const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v||"")?v:d;
function mezclar(a,b){const o={...a};for(const k in (b||{})){const v=b[k];if(v===null||v===undefined||v==="")continue;
  o[k]=v&&typeof v==="object"&&!Array.isArray(v)?mezclar(typeof a?.[k]==="object"?a[k]:{},v):v}return o}
/* Todo lo que llega (de la IA o del panel) se valida: nada raro entra al CSS. */
function limpiar(e){
  const s=mezclar(BASE,e),B=BASE,O=OPC;
  return{
    fondo:hex(s.fondo,B.fondo),texto:hex(s.texto,B.texto),suave:hex(s.suave,B.suave),acento:hex(s.acento,B.acento),
    fuente_titulo:FUENTES[s.fuente_titulo]?s.fuente_titulo:B.fuente_titulo,fuente_cuerpo:FUENTES[s.fuente_cuerpo]?s.fuente_cuerpo:B.fuente_cuerpo,
    titulo:{tam:num(s.titulo.tam,28,200,62),peso:num(s.titulo.peso,100,900,900),cursiva:!!s.titulo.cursiva,mayus:!!s.titulo.mayus,ancho:num(s.titulo.ancho,62,125,100),color:op(s.titulo.color,O.color,"texto")},
    cuerpo:{tam:num(s.cuerpo.tam,20,64,30),peso:num(s.cuerpo.peso,300,800,400),color:op(s.cuerpo.color,O.color,"texto")},
    cifra:{tam:num(s.cifra.tam,60,420,120),color:op(s.cifra.color,O.color,"texto")},
    foto:{modo:op(s.foto.modo,O.modo,"fondo"),alto:num(s.foto.alto,25,75,55),tono:op(s.foto.tono,O.tono,"color"),brillo:num(s.foto.brillo,30,130,100),radio:num(s.foto.radio,0,80,0)},
    velo:{tipo:op(s.velo.tipo,O.velo,"abajo"),fuerza:num(s.velo.fuerza,0,100,80)},
    bloque:{pos:op(s.bloque.pos,O.pos,"abajo"),alinea:op(s.bloque.alinea,O.alinea,"izq"),margen:num(s.bloque.margen,40,160,90),caja:op(s.bloque.caja,O.caja,"ninguna")},
    detalle:op(s.detalle,O.detalle,"linea"),cabecera:s.cabecera!==false,
    pie:{logo:s.pie.logo!==false,logo_id:/^[a-z0-9]{1,40}$/i.test(s.pie.logo_id||"")?s.pie.logo_id:"",logo_tam:num(s.pie.logo_tam,40,180,64),logo_pos:op(s.pie.logo_pos,O.logo_pos,"abajo_izq"),paginador:op(s.pie.paginador,O.paginador,"numero")}
  };
}
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${(+a).toFixed(3)})`};
const claro=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*.299+(n>>8&255)*.587+(n&255)*.114)>150};
const urlFuentes=n=>"https://fonts.googleapis.com/css2?"+[...new Set(n)].filter(x=>FUENTES[x]).map(x=>"family="+FUENTES[x]).join("&")+"&display=block";

const CSS=`
.lam,.lam *{box-sizing:border-box;margin:0;padding:0}
.lam{position:relative;overflow:hidden;background:var(--fondo);color:var(--texto);font-family:var(--fc),sans-serif;line-height:1.4;text-align:left;font-weight:400;letter-spacing:normal;-webkit-font-smoothing:antialiased}
.lam .marco{position:absolute;overflow:hidden;background:#24221f}
.lam .marco img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;max-width:none}
.lam .hueco{position:absolute;inset:0;background:repeating-linear-gradient(-45deg,#2b2926 0 26px,#242220 26px 52px);display:grid;place-items:center;color:#8b857a;font:600 34px sans-serif}
.lam .velo{position:absolute;inset:0;pointer-events:none}
.lam .zona{position:absolute;display:flex;flex-direction:column;pointer-events:none}
.lam .bl{--k:1;width:100%}
.lam .sombra{text-shadow:0 3px 24px rgba(0,0,0,.6)}
.lam .caja{padding:44px 48px}
.lam .t{font-family:var(--ft),sans-serif;line-height:1.05;letter-spacing:-.015em;overflow-wrap:break-word;text-wrap:balance}
.lam .c{line-height:1.4;overflow-wrap:break-word;white-space:pre-line}
.lam .n{font-family:var(--ft),sans-serif;line-height:1;letter-spacing:-.03em;font-weight:900}
.lam .an{font-size:calc(var(--k)*22px);font-weight:600;letter-spacing:.3em;text-transform:uppercase;font-stretch:125%}
.lam .de{background:var(--acento);flex:none}
.lam .tb{border-top:1px solid var(--borde)}
.lam .fi{padding:calc(var(--k)*20px) 0;border-bottom:1px solid var(--borde)}
.lam .cab{position:absolute;top:80px;font-size:22px;font-weight:600;letter-spacing:.36em;font-stretch:125%;text-transform:uppercase;pointer-events:none}
.lam .pie{position:absolute;display:flex;justify-content:space-between;align-items:center;pointer-events:none}
.lam .lg{display:flex;align-items:center;gap:14px;line-height:.95}
.lam .lg img{height:64px;max-width:300px;object-fit:contain;display:block}
.lam .pg{font-size:20px;letter-spacing:.3em;font-stretch:125%;text-transform:uppercase;opacity:.75;font-weight:500}
.lam .pts{display:flex;gap:10px}.lam .pts i{width:11px;height:11px;border-radius:50%;background:currentColor;opacity:.35}.lam .pts i.s{opacity:1;background:var(--acento)}
.lam .el{position:absolute;pointer-events:none;max-width:none}
.lam .el.suelto{pointer-events:auto}
.lam .vs{position:absolute;left:50%;transform:translate(-50%,-50%);background:var(--fondo);border-radius:99px;white-space:nowrap;font-family:var(--ft),sans-serif;font-weight:900}
`;
/* Entre las versiones del logo escoge la que se pidió o la primera que se lea sobre este fondo (el texto claro delata un fondo oscuro). */
function version(m,e){
  const L=m&&Array.isArray(m.logos)?m.logos:[],pide=claro(e.texto)?"oscuro":"claro",vivos=L.filter(x=>!x.quitado);
  return L.find(x=>e.pie.logo_id&&x.id===e.pie.logo_id)||vivos.find(x=>x.fondo===pide)||vivos.find(x=>x.fondo==="cualquiera")||(m&&(m.id==="cultura-octano"||m.logo)?null:vivos[0]);
}
function logo(m,e){
  const v=version(m,e),t=e.pie.logo_tam,z=t/64;
  if(v)return`<div class="lg"><img src="${esc(v.url)}" alt="" style="height:${t}px;max-width:${Math.round(t*7)}px"></div>`;
  const h=logoBase(m,e);
  return z===1?h:`<div style="zoom:${z.toFixed(3)}">${h}</div>`;
}
/* Elementos gráficos de la marca. fondo: cubre la lámina detrás del texto; marco: encima, de borde a borde; adorno: suelto. */
function elementos(l,ctx,capa){
  const G=(ctx.marca&&ctx.marca.graficos)||{};
  return(Array.isArray(l.elementos)?l.elementos:[]).map((x,k)=>{
    const g=x&&G[x.id];if(!g)return"";
    const uso=op(g.uso,["fondo","marco","adorno"],"adorno"),donde=uso==="fondo"||(uso==="adorno"&&x.tras)?"tras":"frente";
    if(donde!==capa)return"";
    const o=num(x.op,5,100,100)/100;
    if(uso!=="adorno")return`<img class="el" src="${esc(g.url)}" alt="" draggable="false" style="inset:0;width:100%;height:100%;object-fit:${uso==="fondo"?"cover":"fill"};opacity:${o}">`;
    return`<img class="el suelto" data-el="${k}" src="${esc(g.url)}" alt="" draggable="false" style="left:${num(x.x,-20,120,50)}%;top:${num(x.y,-20,120,50)}%;width:${num(x.w,3,200,30)}%;opacity:${o};transform:translate(-50%,-50%) rotate(${num(x.giro,-180,180,0)}deg)">`;
  }).join("");
}
function logoBase(m,e){
  if(m&&m.id==="cultura-octano"){
    const r=(x,y,w,h,q,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="none" stroke="${c}" stroke-width="11"/>`;
    return`<div class="lg"><svg viewBox="16 0 88 100" width="54" height="61"><g transform="translate(29 0) skewX(-16)">${r(30,8,44,38,19,e.acento)}${r(20,46,56,46,23,e.texto)}</g></svg>
      <div style="font-family:Archivo,sans-serif;font-stretch:125%"><div style="font-size:15px;letter-spacing:.46em">CULTURA</div><div style="font-size:38px;font-weight:900;font-style:italic">OCTANO</div></div></div>`;
  }
  if(m&&m.logo)return`<div class="lg"><img src="${esc(m.logo)}" alt=""></div>`;
  return`<div class="lg" style="font-family:var(--ft);font-weight:800;font-size:28px">${esc(m&&m.nombre)}</div>`;
}
function foto(url,enc,e,estilo){
  const x=num(enc&&enc.x,0,100,50),y=num(enc&&enc.y,0,100,50),z=num(enc&&enc.z,1,4,1);
  return`<div class="marco" style="${estilo}">${url?`<img src="${esc(url)}" alt="" draggable="false" style="object-position:${x}% ${y}%;transform-origin:${x}% ${y}%;transform:scale(${z});filter:${e.foto.tono==="bn"?"grayscale(1) contrast(1.05) ":""}brightness(${e.foto.brillo/100})">`:`<div class="hueco">Falta la foto</div>`}</div>`;
}
/* ctx: {formato, estilo (de la plantilla), marca:{id,nombre,logo,logos:[{id,url,fondo}],graficos:{id:{url,uso}}}, serie, total, url:archivo=>ruta} */
function html(l,i,ctx){
  const [W,H]=FORMATOS[ctx.formato]||FORMATOS["4:5"], e=limpiar(mezclar(ctx.estilo||{},l.estilo||{}));
  const tipo=TIPOS[l.tipo]?l.tipo:"texto", total=ctx.total||1, u=f=>f?ctx.url(f):"";
  const hist=ctx.formato==="9:16", M=e.bloque.margen, arribaSeg=hist?250:0, abajoSeg=hist?250:0;
  const T=e.titulo, col=c=>`var(--${c})`;
  const est=`width:${W}px;height:${H}px;--fondo:${e.fondo};--texto:${e.texto};--suave:${e.suave};--acento:${e.acento};--ft:'${e.fuente_titulo}';--fc:'${e.fuente_cuerpo}';--borde:${rgba(e.texto,.22)}`;
  const tit=(t,f=1,x="")=>t?`<div class="t" style="font-size:calc(var(--k)*${T.tam*f}px);font-weight:${T.peso};font-stretch:${T.ancho}%;font-style:${T.cursiva?"italic":"normal"};text-transform:${T.mayus?"uppercase":"none"};color:${col(T.color)};${x}">${esc(t)}</div>`:"";
  const cue=(t,x="")=>t?`<div class="c" style="font-size:calc(var(--k)*${e.cuerpo.tam}px);font-weight:${e.cuerpo.peso};color:${col(e.cuerpo.color)};margin-top:calc(var(--k)*20px);${x}">${esc(t)}</div>`:"";
  const ante=(t,x="")=>t?`<div class="an" style="${x}">${esc(t)}</div>`:"";
  const cab=e.cabecera&&ctx.serie&&!doble(tipo);
  const P=e.pie.logo_pos.split("_"),arr=e.pie.logo&&P[0]==="arriba",LT=e.pie.logo_tam,crece=e.pie.logo&&!arr?Math.max(0,LT-64):0;
  const pie=(e.pie.logo&&!arr)||e.pie.paginador!=="ninguno";
  const baja=arr?LT+30:0; // lo que se corre hacia abajo todo lo que iba arriba
  const logoArr=arr?`<div class="pie" style="left:${M}px;right:${M}px;top:${70+arribaSeg}px;height:${LT}px;justify-content:${{izq:"flex-start",centro:"center",der:"flex-end"}[P[1]]}">${logo(ctx.marca,e)}</div>`:"";
  const tras=elementos(l,ctx,"tras"),frente=elementos(l,ctx,"frente");
  const n=i+1;
  const pag={numero:n===1&&total>1?"Desliza":total>1?`${n} / ${total}`:"",flecha:n<total?"→":""}[e.pie.paginador];
  const pieHTML=pie?`<div class="pie" style="left:${M}px;right:${M}px;bottom:${70+abajoSeg}px;height:${64+crece}px${{centro:";justify-content:center",der:";flex-direction:row-reverse"}[e.pie.logo&&!arr?P[1]:""]||""}">${e.pie.logo&&!arr?logo(ctx.marca,e):"<span></span>"}${e.pie.logo&&!arr&&P[1]==="centro"?`<span style="position:absolute;right:0">`:""}${e.pie.paginador==="puntos"&&total>1?`<div class="pts">${Array.from({length:total},(_,k)=>`<i class="${k===i?"s":""}"></i>`).join("")}</div>`:`<div class="pg" style="${e.pie.paginador==="flecha"?"font-size:52px;letter-spacing:0;opacity:1;color:var(--acento)":""}">${esc(pag||"")}</div>`}${e.pie.logo&&!arr&&P[1]==="centro"?"</span>":""}</div>`:"";
  const zs=(cab?140:80)+arribaSeg+baja, zi=(pie?165:80)+abajoSeg+crece;
  const F=e.fondo, f=e.velo.fuerza/100;

  if(doble(tipo)){
    const med=Math.round(H/2);
    const velo=`linear-gradient(180deg,${rgba(F,.75*f)} 0%,${rgba(F,.1*f)} 20%,${rgba(F,.85*f)} 49%,${rgba(F,.1*f)} 64%,${rgba(F,f)} 92%,${F} 100%)`;
    const zona=(top,bottom,c,al="flex-end")=>`<div class="zona sombra" style="left:${M}px;right:${M}px;top:${top}px;bottom:${bottom}px;justify-content:${al}"><div class="bl">${c}</div></div>`;
    const pill=tipo==="duelo"?"VS":l.ante;
    return`<div class="lam" style="${est}">${foto(u(l.foto),l.enc,e,`left:0;right:0;top:0;height:${med}px`)}${foto(u(l.foto2),l.enc2,e,`left:0;right:0;top:${med}px;bottom:0`)}
      <div class="velo" style="background:${velo}"></div><div class="de" style="position:absolute;left:0;right:0;top:${med-3}px;height:6px"></div>${tras}
      ${tipo==="duelo"?zona(90+arribaSeg+baja,med+190,tit(l.titulo,1,"text-align:center"),"flex-start")+zona(med-200,med+44,tit(l.a,.75))+zona(med+260,zi+10,tit(l.b,.75,"text-align:right"))
        :zona(120+baja,med+54,ante(l.nombre_a,"margin-bottom:14px")+tit(l.a,.8))+zona(med+110,zi+10,ante(l.nombre_b,"margin-bottom:14px")+tit(l.b,.8))}
      ${pill?`<div class="vs" style="top:${med}px;font-size:${tipo==="duelo"?54:30}px;padding:${tipo==="duelo"?"14px 34px":"14px 34px"};font-stretch:${T.ancho}%;font-style:${T.cursiva?"italic":"normal"};text-transform:uppercase">${esc(pill)}</div>`:""}${pieHTML}${logoArr}${frente}</div>`;
  }

  const modo=e.foto.modo, alto=Math.round(H*e.foto.alto/100);
  let fz="",vz="",top=zs,bottom=zi;
  if(modo==="fondo"){
    fz=foto(u(l.foto),l.enc,e,"inset:0");
    const v={abajo:`linear-gradient(180deg,${rgba(F,.4*f)} 0%,${rgba(F,0)} 14%,${rgba(F,0)} 45%,${rgba(F,.95*f)} 80%,${rgba(F,Math.min(1,1.2*f))} 100%)`,
      arriba:`linear-gradient(0deg,${rgba(F,.7*f)} 0%,${rgba(F,0)} 20%,${rgba(F,0)} 48%,${rgba(F,.95*f)} 82%,${rgba(F,Math.min(1,1.2*f))} 100%)`,completo:rgba(F,.8*f)}[e.velo.tipo];
    if(v)vz=`<div class="velo" style="background:${v}"></div>`;
  }else if(modo==="arriba"){
    fz=foto(u(l.foto),l.enc,e,`left:0;right:0;top:0;height:${alto}px;border-radius:0 0 ${e.foto.radio}px ${e.foto.radio}px`);top=alto+50;
  }else if(modo==="abajo"){
    const libre=pie?zi-20:0; // la foto llega hasta el pie, sin taparlo
    fz=foto(u(l.foto),l.enc,e,`left:0;right:0;bottom:${libre}px;height:${alto}px;border-radius:${e.foto.radio}px ${e.foto.radio}px 0 0`);bottom=libre+alto+45;
  }else if(modo==="tarjeta"){
    const t0=cab||arr?(cab?140:70)+arribaSeg+baja:M;
    fz=foto(u(l.foto),l.enc,e,`left:${M}px;right:${M}px;top:${t0}px;height:${alto}px;border-radius:${e.foto.radio}px`);top=t0+alto+45;
  }else if(modo==="tarjeta_abajo"){
    const b0=pie?zi-10:M;
    fz=foto(u(l.foto),l.enc,e,`left:${M}px;right:${M}px;bottom:${b0}px;height:${alto}px;border-radius:${e.foto.radio}px`);bottom=b0+alto+45;
  }
  const centro=e.bloque.alinea==="centro", sobreFoto=modo==="fondo";
  const det=e.detalle==="ninguno"?"":`<div class="de" style="width:${e.detalle==="barra"?"100%":"56px"};height:${e.detalle==="barra"?3:5}px;margin:calc(var(--k)*24px) ${centro&&e.detalle!=="barra"?"auto":"0"}"></div>`;
  const cif=t=>t?`<div class="n" style="font-size:calc(var(--k)*${tipo==="veredicto"?Math.min(e.cifra.tam,150):e.cifra.tam}px);font-stretch:${T.ancho}%;font-style:${T.cursiva?"italic":"normal"};text-transform:${T.mayus?"uppercase":"none"};color:${tipo==="veredicto"?"var(--acento)":col(e.cifra.color)}">${esc(t)}</div>`:"";
  const chico=tipo==="numero"||tipo==="ficha"?.74:1;
  let c="";
  const filas=(Array.isArray(l.filas)?l.filas:[]).filter(x=>Array.isArray(x)&&(x[0]||x[1]));
  if(tipo==="numero"||tipo==="veredicto")c=ante(l.ante,"margin-bottom:16px")+cif(l.numero)+det+tit(l.titulo,chico)+cue(l.cuerpo);
  else c=ante(l.ante,det?"":"margin-bottom:18px")+det+tit(l.titulo,chico)+cue(l.cuerpo)+(tipo==="ficha"&&filas.length?`<div class="tb" style="margin-top:calc(var(--k)*28px)">${filas.map(x=>`<div class="fi"><div class="an" style="font-size:calc(var(--k)*19px);opacity:.75">${esc(x[0])}</div><div style="font-size:calc(var(--k)*${Math.max(34,e.cuerpo.tam)}px);font-weight:700;line-height:1.25;margin-top:6px">${esc(x[1])}</div></div>`).join("")}</div>`:"");
  let caja="",cajaCl="";
  if(e.bloque.caja!=="ninguna"){cajaCl=" caja";
    const bg={fondo:e.fondo,acento:e.acento,clara:"#FFFFFF"}[e.bloque.caja],tx=claro(bg)?"#141414":"#FFFFFF";
    caja=`background:${bg};color:${tx};--texto:${tx};--suave:${rgba(tx,.65)};--borde:${rgba(tx,.22)};${e.bloque.caja==="acento"?`--acento:${tx};`:""}border-radius:${e.foto.radio}px;`}
  const jus={arriba:"flex-start",centro:"center",abajo:"flex-end"}[e.bloque.pos];
  const sombra=sobreFoto&&!cajaCl&&!claro(e.fondo)?" sombra":"";
  return`<div class="lam" style="${est}">${fz}${vz}${tras}
    <div class="zona${sombra}" style="left:${M}px;right:${M}px;top:${top}px;bottom:${bottom}px;justify-content:${jus}"><div class="bl${cajaCl}" style="text-align:${centro?"center":"left"};${caja}">${c}</div></div>
    ${cab?`<div class="cab${sobreFoto&&!claro(e.fondo)?" sombra":""}" style="left:${M}px;right:${M}px;top:${80+arribaSeg+baja}px;text-align:${centro?"center":"left"};${modo==="arriba"?`color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.8)`:""}">${esc(ctx.serie)}</div>`:""}${pieHTML}${logoArr}${frente}</div>`;
}
/* Achica cada bloque hasta que quepa. Devuelve la escala más baja que hizo falta (1 = nada; <.62 = sobra texto). */
function ajustar(nodo){
  let peor=1;
  nodo.querySelectorAll(".zona").forEach(z=>{const b=z.firstElementChild;if(!b)return;let k=1;b.style.setProperty("--k",1);
    const mal=()=>b.offsetHeight>z.clientHeight+1||[...b.querySelectorAll(".t,.n,.c")].some(x=>x.scrollWidth>x.clientWidth+2)||b.scrollWidth>b.clientWidth+2;
    while(mal()&&k>.4){k-=.02;b.style.setProperty("--k",k.toFixed(2))}
    peor=Math.min(peor,mal()?0:k)});
  return peor;
}
raiz.Laminas={FORMATOS,FUENTES,BASE,OPC,TIPOS,NOMBRES,CSS,html,ajustar,limpiar,mezclar,urlFuentes,doble};
})(typeof window!=="undefined"?window:globalThis);
