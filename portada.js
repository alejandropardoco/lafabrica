/* la fábrica. — Portada de los reels que arma la fábrica. La dibuja obrero/motor/portadas.py (MARCAS dice cuáles marcas la llevan). */
const CON_PORTADA=["cultura-octano"];
function portadaForm(E,v,ok){
  const m=E.montaje||"";if(!CON_PORTADA.includes(v.marca_id)||conClips(m)||m.startsWith("sm_"))return"";
  const p=E.portada||{},dis=ok?"":"disabled",igual=["frase","suma"].includes(m);
  /* solo se escoge la imagen donde hay varias: narrado y explicado */
  const esc_=["versus","titular"].includes(m)||igual?[]:E.escenas.map((e,i)=>[i+1,e]).filter(([,e])=>m==="explicado"||e.visual?.tipo!=="anim");
  return`<div class="esc"><div class="cab"><span class="tag">Portada</span></div>
    <label class="l" style="margin-top:0" for="poTit">Título</label><input class="i" id="poTit" style="font-weight:700" ${dis} value="${esc(p.titulo||"")}" placeholder="${esc(igual?(E.titulo||"Igual a la frase").replace(/\*/g,""):"Máximo 6 palabras")}" oninput="ponPortada('titulo',this.value)">
    <label class="l" for="poEti">Etiqueta (opcional)</label><input class="i" id="poEti" maxlength="24" ${dis} value="${esc(p.etiqueta||"")}" oninput="ponPortada('etiqueta',this.value)">
    ${esc_.length>1?`<label class="l" for="poEsc">Imagen</label><select class="i" id="poEsc" ${dis} onchange="ponPortada('escena',+this.value)"><option value="0">La que mejor se vea</option>${esc_.map(([n,e])=>`<option value="${n}" ${p.escena===n?"selected":""}>${n}. ${esc(e.parte||"Escena")}</option>`).join("")}</select>`:""}
    <div class="sub" style="margin-top:6px;white-space:normal">${igual?"Si lo dejas vacío, lleva la misma frase del reel. ":""}Encierra entre *asteriscos* lo que va en el color de la marca.</div></div>`}
function ponPortada(k,x){const p={...(edit.guion.portada||{})};if(x)p[k]=x;else delete p[k];if(Object.keys(p).length)edit.guion.portada=p;else delete edit.guion.portada}
