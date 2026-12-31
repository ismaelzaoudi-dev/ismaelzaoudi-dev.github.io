// El vault: puerta con rueda de combinación, pasillo de cajas y caja 42.
import * as T from './three.module.min.js';

const PI = Math.PI, BLUE = 0x020304, LIME = 0x7ddc9b;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const FONT = 'Anybody,"Arial Black",Arial,sans-serif';

export async function start(canvas, state) {
  try { await Promise.race([Promise.all([document.fonts.load('800 100px Anybody'), document.fonts.load('500 25px Mono')]), new Promise(r => setTimeout(r, 1500))]); } catch {}
  const R = new T.WebGLRenderer({ canvas, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;

  const S = new T.Scene();
  S.background = new T.Color(BLUE);
  S.fog = new T.Fog(BLUE, 9, 34);
  const cam = new T.PerspectiveCamera(42, 1, .1, 60);

  /* reflejos: un estudio de paneles luminosos */
  {
    const e = new T.Scene(); e.background = new T.Color(0x141718);
    const panel = (c, k, x, y, z, w, h) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m);
    };
    // franjas nítidas para que el cromo tenga contraste
    panel(0xffffff, 9, -6, 6, 6, 5, 2); panel(0xffffff, 5, 7, 1, 6, 1.2, 9); panel(0xffffff, 3.5, -8, -1, 3, 1, 8);
    panel(0x2c8a58, 1.4, 2, -7, 5, 10, 2.4); panel(0xc8d0d0, .22, 0, 1, 12, 9, 7); panel(0x05073a, 1, -3.5, 1, 9, .8, 9); panel(0x05073a, 1, 5, -2, 9, .7, 9); panel(LIME, 3, 7, -4, 4, 3, 1.4); panel(0x05073a, 1, 0, 9, 1, 9, 3); panel(0xffffff, 3, 0, 4, -9, 10, 1.4);
    const p = new T.PMREMGenerator(R); S.environment = p.fromScene(e, .015).texture; p.dispose();
  }

  const std = (color, metalness, roughness, x = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, ...x });
  const brushed = canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = '#999'; g.fillRect(0, 0, w, w);
    for (let r = 2; r < 512; r += 1.3) {
      const v = 110 + Math.random() * 100 | 0; g.strokeStyle = `rgb(${v},${v},${v})`;
      g.beginPath(); g.arc(512, 512, r, 0, PI * 2); g.stroke();
    }
  });
  brushed.colorSpace = T.NoColorSpace;
  const phys = (color, roughness, x = {}) => new T.MeshPhysicalMaterial({ color, metalness: 1, roughness, ...x });
  const steel = std(0x9aa2a3, 1, .2), dark = std(0x2f3637, 1, .28), bright = std(0xffffff, 1, .06);
  const face = phys(0x6f7778, .5, { roughnessMap: brushed, iridescence: 0, iridescenceIOR: 1.5, iridescenceThicknessRange: [240, 240], clearcoat: .6, clearcoatRoughness: .08 });
  const enamel = std(0x07090a, .35, .38), coral = std(LIME, 0, .4, { emissive: LIME, emissiveIntensity: .8 });
  const mesh = (g, m, x = 0, y = 0, z = 0, parent = S) => {
    const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  };
  const cyl = (r, d, seg = 64) => new T.CylinderGeometry(r, r, d, seg).rotateX(PI / 2);

  /* pared con hueco redondo */
  const sh = new T.Shape(); sh.moveTo(-14, -9); sh.lineTo(14, -9); sh.lineTo(14, 9); sh.lineTo(-14, 9); sh.closePath();
  const hole = new T.Path(); hole.absarc(0, 0, 2.08, 0, PI * 2, true); sh.holes.push(hole);
  mesh(new T.ExtrudeGeometry(sh, { depth: .7, bevelEnabled: false, curveSegments: 80 }), enamel, 0, 0, -.7);
  /* volcado hexadecimal grabado en la pared: son bytes ASCII de verdad, se puede descifrar */
  {
    const bytes = [...'visitante: pide la caja 42. '].map(c => c.charCodeAt(0).toString(16).padStart(2, '0'));
    const hex = canvasTex(1024, 1024, g => {
      g.font = '500 25px Mono,Menlo,Consolas,monospace'; g.fillStyle = '#7ddc9b';
      for (let r = 0; r < 24; r++) {
        g.globalAlpha = .55; g.fillText((r * 16).toString(16).padStart(4, '0'), 10, r * 42.66 + 30);
        for (let c = 0; c < 16; c++) { g.globalAlpha = .25 + Math.random() * .75; g.fillText(bytes[(r * 16 + c) % bytes.length], 108 + c * 57, r * 42.66 + 30); }
      }
    });
    hex.wrapS = hex.wrapT = T.RepeatWrapping; hex.repeat.set(1 / 4.4, 1 / 4.4);
    const o = mesh(new T.ShapeGeometry(sh, 80), new T.MeshBasicMaterial({ map: hex, transparent: true, opacity: .2, depthWrite: false }), 0, 0, .012);
    o.castShadow = o.receiveShadow = false;
  }
  const prof = (pts, m, parent = S) => {
    const o = mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 128).rotateX(PI / 2), m, 0, 0, 0, parent);
    m.side = T.DoubleSide; return o;
  };
  prof([[2.06, -.7], [2.06, .1], [2.12, .2], [2.42, .2], [2.5, .1], [2.5, 0]], steel.clone());
  const inst = (g, m, list, parent = S) => {
    const o = new T.InstancedMesh(g, m, list.length), M = new T.Matrix4();
    list.forEach((f, i) => { f(M); o.setMatrixAt(i, M); });
    o.castShadow = o.receiveShadow = true; o.frustumCulled = false; parent.add(o); return o;
  };
  const ring = (n, r, z) => Array.from({ length: n }, (_, i) => M => M.makeTranslation(Math.cos((i + .5) / n * 2 * PI) * r, Math.sin((i + .5) / n * 2 * PI) * r, z));
  inst(cyl(.055, .08, 6), dark, ring(24, 2.28, .22));

  /* puerta, con bisagra a la derecha */
  const hinge = new T.Group(); hinge.position.set(2.32, 0, .12); S.add(hinge);
  const door = new T.Group(); door.position.set(-2.32, 0, -.12); hinge.add(door);
  prof([[0, .3], [1.5, .3], [1.54, .27], [1.54, .2], [1.62, .2], [1.64, .23], [1.92, .23], [1.97, .18], [2.0, 0], [1.9, 0], [1.9, -.3], [1.78, -.3], [1.78, -.62], [0, -.62]], steel.clone(), door);
  const plate = mesh(new T.CircleGeometry(1.5, 96), face, 0, 0, .302, door); plate.castShadow = false;
  inst(cyl(.045, .06, 24), bright, ring(32, 1.79, .245), door);
  [1.1, -1.1].forEach(y => { mesh(new T.CylinderGeometry(.13, .13, .7, 32), steel, 2.32, y, .16, door); mesh(new T.BoxGeometry(.62, .34, .12), steel, 1.98, y, .27, door); });
  const bolts = Array.from({ length: 16 }, (_, i) => {
    const g = new T.Group(); g.rotation.z = i / 16 * 2 * PI; door.add(g);
    return mesh(new T.CylinderGeometry(.09, .09, .5, 24).rotateZ(PI / 2), bright, 1.85, 0, -.46, g);
  });

  /* aro de luz: se llena hasta 42 de 100 y se completa al abrir */
  class Aro extends T.Curve { getPoint(u, o = new T.Vector3()) { const a = PI / 2 - u * 2 * PI; return o.set(Math.cos(a) * 1.58, Math.sin(a) * 1.58, 0); } }
  const SEG = 300, aroG = new T.TubeGeometry(new Aro(), SEG, .032, 10, false);
  mesh(new T.TorusGeometry(1.58, .026, 12, 200), std(0x05060d, .4, .4), 0, 0, .235, door);
  const aro = mesh(aroG, new T.MeshBasicMaterial({ color: LIME, toneMapped: false }), 0, 0, .25, door); aro.castShadow = aro.receiveShadow = false;

  /* volante de cinco brazos */
  const wheel = new T.Group(); wheel.position.z = .42; door.add(wheel);
  mesh(cyl(.86, .2, 96), steel, 0, 0, 0, wheel);
  for (let i = 0; i < 5; i++) {
    const a = new T.Group(); a.rotation.z = PI / 2 + PI / 5 + i / 5 * 2 * PI; wheel.add(a);
    mesh(new T.CylinderGeometry(.055, .075, .62, 24).rotateZ(-PI / 2), bright, 1.12, 0, .05, a);
    mesh(new T.SphereGeometry(.115, 32, 24), bright, 1.44, 0, .05, a);
  }

  /* rueda de combinación 0-99 */
  const dialTex = canvasTex(2048, 2048, (g, w) => {
    const c = w / 2; g.fillStyle = '#020304'; g.fillRect(0, 0, w, w); g.translate(c, c);
    for (let n = 0; n < 100; n++) {
      g.save(); g.rotate(n / 100 * 2 * PI);
      const big = n % 10 === 0, hot = n === 42;
      g.fillStyle = hot ? '#7ddc9b' : '#ffffff';
      g.fillRect(hot ? -9 : big ? -6 : -3, -c * .97, hot ? 18 : big ? 12 : 6, c * (big || hot ? .12 : n % 5 ? .06 : .09));
      if (big && n !== 40) { g.font = `600 118px ${FONT}`; g.textAlign = 'center'; g.fillText(n, 0, -c * .72); }
      if (hot) { g.font = `800 150px ${FONT}`; g.textAlign = 'center'; g.fillText(n, 0, -c * .71); }
      g.restore();
    }
  });
  const dial = new T.Group(); dial.position.z = .53; door.add(dial);
  mesh(cyl(.78, .1, 128), steel, 0, 0, 0, dial);
  mesh(new T.CircleGeometry(.76, 96), std(0xffffff, .2, .45, { map: dialTex }), 0, 0, .052, dial);
  mesh(cyl(.46, .16, 96), steel, 0, 0, .1, dial);
  inst(new T.BoxGeometry(.03, .03, .16), bright, Array.from({ length: 60 }, (_, i) => M => M.makeRotationZ(i / 60 * 2 * PI).setPosition(Math.cos(i / 60 * 2 * PI) * .465, Math.sin(i / 60 * 2 * PI) * .465, .1)), dial);
  /* marca fija y visor con el número actual */
  const tri = new T.Shape(); tri.moveTo(-.085, .1); tri.lineTo(.085, .1); tri.lineTo(0, -.06); tri.closePath();
  mesh(new T.ExtrudeGeometry(tri, { depth: .05, bevelEnabled: false }), coral, 0, .87, .53, door);
  const nc = document.createElement('canvas'); nc.width = nc.height = 512; const ng = nc.getContext('2d');
  const nt = new T.CanvasTexture(nc); nt.colorSpace = T.SRGBColorSpace; nt.anisotropy = 8;
  let shown = -1;
  const showNum = n => {
    if (n === shown) return; shown = n;
    ng.fillStyle = '#020304'; ng.fillRect(0, 0, 512, 512);
    ng.fillStyle = '#7ddc9b'; ng.font = `800 290px ${FONT}`; ng.textAlign = 'center'; ng.textBaseline = 'middle';
    ng.fillText(String(n).padStart(2, '0'), 256, 272); nt.needsUpdate = true;
  };
  const numDisc = mesh(new T.CircleGeometry(.4, 64), new T.MeshBasicMaterial({ map: nt, toneMapped: false }), 0, 0, .715, door); numDisc.castShadow = false;

  /* pasillo */
  const W = 2.4, H = 2, Z0 = -1.1, COL = 46, ROW = 8, P = .5;
  mesh(new T.BoxGeometry(W * 2 + 1.2, .1, 26), std(0x060809, .5, .22, { envMap: S.environment, envMapIntensity: .12 }), 0, -H - .05, -13.7);
  mesh(new T.BoxGeometry(W * 2 + 1, .1, 26), std(0x040506, .1, .7), 0, H + .05, -13.7);
  [-1, 1].forEach(s => mesh(new T.BoxGeometry(.1, H * 2, 26), dark, s * (W + .56), 0, -13.7));
  const zOf = c => Z0 - P / 2 - c * P, yOf = r => H - P / 2 - r * P;
  // La caja 42 está en la pared derecha: fila 3, quinta columna desde la izquierda.
  const C42 = 16, R42 = 3, z42 = zOf(C42), y42 = yOf(R42);
  const cells = [];
  for (const s of [-1, 1]) for (let c = 0; c < COL; c++) for (let r = 0; r < ROW; r++)
    if (!(s === 1 && c === C42 && r === R42)) cells.push([s, c, r]);
  const fronts = inst(new T.BoxGeometry(.07, .46, .46), std(0xffffff, .55, .2), cells.map(([s, c, r]) => M => M.makeTranslation(s * W, yOf(r), zOf(c))));
  const col = new T.Color();
  cells.forEach((_, i) => fronts.setColorAt(i, col.setHex(Math.random() < .14 ? 0x2b5a42 : 0x2b3132).multiplyScalar(.7 + Math.random() * .35)));
  fronts.castShadow = false;
  const locks = inst(new T.CylinderGeometry(.035, .035, .05, 16).rotateZ(PI / 2), bright, cells.map(([s, c, r]) => M => M.makeTranslation(s * (W - .05), yOf(r) - .08, zOf(c))));
  locks.castShadow = false;
  // números grabados alrededor de la 42 (1 a 96)
  const nums = canvasTex(1800, 1200, (g) => {
    g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#ffffff';
    for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) if (r * 12 + c !== 41) g.fillText(r * 12 + c + 1, c * 150 + 75, r * 150 + 56);
  });
  const np = mesh(new T.PlaneGeometry(6, 4), new T.MeshBasicMaterial({ map: nums, transparent: true, opacity: .85 }), W - .037, 0, z42 + (5.5 - 5) * P);
  np.rotation.y = -PI / 2; np.castShadow = false;

  /* caja 42 */
  const bx = new T.Group(); bx.position.set(W, y42, z42 - .23); S.add(bx);
  const bTex = canvasTex(256, 256, g => {
    g.fillStyle = '#060a08'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#7ddc9b'; g.lineWidth = 12; g.strokeRect(14, 14, 228, 228); g.fillStyle = '#7ddc9b';
    g.font = `800 150px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('42', 128, 134);
  });
  mesh(new T.BoxGeometry(.07, .46, .46), [std(LIME, .2, .4), std(0xffffff, .1, .4, { map: bTex }), ...Array(4).fill(std(LIME, .2, .4))], 0, 0, .23, bx);
  // interior hondo con la llave dentro
  mesh(new T.BoxGeometry(.5, .46, .46), std(0x05060d, 0, .8, { side: T.BackSide }), W + .24, y42, z42).castShadow = false;
  const llave = new T.Group(); llave.position.set(W + .1, y42 + .01, z42); llave.rotation.set(.5, 0, 0); S.add(llave);
  const oro = std(LIME, .2, .3, { emissive: LIME, emissiveIntensity: .55 });
  mesh(new T.TorusGeometry(.06, .02, 16, 40).rotateY(PI / 2), oro, 0, .09, 0, llave);
  mesh(new T.CylinderGeometry(.017, .017, .24, 16), oro, 0, -.07, 0, llave);
  mesh(new T.BoxGeometry(.02, .026, .065), oro, 0, -.17, .035, llave);
  mesh(new T.BoxGeometry(.02, .026, .05), oro, 0, -.12, .03, llave);
  const boxLight = new T.PointLight(LIME, 0, 5, 1.6); boxLight.position.set(W - .75, y42 - .1, z42); S.add(boxLight);

  /* luces */
  const strip = new T.MeshBasicMaterial({ color: new T.Color(0xdfeee8).multiplyScalar(.55) });
  // dos líneas de luz continuas en el techo y dos en el suelo
  [-1, 1].forEach(s => {
    mesh(new T.BoxGeometry(.07, .04, 23), strip, s * 1.5, H - .03, -12.7).castShadow = false;
    mesh(new T.BoxGeometry(.03, .02, 23), new T.MeshBasicMaterial({ color: 0x3b7552, toneMapped: false }), s * (W - .1), -H + .02, -12.7).castShadow = false; // línea de suelo
  });
  [-3, -9.5, -17].forEach(z => { const l = new T.PointLight(0xeaf5f0, 6, 12, 1.5); l.position.set(0, 1.5, z); S.add(l); });
  const key = new T.DirectionalLight(0xffffff, 2); key.position.set(-5, 6, 8); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 22 }); S.add(key);
  const rim = new T.PointLight(0x3fae74, 9, 10, 1.6); rim.position.set(3.4, -3, 2.6); S.add(rim);

  /* fondo del pasillo: disco con el 42 */
  const endTex = canvasTex(1024, 1024, g => {
    g.fillStyle = '#030504'; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = '#4f9468'; g.lineWidth = 5; [492, 440].forEach(r => { g.beginPath(); g.arc(512, 512, r, 0, PI * 2); g.stroke(); }); g.fillStyle = '#6cc489';
    g.font = `800 520px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('42', 512, 545);
  });
  mesh(new T.BoxGeometry(6, 5, .2), enamel, 0, 0, -24.3);
  mesh(cyl(1.62, .16, 96), steel, 0, 0, -24.15);
  mesh(new T.CircleGeometry(1.45, 96), new T.MeshBasicMaterial({ map: endTex, fog: false, toneMapped: false }), 0, 0, -24.06);

  /* recorrido de cámara: [posición, mirada] por sección */
  const narrowStart = () => innerWidth <= 900;
  const K = [
    [[0, 0, narrowStart() ? 8.3 : 7.3], [0, 0, 0]], [[0, .15, 6.6], [0, 0, -4]], [[0, .1, -1.6], [0, -.1, -14]], [[0, .1, -4.6], [0, -.1, -16]],
    [[-1.55, .15, z42], [W, .15, z42]], [[0, .1, -14.2], [0, 0, -24]], [[0, 0, 8.3], [0, 0, 0]]
  ].map(k => k.map(v => new T.Vector3(...v)));
  const pos = new T.Vector3(), look = new T.Vector3();

  let w = 0, h = 0, narrow = false;
  const size = () => {
    w = innerWidth; h = innerHeight; narrow = w <= 900;
    R.setSize(w, h, false); cam.aspect = w / h;
    // en estrecho se aleja para que la puerta quepa a lo ancho
    cam.fov = narrow ? clamp(42 * Math.max(1, .82 * h / w), 42, 66) : 42;
    dirty = true;
  };
  let dirty = true, cur = state.stage, box = 0, mx = 0, my = 0, cx = 0, cy = 0, last = 0;
  addEventListener('resize', size); size();
  if (!still) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  const born = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const want = still ? Math.round(state.stage) : state.stage, k = still ? 1 : 1 - Math.exp(-dt * 6);
    const intro = still ? 1 : clamp((now - born) / 2600);
    const bw = state.boxOpen ? 1 : 0;
    if (!dirty && intro === 1 && Math.abs(want - cur) < 1e-4 && Math.abs(bw - box) < 1e-3 && Math.abs(mx - cx) + Math.abs(my - cy) < 1e-3) return;
    dirty = intro < 1;
    cur += (want - cur) * k; box += (bw - box) * (still ? 1 : 1 - Math.exp(-dt * 5)); cx += (mx - cx) * k; cy += (my - cy) * k;

    const i = Math.min(5, Math.floor(cur)), f = ease(clamp(cur - i));
    pos.lerpVectors(K[i][0], K[i + 1][0], f); look.lerpVectors(K[i][1], K[i + 1][1], f);
    const side = ease(clamp(cur / .8));
    cam.setViewOffset(w, h, narrow ? 0 : -w * .24 * side, narrow ? h * .2 : h * .1 * (1 - side), w, h);
    cam.position.set(pos.x + cx * .35, pos.y - cy * .25, pos.z); cam.lookAt(look);

    // al salir, la puerta espera a que la cámara haya cruzado
    const back = clamp((cur - 5.62) / .36);
    const unlock = ease(clamp(cur / .4)) * (1 - ease(back));
    const swing = ease(clamp((cur - .3) / .65)) * (1 - ease(clamp((cur - 5.62) / .3)));
    hinge.rotation.y = swing * 1.95;
    wheel.rotation.z = -unlock * PI * .9;
    bolts.forEach(b => { b.position.x = mix(1.85, 1.6, unlock); });
    const n = mix(42 * (1 - Math.pow(1 - intro, 3)), 0, ease(back));
    dial.rotation.z = n / 100 * 2 * PI + (1 - Math.pow(1 - intro, 3) - 1) * 4 * PI;
    showNum(Math.round(n));
    aroG.setDrawRange(0, Math.round(SEG * mix(n / 100, 1, swing)) * 60);
    bx.rotation.y = box * 1.9; boxLight.intensity = box * 2.2;
    R.render(S, cam);
  }
  requestAnimationFrame(frame);
}
