// Builds the cardboard box and exports it as box.glb (run by build.mjs in a browser, for its 2D canvas).
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

const H = 0.65, FLAP = 0.014, E = 0.5;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const tex = (c, srgb, jpg) => {
  const t = new T.CanvasTexture(c);
  t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  if (jpg) t.userData.mimeType = 'image/jpeg';
  return t;
};

function kraft() {
  const n = 1024, c = canvas(n, n), g = c.getContext('2d');
  g.fillStyle = '#e2b984'; g.fillRect(0, 0, n, n);
  // draw everything wrapped, so the texture tiles without a seam
  const wrap = (x, y, r, f) => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n])
    if (x + dx > -r && x + dx < n + r && y + dy > -r && y + dy < n + r) f(x + dx, y + dy); };
  for (let i = 0; i < 90; i++) { const r = 60 + rnd() * 140, d = rnd() < .5;
    wrap(rnd() * n, rnd() * n, r, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, r);
      const k = d ? '120,70,20' : '255,225,180'; q.addColorStop(0, `rgba(${k},.016)`); q.addColorStop(1, `rgba(${k},0)`);
      g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
  for (let i = 0; i < 4200; i++) { const a = (rnd() - .5) * 1.1, l = 4 + rnd() * 16, d = rnd() < .55;
    g.strokeStyle = d ? `rgba(110,62,18,${.03 + rnd() * .08})` : `rgba(255,232,196,${.03 + rnd() * .1})`;
    g.lineWidth = .6 + rnd() * .8;
    wrap(rnd() * n, rnd() * n, 20, (x, y) => { g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + l * .5, y + (rnd() - .5) * 4, x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); }); }
  return c;
}
function flutes() { // faint vertical corrugation + paper grain, as a normal map
  const n = 512, c = canvas(n, n), g = c.getContext('2d'), im = g.createImageData(n, n), h = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = Math.sin(x / n * Math.PI * 2 * 32) * .55 + rnd() * .5;
  const at = (x, y) => h[((y + n) % n) * n + (x + n) % n];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (at(x - 1, y) - at(x + 1, y)) * .16, dy = (at(x, y - 1) - at(x, y + 1)) * .16, l = Math.hypot(dx, dy, 1), i = (y * n + x) * 4;
    im.data[i] = (dx / l * .5 + .5) * 255; im.data[i + 1] = (-dy / l * .5 + .5) * 255; im.data[i + 2] = (1 / l * .5 + .5) * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}
function label() {
  const c = canvas(1024, 564), g = c.getContext('2d');
  g.fillStyle = '#fffdf8'; g.fillRect(0, 0, 1024, 564); g.fillStyle = '#25211e';
  let x = 130; const W = [22, 12, 30, 10, 18, 34, 10, 22, 12, 28, 14], S = [16, 22, 14, 18, 26, 14, 18, 14, 22, 16, 18];
  W.forEach((w, i) => { g.fillRect(x, 120, w, i % 3 === 1 ? 292 : 324); x += w + S[i]; });
  g.fillRect(x + 34, 120, 200, 128);
  for (const [y, w] of [[290, 200], [334, 200], [378, 120]]) g.fillRect(x + 34, y, w, 18);
  return c;
}

const kt = tex(kraft(), true, true), nt = tex(flutes(), false, true);
const std = (name, o) => Object.assign(new T.MeshStandardMaterial(o), { name });
const card = std('Cardboard', { map: kt, normalMap: nt, normalScale: new T.Vector2(.35, .35), roughness: .88, metalness: 0, vertexColors: true });
const ink = std('Ink', { color: '#5b3a1c', roughness: .8, metalness: 0 });
const paper = std('Label', { map: tex(label(), true), roughness: .5, metalness: 0, emissive: '#c8d4ff', emissiveIntensity: .05 });
const edge = std('LabelEdge', { color: '#fffdf8', roughness: .6, metalness: 0, emissive: '#c8d4ff', emissiveIntensity: .05 });
const tape = Object.assign(new T.MeshPhysicalMaterial({ color: '#d01d0d', roughness: .5, metalness: 0, clearcoat: .25, clearcoatRoughness: .25 }), { name: 'Tape' });

const box = new T.Group(); box.name = 'Box';
const add = (name, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.name = name; m.position.set(x, y, z); box.add(m); return m; };

// Cardboard panel: UVs projected in world size so the grain never stretches; slightly darker toward the floor.
function panel(name, w, h, d, r, x, y, z) {
  const g = new RoundedBoxGeometry(w, h, d, 3, r), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, c = [];
  for (let i = 0; i < p.count; i += 3) {
    const a = [0, 1, 2].map(k => Math.abs(n.getX(i + k))), b = [0, 1, 2].map(k => Math.abs(n.getY(i + k))), e = [0, 1, 2].map(k => Math.abs(n.getZ(i + k)));
    const s = v => v[0] + v[1] + v[2], ax = s(a), ay = s(b), az = s(e);
    for (let k = i; k < i + 3; k++) {
      const X = p.getX(k) + x, Y = p.getY(k) + y, Z = p.getZ(k) + z;
      if (ay >= ax && ay >= az) uv.setXY(k, X + .13, Z + .37); else if (ax >= az) uv.setXY(k, Z + .71, -Y + .2); else uv.setXY(k, X, -Y);
      const s = .86 + .14 * Math.min(1, Math.max(0, Y / H)); c.push(s, s * .985, s * .965);
    }
  }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return add(name, mergeVertices(g), card, x, y, z);
}
panel('Body', 1, H - 2 * FLAP, 1, .016, 0, H / 2, 0);
const gap = .007, fw = E - gap / 2;
for (const [n, s] of [['Front', 1], ['Back', -1]]) {
  panel(`TopFlap${n}`, 1, FLAP, fw, .004, 0, H - FLAP / 2, s * (fw + gap) / 2);
  panel(`BottomFlap${n}`, 1, FLAP, fw, .003, 0, FLAP / 2, s * (fw + gap) / 2);
}
panel('GlueSeam', .075, H - 2 * FLAP - .02, .006, .0025, .44, H / 2, -E - .001);

// Tape: a strip with real thickness, folded over rounded edges, with a serrated tear at each end.
function strip(name, w, drop) {
  const t = .0035, r = .007, pts = [], arc = 8;
  const top = H, side = E;
  pts.push([-side, top - drop, -1, 0]);
  for (let i = 0; i <= arc; i++) { const a = Math.PI - i / arc * Math.PI / 2; pts.push([-side + r + r * Math.cos(a), top - r + r * Math.sin(a), Math.cos(a), Math.sin(a)]); }
  for (let i = 0; i <= arc; i++) { const a = Math.PI / 2 - i / arc * Math.PI / 2; pts.push([side - r + r * Math.cos(a), top - r + r * Math.sin(a), Math.cos(a), Math.sin(a)]); }
  pts.push([side, top - drop, 1, 0]);
  const teeth = 14, cols = teeth * 2, pos = [], nor = [], idx = [], lift = [t, .0002];
  const vert = (x, y, z, a, b, c) => (pos.push(x, y, z), nor.push(a, b, c), pos.length / 3 - 1);
  const tri = (a, b, c) => idx.push(a, b, c);
  const P = (i, j, l) => { const [x, y, nx, ny] = pts[i], end = i === 0 || i === pts.length - 1;
    return [x + nx * l, y + ny * l - (end && j % 2 ? .009 : 0), (j / cols - .5) * w]; };
  const N = i => [pts[i][2], pts[i][3], 0];
  const rows = pts.map((_, i) => Array.from({ length: cols + 1 }, (_, j) => vert(...P(i, j, lift[0]), ...N(i))));
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < cols; j++) { const a = rows[i][j], b = rows[i][j + 1], c = rows[i + 1][j], d = rows[i + 1][j + 1]; tri(a, b, c); tri(b, d, c); }
  for (const [j, nz] of [[0, -1], [cols, 1]]) for (let i = 0; i < pts.length - 1; i++) {
    const v = [[i, 0], [i, 1], [i + 1, 0], [i + 1, 1]].map(([k, l]) => vert(...P(k, j, lift[l]), 0, 0, nz));
    nz > 0 ? (tri(v[0], v[1], v[2]), tri(v[1], v[3], v[2])) : (tri(v[0], v[2], v[1]), tri(v[1], v[2], v[3])); }
  for (const i of [0, pts.length - 1]) for (let j = 0; j < cols; j++) {
    const v = [[j, 0], [j, 1], [j + 1, 0], [j + 1, 1]].map(([k, l]) => vert(...P(i, k, lift[l]), 0, -1, 0));
    i ? (tri(v[0], v[1], v[2]), tri(v[1], v[3], v[2])) : (tri(v[0], v[2], v[1]), tri(v[1], v[2], v[3])); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return add(name, g, tape);
}
strip('TapeTop', .165, .29);
add('TapeBottom', new T.BoxGeometry(.98, .003, .165), tape, 0, -.0014, 0);

// Shipping label: thin paper stuck on the front-left face.
const lw = .49, lh = .25, lx = -.035, ly = .335;
add('LabelPaper', new RoundedBoxGeometry(lw, lh, .003, 2, .0012), edge, lx, ly, E + .0012);
const lg = new T.PlaneGeometry(lw - .004, lh - .004); { const u = lg.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); }
add('LabelPrint', lg, paper, lx, ly, E + .0032);

// "This way up" arrows, as crisp printed shapes.
function arrows() {
  const out = [], poly = (...p) => out.push(new T.Shape(p.map(([x, y]) => new T.Vector2(x, y))));
  const k = .0065;
  for (const x of [-.052, .052]) {
    poly([x - k, -.045], [x + k, -.045], [x + k, .066], [x - k, .066]);
    for (const s of [-1, 1]) poly([x, .078], [x, .078 - 2.9 * k], [x + s * .036, .078 - .036 - 2.4 * k], [x + s * .043, .078 - .036 - .4 * k]);
  }
  poly([-.105, -.075], [.105, -.075], [.105, -.075 + 2 * k], [-.105, -.075 + 2 * k]);
  return new T.ShapeGeometry(out.map(s => (T.ShapeUtils.isClockWise(s.getPoints()) ? new T.Shape(s.getPoints().reverse()) : s)));
}
const ag = arrows();
ag.scale(.88, .88, 1);
add('ArrowsRight', ag, ink, E + .0012, .285, -.245).rotation.y = Math.PI / 2;
add('ArrowsLeft', ag, ink, -E - .0012, .285, .245).rotation.y = -Math.PI / 2;

const q = [0, 1, 2, 3, 4].flatMap(i => new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), i * Math.PI / 2).toArray());
const spin = new T.AnimationClip('Spin', 5, [new T.QuaternionKeyframeTrack('Box.quaternion', [0, 1.25, 2.5, 3.75, 5], q)]);
const scene = new T.Scene(); scene.name = 'CardboardBox'; scene.add(box);
window.exportBox = async () => {
  const buf = new Uint8Array(await new GLTFExporter().parseAsync(scene, { binary: true, animations: [spin], onlyVisible: true }));
  let s = ''; for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode(...buf.subarray(i, i + 8192)); return btoa(s);
};
