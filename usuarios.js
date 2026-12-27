/* la fábrica. — usuarios: nivel y marcas de cada uno (Ajustes, solo administradores). */
const NIV=[["lector","Solo ver","Ve las piezas y las descarga. No cambia nada."],["revisor","Revisor","Además aprueba, pide cambios y marca lo publicado."],["editor","Editor","Además crea, edita y borra piezas, ideas y guiones."],["admin","Administrador","Todo y en todas las marcas: perfiles, diseños, ajustes y usuarios."]];
/* Botones que se esconden según el nivel. El permiso de verdad está en el servidor (app/permisos.php). */
const SOLO={2:["aprobar(","corregir(","publicado(","edFinal(","edPublicado("],
  3:["guardarGuion(","rerender(","reintentar(","borrarVideo(","grMas(","grArmar(","grMover(","grQuitar(","guionFabrica(","guionCambiar(","guionQuitar(","edBorrar(","edReintentar(","edLibres(","edMover(","edDuplicarLam(","edQuitarLam(","ir('crear')"],4:["abrirMarca("]};
document.head.insertAdjacentHTML("beforeend",`<style>
${Object.entries(SOLO).map(([n,L])=>L.flatMap(f=>[1,2,3].filter(k=>k<n).map(k=>`body[data-nivel="${k}"] [onclick^="${f}"]`)).join(",")+"{display:none!important}").join("\n")}
body[data-nivel="1"] .carta:has(>#fb),body[data-nivel="1"] .carta:has(>.fila>[onclick^="aprobar("]),body[data-nivel="1"] .fila:has(>[onclick^="guionCambiar("]),body[data-nivel="2"] .fila:has(>[onclick^="guionCambiar("]),body:not([data-nivel="4"]) #rPanel{display:none!important}
.usf{display:flex;gap:12px;align-items:center;padding:12px 0;border-top:1px solid var(--linea);flex-wrap:wrap}
.usn{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px}
.usn button{all:unset;box-sizing:border-box;cursor:pointer;border:1px solid var(--linea);border-radius:12px;padding:12px;background:var(--carta)}
.usn button:focus-visible{outline:2px solid var(--rojo);outline-offset:2px}.usn button.on{border-color:var(--rojo);box-shadow:inset 0 0 0 1px var(--rojo)}
</style>`);
let usE=null;
const nomNivel=r=>(NIV.find(n=>n[0]===r)||["","Sin nivel"])[1];
function pintarUsuarios(){
  const c=$("#usCaja");if(!c)return;
  if(usE)return usForm(c);
  c.innerHTML=`<div class="fila"><h2 style="margin:0">Usuarios</h2><button class="btn rojo peq ml" onclick="usAbrir()">Agregar usuario</button></div><div style="margin-top:12px">${(D.usuarios||[]).map(u=>`<div class="usf"><div style="flex:1;min-width:150px;overflow-wrap:anywhere"><b>${esc(u.nombre)}</b>${u.id===D.yo.id?` <span class="tag">Tú</span>`:""}<div class="sub">${esc(u.usuario)}</div></div>
    <span class="tag v">${nomNivel(u.rol)}</span><span class="fila" style="gap:6px">${u.rol==="admin"?`<span class="sub">Todas las marcas</span>`:(u.marcas||[]).map(id=>D.marcas.find(m=>m.id===id)).filter(Boolean).map(m=>`<span class="chip" style="cursor:default">${iconoMarca(m)}${esc(m.nombre)}</span>`).join("")||`<span class="sub">Sin marcas</span>`}</span>
    <button class="btn sec peq" onclick="usAbrir('${u.id}')">Editar</button></div>`).join("")}</div>`;
}
function usAbrir(id){const u=(D.usuarios||[]).find(x=>x.id===id);usE=u?{...u,marcas:[...(u.marcas||[])],pass:""}:{id:"",nombre:"",usuario:"",pass:"",rol:"editor",marcas:[]};pintarUsuarios()}
function usForm(c){
  const u=usE,yo=u.id===D.yo.id;
  c.innerHTML=`<h2>${u.id?"Editar usuario":"Usuario nuevo"}</h2><div class="grid dos" style="gap:0 14px">
    <div><label class="l" for="usNom">Nombre</label><input class="i" id="usNom" value="${esc(u.nombre)}" oninput="usE.nombre=this.value"></div>
    <div><label class="l" for="usUsu">Usuario para entrar</label><input class="i" id="usUsu" autocomplete="off" autocapitalize="none" value="${esc(u.usuario)}" oninput="usE.usuario=this.value"></div>
    <div><label class="l" for="usPas">${u.id?"Contraseña nueva (vacía = no cambia)":"Contraseña (8 o más)"}</label><input class="i" id="usPas" type="text" autocomplete="off" autocapitalize="none" value="${esc(u.pass)}" oninput="usE.pass=this.value"></div></div>
    <label class="l">Nivel</label><div class="usn">${NIV.map(([k,t,d])=>`<button type="button" data-niv="${k}" class="${u.rol===k?"on":""}" aria-pressed="${u.rol===k}" ${yo&&k!=="admin"?"disabled style='opacity:.4;cursor:not-allowed'":""} onclick="usE.rol='${k}';pintarUsuarios()"><b>${t}</b><div class="sub">${d}</div></button>`).join("")}</div>
    ${u.rol==="admin"?"":`<label class="l">Marcas que puede ver</label><div class="fila" id="usMar" style="gap:8px">${D.marcas.map(m=>{const s=u.marcas.includes(m.id);return`<button type="button" class="chip ${s?"activo":""}" aria-pressed="${s}" onclick="usMarca('${m.id}')">${iconoMarca(m)}${esc(m.nombre)}</button>`}).join("")}</div>`}
    <div class="fila" style="margin-top:16px"><button class="btn rojo" id="usGuardar" onclick="usGuardar()">${u.id?"Guardar":"Crear usuario"}</button><button class="btn sec" onclick="usE=null;pintarUsuarios()">Cancelar</button>${u.id&&!yo?`<button class="btn sec ml" style="color:#a31d0e" onclick="usQuitar()">Quitar usuario</button>`:""}</div>`;
}
function usMarca(id){const L=usE.marcas,i=L.indexOf(id);i<0?L.push(id):L.splice(i,1);pintarUsuarios()}
async function usGuardar(){const b=$("#usGuardar");b.disabled=true;try{await api("usuario_guardar",usE)}catch(e){b.disabled=false;return}toast("Usuario guardado");usE=null;D=await api("estado");pintarUsuarios()}
async function usQuitar(){if(!confirm(`¿Quitar a ${usE.nombre}? Deja de poder entrar. Sus piezas se quedan.`))return;await api("usuario_borrar",{id:usE.id});toast("Usuario quitado");usE=null;D=await api("estado");pintarUsuarios()}
