/* la fábrica. — Banner web: varias fotos en una sola imagen, sin textos ni logos.
   Todo se dibuja en el navegador. Dos cosas son de afuera: dónde está la moto en cada foto (ia/, también en el navegador) y la moto sin fondo (la recorta el obrero). */
const Bn=(()=>{
const LADO=2000,lienzo=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const lim=(v,a,b)=>Math.min(b,Math.max(a,v)),suave=t=>t*t*(3-2*t);

/* ---------- leer la foto y medir su luz ---------- */
async function leer(archivo){
  const b=await createImageBitmap(archivo,{imageOrientation:"from-image"}),k=Math.min(1,LADO/Math.max(b.width,b.height)),c=lienzo(b.width*k,b.height*k),x=c.getContext("2d");
  x.imageSmoothingQuality="high";x.drawImage(b,0,0,c.width,c.height);b.close?.();
  return preparar({nombre:archivo.name||"foto",src:c,w:c.width,h:c.height});
}
function preparar(f){
  const m=lienzo(72,Math.max(8,72*f.h/f.w)),x=m.getContext("2d",{willReadFrequently:true});x.fillStyle="#fff";x.fillRect(0,0,m.width,m.height);x.drawImage(f.src,0,0,m.width,m.height);
  const d=x.getImageData(0,0,m.width,m.height).data;let L=0,R=0,G=0,B=0,S=0,al=0,n=d.length/4;
  for(let i=0;i<d.length;i+=4){const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,l=.299*r+.587*g+.114*b;S+=Math.max(r,g,b)-Math.min(r,g,b);if(l>.86){al++;continue}L+=l;R+=r-l;G+=g-l;B+=b-l}
  const v=Math.max(n*.05,n-al);f.luz={L:lim(L/v,.05,.8),r:R/v,g:G/v,b:B/v,s:S/n,blanco:al/n};f.listas={};return f;
}
/* ---------- que todas parezcan del mismo fotógrafo ---------- */
function meta(F){const p=k=>F.reduce((a,f)=>a+f.luz[k],0)/F.length;return{L:lim(p("L"),.34,.47),r:p("r"),g:p("g"),b:p("b"),s:lim(p("s"),.12,.32)}}
function revelar(f,modo,M,src=f.src,cl=""){
  if(modo==="natural"&&!cl)return src;
  const k=cl+modo+(modo==="natural"?"":[M.L,M.r,M.g,M.b,M.s].map(v=>v.toFixed(3)).join());if(f.listas[k])return f.listas[k];
  const c=lienzo(src.width,src.height),x=c.getContext("2d",{willReadFrequently:true});x.drawImage(src,0,0);if(modo==="natural")return f.listas[k]=c;
  const D=x.getImageData(0,0,c.width,c.height),d=D.data,q=f.luz,cine=modo==="cine",bn=modo==="bn";
  const gam=lim(1+(Math.log(M.L)/Math.log(lim(q.L,.05,.95))-1)*.75,.62,1.9),sat=bn?0:lim(1+(M.s/Math.max(.02,q.s)-1)*.5,.72,1.3)*(cine?.86:1),baja=q.blanco>.35?.22:.03; // fondo blanco de estudio: se baja para que no encandile al lado de las demás
  const T=new Float32Array(256);for(let i=0;i<256;i++){const o=i/255;let v=o+(Math.pow(o,gam)-o)*(gam>1?suave(Math.min(1,o*2.2)):1);v*=1-baja*suave(v);v=v+(suave(v)-v)*(cine||bn?.5:.22);T[i]=v}
  const dr=(M.r-q.r)*.6,dg=(M.g-q.g)*.6,db=(M.b-q.b)*.6;
  for(let i=0;i<d.length;i+=4){
    if(!d[i+3])continue;const lo=(.299*d[i]+.587*d[i+1]+.114*d[i+2]),l=T[lo|0],z=l/Math.max(.02,lo/255),me=4*l*(1-l);
    let r=l+(d[i]/255*z-l)*sat+dr*me,g=l+(d[i+1]/255*z-l)*sat+dg*me,b=l+(d[i+2]/255*z-l)*sat+db*me;
    if(cine){const s=(1-l)*(1-l),a=l*l;r+=-.045*s+.055*a;g+=.006*s+.018*a;b+=.05*s-.06*a;r=.025+r*.96;g=.028+g*.96;b=.035+b*.95}
    d[i]=r*255;d[i+1]=g*255;d[i+2]=b*255;
  }
  x.putImageData(D,0,0);const ks=Object.keys(f.listas);if(ks.length>5)delete f.listas[ks[0]];return f.listas[k]=c;
}

/* ---------- encuadre: la moto completa y centrada en su espacio ---------- */
const caja=f=>f.s||{x0:.14,y0:.14,x1:.86,y1:.9};
const espejo=f=>{const s=caja(f);return f.voltea?{x0:1-s.x1,y0:s.y0,x1:1-s.x0,y1:s.y1}:s};
/* R: el hueco que se debe llenar; U: la parte útil, donde va la moto. aj: lo que movió la persona. */
function ubica(f,R,U,aj,lleno=.92,alli){ // alli: acerca la foto lo necesario para que la moto sí quede en U
  const s=espejo(f),sw=(s.x1-s.x0)*f.w,sh=(s.y1-s.y0)*f.h,cubre=Math.max(R.w/f.w,R.h/f.h);
  const c=(s.x0+s.x1)/2,u=U.x+U.w/2-R.x,min=alli?lim(Math.max(u/c,(R.w-u)/(1-c))/f.w,cubre,cubre*1.6):cubre,e=lim(Math.min(U.w*lleno/sw,U.h*lleno/sh),min,cubre*2.1)*(aj?.z||1),w=f.w*Math.max(e,cubre),h=f.h*Math.max(e,cubre);
  let x=U.x+U.w/2-(s.x0+s.x1)/2*w+(aj?.x||0)*R.w,y=U.y+U.h/2-(s.y0+s.y1)/2*h+(aj?.y||0)*R.h;
  return{x:lim(x,R.x+R.w-w,R.x),y:lim(y,R.y+R.h-h,R.y),w,h};
}
/* Cuánto de la moto alcanza a verse, de 0 a 1. */
function visto(f,p,U){const s=espejo(f),a={x0:p.x+s.x0*p.w,x1:p.x+s.x1*p.w,y0:p.y+s.y0*p.h,y1:p.y+s.y1*p.h};
  return Math.max(0,Math.min(a.x1,U.x+U.w)-Math.max(a.x0,U.x))*Math.max(0,Math.min(a.y1,U.y+U.h)-Math.max(a.y0,U.y))/((a.x1-a.x0)*(a.y1-a.y0))}
function pon(x,f,img,p){x.save();if(f.voltea){x.translate(p.x*2+p.w,0);x.scale(-1,1)}x.imageSmoothingQuality="high";x.drawImage(img,p.x,p.y,p.w,p.h);x.restore()}
const traza=(x,P)=>{x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath()};
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const marco=P=>{const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x=Math.min(...X),y=Math.min(...Y);return{x,y,w:Math.max(...X)-x,h:Math.max(...Y)-y}};
/* Una foto dentro de una figura. U por defecto: la franja que la figura no se come. */
function celda(K,i,P,U,alli){
  const f=K.F[i],R=marco(P),a=ubica(f,R,U||R,K.aj[i],.92,alli);K.zonas.push({i,P});K.ve.push(visto(f,a,U||R));K.x.save();traza(K.x,P);K.x.clip();pon(K.x,f,K.img(i),a);K.x.restore();
}
/* Cortes inclinados: filas de fotos con el mismo ángulo de lado a lado. */
function cortes(K,filas,ids){
  const{W,H,x}=K,g=K.g,hh=(H-g*(filas.length-1))/filas.length;let q=0;
  filas.forEach((n,r)=>{const y=r*(hh+g),sl=Math.min(hh*.2,W/n*.26),w=W/n;
    for(let j=0;j<n;j++){const a=j?j*w+g/2:-sl,b=j<n-1?(j+1)*w-g/2:W+sl,P=[[j?a+sl/2:0,y],[j<n-1?b+sl/2:W,y],[j<n-1?b-sl/2:W,y+hh],[j?a-sl/2:0,y+hh]],R=marco(P);
      const u0=j?a+sl*.2:0,u1=j<n-1?b-sl*.2:W;celda(K,ids[q++],P,{x:u0,y:R.y,w:u1-u0,h:R.h})}});
}
const FILAS={1:[1],2:[2],3:[3],4:[2,2],5:[2,3],6:[3,3]};

/* ---------- la moto sin fondo ---------- */
function sinFondo(K,i,cx,suelo,anchoMax,altoMax,o={}){
  const f=K.F[i],r=f.corte,aj=K.aj[i]||{},e=Math.min(anchoMax/r.width,altoMax/r.height)*(aj.z||1),w=r.width*e,h=r.height*e,X=cx-w/2+(aj.x||0)*K.W,Y=suelo-h+(aj.y||0)*K.H,x=K.x,img=revelar(f,K.op.color,K.M,r,"c");
  K.zonas.push({i,P:rect(X,Y,w,h)});K.ve.push(1);
  x.save();x.translate(X+w/2,Y+h-h*.018);x.scale(1,.085);const s=x.createRadialGradient(0,0,0,0,0,w*.56);s.addColorStop(0,`rgba(0,0,0,${o.sombra??.78})`);s.addColorStop(.55,`rgba(0,0,0,${(o.sombra??.78)*.55})`);s.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=s;x.fillRect(-w,-w,w*2,w*2);x.restore();
  x.save();if(o.lejos)x.filter=`brightness(${o.lejos})`;if(o.halo){x.shadowColor="rgba(0,0,0,.55)";x.shadowBlur=K.W*.028;x.shadowOffsetY=K.W*.006}pon(x,f,img,{x:X,y:Y,w,h});x.restore();
}
function estudio(K){
  const{W,H,x}=K,cl=K.op.fondo==="claro",foto=K.op.fondo==="foto";
  if(foto){const f=K.F[0],a=ubica(f,{x:0,y:0,w:W,h:H},{x:0,y:0,w:W,h:H},null,.4);x.save();x.filter=`blur(${W*.05}px) brightness(.55) saturate(.85)`;x.drawImage(K.img(0),a.x-W*.12,a.y-H*.12,a.w+W*.24,a.h+H*.24);x.restore()}
  else{
    x.fillStyle=cl?"#c9cbcd":"#131518";x.fillRect(0,0,W,H);
    let g=x.createRadialGradient(W/2,H*.4,0,W/2,H*.4,W*.66);g.addColorStop(0,cl?"#fbfbfb":"#5b616b");g.addColorStop(.5,cl?"#e4e5e7":"#2c3037");g.addColorStop(1,cl?"#b9bcc0":"#101215");x.fillStyle=g;x.fillRect(0,0,W,H);
    g=x.createLinearGradient(0,H*.5,0,H);g.addColorStop(0,cl?"rgba(150,153,158,0)":"rgba(8,9,11,0)");g.addColorStop(.18,cl?"rgba(150,153,158,.34)":"rgba(8,9,11,.6)");g.addColorStop(1,cl?"rgba(240,240,241,.5)":"rgba(34,37,43,.55)");x.fillStyle=g;x.fillRect(0,H*.5,W,H*.5);
  }
  if(foto){const g=x.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,"rgba(8,9,11,0)");g.addColorStop(1,"rgba(8,9,11,.6)");x.fillStyle=g;x.fillRect(0,0,W,H)}
}
function vineta(K,f=.3){const{W,H,x}=K,g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.hypot(W,H)*.56);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,`rgba(0,0,0,${f})`);x.fillStyle=g;x.fillRect(0,0,W,H)}

/* ---------- los diseños ---------- */
const DIS={
  frente:{t:"Una al frente",d:"La primera foto sale del cuadro; las demás van detrás",n:[2,6],corte:1,linea:1,ini:"blanca",
    f(K){const{W,H,x}=K,n=K.F.length,o=K.F.map((_,i)=>i).slice(1);
      if(n===2)celda(K,1,rect(0,0,W,H),{x:0,y:0,w:W*.56,h:H*.86},1);else cortes(K,n<=4?[n-1]:FILAS[n-1],o);
      const at=lienzo(W,H);at.getContext("2d").drawImage(x.canvas,0,0);x.save();x.filter=`blur(${W*.0014}px)`;x.drawImage(at,0,0);x.restore();
      const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"rgba(10,11,13,.3)");g.addColorStop(.55,"rgba(10,11,13,.42)");g.addColorStop(1,"rgba(10,11,13,.88)");x.fillStyle=g;x.fillRect(0,0,W,H);
      const c=n===2?.66:.5;K.ve.length=0;sinFondo(K,0,W*c,H*.965,W*(n===2?.62:.66),H*.8,{halo:1})}},
  parrilla:{t:"Todas en un set",d:"Las motos sin fondo, juntas en el mismo lugar",n:[2,3],corte:1,fondo:1,
    f(K){const{W,H}=K;estudio(K);const A={2:[[.29,.87,.52,.74,.95],[.71,.94,.54,.78]],3:[[.23,.83,.46,.62,.8],[.77,.83,.46,.62,.8],[.5,.955,.54,.7]]}[K.F.length];
      A.forEach((a,k)=>sinFondo(K,(k+1)%A.length,W*a[0],H*a[1],W*a[2],H*a[3],{lejos:a[4],sombra:K.op.fondo==="claro"?.5:.85}))}}, // la primera foto queda adelante
  fusion:{t:"Fundidas",d:"Una foto se vuelve la otra, sin borde",n:[2,3],
    f(K){const{W,H,x}=K,n=K.F.length,ov=W*(n===2?.15:.085),inc=H*.1,pos=[];x.fillStyle="#101113";x.fillRect(0,0,W,H);
      K.F.forEach((f,i)=>{const a=i/n*W,b=(i+1)/n*W,ult=i===n-1,R={x:i?a-ov-inc:0,y:0,h:H},U={x:i?a+(ult?ov*.3:0):0,y:H*.04,h:H*.92};R.w=(ult?W:b+ov+inc)-R.x;U.w=(ult?W:b-(i?0:ov*.3))-U.x;
        const p=pos[i]=ubica(f,R,U,K.aj[i],1);K.ve.push(visto(f,p,{x:R.x,y:0,w:R.w,h:H}));K.zonas.push({i,P:[[i?a+inc/2:0,0],[ult?W:b+inc/2,0],[ult?W:b-inc/2,H],[i?a-inc/2:0,H]]});
        const c=lienzo(W,H),y=c.getContext("2d");
        if(i){ // la transición pasa entre las dos motos; donde hay moto, no se transparenta
          const v=pos[i-1],s1=espejo(K.F[i-1]),s2=espejo(f),d=v.x+s1.x1*v.w,z=p.x+s2.x0*p.w,m=lim((d+z)/2,a-ov*.7,a+ov*.7),t=lim((z-d)/2+W*.05,W*.06,ov),q=Math.hypot(H,inc),g=y.createLinearGradient(m-t*H/q,H/2-t*inc/q,m+t*H/q,H/2+t*inc/q);
          for(let k=0;k<=10;k++)g.addColorStop(k/10,`rgba(0,0,0,${suave(k/10)})`);y.fillStyle=g;y.fillRect(0,0,W,H);
          if(K.F[i-1].masc){y.globalCompositeOperation="destination-out";pon(y,K.F[i-1],K.F[i-1].masc,v)}
          if(f.masc){y.globalCompositeOperation="source-over";pon(y,f,f.masc,p)}
          y.globalCompositeOperation="source-in"}
        pon(y,f,K.img(i),p);x.drawImage(c,0,0)});
      vineta(K,.34)}},
  mitades:{t:"Mitad y mitad",d:"Dos motos en la misma posición, cortadas por el centro",n:[2,2],linea:1,ini:"no",
    f(K){const{W,H,x}=K,q=K.F.map(f=>{const s=espejo(f),c=(s.x0+s.x1)/2;return{s,c,sh:(s.y1-s.y0)*f.h,min:Math.max(H/f.h,W/2/(c*f.w),W/2/((1-c)*f.w))}}),T=Math.max(H*.8,...q.map(a=>a.min*a.sh));
      K.F.forEach((f,i)=>{const a=q[i],z=Math.max(a.min,Math.min(T,a.min*a.sh*1.7)/a.sh)*(K.aj[i]?.z||1),w=f.w*z,h=f.h*z,P=rect(i?W/2:0,0,W/2,H),p={w,h,x:lim(W/2-a.c*w+(K.aj[i]?.x||0)*W,i?W-w:W/2-w,i?W/2:0),y:lim(H*.52-(a.s.y0+a.s.y1)/2*h+(K.aj[i]?.y||0)*H,H-h,0)};
        const an=(a.s.x1-a.s.x0)*w/((a.s.y1-a.s.y0)*h);K.zonas.push({i,P});K.ve.push(an<1?1:.45); // de frente queda perfecto; de lado, menos
        x.save();traza(x,P);x.clip();pon(x,f,K.img(i),p);x.restore()});
      if(K.g){x.fillStyle=K.color;x.fillRect(W/2-K.g/2,0,K.g,H)}}},
  cortes:{t:"Cortes diagonales",d:"Con movimiento. Sirve de 2 a 6 fotos",n:[2,6],linea:1,ini:"blanca",f(K){cortes(K,FILAS[K.F.length],K.F.map((_,i)=>i))}},
  grande:{t:"Una grande",d:"La primera manda y las otras la acompañan",n:[3,6],linea:1,ini:"blanca",
    f(K){const{W,H}=K,g=K.g,n=K.F.length,a=(W-g)*(n===3?.62:.655),der=n===3?2:n===4?3:n===5?2:3,ab=n>=5?2:0,hh=ab?(H-g)*.645:H;
      celda(K,0,rect(0,0,a,hh));let i=1;for(let j=0;j<der;j++){const h=(H-g*(der-1))/der;celda(K,i++,rect(a+g,j*(h+g),W-a-g,h))}
      for(let j=0;j<ab;j++){const w=(a-g*(ab-1))/ab;celda(K,i++,rect(j*(w+g),hh+g,w,H-hh-g))}}},
  paneles:{t:"Paneles",d:"Franjas verticales, tipo tríptico",n:[2,4],linea:1,ini:"oscura",f(K){const{W,H}=K,n=K.F.length,g=K.g,w=(W-g*(n-1))/n;K.F.forEach((_,i)=>celda(K,i,rect(i*(w+g),0,w,H)))}}
};
const COL={blanca:"#ffffff",oscura:"#141414",no:"#141414"};
/* Dibuja y devuelve el lienzo, dónde quedó cada foto y qué tan completas se ven. */
function pintar(id,F,op,W,H){
  const D=DIS[id],c=lienzo(W,H),x=c.getContext("2d"),lin=D.linea?op.linea||D.ini:"no",M=meta(F),K={W,H,x,F,op,M,aj:op.aj||{},zonas:[],ve:[],g:lin==="no"?0:Math.max(2,W*.0056),color:COL[lin],img:i=>revelar(F[i],op.color,M)};
  x.fillStyle=K.color;x.fillRect(0,0,W,H);D.f(K);c.zonas=K.zonas;c.visto=K.ve.length?K.ve.reduce((a,b)=>a+b,0)/K.ve.length:1;return c;
}
const sirve=(id,n)=>n>=DIS[id].n[0]&&n<=DIS[id].n[1];

/* ---------- dónde está la moto: una red pequeña que corre aquí mismo ---------- */
let red=null;
const guion=u=>new Promise((ok,mal)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=mal;document.head.append(s)});
function cargarRed(){return red??=(async()=>{if(!window.ort)await guion("ia/ort.js");const b=new URL("ia/",location.href).href;ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths={mjs:b+"ort-wasm.js",wasm:b+"ort-wasm.wasm"};return ort.InferenceSession.create(b+"sujeto.onnx")})().catch(e=>{red=null;throw e})}
async function sujeto(f){
  const s=await cargarRed(),N=320,c=lienzo(N,N),x=c.getContext("2d",{willReadFrequently:true});x.drawImage(f.src,0,0,N,N);const d=x.getImageData(0,0,N,N).data,T=new Float32Array(N*N*3);let mx=1;for(let i=0;i<d.length;i++)if(i%4<3&&d[i]>mx)mx=d[i];
  for(let i=0;i<N*N;i++){T[i]=(d[i*4]/mx-.485)/.229;T[i+N*N]=(d[i*4+1]/mx-.456)/.224;T[i+2*N*N]=(d[i*4+2]/mx-.406)/.225}
  const r=await s.run({[s.inputNames[0]]:new ort.Tensor("float32",T,[1,3,N,N])}),m=r[s.outputNames[0]].data;let a=1e9,b=-1e9;for(const v of m){if(v<a)a=v;if(v>b)b=v}
  const X=new Float32Array(N),Y=new Float32Array(N);let t=0;for(let i=0;i<m.length;i++)if((m[i]-a)/(b-a)>.4){X[i%N]++;Y[i/N|0]++;t++}
  if(t<N*N*.015||t>N*N*.93)return null;const borde=(V,mn)=>{let i=0,j=N-1;while(i<j&&V[i]<mn)i++;while(j>i&&V[j]<mn)j--;return[i/N,(j+1)/N]},[x0,x1]=borde(X,N*.012),[y0,y1]=borde(Y,N*.012);
  if(x1-x0<=.05||y1-y0<=.05)return null;
  const k=x.createImageData(N,N);for(let i=0;i<m.length;i++)k.data[i*4+3]=255*suave(lim(((m[i]-a)/(b-a)-.2)/.6,0,1));x.putImageData(k,0,0);f.masc=c;
  return{x0,x1,y0,y1};
}
return{DIS,leer,preparar,pintar,sirve,sujeto,cargarRed,lienzo};
})();

/* =================== la pantalla =================== */
const BT={nota:["Nota web",1500,1000],ancha:["Panorámica",1600,900],franja:["Cabecera",1920,640]};
let bF=[],bSel=null,bPed=false,bFoto=0,bAviso="",bOp={tam:"nota",color:"unida",fondo:"oscuro",linea:{},aj:{}};
document.head.insertAdjacentHTML("beforeend",`<style>
.bfs{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}.bf{position:relative;width:132px;border:1px solid var(--linea);border-radius:12px;overflow:hidden;background:var(--carta)}.bf.sel{border-color:var(--rojo);box-shadow:inset 0 0 0 1px var(--rojo)}
.bf canvas{display:block;width:100%;height:88px;object-fit:cover;background:#222}.bf .bb{display:flex}.bf .bb button{all:unset;box-sizing:border-box;flex:1;cursor:pointer;text-align:center;font-size:15px;font-weight:700;line-height:38px;color:var(--suave)}.bf .bb button:hover{color:var(--tinta);background:var(--papel)}.bf .bb button:focus-visible{outline:2px solid var(--azul);outline-offset:-2px}.bf .bb button[disabled]{opacity:.25;pointer-events:none}
.bf .nn{position:absolute;left:6px;top:6px;min-width:22px;line-height:22px;border-radius:99px;background:rgba(18,17,16,.82);color:#fff;font-size:12px;font-weight:800;text-align:center}
.bgal{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:14px}.bop{all:unset;box-sizing:border-box;cursor:pointer;border:1px solid var(--linea);border-radius:14px;overflow:hidden;background:var(--carta);transition:border-color .15s}.bop:hover,.bop:focus-visible{border-color:var(--tinta)}.bop.sel{border-color:var(--rojo);box-shadow:0 0 0 1px var(--rojo)}
.bop canvas{display:block;width:100%}.bop div{padding:10px 13px 12px}.bop b{display:block;font-size:14px}.bop.falta{border-style:dashed;display:flex;flex-direction:column;justify-content:center;min-height:170px}
.bgran{touch-action:pan-y;cursor:grab;border-radius:12px;overflow:hidden;background:#141414;max-width:960px}.bgran.mov{cursor:grabbing;touch-action:none}.bgran canvas{display:block;width:100%}
.bctl{display:flex;flex-wrap:wrap;gap:14px 22px;margin-top:14px}.bctl label.l{margin:0 0 6px}
</style>`);
const bLinea=()=>bOp.linea[bSel]||Bn.DIS[bSel].ini,bAj=()=>bOp.aj[bSel]??={},bOpc=id=>({color:bOp.color,fondo:bOp.fondo,linea:bOp.linea[id],aj:bOp.aj[id]});
const bListos=()=>bF.length>1&&bF.every(f=>f.corte),bPuede=id=>!Bn.DIS[id].corte||(id==="frente"?!!bF[0].corte:bListos());

function vBanner(){
  const c=$("#v-banner");if(!$("#bnSube"))c.innerHTML=`<div class="carta"><div class="sub" style="margin:0 0 12px">Junta varias fotos en una sola imagen para la web, sin textos ni logos. Sube de 2 a 6 y escoge el diseño que más te guste.</div>
    <label class="subir"><b>Subir fotos</b><span class="sub">También puedes arrastrarlas o pegarlas aquí</span><input id="bnSube" type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Subir fotos" onchange="bnAgregar(this.files);this.value=''"></label><div class="bfs" id="bnFotos"></div><div class="sub" id="bnAviso" aria-live="polite" style="margin-top:10px"></div></div>
    <div class="carta" id="bnGrande" style="margin-top:14px" hidden></div><div id="bnGal" style="margin-top:18px"></div>`;
  bnTodo();
}
async function bnAgregar(fs){
  const l=[...fs].filter(f=>/^image\//.test(f.type)),cabe=6-bF.length;if(!l.length)return toast("Sube fotos JPG, PNG o WebP");if(l.length>cabe)toast("Son máximo 6 fotos");
  bAviso="Preparando las fotos…";bnDecir();
  for(const a of l.slice(0,Math.max(0,cabe))){let f;try{f=await Bn.leer(a)}catch(e){toast("No pude abrir "+(a.name||"esa foto"));continue}
    if(bF.length>5)break;bF.push(f);bnFotos();try{f.s=await Bn.sujeto(f)}catch(e){f.s=null}} // sin la red, la foto va centrada
  bAviso=bF.some(f=>Math.max(f.w,f.h)<900)?"Hay una foto pequeña: en un espacio grande se puede ver borrosa.":"";bOp.aj={};if(!bF.length)return bnTodo();bnTodo();
}
document.addEventListener("paste",e=>{if(vista!=="banner"||!e.clipboardData?.files.length)return;e.preventDefault();bnAgregar(e.clipboardData.files)});
const bnDecir=()=>{const a=$("#bnAviso");if(a)a.textContent=bAviso};
function bnTodo(){if(vista!=="banner"||!$("#bnFotos"))return;bnFotos();bnDecir();bnGaleria();bnGrande()}
function bnFotos(){
  const c=$("#bnFotos");if(!c)return;c.innerHTML=bF.map((f,i)=>`<div class="bf ${bSel&&i===bFoto?"sel":""}"><canvas data-i="${i}"></canvas><span class="nn">${i+1}</span><div class="bb"><button type="button" aria-label="Foto ${i+1}: mover antes" title="Antes" ${i?"":"disabled"} onclick="bnMover(${i},-1)">←</button><button type="button" aria-label="Foto ${i+1}: mover después" title="Después" ${i<bF.length-1?"":"disabled"} onclick="bnMover(${i},1)">→</button><button type="button" aria-label="Foto ${i+1}: voltear" title="Voltear. Ojo: los letreros quedan al revés" onclick="bnVoltear(${i})">⇄</button><button type="button" aria-label="Foto ${i+1}: quitar" title="Quitar" onclick="bnQuitar(${i})">✕</button></div></div>`).join("");
  c.querySelectorAll("canvas").forEach(k=>{const f=bF[k.dataset.i],h=176*f.h/f.w*1.5|0;k.width=264;k.height=Math.min(h,400);const x=k.getContext("2d");if(f.voltea){x.translate(264,0);x.scale(-1,1)}x.drawImage(f.src,0,0,264,264*f.h/f.w)});
}
function bnMover(i,d){[bF[i],bF[i+d]]=[bF[i+d],bF[i]];bOp.aj={};bFoto=i+d;bnTodo()}
function bnVoltear(i){bF[i].voltea=!bF[i].voltea;bOp.aj={};bnTodo()}
function bnQuitar(i){bF.splice(i,1);bOp.aj={};bFoto=0;bnTodo()}
function bnGaleria(){
  const g=$("#bnGal"),n=bF.length;if(!g)return;if(n<2){bSel=null;g.innerHTML=n?`<div class="carta vacio">Falta al menos otra foto.</div>`:"";return}
  const[,W,H]=BT[bOp.tam],op=[],falta=[];for(const id in Bn.DIS)if(Bn.sirve(id,n))bPuede(id)?op.push([id,Bn.pintar(id,bF,bOpc(id),600,600*H/W)]):falta.push(id);
  const peso=([id,c])=>c.visto+(Bn.DIS[id].corte?.12:id==="fusion"?.06:0);op.sort((a,b)=>peso(b)-peso(a)); // primero los que dejan ver las motos completas
  if(!op.some(o=>o[0]===bSel)){bSel=op[0][0];bFoto=0}
  g.innerHTML=`<h2>Diseños con tus fotos</h2><div class="bgal">${op.map(([id])=>`<button type="button" class="bop ${id===bSel?"sel":""}" aria-pressed="${id===bSel}" data-id="${id}" onclick="bnEscoger('${id}')"><div class="lz" style="padding:0"></div><div><b>${Bn.DIS[id].t}</b><span class="sub">${Bn.DIS[id].d}</span></div></button>`).join("")}
    ${falta.length?`<div class="bop falta" style="cursor:default"><div><b>${falta.map(k=>Bn.DIS[k].t).join(" y ")}</b><span class="sub">${falta.length>1?"Estos diseños llevan":"Este diseño lleva"} las motos sin fondo. Tarda unos ${n*12} segundos.</span><button type="button" class="btn sec peq" id="bnCorta" style="margin-top:10px" ${bPed?"disabled":""} onclick="bnCortar()">${bPed?"Quitando el fondo…":"Quitar el fondo"}</button></div></div>`:""}</div>`;
  op.forEach(([id,c])=>g.querySelector(`[data-id="${id}"] .lz`).append(c));
}
function bnEscoger(id){bSel=id;bFoto=0;document.querySelectorAll(".bop[data-id]").forEach(b=>{b.classList.toggle("sel",b.dataset.id===id);b.setAttribute("aria-pressed",b.dataset.id===id)});bnFotos();bnGrande();$("#bnGrande").scrollIntoView({behavior:"smooth",block:"nearest"})}
const bSeg=(t,l,v,f)=>`<div><label class="l">${t}</label><div class="seg">${l.map(([k,n])=>`<button type="button" class="${k===v?"on":""}" aria-pressed="${k===v}" onclick="${f}('${k}')">${n}</button>`).join("")}</div></div>`;
function bnGrande(){
  const c=$("#bnGrande");c.hidden=!bSel;if(!bSel)return;const D=Bn.DIS[bSel];
  c.innerHTML=`<div class="bgran" id="bnLienzo"></div><div class="sub" style="margin-top:8px">Arrastra una foto para acomodarla.</div><div class="bctl">
    ${bSeg("Tamaño",Object.entries(BT).map(([k,[n,w,h]])=>[k,`${n} · ${w}×${h}`]),bOp.tam,"bnTam")}
    ${bSeg("Color",[["unida","Parejo"],["natural","Original"],["cine","Cine"],["bn","Blanco y negro"]],bOp.color,"bnColor")}
    ${D.linea?bSeg("Línea",[["blanca","Blanca"],["oscura","Oscura"],["no","Sin línea"]],bLinea(),"bnLin"):""}${D.fondo?bSeg("Fondo",[["oscuro","Oscuro"],["claro","Claro"],["foto","De la foto 1"]],bOp.fondo,"bnFon"):""}
    <div><label class="l" id="bnZt"></label><div class="seg"><button type="button" aria-label="Alejar la foto" onclick="bnZoom(-.08)">−</button><button type="button" aria-label="Acercar la foto" onclick="bnZoom(.08)">+</button><button type="button" onclick="bnCentrar()">Como estaba</button></div></div></div>
    <div class="fila" style="margin-top:18px"><button type="button" class="btn rojo" id="bnJpg" onclick="bnBajar('jpeg')">Descargar JPG</button><button type="button" class="btn sec" id="bnWebp" onclick="bnBajar('webp')">Descargar WebP (pesa menos)</button></div>`;
  bnDibuja();bnArrastre();
}
let bZonas=[],bCuadro=0;
function bnDibuja(){const c=$("#bnLienzo");if(!c)return;const[,W,H]=BT[bOp.tam],k=Bn.pintar(bSel,bF,bOpc(bSel),1200,1200*H/W);bZonas=k.zonas;c.replaceChildren(k);$("#bnZt").textContent="Acercar la foto "+(bFoto+1)}
const bnLuego=()=>{cancelAnimationFrame(bCuadro);bCuadro=requestAnimationFrame(bnDibuja)};
const bnTam=v=>{bOp.tam=v;bOp.aj={};bnGaleria();bnGrande()},bnColor=v=>{bOp.color=v;bnGaleria();bnGrande()},bnLin=v=>{bOp.linea[bSel]=v;bnGaleria();bnGrande()},bnFon=v=>{bOp.fondo=v;bnGaleria();bnGrande()};
function bnZoom(d){const a=bAj()[bFoto]??={x:0,y:0,z:1};a.z=Math.min(2.5,Math.max(Bn.DIS[bSel].corte&&bF[bFoto].corte?.5:1,+(a.z+d).toFixed(2)));bnDibuja()}
function bnCentrar(){delete bAj()[bFoto];bnDibuja()}
function bnArrastre(){
  const c=$("#bnLienzo");let p=null;
  c.onpointerdown=e=>{if(e.button)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1200,y=(e.clientY-r.top)/r.width*1200,z=[...bZonas].reverse().find(z=>{const k=new Path2D();z.P.forEach(([a,b],i)=>i?k.lineTo(a,b):k.moveTo(a,b));k.closePath();return c.firstChild.getContext("2d").isPointInPath(k,x,y)});if(!z)return;
    if(bFoto!==z.i){bFoto=z.i;bnFotos();$("#bnZt").textContent="Acercar la foto "+(bFoto+1)}
    const a=bAj()[z.i]??={x:0,y:0,z:1},X=z.P.map(q=>q[0]),Y=z.P.map(q=>q[1]),suelta=Bn.DIS[bSel].corte&&(bSel==="parrilla"||z.i===0),ent=suelta||bSel==="mitades";p={a,x:e.clientX,y:e.clientY,ox:a.x,oy:a.y,w:ent?r.width:(Math.max(...X)-Math.min(...X))/1200*r.width,h:ent?r.height:(Math.max(...Y)-Math.min(...Y))/1200*r.width};c.setPointerCapture(e.pointerId);c.classList.add("mov")};
  c.onpointermove=e=>{if(!p)return;const v=t=>Math.min(1.2,Math.max(-1.2,t));p.a.x=v(p.ox+(e.clientX-p.x)/p.w);p.a.y=v(p.oy+(e.clientY-p.y)/p.h);bnLuego()};
  c.onpointerup=c.onpointercancel=()=>{p=null;c.classList.remove("mov")};
}
function bnBajar(t){
  const[,W,H]=BT[bOp.tam];Bn.pintar(bSel,bF,bOpc(bSel),W,H).toBlob(b=>{if(!b)return toast("No se pudo guardar la imagen");const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`banner-${bSel}-${W}x${H}-${new Date().toISOString().slice(0,10)}.${t==="jpeg"?"jpg":"webp"}`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3);toast("Descargada")},"image/"+t,t==="jpeg"?.92:.88);
}
/* El obrero quita el fondo: se le manda cada foto y se espera el recorte. */
async function bnCortar(){
  if(bPed)return;if(!D.obrero.conectado)return toast("El obrero está apagado. Préndelo para quitar el fondo");
  bPed=true;bnGaleria();const F=bF.filter(f=>!f.corte);let mal=0;
  try{
    for(const f of F){const k=Math.min(1,1400/Math.max(f.w,f.h)),c=Bn.lienzo(f.w*k,f.h*k);c.getContext("2d").drawImage(f.src,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.93)),d=new FormData();d.append("marca_id",marcaSel!=="todas"?marcaSel:D.marcas[0].id);d.append("foto",b,"foto.jpg");f.rid=(await api("car_recorte",d)).id}
    const hasta=Date.now()+6e5;let q=[...F];
    while(q.length&&Date.now()<hasta){await new Promise(r=>setTimeout(r,2500));
      for(const f of [...q]){const r=await api("car_recorte_ver&id="+f.rid);if(r.estado==="listo"){const b=await createImageBitmap(await(await fetch("api.php?a=car_recorte_foto&id="+f.rid,{credentials:"same-origin"})).blob()),c=Bn.lienzo(b.width,b.height);c.getContext("2d").drawImage(b,0,0);f.corte=c;q=q.filter(x=>x!==f)}else if(r.estado==="error"){mal++;q=q.filter(x=>x!==f)}}
      bAviso=q.length?`Quitando el fondo: ${F.length-q.length} de ${F.length}`:"";bnDecir()}
    mal+=q.length;bAviso=mal?`En ${mal===1?"una foto":mal+" fotos"} no se pudo separar la moto del fondo. Prueba con otra donde se vea completa.`:"";
  }catch(e){bAviso="No se pudo quitar el fondo. Intenta de nuevo."}
  bPed=false;bnTodo();
}
