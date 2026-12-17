const area=document.getElementById('pantalla');
const estado=document.getElementById('estado');
let completados=0, actual=0, leccion=0, pregunta=0, elegida=null, examen=[], respuestas=[], pares=[];
try { const n=Number(localStorage.getItem('infoquest-progreso')); if(Number.isInteger(n)&&n>=0&&n<=4) completados=n; } catch(e){}
function guardar(){try{localStorage.setItem('infoquest-progreso',String(completados));}catch(e){}}
function mostrar(html){if(window.speechSynthesis) window.speechSynthesis.cancel();area.innerHTML=html;estado.textContent=`Progreso: ${completados}/4 módulos`;area.focus({preventScroll:true});window.scrollTo(0,0);}
function barra(n){return `<div class="bar"><div class="fill" style="width:${n}%"></div></div>`;}
function nav(izq,der){return `<div class="nav">${izq}${der}</div>`;}
function btn(t,f,sec=false){return `<button class="${sec?'secondary':''}" onclick="${f}">${t}</button>`;}
function inicio(){mostrar(`<section class="welcome"><div class="welcome-copy"><p class="eyebrow">PLATAFORMA EDUCATIVA · INFORMÁTICA</p><h1>Explora con <span>InfoQuest</span></h1><h2>Aprende informática paso a paso</h2><p>Descubre el software y el soporte técnico básico mediante lecciones, retos y actividades interactivas.</p>${btn('Comenzar aprendizaje →','menu()')}<div class="welcome-stats"><span>4 módulos</span><span>40 preguntas</span><span>Glosario</span></div></div><div class="welcome-art"><svg viewBox="0 0 300 270" role="img" aria-label="Robot de InfoQuest"><defs><linearGradient id="bot" x2="1" y2="1"><stop stop-color="#62d5ff"/><stop offset="1" stop-color="#2878ff"/></linearGradient></defs><circle cx="150" cy="133" r="112" fill="none" stroke="#62d5ff" opacity=".25" stroke-dasharray="5 8"/><path d="M150 70V43" stroke="#62d5ff" stroke-width="6"/><circle cx="150" cy="37" r="9" fill="#62d5ff"/><rect x="46" y="108" width="20" height="48" rx="8" fill="#2878ff"/><rect x="234" y="108" width="20" height="48" rx="8" fill="#2878ff"/><rect x="62" y="70" width="176" height="132" rx="35" fill="url(#bot)"/><rect x="79" y="88" width="142" height="75" rx="22" fill="#081629"/><circle cx="116" cy="125" r="12" fill="#62d5ff"/><circle cx="184" cy="125" r="12" fill="#62d5ff"/><path d="M128 180q22 15 44 0" fill="none" stroke="#081629" stroke-width="5" stroke-linecap="round"/></svg></div></section>`);}
function menu(){mostrar(`<h1>Ruta de aprendizaje</h1><p>Completa los módulos en orden.</p>${barra(completados*25)}<div class="grid">${modulos.map((m,i)=>`<article class="card"><span class="tag">MÓDULO ${i+1}</span><h2>${m.nombre}</h2><p class="muted">${i<completados?'Completado':i===completados?'Disponible':'Bloqueado'}</p><button ${i>completados?'disabled':''} onclick="abrir(${i})">${i<completados?'Repasar':i===completados?'Entrar':'Bloqueado'}</button></article>`).join('')}</div><p>${btn('Glosario interactivo','glosarioPantalla()',true)}</p>${nav(btn('Inicio','inicio()',true),`<button ${completados<4?'disabled':''} onclick="prepararExamen()">Evaluación final</button>`)}`);}
function abrir(i){if(i>completados)return;actual=i;leccion=0;pregunta=0;elegida=null;mostrarLeccion();}
function mostrarLeccion(){let m=modulos[actual],l=m.lecciones[leccion];mostrar(`<p class="tag">MÓDULO ${actual+1} · LECCIÓN ${leccion+1}/${m.lecciones.length}</p><section class="panel"><h1>${m.nombre}</h1>${barra((leccion+1)/m.lecciones.length*100)}<h2 class="accent">${l[0]}</h2><p>${l[1]}</p>${nav(btn('Anterior',leccion===0?'menu()':'cambiarLeccion(-1)',true),btn(leccion===m.lecciones.length-1?'Siguiente: actividades':'Siguiente','avanzarLeccion()'))}</section>`);}
function cambiarLeccion(d){leccion+=d;mostrarLeccion();}
function avanzarLeccion(){if(leccion<modulos[actual].lecciones.length-1)cambiarLeccion(1);else{pregunta=0;elegida=null;practica();}}
// Distribuir las respuestas correctas entre A, B y C en cada módulo.
// Se mezclan una sola vez al cargar, no al responder cada pregunta.
modulos.forEach(m=>{
  const posiciones=mezclar([0,1,2,0,1,2,0,1,2,Math.floor(Math.random()*3)]);
  m.preguntas=m.preguntas.map((q,i)=>{
    const opciones=q.slice(1,4), correcta=opciones[q[4]];
    const otras=mezclar(opciones.filter((_,j)=>j!==q[4]));
    const pos=posiciones[i]; otras.splice(pos,0,correcta);
    return [q[0],...otras,pos,q[5]];
  });
});
function practica(){let q=modulos[actual].preguntas[pregunta];let correcta=elegida===q[4];mostrar(`<p class="tag">PRÁCTICA · MÓDULO ${actual+1}</p><section class="panel"><h2>Pregunta ${pregunta+1} de 10</h2>${barra(pregunta*10)}<h3>${q[0]}</h3>${q.slice(1,4).map((o,i)=>`<button class="option ${elegida===i?(correcta?'good':'bad'):''}" ${correcta?'disabled':''} onclick="responder(${i})">${String.fromCharCode(65+i)}. ${o}</button>`).join('')}${elegida!==null?`<div class="notice" role="status">${correcta?'Correcto. '+q[5]:'Inténtalo otra vez. Revisa la lección si lo necesitas.'}</div>`:''}${nav(btn('Volver a lecciones','volverLecciones()',true),`<button ${correcta?'':'disabled'} onclick="siguientePregunta()">${pregunta===9?'Terminar módulo':'Siguiente'}</button>`)}</section>`);}
function responder(i){elegida=i;practica();}
function volverLecciones(){leccion=modulos[actual].lecciones.length-1;mostrarLeccion();}
function siguientePregunta(){if(elegida!==modulos[actual].preguntas[pregunta][4])return;if(pregunta<9){pregunta++;elegida=null;practica();}else{completados=Math.max(completados,actual+1);guardar();mostrar(`<section class="panel"><h1 class="accent">¡Felicidades!</h1><h2>Has aprobado el módulo ${actual+1}</h2><p>Completaste las 10 preguntas de ${modulos[actual].nombre}.</p>${completados===4?'<p>¡Felicidades! Has aprobado los cuatro módulos de InfoQuest. Ya puedes realizar la evaluación final.</p>':'<p>El siguiente módulo está desbloqueado.</p>'}${nav(btn('Ver módulos','menu()',true),btn(actual<3?'Siguiente módulo':'Evaluación final',actual<3?`abrir(${actual+1})`:'prepararExamen()'))}</section>`);}}
function mezclar(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function prepararExamen(){if(completados<4)return;examen=modulos.flatMap(m=>mezclar(m.preguntas).slice(0,3)).map(q=>({texto:q[0],op:mezclar(q.slice(1,4).map((t,i)=>({t,ok:i===q[4]})))}));respuestas=[];pregunta=0;mostrar(`<section class="panel"><h1>Evaluación final</h1><p>Son 12 preguntas. No verás las respuestas correctas hasta terminar.</p>${nav(btn('Módulos','menu()',true),btn('Empezar','examenPantalla()'))}</section>`);}
function examenPantalla(){let q=examen[pregunta];mostrar(`<section class="panel"><h2>Evaluación · ${pregunta+1}/${examen.length}</h2>${barra(pregunta/examen.length*100)}<h3>${q.texto}</h3>${q.op.map((o,i)=>`<button class="option" onclick="elegirExamen(${i})">${String.fromCharCode(65+i)}. ${o.t}</button>`).join('')}</section>`);}
function elegirExamen(i){respuestas.push(i);pregunta++;if(pregunta<examen.length)examenPantalla();else resultado();}
function resultado(){let aciertos=examen.filter((q,i)=>q.op[respuestas[i]].ok).length;mostrar(`<section class="panel"><h1>Resultado</h1><p>Aciertos: ${aciertos} de ${examen.length}. Nota: ${(aciertos/examen.length*10).toFixed(1)}/10.</p>${examen.map((q,i)=>`<div class="lesson"><b>${i+1}. ${q.texto}</b><p>Tu respuesta: ${q.op[respuestas[i]].t}<br>Correcta: ${q.op.find(o=>o.ok).t}</p></div>`).join('')}${nav(btn('Repetir evaluación','prepararExamen()',true),btn('Glosario interactivo','glosarioPantalla()'))}</section>`);}
function glosarioPantalla(){pares=mezclar(glosario.map((_,i)=>i));mostrar(`<section class="panel"><h1>Glosario interactivo</h1><p>Relaciona cada término con su definición.</p>${glosario.map((g,i)=>`<div class="match"><label for="p${i}">${g[0]}</label><select id="p${i}"><option value="">Selecciona una definición</option>${pares.map(j=>`<option value="${j}">${glosario[j][1]}</option>`).join('')}</select></div>`).join('')}<div id="feedback" role="status"></div>${nav(btn('Menú','menu()',true),btn('Comprobar','revisarPares()'))}</section>`);}
function revisarPares(){let n=0;glosario.forEach((g,i)=>{let s=document.getElementById('p'+i);if(s.value!==''&&Number(s.value)===i){n++;s.className='good';}else s.className='bad';});const f=document.getElementById('feedback');f.innerHTML=`<p>${n} de ${glosario.length} correctas. ${n===glosario.length?'¡Glosario completado!':'Revisa las marcadas y vuelve a intentar.'}</p>`+(n===glosario.length?btn('Siguiente →','finGlosario()'):'');}
function finGlosario(){mostrar(`<section class="panel"><h1 class="accent">¡Felicidades!</h1><h2>Glosario completado</h2><p>${completados===4?'Has finalizado los cuatro módulos de InfoQuest.':'Has terminado la actividad del glosario. Puedes continuar con los módulos pendientes.'}</p>${nav(btn('Volver al menú','menu()',true),btn('Inicio','inicio()'))}</section>`);}
document.getElementById('inicio').onclick=inicio;inicio();

// Preferencias de accesibilidad independientes del progreso.
const avisoAcc=document.getElementById('avisoAcc');
const ajustesAcc={tamano:'texto-grande',contraste:'alto-contraste'};
function aplicarAcc(){
  Object.entries(ajustesAcc).forEach(([id,clase])=>{
    let activo=false;try{activo=localStorage.getItem('iq-'+id)==='1';}catch(e){}
    document.body.classList.toggle(clase,activo);
    document.getElementById(id).setAttribute('aria-pressed',String(activo));
  });
}
Object.entries(ajustesAcc).forEach(([id,clase])=>{
  document.getElementById(id).onclick=()=>{
    const activo=document.body.classList.toggle(clase);
    document.getElementById(id).setAttribute('aria-pressed',String(activo));
    try{localStorage.setItem('iq-'+id,activo?'1':'0');}catch(e){}
    avisoAcc.textContent=(id==='tamano'?'Texto grande':'Alto contraste')+(activo?' activado.':' desactivado.');
  };
});
document.getElementById('restablecer').onclick=()=>{
  Object.entries(ajustesAcc).forEach(([id,clase])=>{document.body.classList.remove(clase);document.getElementById(id).setAttribute('aria-pressed','false');try{localStorage.removeItem('iq-'+id);}catch(e){}});
  if(window.speechSynthesis)window.speechSynthesis.cancel();avisoAcc.textContent='Ajustes restablecidos.';
};
document.getElementById('leer').onclick=()=>{
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){avisoAcc.textContent='Este navegador no ofrece lectura en voz alta.';return;}
  window.speechSynthesis.cancel();const voz=new SpeechSynthesisUtterance(area.innerText);voz.lang='es-ES';
  voz.onerror=()=>{avisoAcc.textContent='No se pudo iniciar la lectura en este dispositivo.';};
  window.speechSynthesis.speak(voz);avisoAcc.textContent='Lectura solicitada.';
};
document.getElementById('detener').onclick=()=>{if(window.speechSynthesis)window.speechSynthesis.cancel();avisoAcc.textContent='Lectura detenida.';};
aplicarAcc();
