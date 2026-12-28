const T = THREE, $ = s => document.querySelector(s), G = 1.2; // G = aras tanah
let OX = 0; // anjakan zon: setiap level terletak 1000 unit berasingan pada paksi x
const gagal3D = t => { const e = document.createElement('div'); e.id = 'gagal'; e.setAttribute('role', 'alert'); e.textContent = tr(t); document.body.append(e); };
let R; try { R = new T.WebGLRenderer({ canvas: $('#c'), antialias: devicePixelRatio < 2, powerPreference: 'high-performance' }); } catch (e) { gagal3D('Peranti ini tidak dapat memaparkan 3D. Kemas kini pelayar (Chrome, Edge atau Safari), atau cuba peranti lain.'); throw e; }
$('#c').addEventListener('webglcontextlost', e => { e.preventDefault(); gagal3D('Paparan 3D terhenti. Kemajuan awak sudah disimpan. Muat semula halaman.'); });
R.localClippingEnabled = true; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = GRF.dedah;
const S = new T.Scene(), cam = new T.PerspectiveCamera(55, 1, .2, 900);
const HORIZON = 0xf6a877; S.fog = new T.Fog(HORIZON, 90, 420);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- bahan ----------
const L = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
const M = {
  putih: L(0xfff1dc), krim: L(0xe9cfa6), emas: new T.MeshPhongMaterial({ color: 0xf09c0c, specular: 0xffe9a0, shininess: 60, emissive: 0x6b3c00 }),
  kaca: L(0xffb648, { emissive: 0xff9a2e, emissiveIntensity: .95, side: T.DoubleSide }), gelap: L(0x3a2418), kayu: L(0x8a5a36), kayu2: L(0xa8754a),
  rumput: L(0x5f8f3f), daun: L(0x2f7a45, { side: T.DoubleSide }), rimba: L(0x2c6350, { flatShading: true }), batang: L(0x7d6048), batu: L(0xcdb999), jalan: L(0xdcb98c),
  bata: L(0xb0563c), bumbung: L(0xa8432f), biru: L(0x2f7f96), kuning: L(0xf4c542), hijau: L(0x1f7a55), merah: L(0xc4382e), ungu: L(0x7a4a8c), marmar: L(0xf3e8d6), kelabu: L(0x8d8478), pasir: L(0xf0cf94), aspal: L(0x6d6a72), hitam: L(0x1b1a22), jakaranda: L(0x9a6fd0, { flatShading: true }), kacaBiru: new T.MeshPhongMaterial({ color: 0x4d8fa8, specular: 0xffc9a0, shininess: 80, emissive: 0x5a3a20 }), lampu: new T.MeshBasicMaterial({ color: new T.Color(0xffd48a).multiplyScalar(3.2) }), rimbun: L(0x2c6350),
};
// ---------- bina statik: semua bentuk dicantum ikut bahan supaya laju ----------
let bucket; const luar = new Map(), dalam = new Map(); bucket = luar;
const O = new T.Object3D();
function add(g, m, x, y, z, ry = 0, rx = 0, rz = 0, s = 1) {
  O.position.set(x + OX, y, z); O.rotation.set(rx, ry, rz); O.scale.setScalar(s); O.updateMatrix();
  const h = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(O.matrix);
  if (!bucket.has(m)) bucket.set(m, []); bucket.get(m).push(h);
}
// Bahan biasa dicantum menjadi satu bahan berwarna bucu, dan dibahagi ikut petak supaya yang di luar pandangan tidak dilukis.
const WBK = [new T.MeshLambertMaterial({ vertexColors: true }), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })], polos = m => m.isMeshLambertMaterial && !m.map && !m.transparent && !m.alphaTest && !m.emissive.getHex(), PTK = 70, kotak = new T.Box3(), kv = new T.Vector3();
function bake(b) {
  const grp = new T.Group(), petak = new Map();
  for (const [m, gs] of b) if (polos(m)) for (const q of gs) {
    if (m.flatShading) q.computeVertexNormals(); kotak.setFromBufferAttribute(q.attributes.position); const besar = kotak.getSize(kv).x > PTK * 1.5 || kv.z > PTK * 1.5; kotak.getCenter(kv);
    const k = (m.side === T.DoubleSide ? 'd' : 's') + (besar ? '' : Math.round(kv.x / PTK) + ',' + Math.round(kv.z / PTK)); if (!petak.has(k)) petak.set(k, []); petak.get(k).push([q, m.color]);
  }
  for (const [k, gs] of petak) {
    const n = gs.reduce((t, [q]) => t + q.attributes.position.count, 0), p = new Float32Array(n * 3), nr = new Int8Array(n * 4), w = new Uint16Array(n * 4); let i = 0;
    for (const [q, c] of gs) { const a = q.attributes.position.array, e = q.attributes.normal.array, o = q.attributes.ao?.array, r = c.r * 65535, g = c.g * 65535, u = c.b * 65535; p.set(a, i * 3); for (let j = 0; j < a.length / 3; j++, i++) { nr[i * 4] = e[j * 3] * 127; nr[i * 4 + 1] = e[j * 3 + 1] * 127; nr[i * 4 + 2] = e[j * 3 + 2] * 127; const f = o ? o[j] : 1; w[i * 4] = r * f; w[i * 4 + 1] = g * f; w[i * 4 + 2] = u * f; w[i * 4 + 3] = 65535; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nr, 4, true)); g.setAttribute('color', new T.BufferAttribute(w, 4, true)); const me = new T.Mesh(g, WBK[k[0] === 'd' ? 1 : 0]); me.castShadow = me.receiveShadow = true; grp.add(me);
  }
  for (const [m, gs] of b) {
    if (polos(m)) continue;
    const g = new T.BufferGeometry();
    for (const [a, n] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      const out = new Float32Array(gs.reduce((t, q) => t + q.attributes[a].array.length, 0)); let i = 0;
      for (const q of gs) { out.set(q.attributes[a].array, i); i += q.attributes[a].array.length; }
      g.setAttribute(a, new T.BufferAttribute(out, n));
    }
    const me = new T.Mesh(g, m); me.castShadow = m !== M.kaca && m !== M.lampu; me.receiveShadow = true; grp.add(me);
  }
  return grp;
}
const box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n), ball = (r, n = 10) => new T.SphereGeometry(r, n, n);
const B = (m, x, y, z, w, h, d, ry) => add(box(w, h, d), m, x, y + h / 2, z, ry); // y = tapak
const C = (m, x, y, z, a, b, h, n) => add(cyl(a, b, h, n), m, x, y + h / 2, z);
const lathe = (pts, n = 28) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n);
const DOME = lathe([[.9, 0], [1, .12], [1.06, .35], [1.02, .62], [.88, .88], [.64, 1.1], [.36, 1.28], [.14, 1.42], [.05, 1.56], [.03, 1.8], [0, 1.82]]);
function dome(x, y, z, r, m = M.emas) {
  add(DOME, m, x, y, z, 0, 0, 0, r);
  add(new T.TorusGeometry(.13, .035, 6, 14, 4.6), m, x, y + r * 1.95, z, 0, 0, 2.4, r);
}
function arch(w, h) { const s = new T.Shape(), a = w / 2, k = h - w * .75; s.moveTo(-a, 0); s.lineTo(-a, k); s.quadraticCurveTo(-a, h - w * .2, 0, h); s.quadraticCurveTo(a, h - w * .2, a, k); s.lineTo(a, 0); return s; }
const archG = (w, h) => new T.ShapeGeometry(arch(w, h), 8);
function win(x, y, z, w, h, ry = 0) { // tingkap lengkung bercahaya dengan bingkai
  const nx = Math.sin(ry), nz = Math.cos(ry);
  add(archG(w + .5, h + .35), M.krim, x + nx * .04, y - .05, z + nz * .04, ry); add(archG(w, h), M.kaca, x + nx * .08, y, z + nz * .08, ry);
}
const walk = [], solid = [], land = []; // [x0,x1,z0,z1]
const W = (x0, x1, z0, z1) => walk.push([x0 + OX, x1 + OX, z0, z1]);
const K = (x, z, w, d, h = 6) => solid.push([x + OX - w / 2, x + OX + w / 2, z - d / 2, z + d / 2, h]);
function tanah(x0, x1, z0, z1, m = M.rumput, jalan = true) {
  B(m, (x0 + x1) / 2, -1, (z0 + z1) / 2, x1 - x0, G + 1, z1 - z0); (jalan ? walk : land).push([x0 + OX, x1 + OX, z0, z1]);
}
const LAPIK = []; // lantai yang bertindih dinaikkan 2 cm setiap lapis supaya tidak berkelip
function lapik(x0, x1, z0, z1, m = M.jalan, y = .04) {
  const a = x0 + OX, b = x1 + OX; let naik = true;
  while (naik) { naik = false; for (const q of LAPIK) if (q[4] !== m && a < q[1] && b > q[0] && z0 < q[3] && z1 > q[2] && Math.abs(q[5] - y) < .0195) { y = q[5] + .02; naik = true; } }
  LAPIK.push([a, b, z0, z1, m, y]); B(m, (x0 + x1) / 2, G - .2, (z0 + z1) / 2, x1 - x0, .2 + y, z1 - z0);
}
function titi(x0, x1, z0, z1) { // titian kayu
  const w = x1 - x0, d = z1 - z0; W(x0, x1, z0, z1);
  B(M.kayu, (x0 + x1) / 2, G - .3, (z0 + z1) / 2, w, .22, d);
  const along = w > d, n = Math.floor((along ? w : d) / .8);
  for (let i = 0; i < n; i++) { const p = (i + .5) * (along ? w : d) / n; along ? B(M.kayu2, x0 + p, G - .07, (z0 + z1) / 2, .66, .1, d) : B(M.kayu2, (x0 + x1) / 2, G - .07, z0 + p, w, .1, .66); }
  for (let i = 0; i <= n; i += 5) for (const s of [0, 1]) along ? C(M.batang, x0 + i * w / n, -1, s ? z1 : z0, .13, .13, G + 1.9, 6) : C(M.batang, s ? x1 : x0, -1, z0 + i * d / n, .13, .13, G + 1.9, 6);
}
const TIANG = GRF.model('tiang'), KACAT = GRF.model('kacaT'), RIMBUN = GRF.model('rimbun'); // model Blender
function lampu(x, z) { add(TIANG, M.gelap, x, G, z); add(KACAT, M.lampu, x, G, z); }
const DAUN = GRF.model('daun').rotateY(Math.PI);
function kelapa(x, z, s = 1) {
  const a = rnd() * 6.3, h = (5.5 + rnd() * 3) * s; let px = x, pz = z;
  for (let i = 0; i < 6; i++) { px = x + Math.cos(a) * i * i * .035; pz = z + Math.sin(a) * i * i * .035; C(M.batang, px, G + i * h / 6, pz, .15 * s, .19 * s, h / 6 + .05, 7); }
  for (let i = 0; i < 9; i++) add(DAUN, M.daun, px, G + h, pz, i * .7 + a, i % 2 ? .25 : -.15, 0, s);
  for (let i = 0; i < 3; i++) add(ball(.2, 6), M.kayu, px + Math.cos(i * 2) * .25, G + h - .2, pz + Math.sin(i * 2) * .25);
}
function pokok(x, z, s = 1) { C(M.batang, x, G, z, .22 * s, .32 * s, 2.4 * s, 7); for (let i = 0; i < 4; i++) add(RIMBUN, M.rimbun, x + (rnd() - .5) * 2 * s, G + (2.8 + rnd() * 1.6) * s, z + (rnd() - .5) * 2 * s, i * 1.7 + x, 0, 0, s); K(x, z, .7, .7, 2); }
function papan(teks, x, y, z, w, h, ry) { // papan tanda
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const k = c.getContext('2d');
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const f = () => { const b = tx(teks); k.fillStyle = '#0d3b45'; k.fillRect(0, 0, 512, c.height); k.strokeStyle = '#ffc93c'; k.lineWidth = 8; k.strokeRect(10, 10, 492, c.height - 20);
  k.fillStyle = '#fff4dc'; k.textAlign = 'center'; k.textBaseline = 'middle'; teksKanvas(k, [b], 0, 0, 440, Math.min(80, c.height * .66)); k.fillText(b, 256, c.height / 2); t.needsUpdate = true; }; f(); TANDA.add(f);
  const m = new T.Mesh(new T.PlaneGeometry(w, h), L(0xffffff, { map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .35 })); m.position.set(x + OX, y, z); m.rotation.y = ry;
  B(M.gelap, x - Math.sin(ry) * .08, y - h / 2 - .06, z - Math.cos(ry) * .08, w + .12, h + .12, .1, ry); tanda.add(m);
}
let tanda = new T.Group();

// ---------- KAMPONG AYER ----------
titi(-2, 2, 26, 66); titi(-46, 46, 41, 44); titi(-46, 46, 58, 61); titi(-5, 5, 20, 26);
const WARNA = [M.biru, M.kuning, M.hijau, M.krim, M.merah, M.putih, M.ungu];
function rumah(x, z, dep, i) { // dep: arah depan rumah (+1 = menghadap +z)
  const c = WARNA[i % WARNA.length], w = 8.4, d = 7;
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) C(M.batang, x + a * 3.9, -1, z + b * 3.2, .15, .15, G + 1.2, 6);
  B(M.kayu, x, G - .2, z, w + 1, .25, d + 1.2); B(c, x, G, z, w, 3.1, d);
  for (let k = 0; k < 3; k++) B(M.putih, x, G + .9 + k * .95, z, w + .06, .06, d + .06);
  const s = new T.Shape(); s.moveTo(-5.2, 0); s.lineTo(-3.6, 1.1); s.lineTo(0, 3.2); s.lineTo(3.6, 1.1); s.lineTo(5.2, 0); s.lineTo(0, 2.6);
  const g = new T.ExtrudeGeometry(s, { depth: d + 1.8, bevelEnabled: false }); add(g, i % 3 ? M.bumbung : M.hijau, x, G + 2.9, z - d / 2 - .9);
  const t = new T.Shape(); t.moveTo(-4.2, 0); t.lineTo(0, 2.6); t.lineTo(4.2, 0); add(new T.ExtrudeGeometry(t, { depth: d - .1, bevelEnabled: false }), c, x, G + 3.05, z - d / 2 + .05);
  for (const f of [1, -1]) { const zz = z + f * (d / 2 + .06); for (const a of [-2.6, 2.6]) { B(M.putih, x + a, G + 1, zz, 1.7, 1.5, .1); B(M.kaca, x + a, G + 1.12, zz + f * .03, 1.4, 1.26, .1); } }
  B(M.gelap, x, G, z + dep * (d / 2 + .06), 1.4, 2.3, .12);
  B(M.kayu2, x, G - .15, z + dep * (d / 2 + 1.3), 3, .15, 2.4); C(M.merah, x + 2.2, G, z + dep * (d / 2 + .5), .3, .2, .45, 8); add(ball(.42, 7), M.daun, x + 2.2, G + .7, z + dep * (d / 2 + .5));
  K(x, z, w + 1, d + 1, 5);
}
let hi = 0; for (const x of [-40, -28.5, -17, 17, 28.5, 40]) { rumah(x, 35, 1, hi++); rumah(x, 51, -1, hi += 2); rumah(x, 67, -1, hi++); }
rumah(-7.6, 51, 1, 1); rumah(8, 67, -1, 3); rumah(-8, 67, -1, 5);
for (const z of [28, 38, 47, 56]) { lampu(-1.8, z); lampu(1.8, z); } for (const x of [-34, -22, -11, 11, 22, 34]) { lampu(x, 41.2); lampu(x, 60.8); }
papan('Kampong Ayer', 0, G + 4, 27, 5, 1.1, 0); papan('Kampong Ayer', 0, G + 4, 26.7, 5, 1.1, Math.PI); C(M.gelap, -2.3, G, 26.85, .1, .1, 4.4, 6); C(M.gelap, 2.3, G, 26.85, .1, .1, 4.4, 6);

// ---------- TEBING BANDAR ----------
tanah(-72, 72, -46, -14); tanah(-72, -44, -112, -46); tanah(44, 72, -112, -46); tanah(-26, 26, -112, -62);
B(M.batu, 0, -1, -13.8, 144, G + 1.25, .8); titi(-3, 3, -14, -6);
lapik(-72, 72, -19, -14, M.batu); lapik(-4, 4, -46, -19, M.batu); lapik(4, 66, -33, -27, M.batu); lapik(-24, 4, -44, -40, M.batu);
tanah(-4, 4, -62, -46, M.marmar); for (const s of [-1, 1]) { B(M.putih, s * 3.8, G, -54, .35, .9, 16); K(s * 3.9, -54, .4, 16, 1); }
for (let x = -66; x <= 66; x += 12) if (Math.abs(x) > 4) { lampu(x, -15.5); if (x > -20 && x < 20) kelapa(x + 5, -21); }
for (const z of [-24, -36]) { lampu(-4.6, z); lampu(4.6, z); }
for (const [x, z] of [[56, -52], [62, -70], [52, -88], [64, -100], [-14, -30]]) pokok(x, z, 1 + rnd() * .5);
for (const [x, z] of [[47, -50], [47, -64], [47, -78]]) kelapa(x, z, 1.1);

// ---------- MASJID OMAR 'ALI SAIFUDDIEN ----------
const menara = (x, z, r, h, y = G, tingkat = 3) => { C(M.marmar, x, y, z, r * .82, r, h, 12); for (let i = 1; i <= tingkat; i++) { const yy = y + h * i / tingkat; C(M.putih, x, yy - .5, z, r * 1.35, r * .95, .5, 12); C(M.krim, x, yy, z, r * 1.35, r * 1.35, .16, 12); } C(M.marmar, x, y + h, z, r * .6, r * .66, r * 2, 10); dome(x, y + h + r * 2, z, r * .78); };
lapik(-26, 26, -112, -62, M.marmar); {
  const z = -88; B(M.krim, 0, G, z, 40, .5, 32); B(M.marmar, 0, G, z, 34, 9, 28); B(M.putih, 0, G + 8.8, z, 35.4, .7, 29.4); B(M.krim, 0, G + 8.3, z, 34.8, .5, 28.8);
  for (let x = -16.5; x <= 16.5; x += 1.5) for (const s of [-1, 1]) add(new T.ConeGeometry(.35, .9, 4), M.putih, x, G + 9.9, z + s * 14.4);
  B(M.marmar, 0, G + 9, z, 21, 3.6, 21); B(M.putih, 0, G + 12.4, z, 22, .5, 22);
  C(M.marmar, 0, G + 12.8, z, 8.4, 8.8, 4, 24); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; win(Math.sin(a) * 8.6, G + 13.3, z + Math.cos(a) * 8.6, 1.5, 2.8, a); }
  C(M.putih, 0, G + 16.6, z, 9.1, 8.8, .6, 24); dome(0, G + 17.1, z, 8.6);
  for (const a of [-13, -9.2, 9.2, 13]) win(a, G + .8, z + 14, 2.4, 6); for (const s of [-1, 1]) for (let k = -10; k <= 10; k += 4) win(s * 17, G + .8, z + k, 2.4, 6, s * Math.PI / 2);
  B(M.marmar, 0, G, z + 16, 13, 10.4, 5); B(M.putih, 0, G + 10.2, z + 16, 14, .6, 6); win(0, G, z + 18.52, 5.4, 8.2); for (const s of [-1, 1]) { win(s * 4.6, G + .8, z + 18.52, 1.6, 5.4); menara(s * 6.4, z + 18.2, .7, 11.5, G, 2); }
  add(archG(3.6, 6), M.kayu, 0, G, z + 18.72); B(M.emas, 0, G, z + 18.75, .08, 5.6, .06); for (const s of [-1, 1]) add(new T.TorusGeometry(.2, .05, 6, 12), M.emas, s * .4, G + 2, z + 18.8); dome(0, G + 10.8, z + 16, 2.2);
  for (const s of [-1, 1]) for (const t of [-1, 1]) menara(s * 17, z + t * 14, 1.1, 13, G, 2);
  for (const s of [-1, 1]) for (const t of [-1, 1]) { C(M.marmar, s * 9.4, G + 12.8, z + t * 9.4, 1.3, 1.3, 1.6); dome(s * 9.4, G + 14.4, z + t * 9.4, 1.4); }
  K(0, z, 36, 30, 20); K(0, z + 16, 14, 5.4, 11); menara(22, -76, 2.3, 34, G, 4); K(22, -76, 5, 5, 40);
  B(M.kaca, 22, G + 33, -76, 3.2, 1.4, 3.2);
}
for (const s of [-1, 1]) for (const z of [-64, -68]) kelapa(s * 11, z, .8);

// ---------- BAHTERA MAHLIGAI ----------
tanah(-21, -19, -51.5, -46, M.marmar); W(-35, -17, -56.6, -51.4); {
  const x = -26, z = -54, s = new T.Shape(); s.moveTo(-14.5, 5.4); s.quadraticCurveTo(-11.5, 1.2, -8, G); s.lineTo(8, G); s.quadraticCurveTo(11.5, 1.2, 14.5, 5.4); s.quadraticCurveTo(12.6, -.6, 8, -1); s.lineTo(-8, -1); s.quadraticCurveTo(-12.6, -.6, -14.5, 5.4);
  add(new T.ExtrudeGeometry(s, { depth: 5.6, bevelEnabled: false, curveSegments: 10 }), M.marmar, x, 0, z - 2.8);
  add(new T.ExtrudeGeometry(s, { depth: 5.9, bevelEnabled: false, curveSegments: 10 }), M.emas, x, -1.3, z - 2.95);
  for (const e of [-1, 1]) add(new T.TorusGeometry(1, .22, 8, 16, 4.4), M.emas, x + e * 14.3, 6, z, e > 0 ? 0 : Math.PI, 0, -1);
  B(M.krim, x - 3, G, z, 7, .3, 4.6); for (const a of [-1, 0, 1]) for (const b of [-1, 1]) C(M.putih, x - 3 + a * 3, G, z + b * 2, .16, .2, 3.4, 8);
  for (let i = 0; i < 3; i++) add(cyl(1.7 - i * .55, 5 - i * 1.4, 1.1, 4), i % 2 ? M.putih : M.emas, x - 3, G + 3.9 + i * 1.1, z, Math.PI / 4); dome(x - 3, G + 7, z, .7);
  K(x - 3, z, 7, 4.6, 6); lampu(-33.6, -52); lampu(-18, -56);
}

// ---------- TAMU ----------
papan('Tamu', 9.5, G + 4.6, -30, 5, 1.2, -Math.PI / 2); C(M.gelap, 9.6, G, -33, .12, .14, 5.4, 6); C(M.gelap, 9.6, G, -27, .12, .14, 5.4, 6); B(M.gelap, 9.6, G + 5.3, -30, .16, .16, 6.2);
const GERAI = ['Kuih', 'Kurma', 'Buah', 'Kain Tenunan', 'Minyak Wangi', 'Kitab', 'Anyaman', 'Songkok'];
GERAI.forEach((n, i) => {
  const f = i < 4 ? 1 : -1, x = 17 + (i % 4) * 11.5, z = f > 0 ? -37 : -23, c = [M.kuning, M.hijau, M.merah, M.biru][i % 4];
  for (const a of [-3.6, 3.6]) for (const b of [-2, 2]) C(M.kayu, x + a, G, z + b, .11, .11, b * f > 0 ? 3.1 : 3.9, 6);
  for (let k = 0; k < 8; k++) add(box(1, .08, 5.4), k % 2 ? M.putih : c, x - 3.5 + k, G + 3.55, z + f * .3, 0, f * .19);
  B(M.kayu2, x, G, z + f * 1.6, 7, 1, 1.3); B(c, x, G + .1, z + f * 2.27, 6.6, .75, .05); papan(n, x, G + 3.42, z + f * 3.12, 3.4, .72, f > 0 ? 0 : Math.PI);
  for (let k = 0; k < 5; k++) { const bx = x - 2.6 + k * 1.3, bz = z + f * 1.6;
    if (n === 'Kain Tenunan' || n === 'Kitab') for (let q = 0; q < 3; q++) B(WARNA[(k + q * 2) % 7], bx, G + 1 + q * .16, bz, .9, .15, .7, q * .1);
    else if (n === 'Songkok') C(k % 2 ? M.gelap : M.ungu, bx, G + 1, bz, .3, .34, .38, 14);
    else if (n === 'Minyak Wangi') for (let q = 0; q < 3; q++) { C([M.kaca, M.ungu, M.biru][q], bx + q * .28 - .28, G + 1, bz, .1, .13, .34, 8); add(ball(.07, 6), M.emas, bx + q * .28 - .28, G + 1.4, bz); }
    else { C(M.krim, bx, G + 1, bz, .52, .36, .3, 12); if (n !== 'Anyaman') for (let q = 0; q < 6; q++) add(ball(.2, 7), [{ Kuih: M.hijau, Kurma: M.gelap, Buah: M.merah }[n], { Kuih: M.putih, Kurma: M.kayu, Buah: M.kuning }[n]][(q + k) % 2], bx + Math.cos(q) * .24, G + 1.38, bz + Math.sin(q) * .24); } }
  add(ball(.18, 8), M.lampu, x, G + 3.1, z + f * 1.6); K(x, z + f * .4, 7.6, 4.6, 4);
});

// ---------- KOTA BATU ----------
tanah(98, 162, -64, -12); titi(112, 118, -12, -5); lapik(113.5, 116.5, -30, -12, M.batu); lapik(108, 152, -33, -29, M.batu);
papan('Kota Batu', 115, G + 3.6, -13, 4.4, 1, 0); C(M.gelap, 112.9, G, -13.1, .1, .1, 4.1, 6); C(M.gelap, 117.1, G, -13.1, .1, .1, 4.1, 6);
function makam(x, z, nama, c) { // pavilion makam
  B(M.batu, x, G, z, 13, .4, 10); B(M.marmar, x, G + .4, z, 11.6, .3, 8.6); for (const a of [-1, 0, 1]) for (const b of [-1, 1]) C(M.putih, x + a * 5, G + .6, z + b * 3.6, .26, .32, 4, 10);
  add(cyl(3.6, 8.6, 1.9, 4), c, x, G + 5.5, z, Math.PI / 4); add(cyl(.5, 4, 1.9, 4), c, x, G + 7.4, z, Math.PI / 4); dome(x, G + 8.2, z, .7);
  B(M.kelabu, x, G + .7, z, 5, .5, 1.9); B(M.batu, x, G + 1.2, z, 4.4, .4, 1.4); for (const s of [-1, 1]) { B(M.kelabu, x + s * 2, G + 1.6, z, .25, .9, .8); add(new T.ConeGeometry(.5, .5, 4), M.kelabu, x + s * 2, G + 2.7, z, Math.PI / 4); }
  papan(nama, x, G + 4.3, z + 4.1, 7, .9, 0); K(x, z, 13.4, 10.4, 9);
}
makam(119, -42, 'Makam Sultan Sharif Ali', M.hijau); makam(143, -42, 'Makam Sultan Bolkiah', M.bumbung);
for (const [x, z] of [[103, -22], [106, -50], [131, -54], [157, -52], [156, -24], [142, -21], [128, -20], [102, -36], [118, -58], [150, -59]]) pokok(x, z, 1.2 + rnd() * .6);
for (const x of [100, 107, 124, 135, 148, 159]) kelapa(x, -14.5); for (const x of [111, 131, 151]) lampu(x, -28);

// ---------- JAME' 'ASR ----------
tanah(-174, -96, -84, -12); titi(-138, -132, -12, -5); lapik(-139, -131, -34, -12, M.marmar); lapik(-162, -108, -76, -32, M.batu); {
  const x = -135, z = -56; B(M.krim, x, G, z, 40, .6, 30); B(M.marmar, x, G, z, 35, 8, 25); B(M.biru, x, G + 7, z, 35.2, .8, 25.2); B(M.putih, x, G + 8, z, 36.4, .5, 26.4);
  for (let k = -14; k <= 14; k += 4) if (Math.abs(k) > 3) win(x + k, G + .8, z + 12.5, 2.4, 5.4); for (const s of [-1, 1]) for (let k = -9; k <= 9; k += 4.5) win(x + s * 17.5, G + .8, z + k, 2.4, 5.4, s * Math.PI / 2);
  B(M.marmar, x, G, z + 14, 9, 9.4, 5); B(M.putih, x, G + 9.2, z + 14, 10, .5, 6); win(x, G, z + 16.52, 5, 7.6); add(archG(3.4, 5.6), M.kayu, x, G, z + 16.7); B(M.emas, x, G, z + 16.72, .08, 5.2, .06); dome(x, G + 9.6, z + 14, 2.4);
  C(M.marmar, x, G + 8, z, 7, 7.4, 4.4, 24); C(M.biru, x, G + 11.6, z, 7.15, 7.15, .6, 24); dome(x, G + 12.3, z, 6.8);
  for (const a of [-1, 1]) for (const b of [-1, 0, 1]) { C(M.marmar, x + a * 12, G + 8, z + b * 8, 2.1, 2.1, 1.8, 16); dome(x + a * 12, G + 9.8, z + b * 8, 2.1); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) { menara(x + a * 22, z + b * 17, 1.5, 25, G, 4); C(M.biru, x + a * 22, G + 20, z + b * 17, 1.5, 1.52, 2, 12); K(x + a * 22, z + b * 17, 3.6, 3.6, 30); }
  K(x, z, 37, 27, 14); K(x, z + 14, 10, 5.6, 10);
  for (const s of [-1, 1]) { C(M.putih, x + s * 13, G, -26, 3.6, 3.8, .7, 24); C(M.biru, x + s * 13, G + .5, -26, 3.2, 3.2, .3, 24); C(M.putih, x + s * 13, G, -26, .3, .5, 2, 10); C(M.emas, x + s * 13, G + 2, -26, 1.1, .2, .4, 14); K(x + s * 13, -26, 7.4, 7.4, 1); }
}
for (const x of [-170, -160, -118, -104]) kelapa(x, -17); for (const [x, z] of [[-168, -40], [-169, -60], [-102, -44], [-101, -66], [-104, -26]]) pokok(x, z, 1.5); for (const z of [-16, -22, -30]) { lampu(-139.5, z); lampu(-130.5, z); }

// ---------- sekolah (dipakai oleh semua zon) ----------
function sekolah(x, z, w, nama, atap = M.biru, dep = 12) { // menghadap +z; pos guru, perpustakaan dan surau
  const f = z + 4, bay = Math.round(w / 3.2), st = w / bay, hip = (m, x, y, z, w, h, d) => add(cyl(.42, 1, 1, 4).rotateY(Math.PI / 4).scale(w / 1.414, h, d / 1.414), m, x, y + h / 2, z);
  B(M.putih, x, G, z, w, 8.2, 8); B(atap, x, G + 3.85, z, w + .1, .3, 8.1); hip(atap, x, G + 8.2, z + .8, w + 2.6, 3.4, 13); B(M.marmar, x, G + 3.9, f + 1.1, w, .22, 2.3); B(M.marmar, x, G, f + 1.1, w, .06, 2.3);
  for (let i = 0; i <= bay; i++) C(M.putih, x - w / 2 + i * st, G, f + 2.1, .16, .18, 8.2, 8); for (const y of [4.55, 4.95]) B(atap, x, G + y, f + 2.1, w, .1, .08);
  for (let i = 0; i < bay; i++) for (const l of [0, 4.1]) { const bx = x - w / 2 + (i + .5) * st; if (i % 3 === 1) B(M.kayu, bx, G + l + .05, f, 1.2, 2.5, .12); else { B(M.krim, bx, G + l + .95, f, 2.1, 1.75, .1); B(M.kaca, bx, G + l + 1.1, f + .04, 1.8, 1.45, .1); B(M.krim, bx, G + l + 1.1, f + .08, .08, 1.45, .1); } }
  B(M.marmar, x, G, f + 2, 8.4, 10.4, 4.6); B(M.putih, x, G + 10.2, f + 2, 9.4, .5, 5.6); win(x, G, f + 4.32, 4.8, 8); add(archG(3.2, 5.6), M.kayu, x, G, f + 4.46); B(M.emas, x, G, f + 4.48, .08, 5.2, .06); dome(x, G + 10.6, f + 2, 2.4);
  const sx = w / 2 - 3.6, zc = f + 2.3 + dep / 2; for (const s of [-1, 1]) { const a = x + s * sx; B(M.putih, a, G, zc, 7, 4.6, dep); hip(atap, a, G + 4.6, zc, 8.6, 2.3, dep + 1.6); for (let k = -dep / 2 + 2; k < dep / 2 - 1; k += 3) if (Math.abs(k - dep * .12) > 1.6) win(a - s * 3.5, G + .7, zc + k, 1.5, 3.2, -s * Math.PI / 2); B(M.kayu, a - s * 3.5, G, zc + dep * .12, .14, 2.7, 1.8); win(a, G + .7, zc + dep / 2, 2.6, 3.4); papan(s < 0 ? 'Perpustakaan' : 'Surau', a - s * 3.62, G + 3.75, zc + dep * .12, 3, .62, -s * Math.PI / 2); K(a, zc, 7.4, dep + .4, 6); if (s > 0) { C(M.putih, a, G + 6.4, zc, 1.3, 1.4, 1, 14); dome(a, G + 7.3, zc, 1.4); } }
  K(x, z + 1, w, 10.4, 9); K(x, f + 2, 8.8, 5, 11);
  const gz = f + dep + 6, gw = w / 2 + 1; lapik(x - w / 2 + 7, x + w / 2 - 7, f + 2, gz - 2, M.batu); lapik(x - 3.4, x + 3.4, gz - 2, gz + 3, M.batu);
  for (const s of [-1, 1]) { B(M.putih, x + s * 4.4, G, gz, 1, 4.6, 1); add(new T.ConeGeometry(.85, .9, 4), M.emas, x + s * 4.4, G + 5.05, gz, Math.PI / 4); K(x + s * 4.4, gz, 1.1, 1.1, 5); const fw = gw - 5, fx = x + s * (5 + fw / 2); B(M.putih, fx, G, gz, fw, .5, .3); B(atap, fx, G + 1.25, gz, fw, .1, .1); for (let q = 0; q <= fw; q += 1.1) B(atap, x + s * (5 + q), G + .5, gz, .08, .95, .08); K(fx, gz, fw, .4, 1.5); }
  B(atap, x, G + 4.3, gz, 9.8, .3, .7); papan(nama, x, G + 5.35, gz + .1, 9.4, 1.55, 0); B(M.gelap, x, G + 4.6, gz - .1, 9.5, 1.5, .1);
  for (const s of [-1, 1]) { for (const q of [5, 9]) { const bx = x + s * 5.4; B(M.kayu2, bx, G + .42, f + q + .5, .6, .1, 2.2); for (const e of [-.8, .8]) B(M.gelap, bx, G, f + q + .5 + e, .5, .42, .12); K(bx, f + q + .5, .7, 2.3, .6); } C(M.bumbung, x + s * 5.4, G, f + 5.2, .42, .3, .6, 10); add(ball(.6, 8), M.daun, x + s * 5.4, G + .95, f + 5.2); lampu(x + s * 6.4, gz - 2.4); }
  titikP('Halaman', x, f + 6.4); titikP('Perpustakaan', x - sx + 5, zc + dep * .12, 1.2); titikP('Surau', x + sx - 5, zc + dep * .12, -1.2); halaman(x, f + 3 + dep / 2, w / 2 - 9, gz);
}
// ---------- bahan dan alat untuk sekolah yang dibina mengikut gambar ----------
Object.assign(M, { salji: L(0xf4f3f6), lilak: L(0x8b80b8), atapTan: L(0xcaa765), krimK: L(0xf5e6a6), jalurK: L(0xe6c840), atapKel: L(0x8f979d), firus: L(0x43b5bd, { side: T.DoubleSide }), oren: L(0xc7613a), jubin: L(0xa9492f), batuK: L(0x9a958e), arang: L(0x474d54), kuninglembut: L(0xcfae6c), hijauTua: L(0x2d6a5a), trek: L(0xa3452f), tingkap: new T.MeshPhongMaterial({ color: 0x2f3e4c, specular: 0xffc9a0, shininess: 90, emissive: 0x1c1712 }), tingkapH: new T.MeshPhongMaterial({ color: 0x3d7a70, specular: 0xffd9b0, shininess: 80, emissive: 0x10241f }) });
const jejaring = (warna, n = 1.9) => { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'); k.strokeStyle = '#fff'; k.lineWidth = 9; for (const [x, y] of [[64, 64], [0, 0], [128, 0], [0, 128], [128, 128]]) for (const q of [0, Math.PI / 4]) { k.save(); k.translate(x, y); k.rotate(q); k.strokeRect(-30, -30, 60, 60); k.restore(); } k.strokeRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / n, 1 / n); t.anisotropy = 4; return L(warna, { map: t, alphaTest: .45, side: T.DoubleSide }); };
M.jaring = jejaring(0xffffff); M.jaringH = jejaring(0xb4dcc0, 1.5);
function limas(m, x, y, z, w, h, d) { // bumbung limas, rabung sepanjang sisi yang lebih panjang
  const a = w / 2, b = d / 2, r = Math.max(0, Math.abs(a - b)), p = w >= d ? [[-r, h, 0], [r, h, 0]] : [[0, h, b - a], [0, h, a - b]], A = [-a, 0, b], Bq = [a, 0, b], Cq = [a, 0, -b], D = [-a, 0, -b], [q, s] = p, v = w >= d ? [A, Bq, s, A, s, q, Bq, Cq, s, Cq, D, q, Cq, q, s, D, A, q] : [A, Bq, q, Bq, Cq, s, Bq, s, q, Cq, D, s, D, A, q, D, q, s];
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v.flat()), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(v.length * 2), 2)); g.computeVertexNormals(); add(g, m, x, y, z); B(m, x, y - .22, z, w, .24, d);
}
const segi = (m, x, y, z, ...t) => { const s = new T.Shape(); t.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); add(new T.ShapeGeometry(s), m, x, y, z); };
function tulis(teks, x, y, z, w, h, ry = 0, latar = '#f4f3f6', warna = '#4b4470') { // tulisan pada dinding; teks boleh beberapa baris
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const k = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const lk = () => { const b = (teks.bm ? tx(teks) : tr([].concat(teks).join('|'))).split('|'); if (BH === 'ba' && b.length === 1 && b[0].length > 28 && h / w > .13) { const s = b[0], m = s.length / 2, p = [...s.matchAll(/ /g)].map(x => x.index).sort((x, y) => Math.abs(x - m) - Math.abs(y - m))[0]; b.splice(0, 1, s.slice(0, p), s.slice(p + 1)); } k.clearRect(0, 0, c.width, c.height); if (latar) { k.fillStyle = latar; k.fillRect(0, 0, c.width, c.height); } k.fillStyle = warna; k.textAlign = 'center'; k.textBaseline = 'middle'; teksKanvas(k, b, 0, 0, 960, c.height / b.length * .8); b.forEach((t, i) => k.fillText(t, 512, c.height * (i + .5) / b.length)); t.needsUpdate = true; }; lk(); TANDA.add(lk);
  const m = new T.Mesh(new T.PlaneGeometry(w, h), L(0xffffff, { map: t, transparent: !latar })); m.position.set(x + OX, y, z); m.rotation.y = ry; m.userData.lk = lk; tanda.add(m); return m;
}
const bendera = (x, z, n = 3, j = 2.2) => { for (let i = 0; i < n; i++) { C(M.batuK, x + (i - (n - 1) / 2) * j, G, z, .18, .22, .5, 8); C(M.salji, x + (i - (n - 1) / 2) * j, G, z, .055, .08, 9.5, 8); add(ball(.13, 8), M.emas, x + (i - (n - 1) / 2) * j, G + 9.6, z); } };
function keretaS(x, z, c, ry = 0) { const s = Math.sin(ry), q = Math.cos(ry), p = (m, a, y, b, w, h, d) => add(box(w, h, d), m, x + a * q + b * s, G + y + h / 2, z - a * s + b * q, ry); p(c, 0, .35, 0, 1.75, .62, 4.1); p(M.tingkap, 0, .95, -.15, 1.55, .56, 2.3); p(c, 0, 1.48, -.15, 1.5, .09, 1.9); for (const a of [-.82, .82]) for (const b of [-1.3, 1.3]) add(cyl(.33, .33, .22, 12), M.hitam, x + a * q + b * s, G + .33, z - a * s + b * q, ry, 0, Math.PI / 2); K(x, z, Math.abs(q) > .7 ? 1.9 : 4.2, Math.abs(q) > .7 ? 4.2 : 1.9, 1.4); }
// barisan tingkap gelap dengan bingkai; arah: 0 menghadap +z, 1 menghadap +x, -1 menghadap -x
function deretT(m, x0, x1, y, z, n, h, arah = 0, isi = .8) { const st = (x1 - x0) / n; for (let i = 0; i < n; i++) { const u = x0 + (i + .5) * st, w = st * isi; if (arah) { B(m, z, y, u, .1, h, w); B(M.salji, z + arah * .04, y, u, .08, h, .09); } else { B(m, u, y, z, w, h, .1); B(M.salji, u, y, z + .04, .09, h, .08); } } }
let pos = {}, laman = null; const POS = {}, LAMAN = {}, KAM = {};
const catat1 = id => { POS[id] = pos; LAMAN[id] = laman; pos = {}; laman = null; }, titikP = (n, x, z, r = 0) => pos[n] = [OX + x, z, r], halaman = (x, z, hw, gz) => laman = [OX + x, z, hw, gz], kamera = (id, a, b) => KAM[id] = [[OX + a[0], G + a[1], a[2]], [OX + b[0], G + b[1], b[2]]];
function papanTiang(t, x, z, w = 5) { papan(t, x, G + 5.6, z, w, 1.1, 0); for (const s of [-1, 1]) C(M.gelap, x + s * w * .48, G, z - .12, .1, .1, 6.1, 6); }
function papanKecil(t, x, z, w = 3.4, ry = 0) { papan(t, x, G + 2.5, z, w, .7, ry); const c = Math.cos(ry), s = Math.sin(ry); for (const q of [-1, 1]) C(M.gelap, x + q * w * .46 * c - s * .1, G, z - q * w * .46 * s - c * .1, .06, .06, 2.9, 6); }

// ---------- STA HB, mengikut gambar 1: dewan panjang bermuka lilak, blok empat tingkat, padang dan trek ----------
{
  const f = -46; tanah(-92, -72, -112, -14); tanah(-44, -38, -112, -46); B(M.batu, -82, -1, -13.8, 20, G + 1.25, .8); lapik(-92, -72, -19, -14, M.batu); lapik(-91, -38, -45.5, -31, M.aspal); lapik(-67.5, -60.5, -31, -19, M.aspal, .05);
  const muka = (x, w, h, z) => { // hujung bangunan bersegi lilak dan putih
    const a = w / 2; B(M.salji, x, G + 3, z - .6, w, h, 1.2); const y = G + 3, q = z + .03; segi(M.lilak, x, y, q, [-a, h], [-a, 0], [-a * .42, h * .42]); segi(M.lilak, x, y, q, [a, h], [a * .42, h * .42], [a, 0]); segi(M.lilak, x, y, q, [-a * .42, h * .42], [-a * .1, 0], [a * .42, h * .42], [a * .1, h * .3]); segi(M.lilak, x, y, q, [-a, h], [-a * .3, h * .72], [a * .1, h]); };
  // dewan utama
  B(M.salji, -64, G, -68, 14, 9.4, 44); limas(M.atapTan, -64, G + 9.8, -67.6, 16.4, 3.4, 47); muka(-64, 15.6, 7, f + 1); deretT(M.tingkap, -69.4, -58.6, G + .2, f + .1, 5, 2.6); for (const s of [-1, 1]) { deretT(M.tingkap, -89, -47, G + 5.6, -64 + s * 7.05, 14, 1.8, s); C(M.salji, -64 + s * 7.2, G, f + .6, .3, .3, 3.1, 10); }
  tulis(['Sekolah Tinggi Arab', 'Hassanal Bolkiah'], -64, G + 5.6, f + 1.08, 8.6, 1.7, 0, null); add(cyl(.85, .85, .1, 24), M.hijau, -64, G + 7.9, f + 1.08, 0, Math.PI / 2); add(new T.TorusGeometry(.85, .1, 8, 24), M.emas, -64, G + 7.9, f + 1.12); add(cyl(.42, .42, .12, 5), M.emas, -64, G + 7.9, f + 1.12, 0, Math.PI / 2); K(-64, -67.5, 15.8, 46, 10);
  // blok empat tingkat di kiri
  for (const [x, z, w, d, h] of [[-82, -53.5, 18, 15, 13], [-82, -72, 15, 16, 10]]) { B(M.salji, x, G, z, w, h, d); for (let y = 2.5; y < h - .5; y += 3.15) { B(M.lilak, x, G + y, z, w + .12, 1.05, d + .12); } for (let y = .75; y < h - 1; y += 3.15) { deretT(M.tingkap, x - w / 2 + .6, x + w / 2 - .6, G + y, z + d / 2 + .06, 6, 1.5, 0, .84); deretT(M.tingkap, z - d / 2 + .6, z + d / 2 - .6, G + y, x + w / 2 + .06, 5, 1.5, 1, .84); } limas(M.atapTan, x, G + h + .2, z, w + 2.2, 2.6, d + 2.2); K(x, z, w + .4, d + .4, h); }
  papan('Perpustakaan', -82, G + 3, f + .2, 5, .8, 0); B(M.kayu, -82, G, f + .05, 2, 2.5, .15);
  // laluan bertutup firus dan hijau
  add(new T.CylinderGeometry(1.7, 1.7, 13, 14, 1, true, 0, Math.PI), M.firus, -72.6, G + 2.9, -41, 0, -Math.PI / 2, 0); for (let z = -47; z < -34; z += 3) for (const s of [-1, 1]) C(M.salji, -72.6 + s * 1.5, G, z, .07, .07, 3, 6); 
  // koridor hadapan dan dua sayap di kanan
  B(M.salji, -47.4, G, -45.6, 18.8, 3.4, 3); limas(M.atapTan, -47.4, G + 3.7, -45, 20, 1.2, 5.4); for (let x = -56; x < -38; x += 1.5) B(M.lilak, x, G + .1, -44.06, .5, 3, .08); K(-47.4, -45.5, 19, 3.6, 5);
  for (const x of [-52.4, -42]) { B(M.salji, x, G, -68, 7, 7, 40); limas(M.atapTan, x, G + 7.4, -67, 9, 2.6, 43); muka(x, 7.8, 4.6, f + 2.2); deretT(M.tingkap, -86, -49, G + 4.2, x + 3.56, 12, 1.6, 1); K(x, -67, 8, 43, 8); } for (const z of [-60, -80]) { B(M.salji, -47.2, G, z, 5, 6, 5); limas(M.atapTan, -47.2, G + 6.2, z, 6, 1.4, 6); }
  // pintu gerbang dan pagar
  for (const s of [-1, 1]) { B(M.salji, -64 + s * 4, G, -31, .9, 3.6, .9); K(-64 + s * 4, -31, 1, 1, 4); B(M.firus, -64 + s * 9.4, G + .2, -31, 9.6, 1.2, .16); B(M.salji, -64 + s * 9.4, G, -31, 9.8, .4, .4); K(-64 + s * 9.4, -31, 9.8, .5, 1.5); } limas(M.arang, -64, G + 3.8, -31, 11.5, 1.6, 3.2); papan('STA HB', -64, G + 4.3, -29.2, 4.6, 1, 0); limas(M.arang, -55, G + 2.8, -31, 7, 1, 2.6); for (let i = 0; i < 8; i++) B(i % 2 ? M.hitam : M.salji, -67.2 + i * .92, G + .02, -29.6, .8, .07, 1);
  // tempat duduk stadium, trek dan padang
  for (let i = 0; i < 4; i++) B(i % 2 ? M.jubin : M.salji, -42, G, -30.2 + i * .75, 15, 2.2 - i * .55, .75); B(M.salji, -42, G + 4.9, -29.2, 17, .18, 4.6); for (const s of [-1, 0, 1]) C(M.salji, -42 + s * 7, G, -31, .1, .1, 5, 6); K(-42, -29, 16, 3.6, 5);
  const gel = (a, b, m, y) => add(new T.RingGeometry(a, b, 56).scale(1, .27, 1), m, -42, G + y, -23, 0, -Math.PI / 2); gel(0, 9, M.pasir, .06); gel(9, 14.6, M.trek, .07); for (const r of [9.1, 10.5, 11.9, 13.3, 14.5]) gel(r, r + .12, M.salji, .09);
  [M.salji, M.hitam, M.merah, M.salji, M.biru, M.kelabu, M.salji].forEach((c, i) => { if (i < 6) keretaS(-55 + i * 2.7, -40.4, c); if (i < 4) keretaS(-89 + i * 2.7, -34, c, Math.PI); }); for (const [x, z] of [[-71, -29], [-57, -33.6], [-74, -34], [-90, -24], [-80, -25]]) kelapa(x, z, .8); for (const z of [-22, -27]) for (const s of [-1, 1]) lampu(-64 + s * 4.6, z);
  for (const [x, z] of [[-88, -86], [-78, -92], [-70, -98], [-58, -96], [-48, -98], [-86, -104], [-64, -106], [-42, -106]]) pokok(x, z, 2 + rnd());
  titikP('Halaman', -61, -41.5); titikP('Perpustakaan', -78.4, -43.6); halaman(-65, -36.5, 7, -31); kamera('stahb', [-50, 15, -10], [-66, 2, -54]); catat1('stahb');
}
// Kampong Ayer: dua soalan di atas titian
titikP('Titian hadapan', -28.5, 40.4); titikP('Titian belakang', 28.5, 61.7, Math.PI); kamera('ayer', [30, 11, 14], [2, 1, 48]); halaman(0, 23, 3, 20); catat1('ayer');
// ---------- rimba dan bukit latar ----------
tanah(-260, 260, -190, -114, M.rumput, false); tanah(-260, 260, 90, 150, M.rumput, false);
for (let i = 0; i < 230; i++) { const x = -250 + rnd() * 500, b = rnd() < .72, r = 4 + rnd() * 5; add(new T.IcosahedronGeometry(r, 1), M.rimba, x, 1 + r * .3, b ? -124 - rnd() * 30 : 94 + rnd() * 20); }
for (let i = 0; i < 16; i++) { const a = 40 + rnd() * 34; add(new T.IcosahedronGeometry(a, 2), M.rimba, -290 + i * 38, -a * .5, -225 - rnd() * 40); }

const satah = [new T.Plane(new T.Vector3(0, -1, 0), 0)], bahanCermin = new Map();
function siap(b) { // cantum satu zon + pantulannya di air
  const dunia = bake(b), cermin = new T.Group(); dunia.add(tanda); S.add(dunia); for (const m of dunia.children) if (m.isMesh) { if (!bahanCermin.has(m.material)) { const b = m.material.clone(); b.clippingPlanes = satah; bahanCermin.set(m.material, b); } cermin.add(new T.Mesh(m.geometry, bahanCermin.get(m.material))); }
  dunia.userData.bakar = dunia.children.filter(m => m.isMesh).map(m => m.geometry); cermin.scale.y = -1; S.add(cermin); return { dunia, cermin };
}
const lepasZon = z => ZON.forEach((o, k) => { if (o && k !== z) for (const g of o.dunia.userData.bakar || []) g.dispose(); }); // bebaskan memori GPU zon lain; hanya geometri binaan, kerana geometri watak dikongsi antara zon
const ZON = [siap(luar)], dunia = ZON[0].dunia;

// ---------- DALAM MASJID ----------
const IZ = 600; bucket = dalam; {
  const kc = document.createElement('canvas'); kc.width = kc.height = 256; const k = kc.getContext('2d');
  k.fillStyle = '#14584a'; k.fillRect(0, 0, 256, 256); k.fillStyle = '#0c4337'; k.fillRect(0, 0, 256, 34); k.fillStyle = '#e0ac3c'; k.fillRect(0, 34, 256, 5); k.fillRect(0, 0, 256, 4);
  for (const [r, c] of [[72, '#e0ac3c'], [62, '#1f7a62'], [36, '#e0ac3c'], [28, '#8c2f2a']]) { k.fillStyle = c; for (const q of [0, Math.PI / 4]) { k.save(); k.translate(128, 146); k.rotate(q); k.fillRect(-r * .72, -r * .72, r * 1.44, r * 1.44); k.restore(); } }
  const t = new T.CanvasTexture(kc); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(12, 16); t.anisotropy = 8;
  const pg = new T.PlaneGeometry(36, 48); pg.rotateX(-Math.PI / 2); add(pg, L(0xffffff, { map: t }), 0, G, IZ);
  B(M.krim, 0, G + 11, IZ, 36, .5, 48); for (const s of [-1, 1]) { B(M.marmar, s * 18, G, IZ, .5, 11, 48); B(M.marmar, 0, G, IZ + s * 24, 36, 11, .5); B(M.hijau, s * 17.7, G + 1.2, IZ, .1, .5, 47); B(M.emas, s * 17.7, G + 1.75, IZ, .12, .08, 47); }
  const lg = (() => { const s = new T.Shape(); s.moveTo(-5, 0); s.lineTo(-5, 5.2); s.lineTo(5, 5.2); s.lineTo(5, 0); const h = new T.Path(); h.moveTo(-4.5, 0); h.quadraticCurveTo(-4.4, 3.2, 0, 4.4); h.quadraticCurveTo(4.4, 3.2, 4.5, 0); s.lineTo(4.5, 0); s.quadraticCurveTo(4.4, 3.2, 0, 4.4); s.quadraticCurveTo(-4.4, 3.2, -4.5, 0); return new T.ExtrudeGeometry(s, { depth: .7, bevelEnabled: false }); })();
  for (const x of [-10, 10]) for (let z = -20; z <= 20; z += 10) { C(M.putih, x, G, IZ + z, .5, .58, 6, 14); C(M.krim, x, G, IZ + z, .85, .95, .8, 8); C(M.emas, x, G + 5.5, IZ + z, .9, .55, .5, 14); K(x, IZ + z, 1.6, 1.6, 6); if (z < 20) add(lg, M.marmar, x - .35, G + 5.8, IZ + z + 5, Math.PI / 2); }
  for (const s of [-1, 1]) for (let z = -20; z <= 20; z += 8) win(s * 17.72, G + 2.6, IZ + z, 2.6, 6, -s * Math.PI / 2);
  for (const z of [-13, 0, 13]) { C(M.emas, 0, G + 7.6, IZ + z, .05, .05, 3.6, 6); for (const [r, y] of [[2.2, 6.6], [1.3, 7.4]]) { add(new T.TorusGeometry(r, .08, 6, 28), M.emas, 0, G + y, IZ + z, 0, Math.PI / 2); for (let i = 0; i < r * 6; i++) { const a = i / Math.floor(r * 6 + .99) * 6.283; add(ball(.17, 8), M.lampu, Math.cos(a) * r, G + y + .2, IZ + z + Math.sin(a) * r); } for (let i = 0; i < 4; i++) add(cyl(.03, .03, r * 1.1, 4), M.emas, Math.cos(i * 1.571) * r / 2, G + y + .45, IZ + z + Math.sin(i * 1.571) * r / 2, -i * 1.571, 0, 1.15); } }
  const mz = IZ - 23.7; B(M.hijau, 0, G, mz, 9, 8.4, .2); B(M.emas, 0, G + 8.4, mz, 9.4, .25, .4); add(archG(6, 7.6), M.emas, 0, G, mz + .14); add(archG(5.2, 7), M.marmar, 0, G, mz + .18); add(archG(3.8, 5.8), M.kaca, 0, G, mz + .22); add(archG(3.3, 5.4), M.biru, 0, G, mz + .26);
  for (let i = 0; i < 6; i++) B(M.kayu, 6.4, G, mz + 4 - i * .6, 1.7, .4 + i * .4, .6); for (const s of [-1, 1]) for (const q of [0, 1.8]) C(M.kayu, 6.4 + s * .85, G, mz + .4 + q, .1, .1, 5, 6); add(cyl(.05, 1.5, 1.5, 4), M.hijau, 6.4, G + 5.7, mz + 1.3, Math.PI / 4); dome(6.4, G + 6.3, mz + 1.3, .3); K(6.4, mz + 2.2, 2.2, 4.6, 5);
  add(archG(5, 7.4), M.emas, 0, G, IZ + 23.7, Math.PI); add(archG(4.4, 7), M.kayu, 0, G, IZ + 23.65, Math.PI); B(M.emas, 0, G, IZ + 23.62, .08, 6.6, .05);
  W(-17.2, 17.2, IZ - 22.6, IZ + 22.8);
}
const ruang = bake(dalam); ruang.visible = false; S.add(ruang);

// ---------- langit, cahaya, air ----------
const langit = new T.Mesh(new T.SphereGeometry(700, 32, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;void main(){vec3 n=normalize(d);float h=abs(n.y);vec3 c=mix(vec3(.985,.66,.45),vec3(.86,.47,.50),smoothstep(0.,.16,h));c=mix(c,vec3(.36,.36,.62),smoothstep(.12,.42,h));c=mix(c,vec3(.11,.17,.40),smoothstep(.35,.95,h));
  vec3 q=vec3(n.x,h,n.z);float s=max(dot(q,normalize(vec3(-.62,.13,-.6))),0.);c+=vec3(1.,.62,.25)*(pow(s,12.)*.35+pow(s,500.)*1.2);
  float cl=sin(n.x*9.+sin(h*40.)*.6)*sin(n.z*7.+h*60.);c+=vec3(.32,.14,.06)*smoothstep(.35,1.,cl)*smoothstep(.02,.1,h)*smoothstep(.36,.14,h);
  vec3 m=normalize(vec3(.3,.42,-.75));float a=length(q-m),b=length(q-normalize(m+vec3(.014,.009,0.)));c=mix(c,vec3(1.,.96,.82),smoothstep(.034,.031,a)*smoothstep(.029,.032,b));c=pow(c,vec3(2.2));c=mix(vec3(dot(c,vec3(.21,.72,.07))),c,1.2)*.95+vec3(4.,2.,.6)*pow(s,1400.);gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); S.add(langit);
const hemi = new T.HemisphereLight(0xb9b4e8, 0xb8764a, 1.7), sun = new T.DirectionalLight(0xffc489, 2.7); S.add(hemi, sun, sun.target);
sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 220 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; R.shadowMap.autoUpdate = false;
// ---------- mutu paparan: 0 paling ringan, 3 paling cantik. Automatik mengukur kelancaran sebenar semasa bermain ----------
const BYG = new T.MeshBasicMaterial({ color: 0x1a120a, transparent: true, opacity: .3, depthWrite: false }), bayangG = new T.CircleGeometry(.36, 18).rotateX(-Math.PI / 2); // bayang ringkas apabila bayang sebenar dimatikan
const MUTU = { pilih: 'auto', t: matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4 ? 2 : 3, had: 3, n: 0, jum: 0, elok: 0, bingkai: 0 }; try { const m = JSON.parse(localStorage.getItem('jejaknur-mutu')); if (m && ['auto', 'tinggi', 'sederhana', 'ringan'].includes(m.pilih)) MUTU.pilih = m.pilih; if (m?.t >= 0 && m.t <= 3) MUTU.t = m.t; } catch {}
const cerminHidup = () => false, // digantikan oleh pantulan satah sebenar dalam grafik.js
  jarakN = () => [38, 50, 75, 110][MUTU.t];
function pakaiMutu(t) {
  MUTU.t = t; MUTU.n = MUTU.jum = MUTU.elok = 0; R.setPixelRatio(Math.min(devicePixelRatio, [.75, 1, 1.25, 1.5][t])); const by = t >= 2, sz = t === 3 ? 2048 : 1024; sun.castShadow = by; BYG.visible = !by; if (sun.shadow.mapSize.x !== sz) { sun.shadow.mapSize.set(sz, sz); sun.shadow.map?.dispose(); sun.shadow.map = null; } R.shadowMap.needsUpdate = true;
  for (const m of GRF.bahan) m.needsUpdate = true; GRF.lepas?.();
  S.fog.far = [230, 300, 420, 420][t]; S.fog.near = [60, 75, 90, 90][t]; try { localStorage.setItem('jejaknur-mutu', JSON.stringify({ pilih: MUTU.pilih, t })); } catch {} if (typeof saiz === 'function') { saiz(); papar(); }
}
const pilihMutu = p => { MUTU.pilih = p; MUTU.had = 3; pakaiMutu({ tinggi: 3, sederhana: 2, ringan: 1 }[p] ?? MUTU.t); };
function ukurMutu(rl) { // dipanggil setiap bingkai semasa bermain
  R.shadowMap.needsUpdate = MUTU.t === 3 || ++MUTU.bingkai % 2 === 0; if (MUTU.pilih !== 'auto' || rl > .5 || document.hidden) return; MUTU.jum += rl; if (++MUTU.n < 80) return; const p = MUTU.jum / MUTU.n; MUTU.n = MUTU.jum = 0;
  if (p > 1 / 34 && MUTU.t > 0) { MUTU.had = MUTU.t - 1; pakaiMutu(MUTU.t - 1); } else if (p < 1 / 54 && MUTU.t < MUTU.had) { if (++MUTU.elok >= 5) pakaiMutu(MUTU.t + 1); } else MUTU.elok = 0;
}
pakaiMutu(MUTU.pilih === 'auto' ? MUTU.t : { tinggi: 3, sederhana: 2, ringan: 1 }[MUTU.pilih]);
const lm = [-12, 10].map(z => { const p = new T.PointLight(0xffc27a, 260, 44, 1.7); p.position.set(0, G + 6, IZ + z); ruang.add(p); return p; });
const air = new T.Mesh(new T.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, uniforms: { t: { value: 0 }, tP: { value: null }, mP: { value: new T.Matrix4() }, adaP: { value: 0 } },
  vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader: `varying vec3 w;uniform float t;uniform sampler2D tP;uniform mat4 mP;uniform float adaP;void main(){vec2 p=w.xz;float D=distance(w,cameraPosition),f=exp(-D*.012);
  vec2 g=vec2(cos(p.x*.9+p.y*.4+t*1.1)+.7*cos(p.x*2.3-p.y*1.1-t*1.7),1.4*cos(p.y*1.7+p.x*.3+t*1.4)+.8*cos(p.y*3.9-p.x*.8+t*2.1));vec3 n=normalize(vec3(g.x*.045*f,1.,g.y*.06*f)),v=normalize(cameraPosition-w);
  float fr=pow(1.-max(dot(n,v),0.),2.5);vec3 c=mix(vec3(.04,.27,.32),vec3(.80,.50,.42),fr*.75);float s=pow(max(dot(reflect(-v,n),normalize(vec3(-.62,.2,-.6))),0.),90.);c+=vec3(1.,.75,.4)*s;
  float cr=smoothstep(1.5,2.1,g.y+g.x*.3)*f;c+=cr*.13;float a=mix(.88,.42,fr)+s*.5+cr*.12;c=pow(c,vec3(2.2));
  if(adaP>.5){vec4 q=mP*vec4(w,1.);vec3 r=texture2D(tP,clamp(q.xy/q.w+n.xz*vec2(.22,.42)*(.3+.7*f),.002,.998)).rgb;float F=.06+.94*pow(1.-max(v.y,0.),3.2);c=mix(vec3(.006,.06,.062)+vec3(.0,.025,.025)*max(g.y,0.)*f,r,clamp(F,0.,.92))+vec3(3.,1.7,.7)*s+cr*.05;a=.97;}
  gl_FragColor=vec4(c,min(a,1.));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); S.add(air); siapGrafik(R, S, air);

