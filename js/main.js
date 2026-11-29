// CONURBANO LEYENDS — interacciones, accesibilidad y conexión preparada para XAMPP
const $ = (selector, contexto = document) => contexto.querySelector(selector);
const $$ = (selector, contexto = document) => [...contexto.querySelectorAll(selector)];
const API_BASE = 'backend'; // En XAMPP: mantener backend/ junto a index.php o ajustar esta ruta.

const barraProgreso = $('#barraProgreso');
window.addEventListener('scroll', () => {
  const recorrido = document.documentElement.scrollHeight - window.innerHeight;
  barraProgreso.style.width = `${recorrido > 0 ? (window.scrollY / recorrido) * 100 : 0}%`;
}, { passive: true });

// Apariciones al desplazarse
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((entrada) => {
    if (entrada.isIntersecting) { entrada.target.classList.add('visible'); observador.unobserve(entrada.target); }
  });
}, { threshold: 0.12 });
$$('.aparece').forEach((elemento, indice) => {
  elemento.style.transitionDelay = `${Math.min(indice % 4, 3) * 65}ms`;
  observador.observe(elemento);
});

// Navegación móvil
const menuMovil = $('#menuMovil');
const navegacion = $('#navegacion');
menuMovil.addEventListener('click', () => {
  const abierto = navegacion.classList.toggle('abierto');
  menuMovil.classList.toggle('activo', abierto);
  menuMovil.setAttribute('aria-expanded', String(abierto));
});
$$('#navegacion a').forEach(enlace => enlace.addEventListener('click', () => {
  navegacion.classList.remove('abierto'); menuMovil.classList.remove('activo'); menuMovil.setAttribute('aria-expanded', 'false');
}));

// Menú de cuenta
const menuCuenta = $('#menuCuenta');
const desplegable = $('#desplegable');
menuCuenta.addEventListener('click', (evento) => {
  evento.stopPropagation(); const abierto = desplegable.classList.toggle('abierto');
  menuCuenta.setAttribute('aria-expanded', String(abierto));
});
document.addEventListener('click', (evento) => {
  if (!evento.target.closest('.menu-cuenta')) { desplegable.classList.remove('abierto'); menuCuenta.setAttribute('aria-expanded', 'false'); }
});

// Modales de acceso y registro
const modalFondo = $('#modalFondo');
const tituloModal = $('#tituloModal');
const estadoCuenta = $('#estadoCuenta');
const formCuenta = $('#formCuenta');
const campoNombreCuenta = $('#campoNombreCuenta');
function abrirModal(tipo) {
  const registro = tipo === 'registro';
  formCuenta.dataset.modo = registro ? 'registro' : 'acceso';
  tituloModal.innerHTML = registro ? 'CREÁ TU<br><em>CUENTA.</em>' : 'BIENVENIDO<br><em>AL COMBATE.</em>';
  campoNombreCuenta.hidden = !registro;
  $('#nombreCuenta').required = registro;
  $('#clave').autocomplete = registro ? 'new-password' : 'current-password';
  $('#enviarCuenta').innerHTML = registro ? 'CREAR CUENTA <span>→</span>' : 'INICIAR SESIÓN <span>→</span>';
  estadoCuenta.textContent = 'La conexión con MySQL se activa al configurar el backend PHP en XAMPP.';
  modalFondo.classList.add('visible'); modalFondo.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-abierto'); setTimeout(() => (registro ? $('#nombreCuenta') : $('#usuario')).focus(), 100);
}
function cerrarModal() {
  modalFondo.classList.remove('visible'); modalFondo.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-abierto');
}
$$('[data-modal]').forEach(boton => boton.addEventListener('click', () => { desplegable.classList.remove('abierto'); abrirModal(boton.dataset.modal); }));
$('#cerrarModal').addEventListener('click', cerrarModal);
modalFondo.addEventListener('click', e => { if (e.target === modalFondo) cerrarModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { cerrarModal(); cerrarVisor(); desplegable.classList.remove('abierto'); } });
formCuenta.addEventListener('submit', async e => {
  e.preventDefault();
  const datos = Object.fromEntries(new FormData(formCuenta).entries());
  datos.accion = formCuenta.dataset.modo;
  const boton = $('#enviarCuenta'); boton.disabled = true;
  try {
    const respuesta = await fetch(`${API_BASE}/auth.php`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(datos) });
    const resultado = await respuesta.json();
    estadoCuenta.textContent = resultado.mensaje || 'No se pudo completar la operación.';
    if (respuesta.ok && resultado.ok) { mostrarAviso(resultado.mensaje || 'Operación completada.'); if (datos.accion === 'registro') formCuenta.reset(); }
  } catch (_) {
    estadoCuenta.textContent = 'Backend todavía no conectado. Para activar cuentas, iniciá Apache y MySQL en XAMPP, importá backend/base_datos.sql y configurá backend/config.php.';
  } finally { boton.disabled = false; }
});

// Visor de escenarios
const visorFondo = $('#visorFondo');
function cerrarVisor() { visorFondo.classList.remove('visible'); visorFondo.setAttribute('aria-hidden', 'true'); }
$$('.escenario').forEach(boton => boton.addEventListener('click', () => {
  $('#visorImagen').src = boton.dataset.imagen; $('#visorImagen').alt = boton.dataset.titulo;
  $('#visorTitulo').textContent = boton.dataset.titulo; $('#visorDescripcion').textContent = boton.dataset.desc;
  visorFondo.classList.add('visible'); visorFondo.setAttribute('aria-hidden', 'false');
}));
$('#cerrarVisor').addEventListener('click', cerrarVisor);
visorFondo.addEventListener('click', e => { if (e.target === visorFondo) cerrarVisor(); });

// Formulario de contacto: guarda reseñas/mensajes en MySQL cuando exista backend.
$('#formContacto').addEventListener('submit', async e => {
  e.preventDefault(); const formulario = e.currentTarget;
  const datos = Object.fromEntries(new FormData(formulario).entries());
  const estado = $('#estadoFormulario'); const boton = formulario.querySelector('button[type="submit"]');
  boton.disabled = true;
  try {
    const respuesta = await fetch(`${API_BASE}/contacto.php`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(datos) });
    const resultado = await respuesta.json();
    estado.textContent = resultado.mensaje || 'No se pudo enviar el mensaje.';
    if (respuesta.ok && resultado.ok) { formulario.reset(); mostrarAviso('¡Mensaje enviado! Gracias por escribirnos.'); }
  } catch (_) {
    estado.textContent = 'El formulario está preparado para MySQL. Activá Apache y MySQL en XAMPP, importá backend/base_datos.sql y configurá backend/config.php para guardar los mensajes.';
    mostrarAviso('Falta configurar la conexión con XAMPP.');
  } finally { boton.disabled = false; }
});

// Volver arriba: desplazamiento suave al inicio real del sitio.
const volverArriba = $('#volverArriba');
volverArriba.addEventListener('click', e => { e.preventDefault(); window.scrollTo({top:0,behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); history.replaceState(null,'', '#inicio'); });

// Sonido arcade sintetizado. Los navegadores exigen un primer gesto del usuario
// antes de iniciar audio; el botón permite activar/desactivar el ambiente.
let audioContext = null, sonidoActivo = false, ambienteTimer = null;
const controlSonido = $('#controlSonido');
function obtenerAudio(){
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioContext) audioContext = new AudioCtx();
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}
function tono(frecuencia, duracion, tipo='square', volumen=.025, inicio=0){
  const ctx=obtenerAudio(); if(!ctx) return;
  const osc=ctx.createOscillator(), gain=ctx.createGain();
  osc.type=tipo; osc.frequency.setValueAtTime(frecuencia,ctx.currentTime+inicio);
  gain.gain.setValueAtTime(.0001,ctx.currentTime+inicio);
  gain.gain.exponentialRampToValueAtTime(volumen,ctx.currentTime+inicio+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+inicio+duracion);
  osc.connect(gain); gain.connect(ctx.destination); osc.start(ctx.currentTime+inicio); osc.stop(ctx.currentTime+inicio+duracion+.03);
}
function golpeArcade(){ if(!sonidoActivo) return; tono(145,.075,'sawtooth',.045); tono(75,.11,'square',.025,.025); }
function secuenciaAmbiente(){ if(!sonidoActivo) return; tono(82,.22,'triangle',.012); tono(123,.12,'square',.008,.28); tono(98,.2,'triangle',.01,.58); }
function iniciarAmbiente(){ if(ambienteTimer) clearInterval(ambienteTimer); secuenciaAmbiente(); ambienteTimer=setInterval(secuenciaAmbiente,1450); }
controlSonido.addEventListener('click',()=>{
  sonidoActivo=!sonidoActivo;
  controlSonido.setAttribute('aria-pressed',String(sonidoActivo));
  controlSonido.setAttribute('aria-label',sonidoActivo?'Desactivar sonido arcade':'Activar sonido arcade');
  controlSonido.querySelector('span').textContent=sonidoActivo?'SONIDO ON':'SONIDO OFF';
  if(sonidoActivo){ obtenerAudio(); iniciarAmbiente(); tono(440,.09,'square',.02); }
  else { if(ambienteTimer) clearInterval(ambienteTimer); ambienteTimer=null; }
});
// Efecto de golpe al pasar el mouse o enfocar controles accionables.
let ultimoGolpe=0;
document.addEventListener('pointerover',e=>{
  if(!sonidoActivo || !e.target.closest('a,button,[role="button"],.personaje,.escenario')) return;
  const ahora=Date.now(); if(ahora-ultimoGolpe<95) return; ultimoGolpe=ahora; golpeArcade();
});
document.addEventListener('focusin',e=>{ if(sonidoActivo && e.target.matches('a,button,input,textarea,select')) golpeArcade(); });

// Avisos breves
let temporizadorAviso;
function mostrarAviso(mensaje){ const aviso=$('#aviso'); aviso.textContent=mensaje; aviso.classList.add('visible'); clearTimeout(temporizadorAviso); temporizadorAviso=setTimeout(()=>aviso.classList.remove('visible'),4200); }

$('#botonDescarga').addEventListener('click',e=>{e.preventDefault();mostrarAviso('La descarga se habilitará cuando se publique el juego.');});
