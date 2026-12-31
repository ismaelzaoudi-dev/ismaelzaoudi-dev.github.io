// Interfaz: secciones y demo de 42 segundos.
const $ = id => document.getElementById(id);
const sections = [...document.querySelectorAll('main section')];
const levels = ['visitante', 'invitado', 'lectura', 'operador', 'solicitante', 'auditor', 'revocado'];
export const state = { stage: 0, boxOpen: false };

/* --- posición en el recorrido: 0 = portada, 6 = salida --- */
let active = -1;
function readScroll() {
  const y = scrollY, tops = sections.map(s => s.offsetTop);
  const end = document.documentElement.scrollHeight - innerHeight;
  tops[tops.length - 1] = Math.min(tops.at(-1), end);
  let i = tops.findLastIndex(t => t <= y + 1);
  i = Math.max(0, i);
  const next = tops[i + 1];
  state.stage = next ? i + Math.min(1, (y - tops[i]) / (next - tops[i])) : i;
  document.documentElement.style.setProperty('--side', Math.min(1, Math.max(0, state.stage * 1.8 - .5)).toFixed(3));
  const near = Math.round(state.stage);
  if (near !== active) {
    active = near;
    document.querySelectorAll('nav a').forEach(a =>
      a.hash === '#' + sections[near].id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    if (near === sections.length - 1 && timer) close((performance.now() - t0) / 1000, 'Has salido del vault, así que la caja se ha cerrado.');
    showLevel();
  }
}
export const usuario = () => state.boxOpen ? 'root' : levels[Math.max(0, active)];
export const prompt = () => state.boxOpen ? 'root@caja42:~#' : usuario() + '@vault:~$';
export const quedan = () => timer ? Math.ceil(TOTAL - (performance.now() - t0) / 1000) : 0;
function showLevel() {
  $('level').textContent = prompt();
  $('level').classList.toggle('hot', state.boxOpen);
  dispatchEvent(new CustomEvent('nivel'));
}
addEventListener('scroll', readScroll, { passive: true });
addEventListener('resize', readScroll);

/* --- demo de acceso temporal --- */
const TOTAL = 42;
let t0 = 0, timer = 0, done = [];
const steps = [
  [0, () => 'Solicitud aprobada: ' + $('why').value.toLowerCase() + '.'],
  [2, () => 'Contraseña entregada a la sesión, sin enseñártela.'],
  [4, () => 'Sesión abierta y grabándose.'],
  [32, () => 'Quedan 10 segundos.']
];
function log(sec, text) {
  const li = document.createElement('li'), s = document.createElement('span');
  s.textContent = Math.round(sec) + ' s';
  li.append(s, text);
  $('log').append(li);
}
function tick() {
  const el = (performance.now() - t0) / 1000;
  if (el >= TOTAL) return close(TOTAL, 'Se acabó el tiempo. La caja se ha cerrado sola.');
  $('num').textContent = Math.ceil(TOTAL - el);
  $('fill').style.transform = `scaleX(${1 - el / TOTAL})`;
  steps.forEach(([at, text], i) => { if (el >= at && !done[i]) { done[i] = 1; log(at, text()); } });
}
export function open() {
  if (timer) return;
  t0 = performance.now(); done = [];
  $('log').replaceChildren();
  $('why').disabled = true;
  $('go').textContent = 'Cerrar la sesión ahora';
  $('state').textContent = 'Caja abierta. Solo tú, y solo un rato.';
  $('plate').classList.add('live');
  state.boxOpen = true; showLevel();
  timer = setInterval(tick, 100); tick();
}
export function close(at = (performance.now() - t0) / 1000, msg = 'Sesión cerrada desde la consola.') {
  if (!timer) return;
  clearInterval(timer); timer = 0;
  log(at, 'Acceso revocado.');
  log(at, 'Contraseña cambiada: la anterior ya no sirve.');
  $('num').textContent = TOTAL;
  $('fill').style.transform = '';
  $('why').disabled = false;
  $('go').textContent = 'Pedir acceso por 42 segundos';
  $('state').textContent = msg;
  $('plate').classList.remove('live');
  state.boxOpen = false; showLevel();
}
$('go').addEventListener('click', () =>
  timer ? close((performance.now() - t0) / 1000, 'Has cerrado antes de tiempo. Buena costumbre.') : open());

readScroll();

/* --- escena 3D: si falla, la página sigue siendo legible --- */
import('./scene.js').then(m => m.start($('scene'), state)).catch(e => {
  console.warn('Sin escena 3D:', e); $('scene').remove();
});
