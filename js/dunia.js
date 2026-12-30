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
  bata: L(0xb0563c), bumbung: L(0xa8432f), biru: L(0x2f7f96), kuning: L(0xf4c542), hijau: L(0x1f7a55), merah: L(0xc4382e), ungu: L(0x7a4a8c), marmar: L(0xf3e8d6), kelabu: L(0x8d8478), pasir: L(0xf0cf94), aspal: L(0x6d6a72), hitam: L(0x1b1a22), jakaranda: L(0x9a6fd0, { flatShading: true }), kacaBiru: new T.MeshPhongMaterial({ color: 0x4d8fa8, specular: 0xffc9a0, shininess: 80, emissive: 0x5a3a20 }), lampu: new T.MeshBasicMaterial({ color: new T.Color(0xffd48a).multiplyScalar(3.2) }), pokokD: new T.MeshLambertMaterial({ map: GRF.tDaun, alphaTest: .38, side: T.DoubleSide, vertexColors: true, userData: { daun: 1 } }), hutan: new T.MeshLambertMaterial({ map: GRF.tDaun, alphaTest: .32, side: T.DoubleSide, vertexColors: true, color: 0xa8c0a0, userData: { daun: 1 } }), bungaU: new T.MeshLambertMaterial({ map: GRF.tKelopak, alphaTest: .32, side: T.DoubleSide, vertexColors: true, userData: { daun: 1 } }),
};
// ---------- bina statik: semua bentuk dicantum ikut bahan supaya laju ----------
let bucket; const luar = new Map(), dalam = new Map(); bucket = luar;
const O = new T.Object3D();
function add(g, m, x, y, z, ry = 0, rx = 0, rz = 0, s = 1) {
  if ((m === M.rimba || m === M.jakaranda || m === M.hijau) && g.type === 'IcosahedronGeometry' && g.parameters.radius < 14) { s *= g.parameters.radius; g = GRF.silara(rnd); m = m === M.jakaranda ? M.bungaU : M.hutan; } // bola daun lama diganti silara bertopeng alfa
  O.position.set(x + OX, y, z); O.rotation.set(rx, ry, rz); O.scale.setScalar(s); O.updateMatrix();
  const h = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(O.matrix);
  if (!bucket.has(m)) bucket.set(m, []); bucket.get(m).push(h);
}
// Bahan biasa dicantum menjadi satu bahan berwarna bucu, dan dibahagi ikut petak supaya yang di luar pandangan tidak dilukis.
const WBK = [new T.MeshLambertMaterial({ vertexColors: true }), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), new T.MeshPhongMaterial({ vertexColors: true, specular: 0x6a625c, shininess: 70 })], polos = m => m.isMeshLambertMaterial && !m.map && !m.transparent && !m.alphaTest && !m.emissive.getHex(), PTK = 70, kotak = new T.Box3(), kv = new T.Vector3();
function bake(b, tumbuh = true) {
  if (tumbuh) for (const [m, gs] of b) for (const q of gs) { kotak.setFromBufferAttribute(q.attributes.position); GRF.daftar(kotak, m === M.rumput); }
  const grp = new T.Group(), petak = new Map();
  for (const [m, gs] of b) if (polos(m)) for (const q of gs) {
    if (m.flatShading) q.computeVertexNormals(); kotak.setFromBufferAttribute(q.attributes.position); const besar = kotak.getSize(kv).x > PTK * 1.5 || kv.z > PTK * 1.5; kotak.getCenter(kv);
    const k = (m.userData.kilat ? 'k' : m.side === T.DoubleSide ? 'd' : 's') + (besar ? '' : Math.round(kv.x / PTK) + ',' + Math.round(kv.z / PTK)); if (!petak.has(k)) petak.set(k, []); petak.get(k).push([q, m.color]);
  }
  for (const [k, gs] of petak) {
    const n = gs.reduce((t, [q]) => t + q.attributes.position.count, 0), p = new Float32Array(n * 3), nr = new Int8Array(n * 4), w = new Uint16Array(n * 4); let i = 0;
    for (const [q, c] of gs) { const a = q.attributes.position.array, e = q.attributes.normal.array, o = q.attributes.ao?.array, r = c.r * 65535, g = c.g * 65535, u = c.b * 65535; p.set(a, i * 3); for (let j = 0; j < a.length / 3; j++, i++) { nr[i * 4] = e[j * 3] * 127; nr[i * 4 + 1] = e[j * 3 + 1] * 127; nr[i * 4 + 2] = e[j * 3 + 2] * 127; const f = o ? o[j] : 1; w[i * 4] = r * f; w[i * 4 + 1] = g * f; w[i * 4 + 2] = u * f; w[i * 4 + 3] = 65535; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nr, 4, true)); g.setAttribute('color', new T.BufferAttribute(w, 4, true)); const me = new T.Mesh(g, WBK['sdk'.indexOf(k[0])]); me.castShadow = me.receiveShadow = true; grp.add(me);
  }
  for (const [m, gs] of b) {
    if (polos(m)) continue;
    const g = new T.BufferGeometry();
    for (const [a, n] of [['position', 3], ['normal', 3], ['uv', 2], ...(m.vertexColors ? [['color', 3]] : [])]) {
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
const TIANG = GRF.model('tiang'), KACAT = GRF.model('kacaT'), FRAKTAL = [1, 2].map(i => [GRF.model('pokok' + i), GRF.model('kad' + i)]); // model Blender
function lampu(x, z) { add(TIANG, M.gelap, x, G, z); add(KACAT, M.lampu, x, G, z); }
const DAUN = GRF.model('daun').rotateY(Math.PI);
function kelapa(x, z, s = 1) {
  const a = rnd() * 6.3, h = (5.5 + rnd() * 3) * s; let px = x, pz = z;
  for (let i = 0; i < 6; i++) { px = x + Math.cos(a) * i * i * .035; pz = z + Math.sin(a) * i * i * .035; C(M.batang, px, G + i * h / 6, pz, .15 * s, .19 * s, h / 6 + .05, 7); }
  for (let i = 0; i < 9; i++) add(DAUN, M.daun, px, G + h, pz, i * .7 + a, i % 2 ? .25 : -.15, 0, s);
  for (let i = 0; i < 3; i++) add(ball(.2, 6), M.kayu, px + Math.cos(i * 2) * .25, G + h - .2, pz + Math.sin(i * 2) * .25);
}
function pokok(x, z, s = 1) { const a = rnd() * 6.3, [b, d] = FRAKTAL[rnd() < .5 ? 0 : 1]; for (let i = 0; i < 10; i++) rnd(); add(b, M.batang, x, G, z, a, 0, 0, s * .95); add(d, M.pokokD, x, G, z, a, 0, 0, s * .95); K(x, z, .7, .7, 2); }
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

{ const x = -15.5, z = 27.6, r = -2.2; add(new T.SphereGeometry(1, 14, 8, 0, 6.3, 1.57, 1.6).scale(.62, .5, 2.4), M.sampan ??= L(0x8a5a36, { side: T.DoubleSide }), x, .5, z, r); add(new T.TorusGeometry(1, .06, 6, 24).rotateX(Math.PI / 2).scale(.62, 1, 2.4), M.kayu2, x, .5, z, r); add(box(1.1, .08, .34), M.kayu2, x, .48, z, r); K(x, z, 3.6, 3.6, 0); } // sampan pak cik mengail
// ---------- TEBING BANDAR ----------
tanah(-72, 72, -46, -14); tanah(-72, -44, -112, -46); tanah(44, 72, -112, -46); tanah(-26, 26, -112, -62);
B(M.batu, 0, -1, -13.8, 144, G + 1.25, .8); titi(-3, 3, -14, -6);
lapik(-72, 72, -19, -14, M.batu); lapik(-4, 4, -46, -19, M.batu); lapik(4, 68, -33, -27, M.batu); lapik(-24, 4, -44, -40, M.batu);
tanah(-4, 4, -62, -46, M.marmar); for (const s of [-1, 1]) { B(M.putih, s * 3.8, G, -54, .35, .9, 16); K(s * 3.9, -54, .4, 16, 1); }
for (let x = -66; x <= 66; x += 12) if (Math.abs(x) > 4) { lampu(x, -15.5); if (x > -20 && x < 20) kelapa(x === -6 ? -9 : x + 5, -21); }
for (const z of [-24, -36]) { lampu(-4.6, z); lampu(4.6, z); }
for (const [x, z] of [[56, -52], [62, -70], [52, -88], [64, -100], [-14, -30]]) pokok(x, z, 1 + rnd() * .5);
for (const [x, z] of [[47, -50], [47, -64], [47, -78]]) kelapa(x, z, 1.1);

// ---------- halaman masjid dan bahtera: binaannya dalam bahagian MERCU TANDA di bawah ----------
const menara = (x, z, r, h, y = G, tingkat = 3) => { C(M.marmar, x, y, z, r * .82, r, h, 12); for (let i = 1; i <= tingkat; i++) { const yy = y + h * i / tingkat; C(M.putih, x, yy - .5, z, r * 1.35, r * .95, .5, 12); C(M.krim, x, yy, z, r * 1.35, r * 1.35, .16, 12); } C(M.marmar, x, y + h, z, r * .6, r * .66, r * 2, 10); dome(x, y + h + r * 2, z, r * .78); };
lapik(-26, 26, -112, -62, M.marmar);
for (const s of [-1, 1]) for (const z of [-64, -68]) kelapa(s * 11, z, .8);

// ---------- TAMU ----------
papan('Pasar', 9.5, G + 5, -30, 6, 1.5, -Math.PI / 2); for (const z of [-33.4, -26.6]) { C(M.gelap, 9.6, G, z, .16, .2, 6.2, 8); C(M.emas, 9.6, G + 6.2, z, .02, .24, .5, 8); } B(M.gelap, 9.6, G + 5.9, -30, .2, .2, 7);
const GERAI = ['Ambuyat', 'Kuih', 'Kurma', 'Buah', 'Kain Tenunan', 'Nasi Katok Brunei', 'Minyak Wangi', 'Kitab', 'Anyaman', 'Songkok'];
// ambuyat: kanji sagu putih jernih dalam mangkuk besar, candas buluh, cacah dan lauk
const PG = L(0xf6f4ee); // pinggan mangkuk
function hidangAmbuyat(x, y, z) {
  const sagu = M.sagu ??= L(0xeef0ea), cacah = M.cacah ??= L(0x9a4a1e);
  for (const [k, r] of [[-1.7, .62], [1.7, .62]]) { C(PG, x + k, y, z, r, r * .62, .34, 18); add(new T.SphereGeometry(r * .92, 18, 8, 0, 6.3, 0, 1.6).scale(1, .42, 1), sagu, x + k, y + .3, z); for (const s of [-1, 1]) add(cyl(.022, .03, .95, 5), M.kayu2, x + k + s * .05, y + .78, z - .05, 0, .3, s * .12); add(box(.16, .05, .05), M.kayu, x + k, y + 1.2, z + .08); }
  for (const [k, m] of [[-.75, cacah], [-.25, M.merah], [.3, M.hijau], [.8, M.kuning]]) { C(PG, x + k, y, z + .28, .2, .13, .16, 12); add(cyl(.17, .17, .02, 12), m, x + k, y + .16, z + .28); }
  for (const k of [-.5, .5]) { C(PG, x + k, y, z - .28, .36, .26, .07, 16); add(ball(.13, 7).scale(2, .7, .8), M.kayu, x + k, y + .13, z - .28); add(new T.ConeGeometry(.11, .16, 4), M.kayu, x + k + .3, y + .13, z - .28, 0, 0, 1.57); for (let q = 0; q < 3; q++) add(ball(.06, 5), M.daun, x + k - .2 + q * .18, y + .11, z - .08); }
  for (const s of [-1, 1]) C(M.hijau, x + s * 2.9, y, z, .2, .16, .5, 10);
}
// nasi katok: nasi berbungkus kertas perang, ayam goreng dan sambal
function hidangKatok(x, y, z) {
  const kertas = M.kertas ??= L(0xc99a5e), ayam = M.ayam ??= L(0xb8651f);
  for (let k = 0; k < 6; k++) for (let q = 0; q < (k % 2 ? 1 : 2); q++) add(cyl(.17, .34, .34, 4), kertas, x - 2.95 + k * .42, y + .17 + q * .34, z + (k % 2 ? .3 : -.12), .78 + k * .2);
  C(M.kelabu, x - .1, y, z, .62, .5, .14, 18); for (let k = 0; k < 9; k++) { const a = k * 2.4, r = .1 + (k % 3) * .16; add(ball(.15, 7).scale(1.35, .85, .9), ayam, x - .1 + Math.cos(a) * r, y + .22 + (k % 2) * .12, z + Math.sin(a) * r, a); }
  C(PG, x + .95, y, z + .1, .32, .24, .22, 14); add(cyl(.29, .29, .03, 14), M.merah, x + .95, y + .21, z + .1);
  for (const k of [1.75, 2.6]) { C(PG, x + k, y, z, .4, .3, .06, 16); add(new T.SphereGeometry(.23, 12, 7, 0, 6.3, 0, 1.6), M.sagu ??= L(0xeef0ea), x + k - .08, y + .05, z - .06); add(ball(.12, 7).scale(1.4, .8, .9), ayam, x + k + .16, y + .12, z + .12); add(ball(.07, 6), M.merah, x + k - .16, y + .1, z + .2); }
}
GERAI.forEach((n, i) => {
  const f = i < 5 ? 1 : -1, x = 17 + (i % 5) * 11.5, z = f > 0 ? -37 : -23, c = [M.kuning, M.hijau, M.merah, M.biru, M.ungu][i % 5];
  for (const a of [-3.6, 3.6]) for (const b of [-2, 2]) C(M.kayu, x + a, G, z + b, .11, .11, b * f > 0 ? 3.1 : 3.9, 6);
  for (let k = 0; k < 8; k++) add(box(1, .08, 5.4), k % 2 ? M.putih : c, x - 3.5 + k, G + 3.55, z + f * .3, 0, f * .19);
  B(M.kayu2, x, G, z + f * 1.6, 7, 1, 1.3); B(c, x, G + .1, z + f * 2.27, 6.6, .75, .05); papan(n, x, G + 3.42, z + f * 3.12, 3.4, .72, f > 0 ? 0 : Math.PI);
  if (n === 'Ambuyat') hidangAmbuyat(x, G + 1, z + f * 1.6); else if (n === 'Nasi Katok Brunei') hidangKatok(x, G + 1, z + f * 1.6);
  else for (let k = 0; k < 5; k++) { const bx = x - 2.6 + k * 1.3, bz = z + f * 1.6;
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

// ---------- JAME' 'ASR (halaman; binaannya dalam bahagian MERCU TANDA) ----------
tanah(-174, -96, -84, -12); titi(-138, -132, -12, -5); lapik(-162, -108, -76, -39.4, M.batu);
for (const x of [-170, -160, -118, -104]) kelapa(x, -17); for (const [x, z] of [[-168, -40], [-169, -60], [-102, -44], [-101, -66], [-104, -26]]) pokok(x, z, 1.5); for (const z of [-14.5, -24.5, -34.5]) { lampu(-141.6, z); lampu(-128.4, z); }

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
// ---------- kereta: enam jenis mengikut gambar rujukan guru; bentuk dibina sekali, kemudian disalin dan dicantum bersama bangunan ----------
// garis sisi [z depan, y]; b badan bawah, k kabin, t tingkap sisi (dibahagi oleh tiang), r jejari roda, zr kedudukan gandar
const WK = { putih: 0xf4f3ef, perak: 0xcfd2d4, kelabu: 0x6f7678, coklat: 0x8d8478, arang: 0x5b5e60, hitam: 0x17181c, plastik: 0x2a2c30, cermin: 0x1d2a35, krom: 0xc9ccd0, rim: 0xa9adb3, lampu: 0xf6fbff, merah: 0xb3141c, jingga: 0xe8862a, plat: 0xf2cf3a };
const JK = [
  { n: 'Toyota C-HR', w: 1.8, c: 'putih', r: .37, zr: [1.32, -1.32], rim: 'plastik', gerbang: 'putih', b: [[2.1, .3], [2.18, .58], [2.06, .84], [1.7, .96], [1.05, 1.04], [-1.5, 1.1], [-1.98, 1.06], [-2.14, .8], [-2.06, .34]], k: [[1.05, 1.02], [.2, 1.49], [-.35, 1.55], [-.95, 1.48], [-1.95, 1.06]], t: [[[.8, 1.08], [.2, 1.42], [-.22, 1.45], [-.22, 1.1]], [[-.3, 1.1], [-.3, 1.45], [-.8, 1.4], [-1.3, 1.17]]] },
  { n: 'Toyota Rush', w: 1.72, c: 'perak', r: .37, zr: [1.35, -1.33], rim: 'rim', gerbang: 'plastik', palang: 1, b: [[2.08, .42], [2.14, .72], [2.06, .98], [1.75, 1.06], [1.15, 1.13], [-1.98, 1.17], [-2.12, .98], [-2.14, .46]], k: [[1.15, 1.1], [.45, 1.6], [0, 1.69], [-1.45, 1.66], [-1.75, 1.56], [-2.02, 1.14]], t: [[[.88, 1.18], [.4, 1.53], [-.05, 1.59], [-.05, 1.19]], [[-.13, 1.19], [-.13, 1.59], [-.95, 1.58], [-.95, 1.2]], [[-1.03, 1.2], [-1.03, 1.57], [-1.5, 1.53], [-1.8, 1.22]]] },
  { n: 'Hyundai Santa Fe', w: 1.9, c: 'kelabu', r: .41, zr: [1.45, -1.42], rim: 'krom', gerbang: 'kelabu', palang: 1, b: [[2.28, .36], [2.34, .7], [2.32, 1], [2.2, 1.09], [1.28, 1.17], [-2.24, 1.19], [-2.34, 1.05], [-2.34, .42]], k: [[1.28, 1.14], [.62, 1.66], [.3, 1.75], [-1.95, 1.74], [-2.14, 1.66], [-2.27, 1.16]], t: [[[1, 1.22], [.55, 1.59], [.1, 1.64], [.1, 1.23]], [[.02, 1.23], [.02, 1.64], [-.95, 1.64], [-.95, 1.24]], [[-1.03, 1.24], [-1.03, 1.64], [-1.85, 1.62], [-1.98, 1.25]]] },
  { n: 'Kia Sorento', w: 1.88, c: 'coklat', r: .41, zr: [1.45, -1.4], rim: 'arang', gerbang: 'plastik', palang: 1, b: [[2.26, .38], [2.34, .72], [2.28, 1.02], [2.02, 1.1], [1.22, 1.17], [-2.1, 1.2], [-2.3, 1.04], [-2.32, .42]], k: [[1.22, 1.14], [.42, 1.61], [0, 1.7], [-1.5, 1.68], [-1.85, 1.58], [-2.2, 1.16]], t: [[[.93, 1.22], [.38, 1.54], [-.05, 1.6], [-.05, 1.23]], [[-.13, 1.23], [-.13, 1.6], [-.95, 1.6], [-.95, 1.25]], [[-1.03, 1.25], [-1.03, 1.6], [-1.5, 1.56], [-1.88, 1.3]]] },
  { n: 'Audi', w: 1.96, c: 'arang', r: .36, zr: [1.3, -1.3], rim: 'plastik', gerbang: 'arang', b: [[2.12, .2], [2.16, .5], [2.04, .62], [1.68, .76], [.95, .82], [-1.3, .86], [-2.08, .85], [-2.16, .62], [-2.06, .24]], k: [[.95, .79], [.05, 1.09], [-.4, 1.13], [-.85, 1.08], [-1.9, .85]], t: [[[.6, .87], [.02, 1.03], [-.42, 1.06], [-.75, 1.02], [-.7, .9]]] },
  { n: 'GWM Tank 300', w: 1.88, c: 'putih', r: .43, zr: [1.3, -1.3], rim: 'hitam', gerbang: 'plastik', palang: 1, b: [[2, .5], [2.06, .82], [2.04, 1.12], [1.94, 1.21], [.98, 1.27], [-1.98, 1.27], [-2.04, 1.1], [-2.02, .52]], k: [[.98, 1.24], [.66, 1.74], [.46, 1.84], [-1.86, 1.84], [-1.96, 1.78], [-2, 1.24]], t: [[[.8, 1.33], [.56, 1.72], [.06, 1.74], [.06, 1.33]], [[-.04, 1.33], [-.04, 1.74], [-.92, 1.74], [-.92, 1.33]], [[-1.06, 1.33], [-1.06, 1.74], [-1.78, 1.74], [-1.78, 1.33]]] }
], BK = {}, GK = [], bahanK = n => BK[n] ||= L(WK[n], { userData: { kilat: 1 } });
function normalLembut(g, had = .72) { // normal dilicinkan kecuali pada bucu tajam
  g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, a = n.array.slice(), H = {}; for (let i = 0; i < p.count; i++) (H[[p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 500))] ||= []).push(i);
  for (const k in H) for (const i of H[k]) { let x = 0, y = 0, z = 0; for (const j of H[k]) if (a[i * 3] * a[j * 3] + a[i * 3 + 1] * a[j * 3 + 1] + a[i * 3 + 2] * a[j * 3 + 2] > had) { x += a[j * 3]; y += a[j * 3 + 1]; z += a[j * 3 + 2]; } const l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l); } return g;
}
function muk3(tris) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(tris.flat()), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(tris.length * 2), 2)); return normalLembut(g); }
function bentukK(j) {
  if (GK[j]) return GK[j]; const o = JK[j], hw = o.w / 2, d = GK[j] = [], P = (m, g) => d.push([bahanK(m), g]), y0 = o.k[0][1], y1 = Math.max(...o.k.map(p => p[1])), con = j === 5 ? .13 : j === 4 ? .34 : .2;
  const lebar = (y, kab) => kab ? hw - .05 - con * (y - y0) / (y1 - y0) : hw - .06 * Math.max(0, (.55 - y) / .3), bulat = [.11, .16, .07, .1, .13, .05][j];
  const padat = (garis, kab) => { const S = [-1, -.93, -.6, 0, .6, .93, 1], cy = garis.reduce((t, p) => t + p[1], 0) / garis.length, V = S.map(s => garis.map(([z, y]) => { const a = Math.abs(s), q = a === 1 ? 1 : 0, yy = y + (cy - y) * q * (kab ? .1 : .09); return [s * lebar(yy, kab), yy, (z - Math.sign(z) * bulat * a * a * (kab ? .8 : 1)) * (1 - q * .012)]; })), t = [], n = garis.length;
    for (let i = 0; i < 6; i++) for (let k = 0; k < n; k++) { const l = (k + 1) % n, a = V[i][k], b = V[i + 1][k], c = V[i + 1][l], e = V[i][l]; t.push(a, b, c, a, c, e); }
    for (const [i, bal] of [[0, 1], [6, 0]]) for (const f of T.ShapeUtils.triangulateShape(V[i].map(v => new T.Vector2(v[2], v[1])), [])) { const q = f.map(k => V[i][k]); t.push(...(bal ? q : [q[0], q[2], q[1]])); }
    const v = (a, b, c) => { const x = b.map((u, i) => u - a[i]), y = c.map((u, i) => u - a[i]); return [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; }; // semua muka menghadap ke luar
    for (let i = 0; i < t.length; i += 3) { const m = v(t[i], t[i + 1], t[i + 2]), g = [0, 1, 2].map(k => (t[i][k] + t[i + 1][k] + t[i + 2][k]) / 3 - [0, cy, 0][k]); if (m[0] * g[0] + m[1] * g[1] + m[2] * g[2] < 0) [t[i + 1], t[i + 2]] = [t[i + 2], t[i + 1]]; } return muk3(t); };
  // tampalan pada sisi (kedua-dua belah) dan pada muka depan/belakang
  const sisi = (m, poli, kab = 0, jauh = .012) => { const f = T.ShapeUtils.triangulateShape(poli.map(p => new T.Vector2(p[0], p[1])), []), t = []; for (const s of [-1, 1]) for (const q of f) { const v = q.map(k => [s * (lebar(poli[k][1], kab) + jauh), poli[k][1], poli[k][0]]), l = (v[1][1] - v[0][1]) * (v[2][2] - v[0][2]) - (v[1][2] - v[0][2]) * (v[2][1] - v[0][1]); t.push(...(l * s > 0 ? v : [v[0], v[2], v[1]])); } P(m, muk3(t)); };
  const zd = (y, x, s) => { const g = o.b.filter(p => p[0] * s > 1.4).sort((a, b) => a[1] - b[1]); let z = g[g.length - 1][0]; for (let i = 0; i < g.length - 1; i++) if (y >= g[i][1] && y <= g[i + 1][1]) { z = g[i][0] + (g[i + 1][0] - g[i][0]) * (y - g[i][1]) / (g[i + 1][1] - g[i][1]); break; } const a = Math.min(1, Math.abs(x) / hw); return z - s * bulat * a * a; };
  const muka = (m, poli, s = 1, jauh = .022) => { const t = [], [x0, x1] = [Math.min(...poli.map(p => p[0])), Math.max(...poli.map(p => p[0]))], N = Math.max(1, Math.ceil((x1 - x0) / .3)), at = (x, atas) => { let v = atas ? -9 : 9; poli.forEach((a, i) => { const b = poli[(i + 1) % poli.length]; if ((x - a[0]) * (x - b[0]) <= 1e-9 && a[0] !== b[0]) { const y = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); v = atas ? Math.max(v, y) : Math.min(v, y); } else if (a[0] === b[0] && a[0] === x) v = atas ? Math.max(v, a[1], b[1]) : Math.min(v, a[1], b[1]); }); return v; }, V = (x, y) => [x, y, zd(y, x, s) + s * jauh];
    for (let i = 0; i < N; i++) { const a = x0 + (x1 - x0) * i / N, b = x0 + (x1 - x0) * (i + 1) / N, H = at(a, 1) - at(a) > .09 || at(b, 1) - at(b) > .09 ? 3 : 1; for (let h = 0; h < H; h++) { const Y = (x, f) => at(x) + (at(x, 1) - at(x)) * f / H, q = [V(a, Y(a, h)), V(b, Y(b, h)), V(b, Y(b, h + 1)), V(a, Y(a, h + 1))]; t.push(...(s > 0 ? [q[0], q[1], q[2], q[0], q[2], q[3]] : [q[0], q[2], q[1], q[0], q[3], q[2]])); } } P(m, muk3(t)); };
  const kt = (m, x, y, w, h, s, jauh) => muka(m, [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], s, jauh), dua = (m, poli, s, jauh) => { muka(m, poli, s, jauh); muka(m, poli.map(p => [-p[0], p[1]]), s, jauh); }, dk = (m, x, y, w, h, s, jauh) => { kt(m, x, y, w, h, s, jauh); kt(m, -x, y, w, h, s, jauh); };
  const kb = (m, x, y, z, w, h, e, rx = 0) => { const g = box(w, h, e); if (rx) g.rotateX(rx); g.translate(x, y, z); P(m, g); };
  P(o.c, padat(o.b, 0)); P(o.c, padat(o.k, 1)); for (const t of o.t) sisi('cermin', t, 1);
  // cermin depan dan belakang mengikut cerun kabin
  const cer = (a, b, u, v) => { const g = [a, b].map(([z, y], i) => [z, y, lebar(y, 1) - .1]), n = Math.hypot(a[0] - b[0], a[1] - b[1]), nz = Math.sign(a[0]) * Math.abs(a[1] - b[1]) / n * .02, ny = Math.abs(a[0] - b[0]) / n * .02, S = [-1, -.6, 0, .6, 1], V = (s, f) => { const z = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, w = g[0][2] + (g[1][2] - g[0][2]) * f, k = s * w / lebar(y, 1); return [s * w, y + ny, z - Math.sign(a[0]) * bulat * .8 * k * k + nz]; }, t = []; for (let i = 0; i < 4; i++) { const q = [V(S[i], u), V(S[i + 1], u), V(S[i + 1], v), V(S[i], v)]; t.push(...(a[0] > 0 ? [q[0], q[1], q[2], q[0], q[2], q[3]] : [q[0], q[2], q[1], q[0], q[3], q[2]])); } P('cermin', muk3(t)); };
  cer(o.k[0], o.k[1], .1, .95); const nk = o.k.length; cer(o.k[nk - 1], o.k[nk - 2], .12, .92);
  // roda: tayar, rim dan gerbang roda
  for (const zr of o.zr) { const N = 9, R = o.r + (j === 4 ? .04 : .07), lk = (r, dx) => Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI * i / N; return [zr + Math.cos(a) * r, o.r + Math.sin(a) * r, dx]; }); sisi('hitam', [...lk(R, 0).map(p => [p[0], p[1]]), [zr - R, .3], [zr + R, .3]].filter((p, i, A) => !i || p[0] !== A[i - 1][0] || p[1] !== A[i - 1][1]), 0, .008);
    const tb = j === 4 ? .035 : o.gerbang === o.c ? .06 : .09; for (const s of [-1, 1]) { const t = [], a = lk(R, 0), b = lk(R + tb, 0), X = (p, e) => [s * (lebar(p[1], 0) + e), p[1], p[0]]; for (let i = 0; i < N; i++) { const f = (p, q, r, u) => t.push(...(s > 0 ? [p, q, r, p, r, u] : [p, r, q, p, u, r])); f(X(a[i], .045), X(a[i + 1], .045), X(b[i + 1], .03), X(b[i], .03)); f(X(b[i], .03), X(b[i + 1], .03), X(b[i + 1], -.02), X(b[i], -.02)); } P(o.gerbang, muk3(t));
      const c = cyl(o.r, o.r, .22, 18); c.rotateZ(Math.PI / 2); c.translate(s * (hw - .075), o.r, zr); P('hitam', c); const xr = s * (hw + .037), cr = new T.CircleGeometry(o.r * .7, 16); cr.rotateY(s * Math.PI / 2); cr.translate(xr, o.r, zr); P(o.rim === 'krom' || o.rim === 'rim' ? 'plastik' : 'arang', cr); const js = []; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 + .3, u = [Math.cos(a), Math.sin(a)], w = [-u[1], u[0]], q = (r, e) => [xr + s * .006, o.r + (u[1] * r + w[1] * e) * o.r, zr + (u[0] * r + w[0] * e) * o.r], v = [q(.06, -.1), q(.66, -.13), q(.66, .13), q(.06, .1)]; js.push(...(s > 0 ? [v[0], v[2], v[1], v[0], v[3], v[2]] : [v[0], v[1], v[2], v[0], v[2], v[3]])); } P(o.rim, muk3(js)); } }
  const by = o.b[0][1], zb = o.b[o.b.length - 1][0]; sisi(j === 4 ? 'hitam' : 'plastik', [[o.zr[0] - o.r, by + .02], [o.zr[1] + o.r, by + .02], [o.zr[1] + o.r, by + .13], [o.zr[0] - o.r, by + .13]], 0, .02); kb('hitam', 0, by - .02, 0, o.w * .84, .14, 3.4); // skirt dan bawah kereta
  for (const s of [-1, 1]) { const m = o.t[0][0]; kb(j === 0 || j === 1 ? o.c : 'plastik', s * (hw + .07), m[1] + .06, m[0] - .1, .2, .13, .1); } // cermin sisi
  if (j !== 4) for (const t of o.t.slice(0, 2)) { const p = t[t.length - 1]; sisi(j === 0 || j === 1 || j === 5 ? o.c === 'putih' && j === 5 ? 'plastik' : 'krom' : 'krom', [[p[0] + .06, p[1] - .13], [p[0] + .24, p[1] - .13], [p[0] + .24, p[1] - .095], [p[0] + .06, p[1] - .095]], 0, .022); }
  if (o.t.length > 1) for (const z of [o.t[0][3][0] - .04, o.t[1][3][0] - .04].slice(0, j ? 2 : 1)) sisi('plastik', [[z - .006, by + .16], [z + .006, by + .16], [z + .006, y0 - .02], [z - .006, y0 - .02]], 0, .005); // garis pintu
  if (o.palang) for (const s of [-1, 1]) { const a = o.k[2], b = o.k[3]; kb(j === 2 ? 'krom' : 'hitam', s * (hw - .32 - (j === 5 ? 0 : .02)), y1 + .06, (a[0] + b[0]) / 2, .05, .04, Math.abs(a[0] - b[0]) * .92); for (const z of [a[0] - .1, b[0] + .1]) kb('hitam', s * (hw - .34), y1 + .02, z, .05, .08, .1); }
  kt('plat', 0, by + .36, .42, .11, -1, .05); // plat nombor belakang
  if (j === 0) { muka('plastik', [[-.62, .8], [0, .72], [.62, .8], [.62, .85], [0, .79], [-.62, .85]], 1, .03); dua('hitam', [[.36, .8], [.82, .76], [.88, .92], [.5, .89]], 1, .04); dua('lampu', [[.44, .815], [.78, .79], [.84, .9], [.54, .872]], 1, .055); dua('plastik', [[.62, .5], [.72, .44], [.84, .66], [.8, .68]]); muka('hitam', [[-.56, .36], [.56, .36], [.64, .54], [-.64, .54]]); kt('hitam', 0, .56, .44, .11, 1, .04); kt('krom', 0, .8, .13, .09, 1, .045); muka('plastik', [[-.8, .3], [.8, .3], [.8, .335], [-.8, .335]], 1, .05); dua('merah', [[.5, .86], [.84, .84], [.86, 1], [.6, .98]], -1); kt('plastik', 0, .42, 1.2, .16, -1); kb('plastik', 0, 1.5, -1.12, 1.1, .035, .26, .22); }
  if (j === 1) { muka('hitam', [[-.42, .74], [.42, .74], [.5, .99], [-.5, .99]]); for (const y of [.8, .87, .94]) kt('krom', 0, y, .84 + (y - .8) * .6, .016, 1, .032); kt('krom', 0, .88, .16, .12, 1, .04); dua('lampu', [[.48, .87], [.8, .9], [.83, 1.01], [.54, .99]], 1, .03); muka('hitam', [[-.4, .5], [.4, .5], [.52, .67], [-.52, .67]]); dua('plastik', [[.56, .54], [.8, .54], [.83, .78], [.7, .76]]); dk('krom', .7, .63, .08, .08, 1, .035); muka('krom', [[-.72, .43], [.72, .43], [.72, .49], [-.72, .49]], 1, .05); kt('merah', 0, .5, 1.3, .014, 1, .055); kt('plat', 0, .68, .4, .11, 1, .045); dua('merah', [[.46, .94], [.82, .9], [.83, 1.06], [.52, 1.04]], -1); muka('plastik', [[-.8, .47], [.8, .47], [.8, .64], [-.8, .64]], -1); sisi('hitam', [[.62, .7], [-.98, .78], [-.98, .85], [.56, .77]], 0, .022); }
  if (j === 2) { muka('hitam', [[-.86, .83], [.86, .83], [.86, 1], [-.86, 1]]); for (const s of [-1, 1]) { kt('lampu', s * .84, .915, .03, .16, 1, .04); kt('lampu', s * .7, .915, .03, .16, 1, .04); kt('lampu', s * .77, .915, .12, .03, 1, .04); } for (const y of [.87, .915, .96]) kt('arang', 0, y, 1.2, .014, 1, .034); kt('krom', 0, 1.045, .2, .06, 1, .03); dk('hitam', .8, .62, .14, .22, 1); muka('hitam', [[-.62, .5], [.62, .5], [.62, .7], [-.62, .7]]); kt('plat', 0, .62, .4, .11, 1, .045); kt('krom', 0, .42, 1.5, .06, 1, .045); for (const s of [-1, 1]) { kt('merah', s * .84, .62, .04, .16, -1, .03); kt('merah', s * .66, .62, .04, .16, -1, .03); kt('merah', s * .75, .62, .16, .03, -1, .03); } kt('merah', 0, .62, 1.3, .02, -1, .028); kt('plastik', 0, .5, 1.6, .12, -1); sisi('jingga', [[2.06, .78], [2.16, .8], [2.16, .87], [2.06, .85]], 0, .02); sisi('krom', [[.95, .5], [-.95, .5], [-.95, .54], [.95, .54]], 0, .03); }
  if (j === 3) { muka('hitam', [[-.62, .76], [.62, .76], [.7, 1.01], [-.7, 1.01]]); for (const y of [.82, .885, .95]) kt('arang', 0, y, 1.24, .016, 1, .034); for (const x of [-.45, -.23, 0, .23, .45]) kt('arang', x, .885, .016, .2, 1, .036); dk('hitam', .79, .84, .14, .32, 1); dk('lampu', .8, .84, .05, .28, 1, .036); dua('jingga', [[.4, 1.015], [.86, .98], [.86, 1.01], [.4, 1.045]], 1, .036); kt('krom', 0, 1.05, .22, .05, 1, .03); muka('hitam', [[-.74, .44], [.74, .44], [.8, .66], [-.8, .66]]); kt('plat', 0, .56, .4, .11, 1, .045); kt('krom', 0, .42, .9, .05, 1, .05); dk('merah', .78, .92, .06, .3, -1, .03); dk('merah', .62, 1.02, .28, .04, -1, .03); muka('plastik', [[-.8, .44], [.8, .44], [.8, .62], [-.8, .62]], -1); sisi('krom', [[.95, .52], [-.95, .52], [-.95, .555], [.95, .555]], 0, .03); }
  if (j === 4) { kt('hitam', 0, .36, 1.8, .26, 1); dk('krom', .27, .37, .2, .28, 1, .04); kt('plastik', 0, .37, .32, .27, 1, .045); for (const x of [.46, .56, .66, .76, .86]) dk('arang', x, .35, .03, .22, 1, .04); dk('lampu', .72, .505, .32, .022, 1, .036); for (const x of [-.09, -.03, .03, .09]) { const g = new T.TorusGeometry(.036, .008, 4, 10); g.translate(x, .44, zd(.44, x, 1) + .055); P('krom', g); } muka('hitam', [[-.86, .4], [.86, .4], [.86, .66], [-.86, .66]], -1); kt('merah', 0, .7, 1.6, .03, -1, .03); sisi('hitam', [[-.45, .4], [-.9, .4], [-.85, .78], [-.6, .78]], 0, .02); kb('hitam', 0, .81, 1.35, .9, .02, .3, .08); kb('hitam', 0, .98, -1.3, 1, .02, .75, -.24); }
  if (j === 5) { muka('hitam', [[-.8, .84], [.8, .84], [.8, 1.12], [-.8, 1.12]]); for (const y of [.91, .98, 1.05]) kt('arang', 0, y, .9, .02, 1, .034); for (const s of [-1, 1]) for (const [r, m, e] of [[.135, 'krom', .035], [.11, 'lampu', .045]]) { const g = new T.CircleGeometry(r, 16); g.translate(s * .62, .98, zd(.98, .62, 1) + e); P(m, g); } kt('krom', 0, .98, .12, .14, 1, .045); kt('putih', 0, .86, 1.7, .03, 1, .03); kb('plastik', 0, .66, 2.06, 1.86, .24, .26); kb('hitam', 0, .5, 2.04, 1.3, .12, .2); kt('plat', 0, .68, .44, .12, 1, .17); dk('lampu', .78, .68, .09, .07, 1, .17); kb('plastik', 0, .62, -2.04, 1.86, .22, .24); const c = cyl(.36, .36, .2, 18); c.rotateX(Math.PI / 2); c.translate(.1, 1.12, -2.14); P('hitam', c); const e = new T.CircleGeometry(.22, 14); e.rotateY(Math.PI); e.translate(.1, 1.12, -2.247); P('putih', e); dk('merah', .82, .98, .1, .28, -1, .03); }
  const kump = new Map(); for (const [m, g] of d) { if (!kump.has(m)) kump.set(m, []); kump.get(m).push(g.index ? g.toNonIndexed() : g); } // satu bentuk bagi setiap warna
  return GK[j] = [...kump].map(([m, gs]) => { const g = new T.BufferGeometry(); for (const [a, n] of [['position', 3], ['normal', 3], ['uv', 2]]) { const u = new Float32Array(gs.reduce((t, q) => t + q.attributes[a].array.length, 0)); let i = 0; for (const q of gs) { u.set(q.attributes[a].array, i); i += q.attributes[a].array.length; } g.setAttribute(a, new T.BufferAttribute(u, n)); } return [m, g]; });
}
function keretaS(x, z, j, ry = 0) { for (const [m, g] of bentukK(j)) add(g, m, x, G, z, ry); const t = Math.abs(Math.cos(ry)) > .7, o = JK[j]; K(x, z, t ? o.w + .15 : 4.6, t ? 4.6 : o.w + .15, 1.4); }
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
  for (let i = 0; i < 6; i++) { keretaS(-55 + i * 2.7, -40.4, i); if (i < 4) keretaS(-89 + i * 2.7, -34, [3, 1, 5, 2][i]); }; for (const [x, z] of [[-71, -29], [-57, -33.6], [-74, -34], [-90, -24], [-80, -25]]) kelapa(x, z, .8); for (const z of [-22, -27]) for (const s of [-1, 1]) lampu(-64 + s * 4.6, z);
  for (const [x, z] of [[-88, -86], [-78, -92], [-70, -98], [-58, -96], [-48, -98], [-86, -104], [-64, -106], [-42, -106]]) pokok(x, z, 2 + rnd());
  titikP('Halaman', -61, -41.5); titikP('Perpustakaan', -78.4, -43.6); halaman(-65, -36.5, 7, -31); kamera('stahb', [-50, 15, -10], [-66, 2, -54]); catat1('stahb');
}
// Kampong Ayer: dua soalan di atas titian
titikP('Titian hadapan', -28.5, 40.4); titikP('Titian belakang', 28.5, 61.7, Math.PI); kamera('ayer', [30, 11, 14], [2, 1, 48]); halaman(0, 23, 3, 20); catat1('ayer');
// ---------- MERCU TANDA: Bahtera Mahligai, Masjid Omar 'Ali Saifuddien dan Masjid Jame' 'Asr, mengikut gambar rujukan ----------
Object.assign(M, { pualam: L(0xfffbf2), bahtera: L(0xdcc896), bahteraT: L(0xb99c5e), firusP: L(0xa6d3c2), kacaM: L(0x2e5570), kelabuT: L(0x46535e), bataM: L(0x9c4a34), papanB: L(0x0d3b45), bungaR: L(0xe0568f) });
const jubinT = (n, f, ux, uy) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(ux, uy); t.anisotropy = 8; return t; };
const bintangK = (k, x, y, r, c) => { k.fillStyle = c; for (const a of [0, Math.PI / 4]) { k.save(); k.translate(x, y); k.rotate(a); k.fillRect(-r * .72, -r * .72, r * 1.44, r * 1.44); k.restore(); } };
{
  const rata = g => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; }, kakilima = (m, x0, x1, z, y, st, h = .8) => { const n = Math.max(1, Math.round((x1 - x0) / st)); for (let i = 0; i <= n; i++) C(m, x0 + (x1 - x0) * i / n, y, z, .09, .12, h, 6); B(m, (x0 + x1) / 2, y + h, z, x1 - x0 + .2, .14, .26); },
    pagarK = (m, x, z, w, d, y, st = 1.2) => { for (const s of [-1, 1]) { kakilima(m, x - w / 2, x + w / 2, z + s * d / 2, y, st); const n = Math.round(d / st); for (let i = 1; i < n; i++) C(m, x + s * w / 2, y, z - d / 2 + d * i / n, .09, .12, .8, 6); B(m, x + s * w / 2, y + .8, z, .26, .14, d); } },
    gerbang = (x, y, z, w, h, ry, kc = M.kacaM, bk = M.pualam) => { const nx = Math.sin(ry), nz = Math.cos(ry); add(archG(w + .42, h + .32), bk, x + nx * .05, y - .02, z + nz * .05, ry); add(archG(w, h), kc, x + nx * .09, y, z + nz * .09, ry); },
    KUB = lathe([[.97, 0], [1.02, .16], [1.03, .36], [.98, .6], [.86, .84], [.67, 1.04], [.43, 1.19], [.2, 1.28], [.1, 1.33], [.08, 1.42], [.045, 1.46], [.03, 1.7], [0, 1.72]], 32), kubah = (x, y, z, r) => add(KUB, M.emas, x, y, z, 0, 0, 0, r),
    cerucuk = (x, y, z, r, h, m = M.pualam) => { C(m, x, y, z, r, r * 1.08, h, 8); C(m, x, y + h, z, r * 1.35, r * 1.1, .22, 8); for (let i = 0; i < 6; i++) { const a = i * 1.0472; C(m, x + Math.cos(a) * r * .85, y + h + .2, z + Math.sin(a) * r * .85, .07, .07, r * 1.5, 5); } C(m, x, y + h + .2 + r * 1.5, z, r * 1.2, r * 1.2, .16, 8); kubah(x, y + h + .34 + r * 1.5, z, r); },
    tiub = (m, p, r) => add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))), 10, r, 6), m, 0, 0, 0);

  // ---------- BAHTERA MAHLIGAI: badan melengkung, haluan tinggi bergerigi, dua anjung firus dan mahligai bertingkat di tengah ----------
  const X = -23, Z = -54, LB = 14, geladak = u => { const a = Math.max(0, Math.abs(u) - .58) / .42; return G + a * a * (u > 0 ? 6.2 : 4.4); }, lebar = u => Math.max(.1, 3.5 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3)), .55)), hala = u => Math.max(0, Math.abs(u) - .7) / .3;
  const jalur = (m, f, n = 36) => { const p = [], uv = [], ix = []; let L0 = 0; for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n, q = f(u); L0 = q.length; q.forEach(([z, y], j) => { p.push(X + u * LB + (u > 0 ? 1 : -.5) * hala(u) * Math.max(0, y - G) * .12, y, Z + z); uv.push(i / n * 12, j); }); } for (let i = 0; i < n; i++) for (let j = 0; j < L0 - 1; j++) { const a = i * L0 + j, b = a + L0; ix.push(a, b, a + 1, a + 1, b, b + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); add(g, m, 0, 0, 0); };
  const lunas = u => -1 + Math.pow(Math.abs(u), 5) * (u > 0 ? 3.4 : 2.6), sisi = (s, f) => u => { const q = f(u).map(([z, y]) => [z * s, y]); return s > 0 ? q : q.reverse(); };
  for (const s of [-1, 1]) { // tiga jalur warna pada setiap sisi
    jalur(M.bahteraT, sisi(-s, u => { const w = lebar(u), y = geladak(u), k = lunas(u); return [[w * .98, k + (y - k) * .62], [w * .8, k + (y - k) * .25], [0, k]]; }));
    jalur(M.bahtera, sisi(-s, u => { const w = lebar(u), y = geladak(u), k = lunas(u); return [[w + .06, y + .05], [w + .04, k + (y - k) * .8], [w * .98, k + (y - k) * .6]]; }));
    jalur(M.emas, sisi(-s, u => { const w = lebar(u), y = geladak(u); return [[w + .16, y + .16], [w + .2, y + .06], [w + .1, y - .06]]; }));
  }
  jalur(M.marmar, u => { const w = lebar(u), y = geladak(u) + .06; return [[w, y], [0, y], [-w, y]]; });
  for (const s of [-1, 1]) for (let i = -8; i <= 8; i++) { const u = i / 14.5, x = X + u * LB; if (Math.abs(x + 20) < 1.7) continue; C(M.firusP, x, G, Z + s * (lebar(u) - .12), .08, .1, .75, 6); if (Math.abs(x + 1 + 20) >= 1.9 && i < 8) B(M.bahtera, x + LB / 29, G + .72, Z + s * (lebar(u) - .12), LB / 14.5 + .1, .12, .2); }
  for (let i = 0; i < 9; i++) { const u = .7 + i * .032, x = X + u * LB + hala(u) * (geladak(u) - G) * .12; add(new T.ConeGeometry(.2, .75, 5), i > 5 ? M.merah : M.emas, x, geladak(u) + .45, Z, 0, 0, .55); if (i < 7) { const v = -.72 - i * .034; add(new T.ConeGeometry(.18, .62, 5), i > 4 ? M.merah : M.emas, X + v * LB - hala(v) * (geladak(v) - G) * .06, geladak(v) + .4, Z, 0, 0, -.5); } }
  const anjung = x => { // anjung kecil berbumbung firus
    B(M.krim, x, G, Z, 4.7, .14, 4.2); for (const a of [-2, -.68, .68, 2]) for (const b of [-1, 1]) { C(M.pualam, x + a, G + .1, Z + b * 1.8, .11, .14, 2.6, 8); if (a < 1.5) { const g = new T.TorusGeometry(.6, .07, 5, 12, Math.PI); add(g, M.firusP, x + a + .66, G + 2.05, Z + b * 1.8); } }
    B(M.bahtera, x, G + 2.65, Z, 4.5, .22, 4.3); const sh = new T.Shape(); sh.moveTo(-2.75, 0); sh.quadraticCurveTo(-1.5, .55, -.16, 2.7); sh.lineTo(.16, 2.7); sh.quadraticCurveTo(1.5, .55, 2.75, 0); sh.lineTo(-2.75, 0);
    for (const [m, L_, k, dy] of [[M.firusP, 4.6, 1, 0], [M.bahtera, 4.9, .93, -.02]]) { const g = new T.ExtrudeGeometry(sh, { depth: L_, bevelEnabled: false, curveSegments: 8 }).toNonIndexed ? new T.ExtrudeGeometry(sh, { depth: L_, bevelEnabled: false, curveSegments: 8 }) : null; g.translate(0, 0, -L_ / 2); const q = g.attributes.position; for (let i = 0; i < q.count; i++) { q.setZ(i, q.getZ(i) * (1 - .2 * q.getY(i) / 2.7)); q.setY(i, q.getY(i) * k); } add(rata(g), m, x, G + 2.84 + dy, Z, Math.PI / 2); }
    B(M.emas, x, G + 5.5, Z, 3.8, .14, .22); for (const a of [-2, 2]) for (const b of [-1, 1]) K(x + a, Z + b * 1.8, .3, .3, 3); };
  anjung(X - 7); anjung(X + 7);
  { const X = -23.7; // mahligai di tengah
    const tingkat = (y, w, h, m) => { const g = lathe([[1.42, 0], [1.02, .16], [.72, .42], [.52, .74], [.42, 1]], 4).rotateY(Math.PI / 4).scale(w / 2, h, w / 2); add(rata(g), m, X, y, Z); B(M.emas, X, y - .14, Z, w * 1.02, .16, w * 1.02); for (const a of [-1, 1]) for (const b of [-1, 1]) { const e = w * .5; tiub(M.emas, [[X + a * e * .96, y + .02, Z + b * e * .96], [X + a * e * 1.2, y + .1, Z + b * e * 1.2], [X + a * e * 1.36, y + .5, Z + b * e * 1.36], [X + a * e * 1.26, y + .92, Z + b * e * 1.26]], .085); } };
    B(M.bahtera, X, G, Z, 4.2, 1.1, 3.8); B(M.emas, X, G + 1.05, Z, 4.35, .12, 3.95); for (const s of [-1, 1]) for (const a of [-1.3, 0, 1.3]) B(M.emas, X + a, G + .25, Z + s * 1.91, .85, .6, .04);
    for (const a of [-1.75, -.6, .6, 1.75]) for (const b of [-1, 1]) { C(M.pualam, X + a, G + 1.1, Z + b * 1.6, .11, .14, 3.1, 8); if (a < 1.5) add(new T.TorusGeometry(.52, .08, 5, 12, Math.PI), M.bahtera, X + a + .57, G + 3.6, Z + b * 1.6); } for (const a of [-1, 1]) C(M.pualam, X + a * 1.75, G + 1.1, Z, .11, .14, 3.1, 8);
    B(M.firusP, X, G + 4.15, Z, 4.1, .55, 3.8); B(M.bahtera, X, G + 4.7, Z, 4.5, .16, 4.3); tingkat(G + 5, 4.7, 1.7, M.firusP); B(M.bahtera, X, G + 6.4, Z, 2.1, .7, 2.1); tingkat(G + 7.2, 2.7, 1.5, M.firusP);
    C(M.emas, X, G + 8.6, Z, .06, .16, .9, 8); add(ball(.2, 8), M.emas, X, G + 9.1, Z); for (const s of [-1, 1]) add(new T.ConeGeometry(.24, 1.1, 4), M.emas, X + s * .45, G + 9.62, Z, 0, 0, -s * 1.05); add(new T.ConeGeometry(.12, .5, 5), M.emas, X, G + 9.65, Z); K(X, Z, 4.3, 3.9, 8); }
  // titian berpagar firus: dari tebing ke bahtera, dan terus ke halaman masjid
  tanah(-21.2, -18.8, -46.4, -46, M.marmar); W(-21.2, -18.8, -51.6, -46); W(-21.2, -18.8, -62.6, -56.4); W(-32.4, -13.6, -56.9, -51.1);
  for (const [a, b] of [[-50.4, -45.6], [-62.4, -57.6]]) { B(M.marmar, -20, G - .3, (a + b) / 2, 2.8, .36, b - a); for (const s of [-1, 1]) { const n = Math.round((b - a) / 1.1); for (let i = 0; i <= n; i++) C(M.firusP, -20 + s * 1.36, G, a + (b - a) * i / n, .09, .11, .85, 6); B(M.bahtera, -20 + s * 1.36, G + .82, (a + b) / 2, .22, .13, b - a + .2); } for (const z of [a + 1, b - 1]) for (const s of [-1, 1]) C(M.bahteraT, -20 + s * 1.1, -1, z, .16, .2, G + .8, 8); }
  lampu(-26.9, -51.6); lampu(-13.2, -55.9);

  // ---------- MASJID OMAR 'ALI SAIFUDDIEN: pualam putih, gerbang tirus tinggi, gendang kubah bertiang dan menara utama ----------
  { const z = -88, P_ = M.pualam; B(M.marmar, 0, G, z, 40, .5, 32); B(P_, 0, G, z, 32, 8.4, 26); B(M.marmar, 0, G + 8.2, z, 33.4, .5, 27.4); pagarK(P_, 0, z, 32.8, 26.8, G + 8.7);
    for (const s of [-1, 1]) { for (const x of [7.6, 9.6, 11.6, 13.6]) { gerbang(s * x, G + .9, z + 13, 1.15, 5.6, 0); add(new T.CircleGeometry(.32, 8), M.kacaM, s * x, G + 7.3, z + 13.06); } for (let k = -11; k <= 11; k += 2) { gerbang(s * 16, G + .9, z + k, 1.15, 5.6, s * Math.PI / 2); } }
    B(P_, 0, G + 8.6, z, 22, 4.4, 19); B(M.marmar, 0, G + 12.8, z, 23, .4, 20); pagarK(P_, 0, z, 22.6, 19.6, G + 13.2, 1.4); for (const s of [-1, 1]) for (let k = -9; k <= 9; k += 1.8) { gerbang(k, G + 9.6, z + s * 9.5, .8, 2.7, s > 0 ? 0 : Math.PI); if (Math.abs(k) < 8) gerbang(s * 11, G + 9.6, z + k, .8, 2.7, s * Math.PI / 2); }
    C(P_, 0, G + 13, z, 8.4, 8.8, 1.2, 32); C(P_, 0, G + 14, z, 7.1, 7.1, 5, 32); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, b = a + Math.PI / 24; gerbang(Math.sin(a) * 7.05, G + 14.3, z + Math.cos(a) * 7.05, .92, 3.7, a); C(P_, Math.sin(b) * 7.75, G + 14.1, z + Math.cos(b) * 7.75, .15, .18, 4.6, 7); }
    C(M.marmar, 0, G + 18.6, z, 8.5, 8.1, .6, 32); C(P_, 0, G + 19.2, z, 7.9, 8.2, .5, 32); kubah(0, G + 19.6, z, 7.7); C(P_, 0, G + 29.3, z, .9, 1.3, 1.2, 12); for (let i = 0; i < 8; i++) { const a = i * .7854; C(P_, Math.cos(a) * .72, G + 30.3, z + Math.sin(a) * .72, .09, .09, 1.5, 5); } C(P_, 0, G + 31.7, z, 1.1, 1.1, .2, 12); dome(0, G + 31.8, z, .9);
    B(P_, 0, G, z + 16, 12, 11, 5); B(M.marmar, 0, G + 10.8, z + 16, 13, .5, 6); pagarK(P_, 0, z + 16, 12.4, 5.4, G + 11.3, 1.2); add(archG(7.2, 10), M.marmar, 0, G, z + 18.55); add(archG(6.4, 9.4), M.emas, 0, G, z + 18.6); add(archG(6, 9.1), M.kacaM, 0, G, z + 18.64); add(archG(3.6, 6), M.kayu, 0, G, z + 18.72); B(M.emas, 0, G, z + 18.75, .08, 5.6, .06); for (const s of [-1, 1]) { add(new T.TorusGeometry(.2, .05, 6, 12), M.emas, s * .4, G + 2, z + 18.8); for (const y of [.8, 6]) gerbang(s * 4.7, G + y, z + 18.5, 1.1, 3.9, 0); cerucuk(s * 6.3, G, z + 18.4, .62, 12.4); }
    for (let i = 0; i < 3; i++) B(M.marmar, 0, G, z + 18.6 + .55 * (3 - i) / 2, 9 - i * .6, .09 * (i + 1), .55 * (3 - i));
    for (const s of [-1, 1]) { for (const t of [-1, 1]) { cerucuk(s * 16.2, G, z + t * 13.2, 1, 13.4); cerucuk(s * 10.6, G + 12.8, z + t * 9.2, .9, 2.4); } cerucuk(s * 16.2, G + 8.6, z, .8, 2.6); }
    K(0, z, 36, 30, 20); K(0, z + 16, 14, 5.4, 11);
    // sayap rendah dan menara utama di sebelah kanan
    B(P_, 21, G, -94, 9.6, 5.4, 15); B(M.marmar, 21, G + 5.2, -94, 10, .35, 15.6); pagarK(P_, 21, -94, 9.6, 15, G + 5.5, 1.5); for (let k = -3.6; k <= 3.7; k += 1.8) gerbang(21 + k, G + .5, -86.5, 1.05, 4, 0); for (let k = -6.3; k <= 6.4; k += 1.8) gerbang(25.8, G + .5, -94 + k, 1.05, 4, Math.PI / 2); K(21, -94, 10, 15.6, 7);
    const mx = 22, mz = -76; B(P_, mx, G, mz, 4.8, 12, 4.8); B(M.marmar, mx, G + 11.8, mz, 5.8, .4, 5.8); pagarK(P_, mx, mz, 5.4, 5.4, G + 12.2, .9); for (const a of [0, 1, 2, 3]) { const r = a * Math.PI / 2; gerbang(mx + Math.sin(r) * 2.4, G + .8, mz + Math.cos(r) * 2.4, 1.6, 5, r); gerbang(mx + Math.sin(r) * 2.4, G + 7, mz + Math.cos(r) * 2.4, 1.3, 3.6, r); }
    C(P_, mx, G + 12, mz, 1.75, 1.95, 19, 8); for (const y of [19, 26, 31]) { C(M.marmar, mx, G + y - .7, mz, 2.7, 1.8, .7, 16); C(P_, mx, G + y, mz, 2.75, 2.75, .18, 16); for (let i = 0; i < 16; i++) { const a = i * .3927; C(P_, mx + Math.cos(a) * 2.55, G + y + .15, mz + Math.sin(a) * 2.55, .07, .07, .75, 5); } add(new T.TorusGeometry(2.55, .09, 5, 20), P_, mx, G + y + .95, mz, 0, Math.PI / 2); } for (const y of [13.4, 20.4, 27.2]) for (let i = 0; i < 4; i++) { const r = i * Math.PI / 2 + Math.PI / 8; gerbang(mx + Math.sin(r) * 1.72, G + y, mz + Math.cos(r) * 1.72, .7, 3, r); }
    for (let i = 0; i < 8; i++) { const a = i * .7854; C(P_, mx + Math.cos(a) * 1.4, G + 31.1, mz + Math.sin(a) * 1.4, .13, .15, 3.2, 6); } C(M.kacaM, mx, G + 31, mz, .9, .9, 3.2, 10); C(P_, mx, G + 34.2, mz, 1.9, 1.7, .35, 16); kubah(mx, G + 34.5, mz, 1.6); K(mx, mz, 5.4, 5.4, 40); }

  // ---------- MASJID JAME' 'ASR: kubah emas besar, dua kubah pengapit, empat menara bercorak dan dataran jubin berdinding gerbang ----------
  { const x = -135, z = -56, P_ = M.pualam, D = M.kelabuT; B(M.marmar, x, G, z, 42, .5, 31); B(D, x, G, z, 35.4, 1, 25.4); B(P_, x, G, z, 35, 9, 25); B(D, x, G + 8.9, z, 36, .5, 26); B(P_, x, G + 9.4, z, 34.4, .9, 24.4); B(D, x, G + 10.2, z, 35, .2, 25);
    const lajur = (cx, cz, ry) => { const nx = Math.sin(ry), nz = Math.cos(ry); add(archG(2.7, 6.9), D, cx + nx * .06, G + 1, cz + nz * .06, ry); add(archG(2.2, 6.4), M.emas, cx + nx * .1, G + 1, cz + nz * .1, ry); for (let i = 0; i < 5; i++) B(M.kaca, cx + nx * .12, G + 1.5 + i * .85, cz + nz * .12, ry ? .06 : 1.9, .3, ry ? 1.9 : .06); B(M.firusP, cx + nx * .06, G + 8.1, cz + nz * .06, ry ? .1 : 2.4, .5, ry ? 2.4 : .1); };
    for (const s of [-1, 1]) { for (const k of [8.7, 11.8, 14.9]) lajur(x + s * k, z + 12.5, 0); for (let k = -10; k <= 10; k += 3.3) lajur(x + s * 17.5, z + k, s * Math.PI / 2); for (const k of [7.2, 10.25, 13.35, 16.5]) { C(P_, x + s * k, G, z + 13.1, .24, .3, 7.6, 8); C(D, x + s * k, G + 7.5, z + 13.1, .4, .28, .4, 8); } }
    // muka depan
    B(D, x, G, z + 13.4, 14.4, 1, 6.4); B(P_, x, G, z + 13.4, 14, 12.4, 6); B(D, x, G + 10.2, z + 13.4, 14.3, .28, 6.3); B(D, x, G + 12.2, z + 13.4, 14.8, .4, 6.8); for (let i = 0; i < 15; i++) gerbang(x - 6.3 + i * .9, G + 10.65, z + 16.4, .5, 1.3, 0, D);
    add(archG(8.6, 9.4), M.bahteraT, x, G, z + 16.45); add(archG(7.8, 8.8), D, x, G, z + 16.5); add(archG(4.6, 7.2), M.kacaM, x, G, z + 16.54); for (const s of [-1, 1]) for (const y of [1.6, 5.9]) { B(M.emas, x + s * 5.5, G + y - .12, z + 16.4, 1.7, 3.1, .08); B(M.bataM, x + s * 5.5, G + y, z + 16.44, 1.45, 2.86, .08); }
    { const r = new T.Shape(); r.absarc(0, 1.6, 3.1, 0, Math.PI, false); r.lineTo(-3.1, 0); r.lineTo(-2.3, 0); r.lineTo(-2.3, 1.6); r.absarc(0, 1.6, 2.3, Math.PI, 0, true); r.lineTo(2.3, 0); r.lineTo(3.1, 0); r.lineTo(3.1, 1.6); add(new T.ExtrudeGeometry(r, { depth: 1.1, bevelEnabled: false, curveSegments: 16 }), P_, x, G, z + 16.4); B(M.kayu, x, G, z + 16.6, 3.4, 3.4, .1); B(M.emas, x, G, z + 16.68, .08, 3.4, .06); for (const s of [-1, 1]) add(new T.TorusGeometry(.18, .045, 6, 12), M.emas, x + s * .35, G + 1.6, z + 16.72); }
    // kubah
    B(P_, x, G + 10, z, 19, 2.6, 19); B(D, x, G + 12.5, z, 19.6, .35, 19.6); C(P_, x, G + 12.6, z, 8, 8.3, 3.2, 32); for (let i = 0; i < 26; i++) { const a = i * Math.PI / 13; gerbang(x + Math.sin(a) * 8.05, G + 13, z + Math.cos(a) * 8.05, 1, 2.3, a, D); } C(D, x, G + 15.7, z, 8.5, 8.3, .4, 32); kubah(x, G + 16, z, 8.2);
    const kecil = (a, b, y, r) => { C(P_, a, y, b, r, r * 1.05, r * 1.5, 12); C(D, a, y + r * 1.5, b, r * 1.12, r * 1.04, .25, 12); kubah(a, y + r * 1.5 + .2, b, r); };
    for (const s of [-1, 1]) { kecil(x + s * 5.4, z + 13.4, G + 12.5, 1.75); for (const t of [-1, 0, 1]) kecil(x + s * 13.4, z + t * 8.6, G + 10.2, 1.45); kecil(x + s * 5, z - 10.6, G + 10.2, 1.3); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const c = x + a * 20.4, e = z + b * 14.6; B(D, c, G, e, 3.5, 1, 3.5); B(P_, c, G + 1, e, 3.1, 8.6, 3.1); B(D, c, G + 9.5, e, 3.5, .35, 3.5); C(P_, c, G + 9.8, e, 1.4, 1.5, 17, 12); for (const [y, h] of [[11, .5], [13, 1.4], [16.6, .5], [20.6, 1.4], [23.2, .5]]) C(y % 1 > .5 ? M.firusP : D, c, G + y, e, 1.52, 1.55, h, 12); for (const y of [18.6, 25.6]) { C(D, c, G + y - .5, e, 2.15, 1.5, .5, 12); C(P_, c, G + y, e, 2.2, 2.2, .5, 12); C(M.firusP, c, G + y + .5, e, 2.05, 2.05, .3, 12); } C(P_, c, G + 26.4, e, 1.15, 1.3, 2.4, 12); for (let i = 0; i < 6; i++) { const r = i * 1.0472; gerbang(c + Math.sin(r) * 1.2, G + 26.6, e + Math.cos(r) * 1.2, .55, 1.7, r, D); } C(D, c, G + 28.8, e, 1.5, 1.3, .3, 12); kubah(c, G + 29, e, 1.4); K(c, e, 3.8, 3.8, 30); }
    K(x, z, 37, 27, 14); K(x, z + 13.8, 15, 6.4, 13);
    // dataran jubin bintang, dinding gerbang berjubin dan pasu bunga
    const lt = jubinT(256, (k, n) => { k.fillStyle = '#efe3cf'; k.fillRect(0, 0, n, n); bintangK(k, n / 2, n / 2, 74, '#c8573a'); bintangK(k, n / 2, n / 2, 40, '#efe3cf'); for (const a of [0, n]) for (const b of [0, n]) bintangK(k, a, b, 40, '#d98a52'); k.strokeStyle = '#cdb89a'; k.lineWidth = 3; k.strokeRect(0, 0, n, n); }, 5, 9), pg = new T.PlaneGeometry(15, 27.4); pg.rotateX(-Math.PI / 2); add(pg, L(0xffffff, { map: lt }), x, G + .05, -25.7);
    const lp = L(0xffffff, { map: jubinT(256, (k, n) => { k.fillStyle = '#dfe3ea'; k.fillRect(0, 0, n, n); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const a = (i + .5) * n / 4, b = (j + .5) * n / 4; bintangK(k, a, b, 25, '#7c93b8'); bintangK(k, a, b, 19, '#f6efe0'); bintangK(k, a, b, 12, (i + j) % 2 ? '#e0913f' : '#5a78a6'); } }, .5, .5), side: T.DoubleSide });
    for (const s of [-1, 1]) { const wx = x + s * 7.9; B(P_, wx, G, -25.6, .7, .7, 24.4); B(P_, wx, G + 3.5, -25.6, .7, .7, 24.4); B(D, wx, G + 4.2, -25.6, 1, .22, 24.8); for (let i = 0; i <= 8; i++) { const c = -37.6 + i * 3; B(P_, wx, G, c, .74, 3.6, .55); B(D, wx - s * .39, G + .9, c, .04, 2.3, .26); if (i < 8) { const m = c + 1.5, buka = i % 3 === 1; if (!buka) { B(P_, wx + s * .16, G + .6, m, .3, 3, 2.6); add(archG(2.2, 2.75), D, wx - s * .01, G + .7, m, -s * Math.PI / 2); add(archG(1.95, 2.55), lp, wx - s * .05, G + .7, m, -s * Math.PI / 2); } else B(M.hijau, wx + s * .8, G, m, 1, 1.5, 2.4); } } K(wx, -25.6, .9, 25, 4); }
    B(M.kelabuT, x, G, -27, 2.6, .3, 4.6); B(M.air ?? M.kacaBiru, x, G + .28, -27, 2.1, .08, 4.1); for (const c of [-28.2, -25.8]) { C(P_, x, G + .3, c, .75, .45, .9, 12); for (let i = 0; i < 9; i++) add(ball(.26, 6), i % 3 ? M.bungaR : M.daun, x + Math.cos(i * 2.4) * .42, G + 1.3 + (i % 3) * .14, c + Math.sin(i * 2.4) * .42); } K(x, -27, 2.9, 4.9, 1.5); }
}
// ---------- papan arah: teks dan anak panah besar supaya jalan ke masjid dan pasar mudah dijumpa ----------
function papanTuju(x, z, ry, baris, luas = 0) { // baris: [teks, arah], arah: -1 kiri, 0 terus, 1 kanan
  const w = 5.2, h = .98, c = Math.cos(ry), s = Math.sin(ry), y0 = G + (luas ? 2.3 : 2.1), tp = y0 - G + baris.length * 1.12, d = luas || w * .47; // luas: papan gantung merentangi jalan
  for (const q of [-1, 1]) { const u = x + q * d * c, v = z - q * d * s; C(M.gelap, u, G, v, .1, .13, tp + .1, 8); add(ball(.17, 8), M.emas, u, G + tp + .2, v); K(u, v, .3, .3, 4); } if (luas) B(M.gelap, x, G + tp - .02, z, luas * 2, .14, .14, ry);
  baris.forEach(([teks, a], i) => { const k0 = document.createElement('canvas'); k0.width = 768; k0.height = 144; const k = k0.getContext('2d'), t = new T.CanvasTexture(k0); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const f = () => { const b = tx(teks), kn = a > 0, px = kn ? 768 - 76 : 76; k.fillStyle = '#0d3b45'; k.fillRect(0, 0, 768, 144); k.strokeStyle = '#ffc93c'; k.lineWidth = 8; k.strokeRect(8, 8, 752, 128); k.fillStyle = '#ffc93c'; k.fillRect(px - 60, 16, 120, 112); k.save(); k.translate(px, 72); k.rotate(a * Math.PI / 2); k.fillStyle = '#0d3b45'; k.beginPath(); for (const [u, v] of [[0, -42], [40, 2], [15, 2], [15, 42], [-15, 42], [-15, 2], [-40, 2]]) k.lineTo(u, v); k.fill(); k.restore();
      k.fillStyle = '#fff4dc'; k.textAlign = 'center'; k.textBaseline = 'middle'; teksKanvas(k, [b], 0, 0, 570, 66); k.fillText(b, kn ? 318 : 450, 74); t.needsUpdate = true; }; f(); TANDA.add(f);
    const y = y0 + (baris.length - 1 - i) * 1.12 + h / 2, m = new T.Mesh(new T.PlaneGeometry(w, h), L(0xffffff, { map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .4 })); m.position.set(x + OX + s * .12, y, z + c * .12); m.rotation.y = ry; B(M.gelap, x, y - h / 2 - .05, z, w + .1, h + .1, .14, ry); B(M.emas, x - s * .09, y - h / 2 + .06, z - c * .09, w - .16, h - .12, .04, ry); B(M.papanB, x - s * .11, y - h / 2 + .13, z - c * .11, w - .3, h - .26, .04, ry); tanda.add(m); });
}
papanTuju(-56.6, -21.4, 0, [['Menuju ke Masjid', 1], ['Menuju ke Pasar', 1]]); // dilihat dari tempat mula STA HB
papanTuju(0, -25.4, 0, [['Menuju ke Masjid', 0], ['Menuju ke Pasar', 1]], 4.5); // dari jeti
for (const x of [-46, -9]) papanTuju(x, -16.6, -Math.PI / 2, [['Menuju ke Masjid', x > -20 ? -1 : 0], ['Menuju ke Pasar', 0]], 2.9); // berjalan dari sekolah di tepi sungai
papanTuju(0, -36.4, Math.PI, [['Menuju ke Pasar', -1]], 4.5); // balik dari masjid
papanTuju(-25.6, -40.4, Math.PI / 2, [['Menuju ke Masjid', 1]]); // dari laluan bahtera

// ---------- rimba dan bukit latar ----------
tanah(-260, 260, -190, -114, M.rumput, false); tanah(-260, 260, 90, 150, M.rumput, false);
for (let i = 0; i < 230; i++) { const x = -250 + rnd() * 500, b = rnd() < .72, r = 4 + rnd() * 5; add(new T.IcosahedronGeometry(r, 1), M.rimba, x, 1 + r * .3, b ? -124 - rnd() * 30 : 94 + rnd() * 20); }
for (let i = 0; i < 16; i++) { const a = 40 + rnd() * 34; add(new T.IcosahedronGeometry(a, 2), M.rimba, -290 + i * 38, -a * .5, -225 - rnd() * 40); }

const satah = [new T.Plane(new T.Vector3(0, -1, 0), 0)], bahanCermin = new Map();
function siap(b) { // cantum satu zon + pantulannya di air
  const dunia = bake(b), cermin = new T.Group(); dunia.add(tanda); S.add(dunia); for (const m of dunia.children) if (m.isMesh) { if (!bahanCermin.has(m.material)) { const b = m.material.clone(); b.clippingPlanes = satah; bahanCermin.set(m.material, b); } cermin.add(new T.Mesh(m.geometry, bahanCermin.get(m.material))); }
  dunia.userData.bakar = dunia.children.filter(m => m.isMesh).map(m => m.geometry); cermin.scale.y = -1; S.add(cermin); return { dunia, cermin };
}
const lepasZon = z => { if (TEL) for (const id in HTX) HTX[id].forEach(t => t.dispose()); if (MUTU.tunggu != null) pakaiMutu(MUTU.tunggu); ZON.forEach((o, k) => { if (o && k !== z) for (const g of o.dunia.userData.bakar || []) g.dispose(); }); }; // bebaskan memori GPU zon lain (dan helaian watak pada telefon; dimuatkan semula sendiri apabila diperlukan); hanya geometri binaan, kerana geometri watak dikongsi antara zon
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
const ruang = bake(dalam); ruang.visible = false; S.add(ruang); ruang.add(GRF.sinar([-20, -12, -4, 4, 12, 20].map(z => [-17.6, G + 5.6, IZ + z]), 2.6, 5, 15));

// ---------- langit, cahaya, air ----------
const langit = new T.Mesh(new T.SphereGeometry(700, 32, 32), GRF.langit()); S.add(langit);
const hemi = new T.HemisphereLight(0xb9b4e8, 0xb8764a, 1.7), sun = new T.DirectionalLight(0xffc489, 2.7); S.add(hemi, sun, sun.target);
sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 220 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; R.shadowMap.autoUpdate = false;
// ---------- mutu paparan: 0 paling ringan, 3 paling cantik. Automatik mengukur kelancaran sebenar semasa bermain ----------
const BYG = new T.MeshBasicMaterial({ color: 0x140c08, transparent: true, opacity: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), g = k.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.62)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })() }), bayangG = new T.CircleGeometry(.5, 20).rotateX(-Math.PI / 2); // bayang sentuh: gelap di tapak kaki, pudar ke tepi. Lebih nipis apabila bayang matahari dihidupkan
// telefon dan tablet bermula pada tahap ringan dan naik sendiri jika peranti mampu, hanya semasa bertukar tempat supaya tidak tersentak
const TEL = matchMedia('(pointer:coarse)').matches;
const MUTU = { pilih: 'auto', px: 1, t: TEL ? 1 : (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4 ? 2 : 3, had: 4, n: 0, jum: 0, elok: 0, bingkai: 0 }; try { const m = JSON.parse(localStorage.getItem('jejaknur-mutu')); if (m && ['auto', 'ultra', 'tinggi', 'sederhana', 'ringan'].includes(m.pilih)) MUTU.pilih = m.pilih; if (m?.t >= 0 && m.t <= 4 && (!TEL || m.v === 2)) MUTU.t = m.t; if (TEL && m?.v === 2 && m.px >= .6 && m.px <= 1) MUTU.px = m.px; } catch {}
const HAD = () => TEL ? 2 : 4; MUTU.had = HAD(); // telefon: automatik setakat Sederhana; Tinggi dan Ultra boleh dipilih sendiri
const simpanM = () => { try { localStorage.setItem('jejaknur-mutu', JSON.stringify({ pilih: MUTU.pilih, t: MUTU.tunggu ?? MUTU.t, px: MUTU.px, v: 2 })); } catch {} }, nisbahP = () => R.setPixelRatio(Math.min(devicePixelRatio, [TEL ? .95 : .75, TEL ? 1.2 : 1, 1.25, 1.5, 1.5][MUTU.t]) * MUTU.px);
const cerminHidup = () => false, // digantikan oleh pantulan satah sebenar dalam grafik.js
  jarakN = () => [38, 50, 75, 110, 110][MUTU.t];
function pakaiMutu(t) {
  MUTU.t = t; MUTU.n = MUTU.jum = MUTU.elok = 0; MUTU.langkau = 5; MUTU.tunggu = null; nisbahP(); const by = t >= 2, sz = t >= 3 ? 2048 : 1024; sun.castShadow = by; BYG.opacity = by ? .42 : .62; if (sun.shadow.mapSize.x !== sz) { sun.shadow.mapSize.set(sz, sz); sun.shadow.map?.dispose(); sun.shadow.map = null; } R.shadowMap.needsUpdate = true;
  for (const m of GRF.bahan) m.needsUpdate = true; GRF.lepas?.();
  S.fog.far = [230, 300, 420, 420, 420][t]; S.fog.near = [60, 75, 90, 90, 90][t]; simpanM(); if (typeof saiz === 'function') { saiz(); papar(); }
}
const pilihMutu = p => { MUTU.pilih = p; MUTU.px = 1; MUTU.had = HAD(); pakaiMutu({ ultra: 4, tinggi: 3, sederhana: 2, ringan: 1 }[p] ?? MUTU.t); };
function ukurMutu(rl) { // dipanggil setiap bingkai semasa bermain
  R.shadowMap.needsUpdate = MUTU.t >= 3 || ++MUTU.bingkai % (TEL ? 3 : 2) === 0; if (MUTU.kunci || MUTU.pilih !== 'auto' || document.hidden || rl > 3) return; if (MUTU.langkau > 0) { MUTU.langkau--; return; } MUTU.jum += Math.min(rl, .25); MUTU.n++; if (MUTU.n < 80 && !(MUTU.jum > 1.6 && MUTU.n >= 4 && MUTU.jum / MUTU.n > 1 / 30)) return; // peranti perlahan dikesan dalam kira-kira 2 saat
  const p = MUTU.jum / MUTU.n; MUTU.n = MUTU.jum = 0;
  if (TEL && p > 1 / 40 && MUTU.px === 1) MUTU.p0 = p; if (TEL && MUTU.px <= .7 && p > 1 / 40 && p < 1 / 27 && p > .92 * MUTU.p0) { MUTU.kunci = 1; MUTU.px = .9; nisbahP(); simpanM(); return; } // telefon mengehadkan 30 bingkai (contohnya Mod Kuasa Rendah): mengurangkan ketajaman tidak membantu, jadi kekalkan yang cantik
  if (TEL && p > 1 / 40 && MUTU.px > .7 && (p < 1 / 20 || !MUTU.t)) { MUTU.elok = 0; MUTU.px = Math.max(.65, MUTU.px - (p > 1 / 28 ? .2 : .1)); MUTU.langkau = 5; nisbahP(); simpanM(); return; } // kurangkan ketajaman dahulu: serta-merta, tanpa membina semula pelorek
  if (p > 1 / 34 && MUTU.t > 0) { const t = Math.max(0, MUTU.t - (p > 1 / 14 ? 2 : 1)); MUTU.had = t; if (TEL) MUTU.px = Math.max(MUTU.px, .8); pakaiMutu(t); } else if (p < 1 / 54 && MUTU.t < HAD() && (MUTU.t < MUTU.had || (MUTU.cuba ?? 0) < 2)) { if (++MUTU.elok >= (MUTU.t < MUTU.had ? 5 : 20)) { if (MUTU.t >= MUTU.had) { MUTU.cuba = (MUTU.cuba ?? 0) + 1; MUTU.had = MUTU.t + 1; } MUTU.elok = 0; if (TEL) { if (MUTU.px < 1) { MUTU.px = Math.min(1, MUTU.px + .1); nisbahP(); } else MUTU.tunggu = MUTU.t + 1; simpanM(); } else pakaiMutu(MUTU.t + 1); } } else MUTU.elok = 0; // jika lancar lama, cuba naik semula (paling banyak dua kali)
}
pakaiMutu(MUTU.pilih === 'auto' ? MUTU.t : { ultra: 4, tinggi: 3, sederhana: 2, ringan: 1 }[MUTU.pilih]);
const lm = [-12, 10].map(z => { const p = new T.PointLight(0xffc27a, 260, 44, 1.7); p.position.set(0, G + 6, IZ + z); ruang.add(p); return p; });
const air = GRF.air(); S.add(air); siapGrafik(R, S, air, sun);

