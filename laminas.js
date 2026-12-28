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
  "Permanent Marker":"Permanent+Marker",
  "Kaushan Script":"Kaushan+Script"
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
  resalte:"color",
  cabecera:true,
  pie:{logo:true,logo_id:"",logo_tam:64,logo_pos:"abajo_izq",mono:false,paginador:"numero"}
};
const OPC={
  modo:["fondo","arriba","abajo","tarjeta","tarjeta_abajo","recorte","ninguna"],tono:["bn","color"],velo:["abajo","arriba","completo","ninguno"],
  pos:["arriba","centro","abajo"],alinea:["izq","centro"],caja:["ninguna","fondo","acento","clara"],
  detalle:["linea","barra","vertical","ninguno"],resalte:["color","caja"],paginador:["numero","puntos","flecha","ninguno"],color:["texto","acento","suave"],
  logo_pos:["abajo_izq","abajo_centro","abajo_der","arriba_izq","arriba_centro","arriba_der"]
};
const TIPOS={
  portada:["titulo","cuerpo"],texto:["ante","titulo","cuerpo"],numero:["numero","titulo","cuerpo"],
  veredicto:["ante","numero","cuerpo"],pregunta:["titulo","cuerpo"],ficha:["titulo","filas"],
  duelo:["titulo","a","b"],round:["ante","nombre_a","a","nombre_b","b"],
  enfrentados:["titulo","a","b"],tarjeta:["numero","ante","titulo","a","cuerpo","filas"],marcador:["nombre_a","nombre_b","filas"],
  caja:["ante","titulo"],baraja:["titulo","cuerpo"],
  m_portada:["titulo","cuerpo"],m_lupa:["titulo","cuerpo"],m_texto:["ante","titulo","cuerpo"],m_numero:["numero","titulo","cuerpo"],m_ficha:["titulo","filas","a","b"],
  m_paso:["ante","a","b","titulo","cuerpo"],m_frase:["titulo","cuerpo"],m_lados:["nombre_a","a","nombre_b","b"],m_voto:["titulo","a","b","cuerpo"],
  m_duelo:["a","b","cuerpo"],m_tabla:["nombre_a","nombre_b","filas","cuerpo"],m_podio:["numero","ante","filas"],m_lista:["ante","titulo","filas"],m_cierre:["titulo","cuerpo"],
  m_post:["titulo","cuerpo"],m_vs:["a","b","titulo","cuerpo"],m_tips:["titulo","cuerpo","a"],m_meme:["titulo","cuerpo"],m_invita:["titulo","cuerpo"],m_horario:["titulo","cuerpo","filas"],
  h_duelo:["titulo","cuerpo","a","b"],h_adivina:["titulo","cuerpo"],h_respuesta:["titulo","cuerpo","a"],h_mito:["titulo","cuerpo"],h_experto:["titulo","cuerpo"],h_termo:["titulo","cuerpo"],
  h_nota:["titulo","cuerpo"],h_cuenta:["titulo","cuerpo"],h_muestra:["titulo","cuerpo"],h_frase:["titulo","cuerpo"]
};
/* Los formatos de una sola frase de SoyMotero: la franja amarilla y, debajo, los renglones blancos. */
const FRANJA={titulo:"Franja amarilla (máximo 24 letras)",cuerpo:"Debajo, en blanco"};
/* Cómo se llama cada campo cuando no significa lo de siempre. */
const ROTULOS={tarjeta:{numero:"Código (1A, 1B…)",ante:"Clase (Naked bicilíndrica)",titulo:"Marca y modelo",a:"País",cuerpo:"Rivales, separados por coma",filas:"Datos (hasta 6)"},
  marcador:{nombre_a:"Vehículo de la izquierda",nombre_b:"Vehículo de la derecha",filas:"Datos: izquierda | derecha, con * en el que gana"},
  caja:{ante:"Edición",titulo:"Nombre de la colección"},enfrentados:{a:"El de la izquierda",b:"El de la derecha"},
  m_numero:{numero:"Cifra y unidad (104 km)"},m_ficha:{filas:"Datos (2 a 4): nombre y valor con su unidad",a:"Franja amarilla: texto",b:"Franja amarilla: precio"},
  m_paso:{ante:"Pasos, separados por coma; el actual entre *asteriscos*",a:"Franja amarilla: texto",b:"Franja amarilla: precio",cuerpo:"Texto (una línea que empieza con - sale como viñeta)"},
  m_lados:{nombre_a:"Título de la izquierda",a:"Argumentos de la izquierda, uno por línea",nombre_b:"Título de la derecha",b:"Argumentos de la derecha, uno por línea"},
  m_voto:{a:"Opción A",b:"Opción B"},m_duelo:{a:"El de arriba",b:"El de abajo"},m_tabla:{nombre_a:"El de la izquierda",nombre_b:"El de la derecha",filas:"Datos: izquierda | derecha, con * en el que gana",cuerpo:"Nota de abajo"},
  m_podio:{numero:"Categoría (MotoGP, Moto2 o Moto3)",ante:"Sesión (Carrera, Sprint o Clasificación)",filas:"Los tres primeros: piloto y tiempo"},m_lista:{filas:"Filas: «Viernes | Práctica» y la hora, con * en la que se resalta"},
  m_post:FRANJA,m_vs:{...FRANJA,a:"Moto de arriba (❤️)",b:"Moto de abajo (👍)"},m_tips:{...FRANJA,a:"Tres claves, una por línea"},m_meme:{titulo:"Arriba: la situación",cuerpo:"Abajo: el remate"},m_invita:FRANJA,m_horario:{...FRANJA,filas:"Filas: «MotoGP | Carrera» y la hora, con * en la que se resalta"},h_duelo:{...FRANJA,a:"Moto de arriba",b:"Moto de abajo"},h_respuesta:{...FRANJA,a:"Explicación (opcional)"},
  ...Object.fromEntries(["h_adivina","h_mito","h_experto","h_termo","h_nota","h_cuenta","h_muestra","h_frase"].map(k=>[k,FRANJA]))};
const NOMBRES={portada:"Portada",texto:"Texto",numero:"Cifra o año",veredicto:"Veredicto",pregunta:"Pregunta final",ficha:"Ficha de datos",duelo:"Duelo: A contra B",round:"Duelo: round",
  enfrentados:"Versus: enfrentados",tarjeta:"Tarjeta de colección",marcador:"Versus: cara a cara",caja:"Colección: la caja",baraja:"Colección: cierre",
  m_portada:"SoyMotero: portada",m_lupa:"SoyMotero: portada con detalle",m_texto:"SoyMotero: foto y texto",m_numero:"SoyMotero: cifra",m_ficha:"SoyMotero: ficha técnica",m_paso:"SoyMotero: guía por pasos",m_frase:"SoyMotero: frase resaltada",
  m_lados:"SoyMotero: a favor y en contra",m_voto:"SoyMotero: vota A o B",m_duelo:"SoyMotero: VS",m_tabla:"SoyMotero: tabla del VS",m_podio:"SoyMotero: podio",m_lista:"SoyMotero: horarios o tabla",m_cierre:"SoyMotero: cierre",
  m_post:"SoyMotero: imagen con frase",m_vs:"SoyMotero: vota con tu reacción",m_tips:"SoyMotero: consejo con tres claves",m_meme:"SoyMotero: marco amarillo",m_invita:"SoyMotero: cierre con frase",m_horario:"SoyMotero: horarios por categoría",h_duelo:"Historia: ¿cuál te llevas?",h_adivina:"Historia: adivina la moto",h_respuesta:"Historia: respuesta",h_mito:"Historia: mito o verdad",
  h_experto:"Historia: el experto responde",h_termo:"Historia: termómetro",h_nota:"Historia: la nota",h_cuenta:"Historia: cuenta regresiva",h_muestra:"Historia: muestra tu moto",h_frase:"Historia: completa la frase"};
const doble=t=>["duelo","round","enfrentados","marcador","m_lupa","m_duelo","m_tabla","m_podio","m_vs","h_duelo","h_nota","h_cuenta","h_experto","h_muestra","h_frase"].includes(t); // lleva dos fotos
const sobra2=t=>t==="m_lupa"||(/^h_/.test(t)&&t!=="h_duelo"); // la segunda es opcional
const triple=t=>t==="m_podio"; // o tres
const deSM=t=>/^[mh]_/.test(t),deHis=t=>/^h_/.test(t); // diseños propios de SoyMotero; los h_ son historias de 1080 x 1920
const especial=t=>deSM(t)||["enfrentados","tarjeta","marcador","caja","baraja"].includes(t); // su diseño es fijo
const sitio=t=>({m_lupa:["Foto de fondo","Foto del círculo"],m_duelo:["Foto de arriba","Foto de abajo"],m_vs:["Moto de arriba","Moto de abajo"],h_duelo:["Moto de arriba","Moto de abajo"],m_podio:["Primer puesto","Segundo puesto","Tercer puesto"]}[t]||(deHis(t)?["Foto principal","Segunda foto, abajo (opcional: se funden las dos)"]:especial(t)?["Foto de la izquierda","Foto de la derecha"]:["Foto de arriba","Foto de abajo"]));
const sinFoto=t=>t==="baraja";
const recortada=t=>["enfrentados","marcador","caja"].includes(t); // el obrero le quita el fondo a la foto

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
    detalle:op(s.detalle,O.detalle,"linea"),resalte:op(s.resalte,O.resalte,"color"),cabecera:s.cabecera!==false,
    pie:{logo:s.pie.logo!==false,logo_id:/^[a-z0-9]{1,40}$/i.test(s.pie.logo_id||"")?s.pie.logo_id:"",logo_tam:num(s.pie.logo_tam,40,180,64),logo_pos:op(s.pie.logo_pos,O.logo_pos,"abajo_izq"),mono:!!s.pie.mono,paginador:op(s.pie.paginador,O.paginador,"numero")}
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
.lam .t{font-family:var(--ft),sans-serif;line-height:1.05;letter-spacing:-.015em;text-wrap:balance}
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
.lam .rs{color:var(--acento)}
.lam .rs.cj{background:var(--acento);color:var(--rs);padding:0 .16em .04em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.lam.esp .pie{font-family:Archivo,sans-serif}
.lam .uno{white-space:nowrap;overflow:hidden}
.lam .abs{position:absolute}
.lam .lienzo{position:absolute;left:0;width:1080px;height:1350px;transform-origin:50% 0}
.lam .rec{position:absolute}.lam .rec img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;max-width:none;filter:drop-shadow(0 22px 15px rgba(0,0,0,.6))}
.lam .pol{position:absolute;overflow:hidden;border:14px solid #FBF8EF;background:#24221f;box-shadow:0 20px 34px rgba(0,0,0,.5)}
.lam .pol img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;max-width:none}
.lam .gr{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply}
.lam .x{font-family:Archivo,sans-serif;font-stretch:125%;font-weight:900;font-style:italic;text-transform:uppercase;letter-spacing:-.02em;line-height:.92}
.lam .tj{position:absolute;width:756px;height:1150px;background:#FBF6E6;border-radius:58px;padding:32px;overflow:hidden;color:#161410;font-family:Archivo,sans-serif;font-stretch:100%;box-shadow:0 3px 3px rgba(0,0,0,.45),0 26px 34px rgba(0,0,0,.5);transform-origin:50% 50%}
.lam .tj .in{position:relative;width:692px;height:1086px;border-radius:32px;overflow:hidden;background:#FBEFA6;text-shadow:.9px .7px 0 rgba(0,150,190,.3),-.9px -.4px 0 rgba(220,40,40,.26)}
.lam .tj .cb{position:absolute;left:0;top:0;width:692px;height:124px;background:var(--acento)}
.lam .tj .co{position:absolute;left:28px;top:0;font-size:94px;line-height:124px;font-weight:900;color:#FFF3D6;letter-spacing:-.03em}
.lam .tj .ov{position:absolute;left:284px;top:24px;width:124px;height:76px;border-radius:50%;background:#FFFDF6;text-align:center;font-weight:800;font-size:46px;line-height:76px}
.lam .tj .cb svg{position:absolute;right:26px;top:26px;width:114px;height:72px;box-shadow:0 0 0 3px #26262a}
.lam .tj .no{position:absolute;left:0;top:570px;width:692px;height:98px;background:#3FA5C9;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:0 26px}
.lam .tj .no .uno{flex:1;min-width:0;font-size:calc(var(--u,1)*52px);font-weight:850;line-height:98px;color:#FFFBEF;letter-spacing:-.02em}
.lam .tj .no i{flex:none;max-width:182px;font-style:normal;text-align:right;font-size:25px;line-height:1.16;font-weight:650;text-wrap:balance;max-height:58px;overflow:hidden}
.lam .tj .fs{position:absolute;left:26px;right:26px;top:668px;height:418px;display:flex;flex-direction:column}
.lam .tj .f{flex:1;min-height:0;display:flex;justify-content:space-between;align-items:center;gap:14px;border-bottom:2.5px solid #45412f;font-size:34px;font-weight:600;line-height:1.1;white-space:nowrap}
.lam .tj .f .uno{font-size:calc(var(--u,1)*34px);font-weight:750;flex:1;min-width:0;text-align:right}
.lam .tj .ri{flex:.8;min-height:0;display:flex;align-items:center;white-space:nowrap;overflow:hidden}
.lam .tj .ri .uno{width:100%;font-size:calc(var(--u,1)*22px);font-weight:600;display:flex;justify-content:space-between;gap:16px}
.lam .vs{position:absolute;left:50%;transform:translate(-50%,-50%);background:var(--fondo);border-radius:99px;white-space:nowrap;font-family:var(--ft),sans-serif;font-weight:900}
.lam.sm{--osc:#2d2d2f;font-family:var(--ft),sans-serif;color:#fff}
.lam.sm .logo{position:absolute;right:72px;top:72px;filter:drop-shadow(0 2px 8px rgba(0,0,0,.55))}.lam.sm .pp{position:absolute;left:72px;right:72px;bottom:44px;min-height:40px;display:flex;justify-content:space-between;align-items:center;font-weight:600;font-size:32px;line-height:40px}
.lam.sm .t{font-weight:800;letter-spacing:-.01em;line-height:1.1;text-transform:uppercase;white-space:pre-line}
.lam.sm .fr{line-height:1.36;letter-spacing:-.015em;text-wrap:wrap}.lam.sm .fr span,.lam.sm .gn span{background:var(--acento);color:var(--osc);-webkit-box-decoration-break:clone;box-decoration-break:clone}
.lam.sm .fr span{padding:6px 18px 8px}.lam.sm .gn{line-height:1.22;letter-spacing:-.02em;text-shadow:0 3px 22px rgba(0,0,0,.6)}.lam.sm .gn span{padding:0 16px 4px;text-shadow:none}
.lam.sm .c{font-weight:500;line-height:1.36;text-wrap:pretty}.lam.sm .c b{font-weight:800}.lam.sm .sb{font-weight:600;line-height:1.35;text-shadow:0 2px 14px rgba(0,0,0,.7)}
.lam.sm .panel{position:absolute;left:0;width:1080px;border-top:8px solid var(--acento);overflow:hidden;background:var(--fondo)}.lam.sm .panel .marco{background:none;filter:blur(26px) grayscale(.6) brightness(.62);opacity:.38}
.lam.sm .insig{position:absolute;border-radius:50%;background:var(--acento);color:var(--osc);display:grid;place-items:center;font-weight:900}
.lam.sm .et{display:inline-block;max-width:100%;background:var(--acento);color:var(--osc);font-weight:800;text-transform:uppercase;letter-spacing:-.01em}
.lam.sm .fj{margin-top:calc(var(--k)*14px);display:flex;align-items:center;justify-content:space-between;gap:20px;background:var(--acento);color:var(--osc);padding:calc(var(--k)*10px) 24px;font-weight:600;font-size:calc(var(--k)*34px);line-height:1.2}.lam.sm .fj b{font-weight:800;font-size:calc(var(--k)*58px);letter-spacing:-.02em;white-space:nowrap}
.lam.sm .ps{position:absolute;left:72px;width:936px;height:64px;transform:translateY(-50%);display:flex}.lam.sm .ps i{flex:none;font-style:normal;font-weight:800;font-size:calc(var(--u,1)*34px);line-height:64px;padding:0 calc(var(--u,1)*40px) 0 calc(var(--u,1)*46px);margin-right:-18px;background:#3a3a3d;color:#bdbdc1;clip-path:polygon(0 0,calc(100% - 26px) 0,100% 50%,calc(100% - 26px) 100%,0 100%,26px 50%)}
.lam.sm .ps i:first-child{clip-path:polygon(0 0,calc(100% - 26px) 0,100% 50%,calc(100% - 26px) 100%,0 100%);padding-left:28px}.lam.sm .ps i.s{background:var(--acento);color:var(--osc)}
.lam.sm .li{position:relative;padding-left:52px;font-weight:600;line-height:1.3;margin-top:calc(var(--k)*12px)}.lam.sm .li svg{position:absolute;left:0;top:.28em;width:34px}
.lam.sm .dt{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--k)*14px) 40px;margin-top:calc(var(--k)*20px)}.lam.sm .dt>div{border-top:2px solid rgba(255,255,255,.28);padding-top:12px;min-width:0}.lam.sm .dt i{font-style:normal;font-weight:600;font-size:calc(var(--k)*32px);line-height:1.36;color:#cfcfd2;display:block}
.lam.sm .dt b{display:block;font-weight:800;font-size:calc(var(--u,1)*var(--k)*74px);line-height:1.08;letter-spacing:-.03em;padding-bottom:.06em}.lam.sm .dt small,.lam.sm .nu small{font-size:.54em;letter-spacing:0;margin-left:.12em}
.lam.sm .nu{font-weight:900;font-size:calc(var(--k)*176px);line-height:.95;letter-spacing:-.05em;color:var(--acento)}.lam.sm .nu small{font-size:.455em}
.lam.sm .fl{display:grid;align-items:center;column-gap:20px;height:calc(var(--k)*104px);border-top:2px solid rgba(255,255,255,.24);font-weight:600;font-size:calc(var(--k)*40px);line-height:1.15}.lam.sm .fl b{font-weight:800}.lam.sm .fl.s{background:var(--acento);color:var(--osc);border-color:var(--acento);margin:0 -24px;padding:0 24px}
.lam.sm .sb.zc{text-wrap:balance}
.lam.sm .g{font-family:'Gotham SoyMotero','Montserrat',sans-serif;font-weight:700;-webkit-text-stroke:.035em currentColor;text-transform:uppercase;letter-spacing:.012em;line-height:1.174;font-size:calc(var(--k,1)*46px)}
.lam.sm .g .yy{display:table;height:1.392em;line-height:1.479em;padding:0 .283em;background:#FFDF00;color:#474746;white-space:nowrap}.lam.sm .g .bb{margin-top:.13em;text-wrap:pretty;text-shadow:0 2px 16px rgba(0,0,0,.55)}
.lam.sm .g.ce{text-align:center}.lam.sm .g.ce .yy{margin:0 auto}.lam.sm .g.ce .bb,.lam.sm .g.eq .bb{text-wrap:balance}
.lam.sm .tab{position:absolute;left:76px;right:76px;font-family:'Gotham SoyMotero','Montserrat',sans-serif;font-weight:700}.lam.sm .tab>div{display:grid;grid-template-columns:200px minmax(0,1fr) auto;align-items:center;border-top:2px solid rgba(255,255,255,.24);font-size:38px}
.lam.sm .tab em{font-style:normal;font-size:30px;width:158px;height:52px;line-height:55px;text-align:center;background:#fff;color:#2b2b2d}.lam.sm .tab em.m3{background:#6b6b70;color:#fff}.lam.sm .tab em.gp{background:#FFDF00;color:#474746}
.lam.sm .tab b{font-size:50px;font-weight:700;letter-spacing:-.01em;white-space:nowrap}.lam.sm .tab b small{font-size:28px;margin-left:10px;letter-spacing:.02em}
.lam.sm .tab .z{background:#FFDF00;color:#3a3a3b;border-color:#FFDF00;margin:0 -24px;padding:0 24px}.lam.sm .tab .z em{background:#3a3a3b;color:#FFDF00}
.lam.sm .tab.gra em{font-size:36px;height:62px;line-height:66px;width:170px}.lam.sm .tab.gra>div{grid-template-columns:220px minmax(0,1fr) auto;font-size:44px}.lam.sm .tab.gra b{font-size:80px}.lam.sm .tab.gra b small{font-size:34px}
.lam.sm .stk{width:760px;margin:30px auto 0;zoom:.72;position:relative;font-family:'Segoe UI',Roboto,'Segoe UI Emoji',system-ui,sans-serif;color:#111;background:#fff;border-radius:40px;box-shadow:0 14px 40px rgba(0,0,0,.35);text-align:center;padding:38px 40px 40px;font-weight:700;line-height:1.2}
.lam.sm .stk .q{font-size:42px;text-wrap:balance}.lam.sm .stk .o{background:#eef0f3;border-radius:26px;min-height:96px;line-height:1.15;padding:26px 20px;font-size:38px;margin-top:20px}
.lam.sm .stk .o.q4{text-align:left;padding:15px 26px;min-height:84px;font-size:35px;margin-top:16px;display:flex;align-items:center;gap:22px}.lam.sm .stk .q4 i{flex:none;display:grid;place-items:center;width:52px;height:52px;border-radius:50%;border:3px solid #9aa0a8;font-style:normal;font-size:28px;color:#555}
.lam.sm .stk .o.ok{background:#1fb866;color:#fff}.lam.sm .stk .q4.ok i{border-color:#fff;color:#fff}
.lam.sm .stk .ca{background:#f0f1f4;border-radius:24px;line-height:116px;font-size:36px;color:#8a8f98;margin-top:26px;font-weight:500}
.lam.sm .stk.con{margin-top:104px}.lam.sm .stk.con .q{padding-top:36px}.lam.sm .stk .av{position:absolute;left:50%;top:-54px;width:108px;height:108px;margin-left:-54px;border-radius:50%;border:7px solid #fff;background:#FFDF00}.lam.sm .stk .av img{width:94px;height:94px;display:block}
.lam.sm .stk.tur{margin-top:80px}.lam.sm .stk .tr{display:flex;justify-content:center;margin:-86px 0 20px}.lam.sm .stk .tr img{width:104px;height:104px;border-radius:50%;object-fit:cover;border:7px solid #fff;margin:0 -12px}
.lam.sm .stk.ln{width:max-content;max-width:900px;display:flex;align-items:center;gap:18px;padding:22px 38px;border-radius:26px;font-size:42px;color:#0a7cff;text-transform:uppercase;zoom:1}.lam.sm .stk.ln svg{flex:none;width:44px;height:44px}
.lam.sm .stk .dg{display:flex;justify-content:center;gap:22px;margin-top:26px}.lam.sm .stk .dg div{width:170px}.lam.sm .stk .dg b{display:block;background:#17181a;color:#fff;border-radius:20px;font-size:84px;line-height:128px;font-weight:700}.lam.sm .stk .dg span{font-size:28px;color:#6b7078;font-weight:600}
.lam.sm .stk .ba{position:relative;height:26px;border-radius:13px;background:linear-gradient(90deg,#7a3cf0,#f0368a 55%,#ff9a3c 70%,#e6e8ec 70%);margin:62px 10px 34px}.lam.sm .stk .ba span{position:absolute;left:62%;top:-52px;font-size:92px;line-height:130px;font-weight:400}
`;
/* Entre las versiones del logo escoge la que se pidió o la primera que se lea sobre este fondo (el texto claro delata un fondo oscuro). */
function version(m,e){
  const L=m&&Array.isArray(m.logos)?m.logos:[],pide=claro(e.texto)?"oscuro":"claro",vivos=L.filter(x=>!x.quitado);
  return L.find(x=>e.pie.logo_id&&x.id===e.pie.logo_id)||vivos.find(x=>x.fondo===pide)||vivos.find(x=>x.fondo==="cualquiera")||(m&&(m.id==="cultura-octano"||m.logo)?null:vivos[0]);
}
function logo(m,e){
  const v=version(m,e),t=e.pie.logo_tam,z=t/64;
  if(v)return`<div class="lg"><img src="${esc(v.url)}" alt="" style="height:${t}px;max-width:${Math.round(t*7)}px${e.pie.mono?`;filter:brightness(0)${claro(e.texto)?" invert(1)":""}`:""}"></div>`;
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
/* ---------- Versus y Colección: láminas de diseño fijo sobre un lienzo de 1080 x 1350 ---------- */
const B1=(a,b,c)=>`<rect width="30" height="60" fill="${a}"/><rect x="30" width="30" height="60" fill="${b}"/><rect x="60" width="30" height="60" fill="${c}"/>`;
const B2=(a,b,c,h=[20,20,20])=>`<rect width="90" height="${h[0]}" fill="${a}"/><rect y="${h[0]}" width="90" height="${h[1]}" fill="${b}"/><rect y="${h[0]+h[1]}" width="90" height="${h[2]}" fill="${c}"/>`;
const PAISES={italia:["I",B1("#12924A","#fff","#D8202F")],francia:["F",B1("#1F3C8F","#fff","#E1263B")],alemania:["D",B2("#111","#DD1C1A","#FFCE1F")],austria:["A",B2("#D8202F","#fff","#D8202F")],
  japon:["J",'<rect width="90" height="60" fill="#fff"/><circle cx="45" cy="30" r="17" fill="#D3122E"/>'],colombia:["CO",B2("#FFD21F","#1D3FA6","#D3122E",[30,15,15])],espana:["E",B2("#C8102E","#FFC400","#C8102E",[15,30,15])],
  suecia:["S",'<rect width="90" height="60" fill="#0B5FA5"/><rect x="26" width="12" height="60" fill="#FFCD00"/><rect y="24" width="90" height="12" fill="#FFCD00"/>'],
  india:["IND",B2("#FF9933","#fff","#138808")+'<circle cx="45" cy="30" r="8" fill="none" stroke="#1D3F94" stroke-width="2.4"/>'],
  china:["CN",'<rect width="90" height="60" fill="#DE2910"/><path d="M18 8l3 8.4h8.8l-7.1 5.2 2.7 8.4-7.4-5.2-7.4 5.2 2.7-8.4L6.2 16.4H15z" fill="#FFDE00"/>'],
  corea:["ROK",'<rect width="90" height="60" fill="#fff"/><path d="M31 30a14 14 0 0 1 28 0z" fill="#CD2E3A"/><path d="M31 30a14 14 0 0 0 28 0z" fill="#0047A0"/>'],
  "estados unidos":["USA",Array.from({length:7},(_,i)=>`<rect y="${(i*8.57).toFixed(1)}" width="90" height="8.7" fill="${i%2?"#fff":"#B22234"}"/>`).join("")+'<rect width="40" height="34" fill="#3C3B6E"/>'],
  "reino unido":["GB",'<rect width="90" height="60" fill="#1B2F6E"/><path d="M0 0L90 60M90 0L0 60" stroke="#fff" stroke-width="12"/><path d="M0 0L90 60M90 0L0 60" stroke="#C8102E" stroke-width="5"/><path d="M45 0V60M0 30H90" stroke="#fff" stroke-width="18"/><path d="M45 0V60M0 30H90" stroke="#C8102E" stroke-width="10"/>'],
  "republica checa":["CZ",'<rect width="90" height="30" fill="#fff"/><rect y="30" width="90" height="30" fill="#D7141A"/><path d="M0 0L45 30L0 60z" fill="#11457E"/>'],rumania:["RO",B1("#1D3F94","#FCD116","#CE1126")],brasil:["BR",'<rect width="90" height="60" fill="#169B3A"/><path d="M45 8L80 30L45 52L10 30z" fill="#FEDF00"/><circle cx="45" cy="30" r="11" fill="#1B2F8A"/>'],
  "paises bajos":["NL",B2("#AE1C28","#fff","#21468B")]};
const plano=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();
const pais=t=>PAISES[{eeuu:"estados unidos","ee. uu.":"estados unidos",usa:"estados unidos",inglaterra:"reino unido","corea del sur":"corea",holanda:"paises bajos"}[plano(t)]||plano(t)]||null;
const bandera=(p,x="")=>`<svg viewBox="0 0 90 60" preserveAspectRatio="none" style="display:block;${x}">${p}</svg>`;
/* Papel usado: manchas y trama de imprenta, sin depender de ningún archivo. */
const enUrl=t=>`url('data:image/svg+xml,${encodeURIComponent(t).replace(/'/g,"%27")}')`; // comilla simple: va dentro de style="…"
const grano=(f,o,s)=>enUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='4' seed='${s}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .32 0 0 0 0 .24 0 0 0 0 .12 0 0 0 ${o} -${(o*.42).toFixed(2)}'/></filter><rect width='420' height='420' filter='url(#n)'/></svg>`);
/* Uso de verdad: esquinas y bordes pelados, rayones y un doblez. Cada carta (semilla) se gasta distinto. */
const uso=k=>{
  let q=k*7919+17;const az=(a,b)=>{q=(q*48271)%2147483647;return a+(q/2147483647)*(b-a)};
  const ray=Array.from({length:22},()=>{const x=az(20,736),y=az(20,1130),l=az(24,150),g=az(-1.4,1.4),dx=Math.cos(g)*l,dy=Math.sin(g)*l;return`<path d='M${x.toFixed(0)} ${y.toFixed(0)}q${(dx/2+az(-7,7)).toFixed(0)} ${(dy/2+az(-7,7)).toFixed(0)} ${dx.toFixed(0)} ${dy.toFixed(0)}' stroke-width='${az(.7,1.9).toFixed(1)}' opacity='${az(.25,.75).toFixed(2)}'/>`}).join("");
  const d=k%2,c=az(120,190).toFixed(0),X=v=>d?v:756-v,dob=(m,w,o,cl)=>`<path d='M${X(+c+m)} 1150L${X(0)} ${1150-c*.88-m}' stroke='${cl}' stroke-width='${w}' opacity='${o}'/>`;
  const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='756' height='1150'><defs><radialGradient id='e'><stop offset='.25' stop-color='#fff'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></radialGradient><filter id='b'><feGaussianBlur stdDeviation='5'/></filter><filter id='p' x='0' y='0' width='1' height='1'><feTurbulence type='fractalNoise' baseFrequency='.06' numOctaves='5' seed='${k+3}'/><feColorMatrix values='0 0 0 0 .8 0 0 0 0 .74 0 0 0 0 .6 11 0 0 0 -5'/></filter><mask id='m'><rect x='3' y='3' width='750' height='1144' rx='56' fill='none' stroke='#fff' stroke-width='16' filter='url(#b)' opacity='.75'/>${[[14,14],[742,14],[14,1136],[742,1136]].map(([x,y])=>`<circle cx='${x}' cy='${y}' r='92' fill='url(#e)'/>`).join("")}</mask></defs><g mask='url(#m)'><rect width='756' height='1150' filter='url(#p)'/></g><g fill='none' stroke='#FFF9E8' stroke-linecap='round'>${ray}</g><g fill='none'>${dob(5,9,.13,"#3a2a10")}${dob(0,2.4,.75,"#FFF8E4")}</g></svg>`;
  return enUrl(svg);
};
const papel=(k=0)=>`<div class="gr" style="background:#F8E8BC;opacity:.6"></div><div class="gr" style="mix-blend-mode:screen;background:#2b2010;opacity:.8"></div><div class="gr" style="background-image:${grano(.9,1.1,3)};opacity:.45"></div><div class="gr" style="background:${grano(.013,1.5,7+k)} 0 0/1200px 1200px;opacity:.3"></div><div class="gr" style="background:radial-gradient(circle,rgba(40,30,20,.3) .8px,transparent 1.5px) 0 0/4px 4px;opacity:.24;transform:rotate(15deg) scale(1.5)"></div><div class="gr" style="mix-blend-mode:normal;border-radius:inherit;box-shadow:inset 0 0 0 2px rgba(176,156,112,.7),inset 0 0 46px rgba(120,84,26,.36);background:linear-gradient(112deg,transparent 42%,rgba(255,250,230,.13) 55%,transparent 68%)"></div><div class="gr" style="mix-blend-mode:normal;background:${uso(k)} 0 0/100% 100%"></div>`;
/* Foto sin fondo (PNG o WEBP que dejó el obrero). Si todavía es una foto normal, sale como foto impresa. */
function recorte(l,k,ctx,st,giro=0,pega="50% 50%"){
  const n=l[k],q=l[k==="foto"?"enc":"enc2"]||{},x=num(q.x,0,100,50),y=num(q.y,0,100,50),z=num(q.z,1,4,1),u=n?esc(ctx.url(n)):"";
  if(n&&/\.(png|webp)$/i.test(n))return`<div class="rec" style="${st}"><img src="${u}" alt="" draggable="false" style="object-position:${pega};transform:translate(${50-x}%,${50-y}%) scale(${z})"></div>`;
  return`<div class="pol" style="${st};transform:rotate(${giro}deg)">${u?`<img src="${u}" alt="" draggable="false" style="object-position:${x}% ${y}%;transform-origin:${x}% ${y}%;transform:scale(${z})">`:`<div class="hueco">Falta la foto</div>`}</div>`;
}
const palabra=ctx=>esc(String((ctx.marca&&ctx.marca.nombre)||"").trim().split(/\s+/).pop());
const gordo=(t,tam,x="")=>`<div class="x" style="font-size:calc(var(--k,1)*${tam}px);letter-spacing:-.03em;color:#27A9EA;-webkit-text-stroke:${Math.round(tam*.17)}px #0E1B4D;paint-order:stroke fill;filter:drop-shadow(4px 5px 0 #0E1B4D);text-wrap:balance;${x}">${esc(t)}</div>`;
const ROJO="#E4452E";
function reverso(ctx,st,k=0){ // carta boca abajo
  return`<div class="tj" style="${st}"><div class="in" style="background:${ROJO}"><div class="abs" style="inset:0;background:repeating-linear-gradient(135deg,rgba(255,243,214,.2) 0 34px,transparent 34px 68px)"></div><div class="abs" style="left:36px;right:36px;top:36px;bottom:36px;border:8px solid #FFF3D6;border-radius:22px"></div>
    <div class="abs" style="left:0;right:0;top:450px;text-align:center;transform:rotate(-12deg);font-family:var(--fc),cursive;font-size:150px;line-height:1.2;color:#FFF3D6;-webkit-text-stroke:18px #111;paint-order:stroke fill">${palabra(ctx)}</div></div>${papel(k)}</div>`;
}
/* La carta de colección: cabecera de color, franja azul con el nombre y datos sobre amarillo, con el papel envejecido. Es el único modelo. */
function tarjeta(l,i,ctx,st){
  const p=pais(l.a),f=(Array.isArray(l.filas)?l.filas:[]).filter(x=>Array.isArray(x)&&(x[0]||x[1])).slice(0,6),e=l.enc||{},x=num(e.x,0,100,50),y=num(e.y,0,100,60),z=num(e.z,1,4,1);
  const riv=String(l.cuerpo||"").split(",").map(t=>t.trim()).filter(Boolean).slice(0,4),clase=plano(l.titulo).includes(plano(l.ante))?"":l.ante; // en las viejas ahí iba la marca, que ya está en el nombre
  return`<div class="tj" style="${st}"><div class="in"><div class="marco" style="left:0;top:124px;width:692px;height:446px">${l.foto?`<img src="${esc(ctx.url(l.foto))}" alt="" draggable="false" style="object-position:${x}% ${y}%;transform-origin:${x}% ${y}%;transform:scale(${z});filter:contrast(1.04) saturate(.86)">`:`<div class="hueco">Falta la foto</div>`}</div>
    <div class="cb"><div class="co">${esc(l.numero)}</div>${l.a?`<div class="ov"${p&&p[0].length>2?' style="font-size:38px"':""}>${esc(p?p[0]:String(l.a).slice(0,3).toUpperCase())}</div>`:""}${p?bandera(p[1]):""}</div>
    <div class="no"><div class="uno">${esc(l.titulo)}</div>${clase?`<i>${esc(clase)}</i>`:""}</div>
    <div class="fs">${f.map(q=>`<div class="f"><span>${esc(q[0])}</span><div class="uno">${esc(q[1])}</div></div>`).join("")}${riv.length?`<div class="ri"><div class="uno">${riv.map((t,k)=>`<span>${"abcd"[k]}) ${esc(t)}</span>`).join("")}</div></div>`:""}</div></div>${papel(i)}</div>`;
}
function fija(tipo,l,i,ctx,tit,cue,e){
  const zona=(st,c,al="flex-start")=>`<div class="zona" style="${st};justify-content:${al}"><div class="bl">${c}</div></div>`,rel="filter:drop-shadow(0 6px 0 rgba(0,0,0,.5))";
  if(tipo==="enfrentados"){ // los dos vehículos mandan: grandes, completos y sin nada encima. Los nombres van en una franja lisa, como en un cartel de pelea
    const no=(t,st)=>zona(`${st};top:1088px;height:108px`,`<div class="x t" style="text-align:center;color:#fff;font-size:calc(var(--k)*46px);line-height:.98">${esc(t)}</div>`,"center");
    return`<div class="abs" style="left:0;top:-400px;width:1080px;height:2150px;background:linear-gradient(180deg,var(--fondo) 400px,${rgba(e.fondo,.94)} 590px,${rgba(e.fondo,0)} 780px,${rgba(e.fondo,0)} 1480px,var(--fondo) 1485px)"></div>`
    +zona("left:64px;right:64px;top:64px;height:200px",tit(l.titulo,1,"line-height:.9"),"center")
    +recorte(l,"foto",ctx,"left:14px;top:256px;width:900px;height:540px",-3,"0 0")+recorte(l,"foto2",ctx,"left:166px;top:536px;width:900px;height:536px",3,"100% 100%")
    +`<div class="abs" style="left:0;top:1082px;width:1080px;height:120px;background:linear-gradient(104deg,var(--acento) 50%,#262422 50.2%);box-shadow:0 -10px 26px rgba(0,0,0,.4)"></div>`
    +no(l.a,"left:36px;width:410px")+no(l.b,"left:634px;width:410px")
    +`<div class="abs" style="left:466px;top:1068px;width:148px;height:148px;border-radius:50%;background:var(--fondo);border:7px solid var(--texto);display:grid;place-items:center;box-shadow:0 10px 18px rgba(0,0,0,.5)"><span class="x" style="color:var(--acento);font-size:68px;margin-left:-8px">VS</span></div>`}
  if(tipo==="marcador"){
    const F=(Array.isArray(l.filas)?l.filas:[]).filter(x=>Array.isArray(x)&&x[0]).slice(0,6).map(x=>{const [a="",b=""]=String(x[1]||"").split("|").map(t=>t.trim());return{k:x[0],a:a.replace(/\*/g,"").trim(),b:b.replace(/\*/g,"").trim(),g:a.includes("*")?0:b.includes("*")?1:-1}});
    const h=Math.min(103,Math.floor(520/Math.max(1,F.length))),pts=g=>F.filter(x=>x.g===g).length,red="border-top:2px dashed rgba(242,240,235,.28)";
    const cel=(v,g,s)=>`<div class="uno" style="padding:6px 0;text-align:center">${g?`<span class="x" style="display:inline-block;font-size:calc(var(--u,1)*48px);padding:11px 22px 14px;text-transform:none;background:${s?"var(--acento)":"var(--texto)"};color:${s?"#fff":"var(--fondo)"};clip-path:polygon(3% 6%,34% 0,70% 5%,100% 2%,97% 52%,100% 94%,62% 100%,28% 95%,0 100%,2% 48%)">${esc(v)}</span>`:`<span class="x" style="font-size:calc(var(--u,1)*46px);text-transform:none;color:var(--suave)">${esc(v)}</span>`}</div>`;
    const fila=(a,k,b,x)=>`<div style="display:grid;grid-template-columns:minmax(0,1fr) 250px minmax(0,1fr);align-items:center;${x}">${a}<div style="text-align:center;font-weight:750;font-size:31px;line-height:1.1">${esc(k)}</div>${b}</div>`;
    const nom=(t,c)=>`<div class="uno x" style="text-align:center;font-size:calc(var(--u,1)*42px);padding:4px 6px;color:${c}">${esc(t)}</div>`,tot=(n,c)=>`<div class="x" style="text-align:center;font-size:88px;color:${c}">${n}</div>`;
    return`<div class="abs" style="left:0;right:0;top:500px;bottom:-400px;background:rgba(10,10,10,.5)"></div><div class="abs" style="left:0;top:-400px;width:1080px;height:910px;background:linear-gradient(100deg,var(--acento) 49.6%,#1b1a19 50%);clip-path:polygon(0 0,100% 0,100% 98%,86% 99%,71% 97.6%,55% 99.6%,38% 98%,20% 99.2%,8% 98%,0 99%)"><div class="gr" style="background-image:${grano(.7,1.4,5)},${grano(.012,2.4,2)};opacity:.7"></div></div>
      ${recorte(l,"foto",ctx,"left:-30px;top:60px;width:540px;height:400px",-3)}${recorte(l,"foto2",ctx,"left:570px;top:60px;width:540px;height:400px",3)}
      <div class="abs" style="left:56px;right:56px;top:540px">${fila(nom(l.nombre_a,"var(--texto)"),"",nom(l.nombre_b,"var(--acento)"),"margin-bottom:14px")}${F.map(x=>fila(cel(x.a,x.g===0,0),x.k,cel(x.b,x.g===1,1),`height:${h}px;${red}`)).join("")}
      ${pts(0)+pts(1)?fila(tot(pts(0),"var(--texto)"),"Datos ganados",tot(pts(1),"var(--acento)"),`${red};padding-top:14px`):""}</div>`;
  }
  if(tipo==="tarjeta")return tarjeta(l,i,ctx,`left:162px;top:44px;transform:rotate(${i%2?-1.6:1.6}deg) scale(.98)`);
  if(tipo==="baraja"){ // el abanico con las mismas cartas del carrusel; si no llegan, van boca abajo
    const C=(ctx.laminas||[]).map((x,n)=>[x,n]).filter(([x])=>x&&x.tipo==="tarjeta").slice(0,5),n=C.length>1?C.length:5,m=(n-1)/2;
    return Array.from({length:n},(_,k)=>{const st=`left:${162+(k-m)*140}px;top:${200+Math.abs(k-m)*24}px;transform:rotate(${(k-m)*8}deg) scale(.55)`,c=C.length>1&&C[k];
      return c?`<div style="--acento:${limpiar(mezclar(ctx.estilo||{},c[0].estilo||{})).acento}">${tarjeta(c[0],c[1],ctx,st)}</div>`:reverso(ctx,st,k)}).join("")
    +zona("left:50px;right:50px;top:84px;height:270px",gordo(l.titulo,94,"text-align:center"),"center")+(l.cuerpo?`<div class="zona" style="left:64px;right:64px;bottom:150px;height:190px;justify-content:flex-end"><div class="bl" style="background:#FFE22E;color:#111;border:6px solid #111;padding:24px 30px;text-align:center;white-space:pre-line;font-family:Archivo,sans-serif;font-size:calc(var(--k)*39px);line-height:1.24;font-weight:800;transform:rotate(-1deg)">${esc(l.cuerpo)}</div></div>`:"");}
  // caja
  const ed=String(l.ante||"1ª edición").trim().split(/\s+/),w=palabra(ctx),rayo="M352 2 L96 196 L214 190 L78 356 L420 128 L292 132 Z",id="c"+i;
  return reverso(ctx,"left:264px;top:70px;transform:rotate(14deg) scale(.86)",1)+reverso(ctx,"left:240px;top:56px;transform:rotate(7deg) scale(.86)",2)
   +`<div class="abs" style="left:92px;top:-24px;width:850px;height:1230px;transform:rotate(-2.2deg) scale(.9);filter:drop-shadow(0 26px 26px rgba(0,0,0,.5));font-family:Archivo,sans-serif;color:#0E0E0E">
    <div class="abs" style="left:0;top:0;width:850px;height:176px;background:#F4EFDF;border-radius:26px 26px 0 0"></div><div class="abs" style="left:316px;top:38px;width:218px;height:88px;background:rgba(10,20,50,.86);clip-path:polygon(50% 0,100% 62%,100% 100%,0 100%,0 62%)"></div>
    <div class="abs" style="left:40px;top:34px;display:grid;grid-template-columns:repeat(3,72px);gap:9px">${["colombia","italia","alemania","japon","austria","francia"].map(p=>bandera(PAISES[p][1],"width:72px;height:48px;box-shadow:0 0 0 1.5px rgba(0,0,0,.4)")).join("")}</div>
    <div class="abs" style="right:34px;top:14px;width:148px;height:148px;border-radius:50%;background:#C9CBD2;border:7px solid #fff;box-shadow:0 0 0 4px #1D3FA6;text-align:center;transform:rotate(8deg)"><b class="x" style="display:block;font-size:64px;color:#FFE22E;-webkit-text-stroke:11px #1D3FA6;paint-order:stroke fill;margin-top:20px">${esc(ed[0])}</b><span style="font-weight:850;font-size:25px;color:#C4117A;text-transform:uppercase">${esc(ed.slice(1).join(" "))}</span></div>
    <div class="abs" style="left:0;top:176px;width:850px;height:1054px;background:#FBF8EF;box-shadow:inset 0 7px 0 rgba(120,104,70,.28)"></div>
    <div class="abs" style="left:44px;top:224px;width:762px;height:962px;border-radius:46px;background:repeating-linear-gradient(129deg,#E5174F 0 71px,#FFD91E 71px 152px);overflow:hidden"></div>
    <svg viewBox="0 0 640 330" width="650" class="abs" style="left:6px;top:196px;overflow:visible"><defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9F4FF"/><stop offset=".55" stop-color="#36B6EA"/><stop offset="1" stop-color="#1D3FA6"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7A3C"/><stop offset=".6" stop-color="#FF2E63"/><stop offset="1" stop-color="#C4117A"/></linearGradient></defs>
      <path d="${rayo}" fill="#111" transform="translate(10,10)"/><path d="${rayo}" fill="url(#${id}a)" stroke="#111" stroke-width="9" stroke-linejoin="round"/>
      <g transform="rotate(-9 320 190)" style="font-family:var(--fc),cursive;font-size:176px"><text x="70" y="248" fill="#111" stroke="#111" stroke-width="24" stroke-linejoin="round" transform="translate(6,8)">${w}</text><text x="70" y="248" fill="url(#${id}b)">${w}</text></g>
      <g transform="rotate(-9 320 190)"><rect x="330" y="272" width="262" height="46" fill="#FFE22E" stroke="#111" stroke-width="5"/><text x="461" y="308" text-anchor="middle" style="font-family:Archivo;font-weight:800;font-size:35px;letter-spacing:3px" fill="#C4117A">COLECCIÓN</text></g></svg>
    ${recorte(l,"foto",ctx,"left:10px;top:545px;width:830px;height:470px",-2)}
    <div class="zona" style="left:66px;width:600px;top:980px;height:190px;justify-content:flex-end"><div class="bl">${gordo(l.titulo,84)}</div></div>
    <div class="abs" style="right:0;bottom:0;width:190px;height:190px;background:#6B2BB5;clip-path:polygon(100% 0,100% 100%,0 100%)"></div>${papel(4)}</div>`;
}
/* ---------- SoyMotero: los diseños que aprobó Alejandro el 2026-12-26 (foto grande, panel gris y franja amarilla) ---------- */
const UNA='<svg viewBox="0 0 390 521"><path fill="var(--acento)" d="M7 3L6 4L15 17L34 39L204 256L206 262L204 268L7 516L24 521L152 520L172 516L191 508L200 501L209 492L386 270L390 264L390 259L383 248L314 162L208 28L193 15L181 8L171 4L158 1L144 0L18 0z"/></svg>'; // una flecha del símbolo que cargó Alejandro, calcada
const SI="data:image/webp;base64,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",OK="data:image/webp;base64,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"; // reacciones ❤️ y 👍 (Noto Emoji, Apache 2.0)
const CIRC="data:image/webp;base64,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"; // el circulito oficial
/* Aprobados el 2026-12-27: imagen para Facebook y WhatsApp, horarios por categoría e historias con stickers. */
/* El marco amarillo de los virales: el mismo fondo del reel, con el símbolo oficial en marca de agua. */
const MARCO="data:image/webp;base64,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";
const limpio=t=>esc(String(t??"").replace(/\*/g,""));
const fraseSM=(l,cl="",x="")=>`<div class="g ${cl}" style="${x}">${l.titulo?`<div class="yy">${limpio(l.titulo)}</div>`:""}${l.cuerpo?`<div class="bb">${limpio(l.cuerpo)}</div>`:""}</div>`;
const marcaSM=(ctx,e,w)=>{const v=version(ctx.marca,e);return!e.pie.logo?"":v?`<img src="${esc(v.url)}" alt="" style="display:block;width:${w}px;max-height:${Math.round(w*.4)}px;object-fit:contain;filter:drop-shadow(0 2px 8px rgba(0,0,0,.5))">`:`<div style="zoom:${(w/300).toFixed(2)}">${logoBase(ctx.marca,e)}</div>`};
const veloSM=g=>`<div class="velo" style="background:linear-gradient(180deg,${g})"></div>`;
const zonaSM=(st,c,al="flex-start")=>`<div class="zona" style="${st};justify-content:${al}"><div class="bl t" style="font-family:inherit;font-weight:inherit;letter-spacing:normal;text-transform:none">${c}</div></div>`;
/* El sticker de Instagram, dibujado para ver cómo queda. En la imagen para subir (ctx.limpio) solo se deja su espacio. */
const STICKERS={encuesta:"Encuesta",cuestionario:"Cuestionario",preguntas:"Preguntas",barra:"Barra con emoji",enlace:"Enlace",cuenta:"Cuenta regresiva",turno:"Tu turno"};
const STK_DE={h_duelo:"encuesta",h_adivina:"cuestionario",h_mito:"cuestionario",h_experto:"preguntas",h_termo:"barra",h_nota:"enlace",h_cuenta:"cuenta",h_muestra:"turno",h_frase:"preguntas"};
function stickerHTML(tipo,l,ctx){
  const k=STK_DE[tipo];if(!k)return"";const s=l.sticker||{},ops=(Array.isArray(s.opciones)?s.opciones:[]).filter(Boolean).slice(0,4),q=s.texto?`<div class="q">${esc(s.texto)}</div>`:"";
  const caja=(c,cl="")=>`<div class="stk ${cl}"${ctx.limpio?' style="visibility:hidden"':""}>${c}</div>`;
  if(k==="encuesta")return caja(q+ops.map(o=>`<div class="o">${esc(o)}</div>`).join(""));
  if(k==="cuestionario")return caja(q+ops.map((o,n)=>`<div class="o q4"><i>${"ABCD"[n]}</i><span>${esc(o)}</span></div>`).join(""));
  if(k==="preguntas")return caja(`<div class="av"><img src="${CIRC}" alt=""></div>${q}<div class="ca">Escribe algo…</div>`,"con");
  if(k==="barra")return caja(`${q}<div class="ba"><span>${esc(s.emoji||"⚡")}</span></div>`);
  if(k==="enlace")return caja(`<svg viewBox="0 0 24 24" fill="none" stroke="#0a7cff" stroke-width="2.6" stroke-linecap="round"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/></svg><span>${esc(s.texto||"Mira la nota")}</span>`,"ln");
  if(k==="cuenta"){const f=Date.parse(s.fecha||""),m=isFinite(f)?Math.max(0,Math.floor((f-Date.now())/6e4)):0;return caja(`${q}<div class="dg">${[[Math.floor(m/1440),"días"],[Math.floor(m/60)%24,"horas"],[m%60,"min"]].map(([n,u])=>`<div><b>${n}</b><span>${u}</span></div>`).join("")}</div>`)}
  const u=l.foto?esc(ctx.url(l.foto)):"";
  return caja(`${u?`<div class="tr">${["25% 30%","55% 60%","80% 45%"].map(p=>`<img src="${u}" alt="" style="object-position:${p}">`).join("")}</div>`:""}${q}<div class="o" style="background:#17181a;color:#fff">Tu turno</div>`,u?"tur":"");
}
function historia(tipo,l,ctx,e){
  const F=(k,st,masc="",def="")=>{const n=l[k]||(def&&l[def]);return`<div class="abs" style="${st};overflow:hidden${masc?`;-webkit-mask-image:${masc};mask-image:${masc}`:""}">${foto(n?ctx.url(n):"",l[k==="foto"?"enc":"enc2"],e,"inset:0")}</div>`};
  const abajo=(w=300)=>`<div class="velo" style="background:linear-gradient(180deg,transparent 84%,rgba(15,15,17,.6))"></div><div class="abs" style="left:0;right:0;top:1812px;display:flex;justify-content:center">${marcaSM(ctx,e,w)}</div>`;
  const alto=`<div class="abs" style="left:0;right:0;top:175px;display:flex;justify-content:center">${marcaSM(ctx,e,280)}</div>`;
  const VM=veloSM("rgba(15,15,17,.6),rgba(15,15,17,.12) 16%,rgba(15,15,17,.05) 26%,rgba(15,15,17,.62) 38%,rgba(15,15,17,.5) 50%,rgba(15,15,17,.05) 66%,rgba(15,15,17,.35)");
  const VS=veloSM("rgba(15,15,17,.62),rgba(15,15,17,.5) 26%,rgba(15,15,17,.05) 40%,rgba(15,15,17,0) 62%,rgba(15,15,17,.55)");
  const S=stickerHTML(tipo,l,ctx),medio=(c,x="")=>zonaSM(`left:76px;right:76px;top:${c-430}px;height:860px;z-index:2`,fraseSM(l,"ce",x)+S,"center");
  const llena=F("foto","inset:0"),fusion=()=>`${F("foto","left:0;top:0;width:1080px;height:1000px","linear-gradient(180deg,#000 74%,transparent)")}${F("foto2","left:0;top:860px;width:1080px;height:1060px","linear-gradient(180deg,transparent,#000 16%)","foto")}`;
  if(tipo==="h_duelo"){const et=(t,st)=>t?`<div class="abs g" style="${st};max-width:560px;font-size:34px;background:#1d1d1f;padding:10px 15px 6px">${limpio(t)}</div>`:"";
    return`${F("foto2","left:0;top:975px;width:1080px;height:945px")}<div class="abs" style="inset:0;clip-path:polygon(0 0,100% 0,100% 975px,0 1115px);background:#15120f">${F("foto","left:0;top:-20px;width:1080px;height:860px","linear-gradient(180deg,#000 84%,transparent)")}${veloSM("rgba(15,15,17,.35),rgba(15,15,17,.05) 16%,rgba(15,15,17,0) 33%,rgba(15,15,17,.6) 41%")}</div>
      <div class="abs" style="inset:0;background:#FFDF00;clip-path:polygon(0 1108px,100% 968px,100% 982px,0 1122px)"></div>${et(l.a,"left:60px;top:270px")}${et(l.b,(l.lado==="izq"?"left:60px":"right:36px")+";top:1196px")}${abajo()}${medio(960)}`}
  if(tipo==="h_adivina")return`${llena}${veloSM("rgba(15,15,17,.5),rgba(15,15,17,.22) 16%,rgba(15,15,17,.18) 48%,rgba(15,15,17,.62) 64%,rgba(15,15,17,.55) 80%,rgba(15,15,17,.35)")}${abajo()}${medio(1470)}`;
  if(tipo==="h_respuesta")return`${llena}${l.a?veloSM("rgba(15,15,17,.72),rgba(15,15,17,.62) 44%,rgba(15,15,17,.1) 62%,rgba(15,15,17,.5)"):VS}${abajo()}${zonaSM("left:76px;right:76px;top:262px;height:620px",fraseSM(l,"eq")+(l.a?`<div class="g eq" style="font-size:calc(var(--k,1)*38px);line-height:1.263;margin-top:calc(var(--k,1)*40px)"><div class="bb">${limpio(l.a)}</div></div>`:""))}`;
  if(tipo==="h_mito"||tipo==="h_termo"){const d=tipo==="h_mito"&&l.foto?230:0; // la foto baja para que el título no tape la cara
    return`${d?`<div class="abs" style="inset:0;filter:blur(90px);transform:scale(1.6)">${F("foto","inset:0")}</div>${F("foto",`left:0;top:${d}px;width:1080px;height:1920px`,"linear-gradient(180deg,transparent,#000 190px)")}`:llena}${VS}${abajo()}${zonaSM("left:76px;right:76px;top:262px;height:420px",fraseSM(l,"eq"))}${zonaSM("left:76px;right:76px;top:1100px;height:635px;z-index:2",S,"flex-end")}`}
  if(tipo==="h_nota")return`<div class="abs" style="inset:0;background:#131315"></div>${fusion()}${veloSM("rgba(15,15,17,.55),rgba(15,15,17,.15) 14%,rgba(15,15,17,0) 28%,rgba(15,15,17,.72) 41%,rgba(15,15,17,.72) 51%,rgba(15,15,17,0) 62%,rgba(15,15,17,.2)")}${alto}${medio(890,"font-size:calc(var(--k,1)*56px)")}`;
  const c={h_experto:930,h_cuenta:925,h_muestra:940,h_frase:960}[tipo];
  return`<div class="abs" style="inset:0;background:#131315"></div>${l.foto2?fusion():llena}${VM}${tipo==="h_cuenta"?alto:tipo==="h_frase"?"":abajo()}${medio(c)}`;
}
/* Una fila de horarios: «MotoGP | Carrera» y la hora. La categoría lleva su color. */
function horario(l,ctx,e,pag){
  const Q=(Array.isArray(l.filas)?l.filas:[]).filter(x=>Array.isArray(x)&&(x[0]||x[1])).slice(0,8).map(x=>{const c=String(x[0]).replace(/\*/g,"").split("|").map(t=>t.trim()),h=String(x[1]||"").replace(/\*/g,"").trim().match(/^(\S+)\s*(.*)$/)||["","",""];return{z:/\*/.test(x[0]+x[1]),cat:c.length>1?c[0]:"",ses:c.length>1?c.slice(1).join(" "):c[0],h:h[1],m:h[2]}});
  const n=Q.length,gr=n<=4,a=gr?140:n<=6?88:82,top=(gr?1200:1221)-Q.reduce((s,q)=>s+a+(q.z?(gr?20:n<=6?0:6):0),0),d=gr?120:205,H=top+40-d;
  return`<div class="abs" style="inset:0;background:#131315"></div>${foto(l.foto?ctx.url(l.foto):"",l.enc,e,`left:0;top:${d}px;width:1080px;height:${H}px`)}<div class="velo" style="background:linear-gradient(180deg,#131315 ${d}px,rgba(19,19,21,.45) ${d+70}px,rgba(19,19,21,0) ${d+150}px,rgba(19,19,21,0) ${top-170}px,#131315 ${top+20}px)"></div>
    ${zonaSM("left:76px;right:76px;top:72px;height:200px",fraseSM(l))}<div class="tab${gr?" gra":""}" style="top:${top}px">${Q.map(q=>`<div class="${q.z?"z":""}" style="height:${a+(q.z?(gr?20:n<=6?0:6):0)}px">${q.cat?`<em class="${{motogp:"gp",moto2:"m2",moto3:"m3"}[q.cat.toLowerCase()]||"m2"}">${esc(q.cat)}</em>`:"<span></span>"}<span>${esc(q.ses)}</span><b>${esc(q.h)}<small>${esc(q.m)}</small></b></div>`).join("")}</div>
    <div class="abs" style="left:76px;bottom:48px">${marcaSM(ctx,e,220)}</div><div class="abs" style="right:76px;bottom:52px;font-size:30px;opacity:.85;font-weight:600">${pag}</div>`;
}
function sm(tipo,l,i,ctx,e){
  if(tipo==="m_horario")return horario(l,ctx,e,e.pie.paginador!=="ninguno"&&ctx.total>1?`${i+1}/${ctx.total}`:"");
  if(tipo==="m_post"||tipo==="m_invita"){const x=tipo==="m_post"?158:76;
    return`${foto(l.foto?ctx.url(l.foto):"",l.enc,e,"inset:0")}${veloSM(tipo==="m_post"?"rgba(15,15,17,.5),rgba(15,15,17,.25) 16%,rgba(15,15,17,0) 30%,rgba(15,15,17,0) 48%,rgba(15,15,17,.74) 72%,rgba(15,15,17,.94)":"rgba(15,15,17,.3),rgba(15,15,17,0) 30%,rgba(15,15,17,.75) 75%,rgba(15,15,17,.94)")}<div class="abs" style="left:101px;width:871px;top:110px;height:6px;background:#FFD933"></div><div class="abs" style="right:118px;top:126px">${marcaSM(ctx,e,200)}</div>
      ${zonaSM(`left:${x}px;right:76px;top:900px;bottom:130px`,`<div style="position:relative">${tipo==="m_post"?`<img src="${CIRC}" alt="" style="position:absolute;left:-82px;top:calc(var(--k,1)*-3px);width:70px;height:70px">`:""}${fraseSM(l)}</div>`,"flex-end")}`}
  if(tipo==="m_vs"){ // dos motos completas, cada una en su mitad, y la frase abajo
    const F=(k,st)=>`<div class="abs" style="${st};overflow:hidden">${foto(l[k]?ctx.url(l[k]):"",l[k==="foto"?"enc":"enc2"],e,"inset:0")}</div>`,et=(t,em,st)=>`<div class="abs" style="${st};display:flex;align-items:center;gap:16px"><img src="${em}" alt="" style="width:104px;height:104px;filter:drop-shadow(0 4px 12px rgba(0,0,0,.55))">${t?`<div class="g" style="max-width:560px;font-size:34px;background:#1d1d1f;padding:10px 15px 6px">${limpio(t)}</div>`:""}</div>`,em=x=>`<img src="${x}" alt="" style="width:calc(var(--k,1)*58px);height:calc(var(--k,1)*58px)">`;
    return`<div class="abs" style="inset:0;background:#131315"></div>${F("foto2","left:0;top:470px;width:1080px;height:640px")}<div class="abs" style="left:0;top:0;width:1080px;height:600px;clip-path:polygon(0 0,100% 0,100% 480px,0 590px)">${F("foto","inset:0")}${veloSM("rgba(15,15,17,.5),rgba(15,15,17,.1) 34%,rgba(15,15,17,0) 60%")}</div>
      <div class="abs" style="left:0;top:0;width:1080px;height:640px;background:#FFDF00;clip-path:polygon(0 584px,100% 474px,100% 488px,0 598px)"></div><div class="velo" style="background:linear-gradient(180deg,rgba(19,19,21,0) 900px,rgba(19,19,21,.9) 1060px,#131315 1112px)"></div>
      <div class="abs" style="left:101px;width:871px;top:110px;height:6px;background:#FFD933"></div><div class="abs" style="right:118px;top:126px">${marcaSM(ctx,e,200)}</div>${et(l.a,SI,"left:76px;top:134px")}${et(l.b,OK,l.lado==="izq"?"left:76px;top:618px":"right:76px;top:552px")}
      ${zonaSM("left:158px;right:76px;top:1050px;bottom:96px",`<div style="position:relative"><img src="${CIRC}" alt="" style="position:absolute;left:-82px;top:calc(var(--k,1)*-3px);width:70px;height:70px">${fraseSM(l)}</div><div style="display:flex;align-items:center;gap:calc(var(--k,1)*14px);margin-top:calc(var(--k,1)*16px);font-size:calc(var(--k,1)*36px);font-weight:600">Vota con tu reacción: ${em(SI)} o ${em(OK)}</div>`,"flex-end")}`}
  if(tipo==="m_tips"){const T=String(l.a||"").split("\n").map(t=>t.replace(/^\s*[-•]\s*/,"").trim()).filter(Boolean).slice(0,4);
    return`<div class="abs" style="inset:0;background:#131315"></div>${foto(l.foto?ctx.url(l.foto):"",l.enc,e,"left:0;top:0;width:1080px;height:900px")}${veloSM("rgba(15,15,17,.5),rgba(15,15,17,.15) 16%,rgba(15,15,17,0) 28%,rgba(15,15,17,0) 40%,rgba(19,19,21,.86) 56%,#131315 66%")}<div class="abs" style="left:101px;width:871px;top:110px;height:6px;background:#FFD933"></div><div class="abs" style="right:118px;top:126px">${marcaSM(ctx,e,200)}</div>
      ${zonaSM("left:158px;right:76px;top:700px;bottom:104px",`<div style="position:relative"><img src="${CIRC}" alt="" style="position:absolute;left:-82px;top:calc(var(--k,1)*-3px);width:70px;height:70px">${fraseSM(l)}</div>${T.length?`<div style="margin-top:calc(var(--k,1)*34px);border-top:2px solid rgba(255,255,255,.24);padding-top:calc(var(--k,1)*10px)">${T.map(t=>`<div class="li" style="font-size:calc(var(--k,1)*38px);text-wrap:pretty">${UNA}${limpio(t)}</div>`).join("")}</div>`:""}`,"flex-end")}`}
  if(tipo==="m_meme"){const g=(t,y,h,al)=>zonaSM(`left:90px;right:90px;top:${y}px;height:${h}px`,t?`<div class="g" style="text-align:center;text-wrap:balance;color:#2B2B2D;font-size:calc(var(--k,1)*62px);line-height:1.12;letter-spacing:0">${limpio(t)}</div>`:"",al);
    return`<div class="abs" style="inset:0;background:#FFD933 url(${MARCO}) 0 0/100% 100%"></div>${foto(l.foto?ctx.url(l.foto):"",l.enc,e,"left:0;top:330px;width:1080px;height:680px")}${g(l.titulo,120,180,"flex-end")}${g(l.cuerpo,1046,150)}${e.pie.paginador!=="ninguno"&&ctx.total>1?`<div class="abs" style="left:0;right:0;bottom:44px;text-align:center;color:#2B2B2D;font-weight:700;font-size:30px;opacity:.75">${i+1}/${ctx.total}</div>`:""}`}
  const ft=e.titulo.tam/66,fc=e.cuerpo.tam/39,W=1080,px=n=>`calc(var(--k)*${Math.round(n*10)/10}px)`,lim=t=>esc(String(t??"").replace(/\*/g,"")),fu=n=>e.pie.logo_tam/64*n;
  const marc=(t,a,b)=>esc(t).replace(/\*([^*\n]{1,120})\*/g,(_,x)=>a+x+b);
  const F=(k,st,def)=>{const n=l[k]||def&&l[def];return foto(n?ctx.url(n):"",l[k==="foto"?"enc":k==="foto2"?"enc2":"enc3"],e,st)};
  const lg=w=>{if(!e.pie.logo)return"";const v=version(ctx.marca,e);return v?`<img src="${esc(v.url)}" alt="" style="display:block;width:${Math.round(fu(w))}px;max-height:${Math.round(fu(w)*.36)}px;object-fit:contain">`:`<div style="zoom:${(fu(w)/300).toFixed(2)}">${logoBase(ctx.marca,e)}</div>`};
  const arriba=`<div class="logo">${lg(300)}</div>`,pie=`<div class="pp">${lg(236)||"<span></span>"}<span style="opacity:.8">${e.pie.paginador!=="ninguno"&&ctx.total>1?`${i+1}/${ctx.total}`:""}</span></div>`;
  const vel=g=>`<div class="velo" style="background:${g}"></div>`,velo=vel("linear-gradient(180deg,rgba(15,15,17,.55) 0,rgba(15,15,17,0) 17%,rgba(15,15,17,0) 45%,rgba(15,15,17,.82) 82%,rgba(15,15,17,.96) 100%)");
  const zona=(st,c,al="flex-start")=>`<div class="zona" style="${st};justify-content:${al}"><div class="bl" style="position:relative">${c}</div></div>`;
  const tt=(t,n=52,col="var(--acento)",x="")=>t?`<div class="t" style="font-size:${px(n*ft)};color:${col};${x}">${lim(t)}</div>`:"";
  const caja=(t,x="")=>t?`<div class="t fr" style="font-size:${px(66*ft)};${x}"><span>${lim(t)}</span></div>`:"";
  const gran=(t,n=82)=>t?`<div class="t gn" style="font-size:${px(n*ft)}">${marc(t,"<span>","</span>")}</div>`:"";
  const sub=(t,n=36,x="")=>t?`<div class="c sb" style="font-size:${px(n*fc)};margin-top:${px(22)};${x}">${marc(t,"<b>","</b>")}</div>`:"";
  const lista=(t,m=18)=>{let h="",j=[];const sale=()=>{if(j.length)h+=`<div class="c" style="font-size:${px(39*fc)};margin-top:${px(h?14:m)}">${marc(j.join("\n"),"<b>","</b>")}</div>`;j=[]};
    String(t||"").split("\n").forEach(x=>{const q=x.match(/^\s*[-•]\s+(.+)/);if(q){sale();h+=`<div class="li" style="font-size:${px(38*fc)}">${UNA}${marc(q[1],"<b>","</b>")}</div>`}else if(x.trim())j.push(x)});sale();return h};
  const ant=(t,n=32)=>t?`<div class="et" style="font-size:${px(n)};line-height:1.3;padding:6px 18px;margin-bottom:${px(18)}">${lim(t)}</div>`:"";
  const franja=l.a||l.b?`<div class="fj"><span>${lim(l.a)}</span><b>${lim(l.b)}</b></div>`:"",cifra=t=>{const m=String(t||"").trim().match(/^([^\s]*\d[^\s]*)\s+(.+)$/);return m?`${esc(m[1])}<small>${esc(m[2])}</small>`:esc(t)};
  const filas=(Array.isArray(l.filas)?l.filas:[]).filter(x=>Array.isArray(x)&&(x[0]||x[1])).slice(0,6);
  const panel=(y,c,extra="")=>`${F("foto",`left:0;top:0;width:${W}px;height:${y}px`)}<div class="panel" style="top:${y}px;height:${1350-y+400}px">${l.foto?F("foto",`left:-60px;top:-60px;width:1200px;height:${1350-y+120}px`):""}</div>${zona(`left:72px;width:936px;top:${y+54}px;bottom:110px`,c)}${extra}${pie}`;
  const et=(t,x,y,al="left")=>`<div class="abs" style="left:72px;right:72px;top:${y}px;text-align:${al}"><div class="uno" style="display:inline-block;max-width:100%"><span class="et" style="font-size:calc(var(--u,1)*${x}px);line-height:1.22;padding:10px 26px 12px">${lim(t)}</span></div></div>`;
  const portada=(fre,x="")=>`${F("foto","inset:0")}${velo}${arriba}${x}${zona("left:174px;right:72px;top:420px;bottom:120px",`${fre?`<img src="${CIRC}" alt="" style="position:absolute;left:-102px;top:4px;width:80px;height:80px">`:""}${caja(l.titulo)}${sub(l.cuerpo)}`,"flex-end")}`;
  const linea=(st)=>`<div class="abs" style="background:var(--acento);${st}"></div>`;
  switch(tipo){
  case"m_portada":return portada(1);
  case"m_lupa":return portada(1,`<div class="abs" style="left:72px;top:72px;width:300px;height:300px;border:12px solid var(--acento);border-radius:50%;overflow:hidden;box-shadow:0 12px 34px rgba(0,0,0,.45)">${foto(l.foto2||l.foto?ctx.url(l.foto2||l.foto):"",l.enc2||(l.foto2?null:{x:50,y:55,z:2.4}),e,"inset:0")}</div>`);
  case"m_cierre":return`${F("foto","inset:0")}${velo}${arriba}${zona("left:72px;right:72px;top:420px;bottom:120px",caja(l.titulo,"text-wrap:balance")+sub(l.cuerpo,36,"text-wrap:balance"),"flex-end")}`;
  case"m_texto":return panel(l.ante?860:900,ant(l.ante)+tt(l.titulo)+lista(l.cuerpo));
  case"m_numero":return panel(860,`<div class="nu">${cifra(l.numero)}</div>${tt(l.titulo,52,"var(--acento)",`margin-top:${px(14)}`)}${lista(l.cuerpo,14)}`);
  case"m_ficha":return panel(filas.length>2?640:780,`${tt(l.titulo)}<div class="dt">${filas.slice(0,4).map(x=>`<div><i>${esc(x[0])}</i><b class="uno">${cifra(x[1])}</b></div>`).join("")}</div>${franja}`);
  case"m_paso":{const P=String(l.ante||"").split(",").map(t=>t.trim()).filter(Boolean).slice(0,6);
    return panel(900,`${franja?`<div style="margin-top:${px(-14)}">${franja}</div>`:""}${tt(l.titulo,52,"var(--acento)",franja?`margin-top:${px(20)}`:"")}${lista(l.cuerpo)}`,P.length?`<div class="ps uno" style="top:904px">${P.map(t=>`<i class="${t.includes("*")?"s":""}">${lim(t)}</i>`).join("")}</div>`:"")}
  case"m_frase":return`${F("foto","inset:0")}${velo}${vel("rgba(15,15,17,.18)")}${zona("left:72px;right:72px;top:420px;bottom:170px",gran(l.titulo)+sub(l.cuerpo),"flex-end")}${pie}`;
  case"m_lados":{const L=(n,t,x)=>`<div class="abs" style="left:${x}px;top:760px;width:540px;height:990px;border-top:8px solid var(--acento);${x?"border-left:4px solid var(--acento);":""}background:rgba(30,30,32,.93)"></div>${zona(`left:${x+44}px;width:460px;top:802px;bottom:110px`,tt(n,50,"#fff")+String(t||"").split("\n").filter(q=>q.trim()).map(q=>`<div class="c" style="font-size:${px(37*fc)};line-height:1.28;margin-top:${px(18)};padding-top:${px(18)};border-top:2px solid rgba(255,255,255,.25)">${marc(q.replace(/^\s*[-•]\s*/,""),"<b>","</b>")}</div>`).join(""))}`;
    return F("foto","left:0;top:0;width:1080px;height:760px")+L(l.nombre_a,l.a,0)+L(l.nombre_b,l.b,540)+pie}
  case"m_voto":{const O=(k,t,y)=>`<div class="abs" style="left:72px;right:72px;top:${y}px;height:150px;display:flex;align-items:center;gap:34px;background:rgba(30,30,32,.92);border:5px solid var(--acento);font-weight:800;text-transform:uppercase"><b style="flex:none;align-self:stretch;width:150px;background:var(--acento);color:var(--osc);display:grid;place-items:center;font-size:92px;font-weight:800">${k}</b><div class="uno" style="flex:1;min-width:0;padding-right:24px;font-size:calc(var(--u,1)*66px)">${lim(t)}</div></div>`;
    return`${F("foto","inset:0")}${velo}${vel("rgba(15,15,17,.35)")}${zona("left:72px;right:72px;top:150px;bottom:750px",gran(l.titulo,92),"flex-end")}${O("A",l.a,650)}${O("B",l.b,830)}${zona("left:72px;right:72px;top:990px;bottom:120px",sub(l.cuerpo,42))}${pie}`}
  case"m_duelo":return`${F("foto","left:0;top:0;width:1080px;height:600px")}${F("foto2","left:0;top:608px;width:1080px;height:742px")}${linea("left:0;top:600px;width:1080px;height:8px")}${vel("linear-gradient(180deg,transparent 74%,rgba(15,15,17,.92) 92%)")}<div class="insig" style="left:820px;top:514px;width:180px;height:180px;font-size:84px;letter-spacing:-.04em">VS</div>${et(l.a,60,56)}${et(l.b,60,640)}${zona("left:72px;right:72px;top:960px;bottom:120px",sub(l.cuerpo,42),"flex-end")}${pie}`;
  case"m_tabla":{const h=Math.min(112,Math.floor(465/Math.max(1,filas.length))),g3="display:grid;grid-template-columns:minmax(0,1fr) 250px minmax(0,1fr);align-items:center;text-align:center",cel=v=>{const g=v.includes("*");return`<div class="uno" style="font-weight:800;font-size:calc(var(--u,1)*${Math.min(52,h*.5)}px);letter-spacing:-.02em;${g?"color:var(--acento)":""}">${lim(v)}</div>`};
    return`${F("foto","left:0;top:0;width:536px;height:520px")}${F("foto2","left:544px;top:0;width:536px;height:520px")}${linea("left:536px;top:0;width:8px;height:520px")}${linea("left:0;top:520px;width:1080px;height:8px")}<div class="abs" style="left:72px;right:72px;top:560px"><div style="${g3};height:90px;font-size:34px;font-weight:800;text-transform:uppercase"><div class="uno" style="font-size:calc(var(--u,1)*38px)">${lim(l.nombre_a)}</div><i></i><div class="uno" style="font-size:calc(var(--u,1)*38px)">${lim(l.nombre_b)}</div></div>
      ${filas.map(x=>{const[a="",b=""]=String(x[1]||"").split("|").map(t=>t.trim());return`<div style="${g3};height:${h}px;border-top:2px solid rgba(255,255,255,.24)">${cel(a)}<div style="font-weight:600;font-size:33px;line-height:1.1;color:#cfcfd2">${esc(x[0])}</div>${cel(b)}</div>`}).join("")}</div>${zona("left:72px;right:72px;top:1130px;bottom:104px",l.cuerpo?`<div class="c" style="font-size:${px(34*fc)}">${marc(l.cuerpo,"<b>","</b>")}</div>`:"")}${pie}`}
  case"m_podio":{const T=(k,n)=>{const f=filas[n]||[],y=n*453,c=n?"#fff":"var(--acento)";return`${F(k,`left:0;top:${y}px;width:1080px;height:444px`)}<div class="abs" style="left:0;top:${y}px;width:1080px;height:444px;background:linear-gradient(90deg,rgba(15,15,17,.92) 0,rgba(15,15,17,.72) 26%,rgba(15,15,17,0) 58%)"></div><div class="abs" style="left:72px;width:620px;top:${y+97+(n?0:32)}px"><div style="font-weight:900;font-size:150px;line-height:.95;letter-spacing:-.05em;color:${c}">P${n+1}</div><div class="uno" style="font-weight:800;font-size:calc(var(--u,1)*40px);line-height:1.36;text-transform:uppercase;margin-top:6px">${lim(f[0])}</div><div style="font-weight:600;font-size:36px;line-height:1.36;color:#e4e4e6">${lim(f[1])}</div></div>`};
    return`${T("foto",0)}${T("foto2",1)}${T("foto3",2)}${linea("left:0;top:444px;width:1080px;height:9px")}${linea("left:0;top:897px;width:1080px;height:9px")}<div class="abs" style="left:72px;top:40px">${lg(250)}</div><div class="abs" style="right:0;top:40px;text-align:right">${l.numero?`<span class="et" style="font-size:66px;line-height:1.22;padding:12px 72px 14px 32px;text-transform:none">${lim(l.numero)}</span><br>`:""}${l.ante?`<span style="display:inline-block;background:#1d1d1f;color:#fff;font-weight:800;font-size:40px;line-height:1.22;text-transform:uppercase;padding:9px 72px 11px 28px">${lim(l.ante)}</span>`:""}</div>`}
  case"m_lista":{const Q=filas.map(x=>{const c=String(x[0]).split("|").map(t=>t.trim());return{s:/\*/.test(x[0]+x[1]),a:c.length>1?c[0]:"",b:c.length>1?c.slice(1).join(" "):c[0],v:x[1]}}),an=Math.max(0,...Q.map(q=>lim(q.a).length)),col=an?`${an>3?236:110}px minmax(0,1fr) auto`:"minmax(0,1fr) auto";
    return`${F("foto","inset:0")}${vel("rgba(20,20,22,.8)")}${zona("left:48px;right:48px;top:150px;bottom:120px",`<div style="padding:0 24px">${ant(l.ante,36)}${gran(l.titulo)}</div><div style="margin-top:${px(50)};padding:0 24px">${Q.map(q=>/^[.·…\s]*$/.test(q.a+q.b+q.v)?`<div class="fl" style="height:${px(58)};color:#cfcfd2">···</div>`:`<div class="fl${q.s?" s":""}" style="grid-template-columns:${col}">${an?`<b>${lim(q.a)}</b>`:""}<span>${lim(q.b)}</span><b style="font-size:${px(an>3||!an?54:46)}">${lim(q.v)}</b></div>`).join("")}</div>`)}${pie}`}
  }
  return"";
}
/* ctx: {formato, estilo (de la plantilla), marca:{id,nombre,logo,logos:[{id,url,fondo}],graficos:{id:{url,uso}}}, serie, total, url:archivo=>ruta} */
function html(l,i,ctx){
  const [W,H]=FORMATOS[ctx.formato]||FORMATOS["4:5"], e=limpiar(mezclar(ctx.estilo||{},l.estilo||{}));
  const tipo=TIPOS[l.tipo]?l.tipo:"texto", total=ctx.total||1, u=f=>f?ctx.url(f):"";
  const hist=ctx.formato==="9:16", M=e.bloque.margen, arribaSeg=hist?250:0, abajoSeg=hist?250:0;
  const T=e.titulo, col=c=>`var(--${c})`;
  const est=`width:${W}px;height:${H}px;--fondo:${e.fondo};--texto:${e.texto};--suave:${e.suave};--acento:${e.acento};--ft:'${e.fuente_titulo}';--fc:'${e.fuente_cuerpo}';--rs:${claro(e.acento)?"#141414":"#FFFFFF"};--borde:${rgba(e.texto,.22)}`;
  const marcado=t=>esc(t).replace(/\*([^*\n]{1,80})\*/g,(_,a)=>`<span class="rs${e.resalte==="caja"?" cj":""}">${a}</span>`); // *palabra* sale resaltada
  const tit=(t,f=1,x="")=>t?`<div class="t" style="font-size:calc(var(--k)*${T.tam*f}px);font-weight:${T.peso};font-stretch:${T.ancho}%;font-style:${T.cursiva?"italic":"normal"};text-transform:${T.mayus?"uppercase":"none"};color:${col(T.color)};${x}">${marcado(t)}</div>`:"";
  const cue=(t,x="")=>t?`<div class="c" style="font-size:calc(var(--k)*${e.cuerpo.tam}px);font-weight:${e.cuerpo.peso};color:${col(e.cuerpo.color)};margin-top:calc(var(--k)*20px);${x}">${marcado(t)}</div>`:"";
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

  if(especial(tipo)){
    const z=Math.min(1,(H-arribaSeg-abajoSeg)/1350),y=arribaSeg+(H-arribaSeg-abajoSeg-1350*z)/2;
    if(deHis(tipo))return`<div class="lam sm" style="${est}">${tras}${historia(tipo,l,ctx,e)}${frente}</div>`;
    if(deSM(tipo))return`<div class="lam sm" style="${est}">${tras}<div class="lienzo" style="top:${Math.round(y)}px;transform:scale(${z})">${sm(tipo,l,i,ctx,e)}</div>${frente}</div>`;
    const liso=!(l.elementos||[]).some(x=>x&&((ctx.marca&&ctx.marca.graficos)||{})[x.id]?.uso==="fondo");
    return`<div class="lam esp" style="${est}${liso&&tipo==="enfrentados"?`;background:linear-gradient(108deg,${e.acento} 50%,${e.fondo} 50.4%)`:""}">${tras}<div class="lienzo" style="top:${Math.round(y)}px;transform:scale(${z})">${fija(tipo,l,i,ctx,tit,cue,e)}</div>${pieHTML.replace('class="pie" style="','class="pie sombra" style="')}${logoArr}${frente}</div>`;
  }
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
  if(modo==="recorte"){ // la foto va del lado contrario al texto
    const y0=(cab||arr?110:30)+arribaSeg+baja,abajo=e.bloque.pos==="arriba";
    fz=recorte(l,"foto",ctx,`left:20px;right:20px;${abajo?`bottom:${zi-10}px`:`top:${y0}px`};height:${alto}px`,-2);
    if(abajo)bottom=zi+alto+10;else top=y0+alto+30;
  }
  const vert=e.detalle==="vertical";
  const centro=e.bloque.alinea==="centro", sobreFoto=modo==="fondo";
  const det=e.detalle==="ninguno"||vert?"":`<div class="de" style="width:${e.detalle==="barra"?"100%":"56px"};height:${e.detalle==="barra"?3:5}px;margin:calc(var(--k)*24px) ${centro&&e.detalle!=="barra"?"auto":"0"}"></div>`;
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
  if(vert)caja+=`border-left:14px solid var(--acento);padding-left:38px;`;
  const jus={arriba:"flex-start",centro:"center",abajo:"flex-end"}[e.bloque.pos];
  // texto claro sobre un fondo con textura (pared, asfalto, papel rasgado): se oscurece liso detrás del texto para que no se ensucie
  const conFondo=(l.elementos||[]).some(x=>x&&((ctx.marca&&ctx.marca.graficos)||{})[x.id]?.uso==="fondo");
  const lim=conFondo&&!sobreFoto&&e.bloque.caja==="ninguna"&&claro(e.texto)?`<div class="velo" style="background:${modo==="ninguna"?rgba(e.fondo,.86):(p=>`linear-gradient(${e.bloque.pos==="arriba"?0:180}deg,${rgba(e.fondo,0)} ${p-22}%,${rgba(e.fondo,.93)} ${p}%,${e.fondo} 100%)`)(Math.round((e.bloque.pos==="arriba"?bottom:top)/H*100)+4)}"></div>`:"";
  const sombra=sobreFoto&&!cajaCl&&!claro(e.fondo)?" sombra":"";
  return`<div class="lam" style="${est}">${modo==="recorte"?tras+lim+fz:fz+vz+tras+lim}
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
  nodo.querySelectorAll(".uno").forEach(x=>{let u=1;x.style.setProperty("--u",1);while(x.scrollWidth>x.clientWidth+1&&u>.35){u-=.03;x.style.setProperty("--u",u.toFixed(2))}});
  return peor;
}
raiz.Laminas={FORMATOS,FUENTES,BASE,OPC,TIPOS,NOMBRES,CSS,html,ajustar,limpiar,mezclar,urlFuentes,doble,triple,especial,deSM,sitio,sinFoto,recortada,ROTULOS,deHis,sobra2,STICKERS,STK_DE};
})(typeof window!=="undefined"?window:globalThis);
