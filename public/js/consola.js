// Consola del vault. No ejecuta nada: solo lee el contenido de la propia página.
import { state, usuario, prompt, quedan, open, close } from './main.js';
const $ = id => document.getElementById(id);
const caja = $('consola'), salida = $('salida'), entrada = $('entrada');
const historial = []; let pos = 0;

const seccion = id => () => [...document.querySelectorAll(`#${id} .in > *`)]
  .map(e => e.innerText.trim()).filter(Boolean).join('\n\n');
const archivos = {
  'sobre-mi.txt': seccion('que-hago'),
  'experiencia.txt': seccion('experiencia'),
  'formacion.txt': seccion('formacion')
};
const posts = () => [...document.querySelectorAll('.pieza[data-slug]')];

function linea(texto, clase) {
  const p = document.createElement('p');
  p.textContent = texto; if (clase) p.className = clase;
  salida.append(p); salida.scrollTop = salida.scrollHeight;
  return p;
}
const mal = t => linea(t, 'mal');

const ordenes = {
  help: () => linea([
    'whoami          quién eres ahora mismo',
    'ls [research]   ver archivos o investigaciones',
    'cat ARCHIVO     leer un archivo',
    'abrir NOMBRE    ir a una investigación',
    'pedir 42        pedir acceso a la caja 42',
    'exit            cerrar tu sesión o la consola',
    'clear           limpiar la pantalla'
  ].join('\n')),
  whoami: () => linea(usuario()),
  id: () => linea(state.boxOpen ? `uid=0(root) gid=0(root), caduca en ${quedan()} s` : `uid=1042(${usuario()}) gid=1042(visitas)`),
  pwd: () => linea(state.boxOpen ? '/root' : '/vault'),
  ls: a => {
    if (/^(\.\/)?research\/?$/.test(a || '')) return linea(posts().map(p => p.dataset.slug).join('\n') || 'Todavía no hay nada publicado.');
    if (a) return mal(`ls: no se puede acceder a '${a}': no existe`);
    linea([...Object.keys(archivos), 'llave.txt', 'research/'].join('\n'));
  },
  cat: a => {
    if (!a) return mal('cat: falta el nombre del archivo');
    if (a === 'llave.txt') return state.boxOpen
      ? linea(`La respuesta es 42. Esta llave deja de servir en ${quedan()} segundos.`)
      : mal('cat: llave.txt: permiso denegado. Pide la caja 42 con: pedir 42');
    if (archivos[a]) return linea(archivos[a]());
    if (posts().some(p => p.dataset.slug === a.replace(/^research\//, ''))) return ordenes.abrir(a);
    mal(`cat: ${a}: no existe`);
  },
  abrir: a => {
    const p = posts().find(p => p.dataset.slug === (a || '').replace(/^research\//, ''));
    if (!p) return mal('No encuentro esa investigación. Mira cuáles hay con: ls research');
    linea('Abriendo ' + p.dataset.slug); p.click();
  },
  pedir: a => {
    if (a !== '42') return mal('Solo se puede pedir la caja 42: pedir 42');
    if (state.boxOpen) return linea(`Ya la tienes abierta. Quedan ${quedan()} segundos.`);
    $('demo').scrollIntoView();
    open();
    linea('Solicitud aprobada. Eres root durante 42 segundos. Prueba: cat llave.txt');
  },
  sudo: () => state.boxOpen ? linea('Ya eres root. Aprovecha.')
    : mal(`${usuario()} no está en el archivo sudoers. Pide la caja 42 con: pedir 42`),
  exit: () => { if (state.boxOpen) { close(); } else caja.close(); },
  clear: () => salida.replaceChildren()
};
ordenes.ayuda = ordenes.help; ordenes.su = ordenes.sudo; ordenes.salir = ordenes.exit;

function ejecutar(texto) {
  linea(prompt() + ' ' + texto, 'cmd');
  const [orden, ...args] = texto.trim().split(/\s+/);
  if (!orden) return;
  historial.push(texto); pos = historial.length;
  if (Object.hasOwn(ordenes, orden)) ordenes[orden](args[0]);
  else mal(`${orden}: orden no encontrada. Escribe help para ver las que hay.`);
}

$('orden').addEventListener('submit', e => { e.preventDefault(); const v = entrada.value; entrada.value = ''; ejecutar(v); });
entrada.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    pos = Math.min(historial.length, Math.max(0, pos + (e.key === 'ArrowUp' ? -1 : 1)));
    entrada.value = historial[pos] || '';
  } else if (e.key === 'Tab' && entrada.value && !e.shiftKey) {
    const partes = entrada.value.split(' '), fin = partes.pop();
    const lista = partes.length ? [...Object.keys(archivos), 'llave.txt', 'research', ...posts().map(p => p.dataset.slug)] : Object.keys(ordenes);
    const m = lista.filter(x => x.startsWith(fin));
    if (fin && m.length) { e.preventDefault(); entrada.value = [...partes, m[0]].join(' '); }
  }
});

let eraRoot = false;
addEventListener('nivel', () => {
  $('prompt').textContent = prompt();
  if (eraRoot && !state.boxOpen && caja.open) linea('Acceso revocado. Vuelves a ser ' + usuario() + '.', 'mal');
  eraRoot = state.boxOpen;
});
$('level').addEventListener('click', () => {
  if (!salida.childElementCount) linea('Consola del vault. Escribe help para empezar.');
  $('prompt').textContent = prompt();
  caja.showModal(); entrada.focus();
});
$('cerrar').addEventListener('click', () => caja.close());
