// Dunia 3D baharu Bilik PBS: pusat rekod pentaksiran dengan ruang tamu, empat bilik dan Ruangan Peperiksaan Dalaman bersiling tinggi.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tekstur, hdri, bahan, cahaya, kayu, jejaring, kotak, banyak, papan, pantulan, rawak, rata, matahari } from '/virtual-school/baharu/src/alat.js';
import { pokokPasu } from '/virtual-school/baharu/src/pasu.js';
import { skrinHolo, objekHolo, pancaran, projektor, tompok, debu, bingkaiHolo, jam } from './holo.js';
import { parket, tepiDinding, silingHalus, kain as kainTenun, taman, masaTaman, cerahDaun } from './rupa.js';
import { LEBAR_PINTU as LP, TINGGI_PINTU as TP, BILIK, PINTU, GERBANG, RAK, FAIL, PEMBANTU, SOFA, HALANG } from './susun.js';

const PI = Math.PI, HURUF = '"Segoe UI", Roboto, sans-serif', V2 = (p) => p.map((v) => new T.Vector2(...v));
const bulat = (w, h, d, m, x, y, z, r = 0.02) => jejaring(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z);
const silinder = (r1, r2, h, m, x, y, z, n = 28) => jejaring(new T.CylinderGeometry(r1, r2, h, n), m, x, y, z);
const larik = (p, m, x, y, z, n = 40) => jejaring(new T.LatheGeometry(V2(p), n), m, x, y, z);
const kump = (induk, x, z, ry = 0, y = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; induk.add(g); return g; };
function kanvas(l, t, lukis) { const c = document.createElement('canvas'); c.width = l; c.height = t; lukis(c.getContext('2d'), l, t); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; return m; }
function muat(x, s, maks, saiz, tebal = 700) { do { x.font = `${tebal} ${saiz}px ${HURUF}`; saiz -= 2; } while (x.measureText(s).width > maks && saiz > 12); return saiz + 2; }
function barisan(x, s, maks) { const o = []; let b = ''; for (const p of s.split(' ')) { const u = b ? b + ' ' + p : p; if (b && x.measureText(u).width > maks) { o.push(b); b = p; } else b = u; } o.push(b); return o; }
const pudar = () => kanvas(128, 128, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(0.6, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });

/** Kulit fail rasmi: warna fail, label krim dan tajuk. */
const kulitFail = (f) => kanvas(720, 960, (x, w, h) => {
  const c = new T.Color(f.warna), g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, c.clone().offsetHSL(0, 0, 0.05).getStyle()); g.addColorStop(1, c.clone().offsetHSL(0, 0, -0.08).getStyle()); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = rawak(7); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.05})`; x.fillRect(r() * w, r() * h, 3, 1.5); }
  x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, 0, 62, h); x.fillStyle = '#e6dfce'; x.beginPath(); x.roundRect(118, 190, w - 176, 500, 10); x.fill(); x.strokeStyle = '#b98f4e'; x.lineWidth = 4; x.strokeRect(138, 210, w - 216, 460);
  const m = 118 + (w - 176) / 2; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#0c1014'; let z = 96, b; do { x.font = `700 ${z}px ${HURUF}`; b = barisan(x, f.tajuk, 480); z -= 4; } while (b.length > 4 || b.some((s) => x.measureText(s).width > 470)); z += 4; b.forEach((s, i) => x.fillText(s, m, 415 + (i - (b.length - 1) / 2) * z * 1.18));
  x.font = `500 30px ${HURUF}`; x.fillStyle = '#33383e'; x.fillText('SMK Bugaya II, Semporna', m, 628); x.fillStyle = '#d9b26d'; x.fillRect(118, 770, w - 176, 5);
});

/** Cantum jejaring statik yang berkongsi bahan supaya setiap bilik dilukis dengan panggilan yang jauh lebih sedikit. */
function cantum(akar, kecuali) {
  akar.updateWorldMatrix(true, true); const balik = akar.matrixWorld.clone().invert(), K = new Map();
  (function jalan(o) { if (kecuali.has(o)) return; if (o.isMesh && !o.isInstancedMesh && !o.isReflector && o.visible && !Array.isArray(o.material) && !o.children.length) { const k = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder].join(); if (!K.has(k)) K.set(k, []); K.get(k).push(o); } o.children.forEach(jalan); })(akar);
  for (const L of K.values()) {
    if (L.length < 2) continue; const geo = L.map((o) => { let q = o.geometry.clone(); for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n) && !(n === 'color' && o.material.vertexColors)) q.deleteAttribute(n); if (q.index) q = q.toNonIndexed(); q.clearGroups(); return q.applyMatrix4(balik.clone().multiply(o.matrixWorld)); }), m = mergeGeometries(geo); if (!m) continue;
    const j = new T.Mesh(m, L[0].material); Object.assign(j, { castShadow: L[0].castShadow, receiveShadow: L[0].receiveShadow, renderOrder: L[0].renderOrder }); L.forEach((o) => { o.removeFromParent(); o.geometry.dispose(); }); akar.add(j);
  }
}

export async function bina(s) {
  const env = await hdri('lobby'), luar = await hdri('park');
  s.environment = env; s.environmentIntensity = 0.36; s.background = luar; s.backgroundIntensity = 1.15; s.backgroundBlurriness = 0.05;
  const [oakBilah, oak, oakLantai, cengal, cengalBilah, cengalLantai, ter, terCerah, ukir] = await Promise.all([
    kayu('oak', [0.12, 1.4], { roughness: 0.6 }), kayu('oak', [1, 1], { roughness: 0.55 }), parket('oak', { lebar: 6, dalam: 6, warna: '#f1dcc0', kasar: 0.4 }), kayu('cengal', [1, 1], { roughness: 0.48 }), kayu('cengal', [0.12, 1.4], { roughness: 0.55 }), parket('cengal', { lebar: 12, dalam: 10, warna: '#ffe4cc', kasar: 0.34, benih: 9 }),
    tekstur('teraso.webp', { ulang: [8, 8] }), tekstur('teraso.webp', { ulang: [4, 4] }), tekstur('ukiran.webp', { ulang: [1, 1] })]);
  const M = {
    cat: bahan({ color: '#ece8e1', roughness: 0.94 }), siling: bahan({ color: '#f4f2ee', roughness: 1, emissive: '#fff8ee', emissiveIntensity: 0.14 }), gelap: bahan({ color: '#23272c', roughness: 0.42, metalness: 0.65 }), keluli: bahan({ color: '#b9bec3', roughness: 0.28, metalness: 0.9 }),
    loyang: bahan({ color: '#b98f4e', roughness: 0.3, metalness: 0.9 }), putih: bahan({ color: '#f3f2ef', roughness: 0.4 }), arang: bahan({ color: '#2d3238', roughness: 0.8 }), kaca: bahan({ color: '#dbe9ee', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.14, depthWrite: false }),
    panel: cahaya('#fff3e0', 1.9), cove: cahaya('#ffdcae', 2.1), skirting: bahan({ color: '#3a3f45', roughness: 0.5, metalness: 0.4 }), kertas: bahan({ color: '#f5f1e6', roughness: 0.9 }), krom: bahan({ color: '#dfe3e6', roughness: 0.16, metalness: 1 }), getah: bahan({ color: '#1d2024', roughness: 0.92 }), bayang: new T.MeshBasicMaterial({ map: pudar(), transparent: true, depthWrite: false }),
  };
  const G = {}, lantai = {}, semuaDinding = [], pintu = [], rak = {}, guru = {}, sofa = [], gerak = [], sendiri = [], penghalang = [];
  for (const id in BILIK) { G[id] = new T.Group(); s.add(G[id]); } HALANG.length = 0;
  const halang = (x, z, a, b) => HALANG.push({ x1: x - a, x2: x + a, z1: z - b, z2: z + b });
  const bayang = (g, x, z, w, d, ry = 0) => { const j = rata(jejaring(new T.PlaneGeometry(w, d), M.bayang, x, 0.007, z, false)); j.rotation.z = ry; j.renderOrder = 1; g.add(j); };

  // ---------- Dinding, tingkap, siling ----------
  /** sisi u/s/b/t; buka: [{c, l, y0, y1, kaca}]; tebal ke luar untuk dinding luar. */
  function tembok(id, sisi, m, buka = [], tebal = 0.1) {
    const b = BILIK[id], g = G[id], mx = sisi === 'u' || sisi === 's', a0 = mx ? b.x1 : b.z1, a1 = mx ? b.x2 : b.z2, tepi = { u: b.z1, s: b.z2, b: b.x1, t: b.x2 }[sisi], d = sisi === 'u' || sisi === 'b' ? 1 : -1, muka = tepi + d * 0.1, pusat = muka - d * tebal / 2;
    const tambah = (p, q, y0, y1) => { if (q - p < 0.01 || y1 - y0 < 0.01) return; const j = mx ? kotak(q - p, y1 - y0, tebal, m, (p + q) / 2, (y0 + y1) / 2, pusat) : kotak(tebal, y1 - y0, q - p, m, pusat, (y0 + y1) / 2, (p + q) / 2); g.add(j); semuaDinding.push(j); };
    const sk = (p, q) => { if (q - p > 0.02) g.add(mx ? kotak(q - p, 0.09, 0.016, M.skirting, (p + q) / 2, 0.045, muka + d * 0.008, false) : kotak(0.016, 0.09, q - p, M.skirting, muka + d * 0.008, 0.045, (p + q) / 2, false)); };
    const tepiD = (p, q) => tepiDinding(g, mx ? 'x' : 'z', p, q, muka, d, b.h, { simbah: m !== M.arang });
    let k = a0; for (const o of [...buka].sort((p, q) => p.c - q.c)) {
      const p = o.c - o.l / 2, q = o.c + o.l / 2; tambah(k, p, 0, b.h); sk(k, p); tepiD(k, p); tambah(p, q, 0, o.y0 || 0); tambah(p, q, o.y1, b.h); if (o.y0 > 0.1) sk(p, q); k = q;
      if (o.kaca) { const f = kump(g, mx ? o.c : pusat, mx ? pusat : o.c, mx ? (d > 0 ? 0 : PI) : (d > 0 ? PI / 2 : -PI / 2), o.y0), t = o.y1 - o.y0, z0 = -tebal * 0.15; const kc = kotak(o.l, t, 0.012, M.kaca, 0, t / 2, z0, false); f.add(kc); semuaDinding.push(kc);
        for (const e of [-1, 1]) f.add(kotak(0.05, t, 0.09, M.gelap, e * (o.l / 2 - 0.025), t / 2, z0), kotak(o.l, 0.05, 0.09, M.gelap, 0, e < 0 ? 0.025 : t - 0.025, z0)); const n = o.jalur || 2; for (let i = 1; i < n; i++) f.add(kotak(0.035, t, 0.06, M.gelap, -o.l / 2 + o.l * i / n, t / 2, z0));
        if (o.y0 > 0.1) f.add(bulat(o.l + 0.12, 0.035, tebal + 0.1, cengal, 0, -0.012, 0.03, 0.01)); }
    }
    tambah(k, a1, 0, b.h); sk(k, a1); tepiD(k, a1);
  }
  function lantaiBilik(id, m) { const b = BILIK[id], j = rata(jejaring(new T.PlaneGeometry(b.x2 - b.x1, b.z2 - b.z1), m, (b.x1 + b.x2) / 2, 0, (b.z1 + b.z2) / 2)); G[id].add(j); lantai[id] = j; }
  const pusatB = (id) => { const b = BILIK[id]; return { x: (b.x1 + b.x2) / 2, z: (b.z1 + b.z2) / 2, w: b.x2 - b.x1, d: b.z2 - b.z1, h: b.h }; };
  function silingBilik(id, lampuX, lampuZ, pjg = 1.5) {
    const p = pusatB(id), g = kump(G[id], p.x, p.z), H = p.h, w = p.w - 0.2, d = p.d - 0.2, j = jejaring(new T.PlaneGeometry(w, d), M.siling, 0, H, 0, false); j.rotation.x = PI / 2; g.add(j); if (id !== 'dalaman') silingHalus(g, 0, 0, w, d, H, { gelap: M.keluli }); const atap = kotak(p.w + 0.3, 0.12, p.d + 0.3, M.arang, 0, H + 0.08, 0); atap.receiveShadow = false; g.add(atap);
    const l = []; for (const x of lampuX) for (const z of lampuZ) l.push({ p: [x, H - 0.012, z] }); if (l.length) g.add(banyak(new T.BoxGeometry(pjg, 0.02, 0.09), M.panel, l, false), banyak(new T.BoxGeometry(pjg + 0.05, 0.03, 0.14), M.gelap, l.map((q) => ({ p: [q.p[0], H - 0.006, q.p[2]] })), false));
    for (const e of [-1, 1]) g.add(kotak(w - 0.3, 0.012, 0.03, M.cove, 0, H - 0.1, e * (d / 2 - 0.1), false), kotak(0.03, 0.012, d - 0.3, M.cove, e * (w / 2 - 0.1), H - 0.1, 0, false), kotak(w, 0.1, 0.09, M.cat, 0, H - 0.055, e * (d / 2 - 0.05), false), kotak(0.09, 0.1, d, M.cat, e * (w / 2 - 0.05), H - 0.055, 0, false));
  }

  // ---------- Perabot sepunya ----------
  function pasu(g, x, z, k = 1, b = 7, w = '#d8d2c6') { const p = cerahDaun(pokokPasu(b, k, w)); p.position.set(x, 0, z); g.add(p); bayang(g, x, z, 1.1 * k, 1.1 * k); halang(x, z, 0.24 * k, 0.24 * k); }
  function buatSofa({ di, x, z, l, w }) {
    const g = G[di], q = kump(g, x, z, PI), kain = kainTenun(w), n = l > 2 ? 3 : 2, ls = (l - 0.36) / n;
    q.add(bulat(l - 0.04, 0.16, 0.8, kain, 0, 0.24, 0, 0.05), bulat(l - 0.04, 0.5, 0.19, kain, 0, 0.55, -0.32, 0.08)); for (const e of [-1, 1]) q.add(bulat(0.17, 0.42, 0.82, kain, e * (l / 2 - 0.085), 0.38, 0, 0.07), kotak(0.03, 0.16, 0.66, M.loyang, e * (l / 2 - 0.2), 0.08, 0));
    for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * ls; q.add(bulat(ls - 0.015, 0.15, 0.6, kain, u, 0.343, 0.07, 0.05)); sofa.push({ di, x: x - u, z: z - 0.1, yaw: PI, keluar: { x: x - u, z: z - 1 } }); }
    const bn = bulat(0.38, 0.36, 0.13, kainTenun('#c9a063'), l / 2 - 0.4, 0.62, -0.13, 0.06); bn.rotation.set(-0.2, 0, 0.12); q.add(bn); bayang(g, x, z, l + 0.8, 1.6); halang(x, z, l / 2, 0.42);
  }
  function kerusiPejabat(q, x, z, ry, kain) {
    const k = kump(q, x, z, ry); k.add(bulat(0.48, 0.07, 0.46, kain, 0, 0.383, 0.02, 0.035)); const b = bulat(0.46, 0.56, 0.055, kain, 0, 0.75, -0.225, 0.027); b.rotation.x = -0.09; k.add(b, silinder(0.025, 0.025, 0.3, M.keluli, 0, 0.21, 0, 14), kotak(0.05, 0.3, 0.03, M.gelap, 0, 0.49, -0.235));
    for (let i = 0; i < 5; i++) { const a = i * PI * 0.4, c = kotak(0.29, 0.024, 0.04, M.gelap, Math.sin(a + PI / 2) * 0.14, 0.085, Math.cos(a + PI / 2) * 0.14); c.rotation.y = a; k.add(c, jejaring(new T.SphereGeometry(0.03, 12, 8), M.gelap, Math.sin(a + PI / 2) * 0.28, 0.03, Math.cos(a + PI / 2) * 0.28)); }
    for (const e of [-1, 1]) k.add(bulat(0.045, 0.03, 0.26, M.gelap, e * 0.275, 0.6, 0.02, 0.014), kotak(0.025, 0.24, 0.03, M.gelap, e * 0.275, 0.48, -0.05));
  }
  function mejaGuru(p) {                 // pembantu duduk di utara meja, menghadap selatan
    const g = G[p.di], q = kump(g, p.x, p.z), neon = BILIK[p.di].neon, kain = bahan({ color: { segak: '#8a4a2c', pbd: '#2f5f49', pajsk: '#28605d', psiko: '#584876', dalaman: '#2a4260' }[p.di], roughness: 0.95 });
    q.add(bulat(1.6, 0.045, 0.78, cengal, 0, 0.74, 0, 0.016), kotak(0.05, 0.72, 0.66, M.gelap, -0.73, 0.36, 0), kotak(0.05, 0.72, 0.66, M.gelap, 0.73, 0.36, 0), kotak(1.41, 0.58, 0.022, cengal, 0, 0.42, 0.29), kotak(1.41, 0.012, 0.012, cahaya(neon, 1.8), 0, 0.722, 0.305, false), kotak(1.41, 0.02, 0.026, M.loyang, 0, 0.12, 0.292, false));
    const tulis = p.kerja === 'tulis', kr = kump(q, tulis ? 0.36 : 0, tulis ? -0.02 : -0.19, PI + (tulis ? -0.35 : 0), 0.7635); kr.add(bulat(0.34, 0.014, 0.23, M.keluli, 0, 0.007, 0, 0.006)); const lk = kump(kr, 0, -0.115, 0, 0.014); lk.rotation.x = -0.32; lk.add(bulat(0.34, 0.22, 0.009, M.keluli, 0, 0.11, 0, 0.004), jejaring(new T.PlaneGeometry(0.32, 0.2), cahaya('#cfe4f5', 0.9), 0, 0.11, 0.006, false));
    q.add(silinder(0.036, 0.03, 0.09, M.putih, 0.6, 0.808, 0.05), bulat(0.21, 0.006, 0.297, M.putih, tulis ? -0.02 : -0.33, 0.767, tulis ? -0.2 : -0.05, 0.002)); for (let i = 0; i < 3; i++) { const f = bulat(0.25, 0.034, 0.32, bahan({ color: [BILIK[p.di].warna, '#2d3238', '#cdbb96'][i], roughness: 0.65 }), -0.58, 0.781 + i * 0.035, 0.02, 0.005); f.rotation.y = (i - 1) * 0.07; q.add(f); }
    const pl = kump(q, 0.1, 0.29, 0, 0.763), tn = papan([[p.nama, 150, 0.36], [p.peranan, 84, 0.76, 500]], 0.44, 0.1); tn.position.set(0, 0.055, 0.0165); pl.add(bulat(0.46, 0.105, 0.03, M.gelap, 0, 0.055, 0, 0.008), tn); pl.rotation.x = -0.12;
    hologramMeja(g, p.x - 0.36, 0.764, p.z + 0.24, { segak: 'dambel', pbd: 'bars', pajsk: 'trofi', psiko: 'otak', dalaman: p.kerja === 'taip' ? 'topi' : 'book' }[p.di], neon);
    kerusiPejabat(q, 0, tulis ? -0.64 : -0.74, 0, kain); bayang(g, p.x, p.z - 0.2, 2.2, 1.9); HALANG.push({ x1: p.x - 0.8, x2: p.x + 0.8, z1: p.z - 1.12, z2: p.z + 0.4 });
    guru[p.id] = { ...p, duduk: { x: p.x, z: p.z - (tulis ? 0.62 : 0.72) }, meja: { jenis: p.kerja, x: p.x + (tulis ? -0.02 : 0), y: tulis ? 0.771 : 0.778, z: p.z - (tulis ? 0.2 : 0.24) }, berdiri: { x: p.x, z: p.z - 0.55 }, depan: { x: p.x, z: p.z + 1.15 }, yaw: 0, yawDepan: PI };
  }

  // ---------- Rak arkib: fail lengan tuas, LED dan ceruk bercahaya untuk fail pautan ----------
  const labelTulang = kanvas(64, 160, (x, w, h) => { x.fillStyle = '#f4f0e5'; x.fillRect(0, 0, w, h); x.fillStyle = '#b9b2a2'; for (let i = 0; i < 4; i++) x.fillRect(16 + (i % 2) * 4, 38 + i * 24, 34 - (i % 3) * 7, 7); x.fillStyle = '#8c3b32'; x.fillRect(0, 0, w, 14); });
  const geoFail = new RoundedBoxGeometry(0.068, 0.318, 0.27, 2, 0.006), geoLabel = new T.PlaneGeometry(0.046, 0.115), geoCincin = new T.TorusGeometry(0.012, 0.0035, 8, 20), bFail = bahan({ roughness: 0.55 }), bLabel = bahan({ map: labelTulang, roughness: 0.85 });
  const pinggir = kanvas(256, 320, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.72); g.addColorStop(0, 'rgba(255,210,150,.55)'); g.addColorStop(1, 'rgba(120,70,30,.0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  function buatRak(R, no) {
    const g = G[R.di], q = kump(g, R.x, R.z, R.ry), { l } = R, t = 2.26, d = 0.4, r = rawak(no * 131 + 17), neon = BILIK[R.di].neon, utama = FAIL[R.fail[0]].warna, n = R.fail.length, lc = n * 0.36 + 0.14;
    q.add(kotak(l, t, 0.014, cengal, 0, t / 2, -d / 2 + 0.007), kotak(l, 0.045, d, cengal, 0, t - 0.022, 0), kotak(l, 0.08, d - 0.05, M.gelap, 0, 0.04, -0.01)); for (const e of [-1, 1]) q.add(kotak(0.035, t, d, cengal, e * (l / 2 - 0.017), t / 2, 0), kotak(0.008, t - 0.1, 0.008, M.loyang, e * (l / 2 - 0.017), t / 2, d / 2 + 0.002, false));
    // Kabinet bawah
    const np = l > 1.6 ? 4 : 2, lp = (l - 0.08) / np; for (let i = 0; i < np; i++) { const u = -l / 2 + 0.04 + lp * (i + 0.5); q.add(bulat(lp - 0.012, 0.44, 0.02, cengal, u, 0.31, d / 2 - 0.012, 0.005), kotak(0.012, 0.13, 0.016, M.loyang, u + (i % 2 ? -1 : 1) * (lp / 2 - 0.05), 0.4, d / 2 + 0.008)); }
    // Para, LED dan fail
    const aras = [0.56, 0.95, 1.34, 1.84], lembut = (k) => new T.Color(utama).lerp(new T.Color('#4a4d52'), k).getStyle(), w = [lembut(0.3), lembut(0.45), '#26364a', '#2a2e33', '#e4dfd2', '#6d2f2c', '#7e858c', '#3b4048'], F = [], L = [], C = [];
    aras.forEach((y, i) => {
      q.add(kotak(l - 0.07, 0.026, d - 0.03, cengal, 0, y, 0.005), kotak(l - 0.1, 0.007, 0.012, M.cove, 0, (aras[i + 1] || t - 0.02) - 0.024, d / 2 - 0.05, false));
      for (let u = -l / 2 + 0.05; u < l / 2 - 0.1;) {
        if (i === 2 && Math.abs(u + 0.034) < lc / 2 + 0.05) { u = lc / 2 + 0.03; continue; } if (r() < 0.09) { u += 0.05 + r() * 0.12; continue; }
        const X = u + 0.035, mr = r() < 0.05 ? 0.13 : 0, z = 0.035 + r() * 0.012, Y = y + 0.013 + 0.159; F.push({ p: [X + mr * 0.12, Y, z], r: [0, 0, -mr], w: w[(r() * w.length) | 0] }); if (!mr) { L.push({ p: [X, Y + 0.055, z + 0.1362] }); C.push({ p: [X, Y - 0.085, z + 0.1365] }); } u += 0.071 + (mr ? 0.05 : 0);
      }
    });
    q.add(banyak(geoFail, bFail, F), banyak(geoLabel, bLabel, L, false), banyak(geoCincin, M.krom, C, false));
    // Ceruk pameran
    const yc = 1.353, tc = 0.47; q.add(kotak(lc, tc, 0.012, cengal, 0, yc + tc / 2, -d / 2 + 0.03, false)); const sn = jejaring(new T.PlaneGeometry(lc - 0.02, tc), new T.MeshBasicMaterial({ map: pinggir, transparent: true }), 0, yc + tc / 2, -d / 2 + 0.038, false); q.add(sn); for (const e of [-1, 1]) q.add(kotak(0.02, tc, d - 0.06, cengal, e * lc / 2, yc + tc / 2, 0), kotak(0.008, tc - 0.02, 0.01, cahaya(neon, 2), e * (lc / 2 - 0.016), yc + tc / 2, d / 2 - 0.05, false));
    const hala = new T.Vector3(0, 0, 1).applyAxisAngle(new T.Vector3(0, 1, 0), R.ry), depan = { x: R.x + hala.x * 1.15, z: R.z + hala.z * 1.15 };
    R.fail.forEach((id, i) => {
      const f = FAIL[id], k = kump(q, (i - (n - 1) / 2) * 0.36, 0.1, 0, yc + 0.008); k.rotation.x = -0.16; const sisi = bahan({ color: f.warna, roughness: 0.55 }), kl = bahan({ map: kulitFail(f), roughness: 0.55 });
      const b = new T.Mesh(new T.BoxGeometry(0.3, 0.4, 0.045), [M.kertas, sisi, M.kertas, M.kertas, kl, sisi]); b.position.y = 0.2; b.castShadow = true; const pin = kotak(0.306, 0.406, 0.006, sisi, 0, 0.2, -0.022); k.add(b, pin); const dr = kump(q, k.position.x, k.position.z, 0, k.position.y); dr.rotation.x = -0.16; dr.add(kotak(0.2, 0.018, 0.09, M.loyang, 0, -0.002, 0.02));      // pendiri kekal di rak
      sendiri.push(k);
      rak[id] = { id, ...f, rak: R, di: R.di, no: R.no, fail: k, badan: b, asal: k.position.clone(), asalQ: k.quaternion.clone(), induk: q, depan, hadap: R.ry + PI, kulit: kl };
    });
    // Papan nama rak dengan lampu gambar loyang
    const nama = (R.no ? `Rak ${R.no}: ` : '') + (n > 1 ? 'PPSA T4 dan T5' : FAIL[R.fail[0]].pendek), pn = kump(q, 0, d / 2 - 0.05, 0, t + 0.16), lw = Math.min(l - 0.06, 1.5); const tx = papan([[nama, 150, 0.5]], lw - 0.04, 0.25); tx.position.z = 0.02; pn.add(bulat(lw, 0.28, 0.035, M.gelap, 0, 0, 0, 0.01), tx, kotak(lw, 0.012, 0.01, cahaya(neon, 1.9), 0, -0.145, 0.014, false));
    const kena = jejaring(new T.BoxGeometry(l, t + 0.35, d + 0.25), new T.MeshBasicMaterial(), 0, (t + 0.35) / 2, 0.08, false); kena.visible = false; kena.userData.fail = R.fail; q.add(kena); sendiri.push(kena); penghalang.push(kena); R.fail.forEach((id) => { rak[id].kena = kena; });
    bayang(g, R.x + hala.x * 0.1, R.z + hala.z * 0.1, l + 0.5, 1.1, R.ry); const mx = Math.abs(hala.x) > 0.5; halang(R.x, R.z, mx ? d / 2 : l / 2, mx ? l / 2 : d / 2);
  }

  // ---------- Pintu gelangsar cengal ----------
  function buatPintu(P) {
    const g = kump(s, 0, 0), q = kump(g, P.x, P.z, P.ry), b = BILIK[P.id], neon = b.neon; const bk = cengal;
    for (const e of [-1, 1]) q.add(kotak(0.1, TP + 0.1, 0.34, M.gelap, e * (LP / 2 + 0.05), TP / 2 + 0.05, 0), kotak(0.016, TP, 0.016, cahaya(neon, 1.7), e * (LP / 2 + 0.05), TP / 2, 0.172, false)); q.add(kotak(LP + 0.2, 0.12, 0.34, M.gelap, 0, TP + 0.06, 0), kotak(LP, 0.014, 0.32, M.keluli, 0, 0.007, 0, false));
    const daun = [-1, 1].map((c) => { const u = kump(q, c * LP / 4, 0), l = LP / 2 - 0.006, sl = 0.16, xs = -c * (l / 2 - 0.2);           // celah kaca menegak dekat pemegang
      const ki = xs - sl / 2 + l / 2, kn = l / 2 - xs - sl / 2; u.add(kotak(ki, TP - 0.02, 0.05, bk, -l / 2 + ki / 2, TP / 2, 0), kotak(kn, TP - 0.02, 0.05, bk, l / 2 - kn / 2, TP / 2, 0), kotak(sl, 0.42, 0.05, bk, xs, 0.22, 0), kotak(sl, 0.3, 0.05, bk, xs, TP - 0.16, 0), kotak(sl, TP - 0.72, 0.014, M.kaca, xs, 0.43 + (TP - 0.72) / 2, 0, false));
      for (const e of [-1, 1]) { u.add(silinder(0.012, 0.012, 0.9, M.loyang, -c * (l / 2 - 0.06), 1.1, e * 0.055, 12)); for (const y of [0.75, 1.45]) u.add(kotak(0.014, 0.014, 0.04, M.loyang, -c * (l / 2 - 0.06), y, e * 0.035)); } return u; });
    const lt = kump(q, 0, 0.13, 0, TP + 0.42); lt.add(bulat(2.2, 0.52, 0.05, M.gelap, 0, 0, 0, 0.02), kotak(2.2, 0.014, 0.012, cahaya(neon, 2), 0, -0.266, 0.02, false)); const tl = papan([[b.nama, 140, 0.34], [b.penuh, 66, 0.76, 500]], 2.1, 0.45); tl.position.z = 0.028; lt.add(tl);
    const kd = kump(q, LP / 2 + 0.36, 0.106, 0, 1.5); kd.add(bulat(0.44, 0.15, 0.014, M.loyang, 0, 0, 0, 0.006)); const tk = papan([[P.guru, 130, 0.36], ['Pembantu Bilik', 84, 0.76, 500]], 0.42, 0.13, { warna: '#23201a' }); tk.position.z = 0.009; kd.add(tk);
    // Tanda keluar di sebelah dalam bilik
    const kl = kump(G[P.id], P.x - Math.sin(P.ry) * 0.13, P.z, P.ry + PI, TP + 0.34); kl.add(bulat(1.4, 0.36, 0.04, M.gelap, 0, 0, 0, 0.015), kotak(1.4, 0.012, 0.01, cahaya('#7fe0a8', 1.9), 0, -0.185, 0.016, false)); const t2 = papan([['Keluar', 140, 0.36], ['Ke Ruang Tamu', 76, 0.77, 500]], 1.3, 0.32); t2.position.z = 0.023; kl.add(t2);
    pintu.push({ id: P.id, kump: g, x: P.x, z: P.z, ry: P.ry, daun, buka: 0, LP, di: 'lobi', ke: P.id });
  }

  // ---------- Papan maklumat bergaya skrin ----------
  let bilSkrin = 0;
  function skrin(g, x, y, z, ry, l, t, lukis, neon = '#ffd9a0', objek = null) {
    const q = kump(g, x, z, ry, y), b = ++bilSkrin, W = l + 0.12, H_ = t + 0.12, p = skrinHolo(l, t, neon, kanvas(1600, Math.round(1600 * t / l), (c, w, h) => { lukis(c, w, h); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5; bingkaiHolo(c, w, h); c.restore(); }), { benih: b }), pr = pancaran(neon, l * 0.96, -t / 2 - 0.2, -t / 2 + 0.03, { benih: b, mula: 0.12, kuat: 1.5 });
    q.add(bulat(W, H_, 0.03, M.arang, 0, 0, 0.012, 0.012)); for (const e of [-1, 1]) q.add(kotak(0.016, H_, 0.05, M.gelap, e * W / 2, 0, 0.025), kotak(W, 0.016, 0.05, M.gelap, 0, e * H_ / 2, 0.025)); const pj = projektor(neon, M.gelap, 0.07); pj.position.set(0, -t / 2 - 0.25, 0.13); q.add(kotak(0.42, 0.035, 0.24, M.gelap, 0, -t / 2 - 0.268, 0.12), pj);
    p.position.z = 0.13; pr.position.z = 0.13; q.add(p, pr); sendiri.push(p, pr); if (objek) { const o = objekHolo(objek[0], neon, objek[1], { benih: b, kuat: 1.15 }), db = debu(neon, objek[1] * 1.6, objek[1] * 1.6, 0.3, 26, b); o.position.set(objek[2], objek[3], 0.24); db.position.copy(o.position); q.add(o, db); sendiri.push(o, db); gerak.push((e) => { if (g.visible) { o.rotation.y = Math.sin(e * 0.5 + b) * 0.8; o.rotation.x = 0.12; } }); } return q;
  }
  /** Hologram besar dari projektor siling; berada di atas kepala supaya laluan kekal bebas. */
  function hologramSiling(g, x, z, H, y, objek, neon, saiz = 0.7) {
    const q = kump(g, x, z, 0, y), o = objekHolo(objek, neon, saiz, { benih: 4, kuat: 1.7 }), pr = pancaran(neon, saiz * 1.35, H - 0.1 - y, -saiz * 0.6, { d: saiz * 1.35, mula: 0.09, benih: 4, kuat: 1.8 }), db = debu(neon, 1, 1.1, 1, 60, 5), c = [0.72, 0.84].map((R, i) => { const j = new T.Mesh(new T.TorusGeometry(R * saiz, 0.0035, 5, 80, PI * (i ? 1.2 : 1.7)).rotateX(PI / 2), new T.MeshBasicMaterial({ color: new T.Color(neon).multiplyScalar(1.3), transparent: true, opacity: 0.6, blending: T.AdditiveBlending, depthWrite: false })); j.position.y = -saiz * 0.5; q.add(j); return j; });
    q.add(o, pr, db); sendiri.push(q); const pj = projektor(neon, M.gelap, 0.16); pj.position.set(x, H - 0.012, z); pj.rotation.x = PI; g.add(pj); const tp = tompok(neon, 2.2, 2.2, 0.16); tp.position.set(x, 0.022, z); g.add(tp); gerak.push((e) => { if (!g.visible) return; o.rotation.y = e * 0.4; o.position.y = Math.sin(e * 0.9) * 0.02; c[0].rotation.y = e * 0.5; c[1].rotation.y = -e * 0.35; });
  }
  /** Projektor kecil di meja guru pembantu dengan objek bilik. */
  function hologramMeja(g, x, y, z, objek, neon, s_ = 0.2) { const q = kump(g, x, z, 0, y), o = objekHolo(objek, neon, s_, { benih: x + z, kuat: 1.2 }), pr = pancaran(neon, s_ * 1.3, 0.03, s_ * 1.5, { d: s_ * 1.3, mula: 0.035, benih: x, kuat: 1.3 }), pj = projektor(neon, M.gelap, 0.05); o.position.y = s_ * 0.5 + 0.13; q.add(pj, pr, o); sendiri.push(pr, o); gerak.push((e) => { if (g.visible) o.rotation.y = e * 0.6; }); }
  const dasar = (x, w, h, neon, tajuk, sub) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1520'); g.addColorStop(1, '#13202e'); x.fillStyle = g; x.fillRect(0, 0, w, h); const r = x.createRadialGradient(w * 0.85, 0, 20, w * 0.85, 0, w * 0.6); r.addColorStop(0, neon + '55'); r.addColorStop(1, neon + '00'); x.fillStyle = r; x.fillRect(0, 0, w, h); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; muat(x, tajuk, w - 170, 74); x.fillText(tajuk, 80, 96); if (sub) { x.fillStyle = 'rgba(226,236,247,.75)'; muat(x, sub, w - 170, 42, 400); x.fillText(sub, 80, 168); } };
  const senaraiKad = (x, w, h, y0, L, neon, kol = 1) => { const br = Math.ceil(L.length / kol), th = (h - y0 - 50) / br, lk = (w - 160) / kol; L.forEach(([a, b], i) => { const X = 80 + (i % kol) * lk, Y = y0 + Math.floor(i / kol) * th; x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.roundRect(X, Y, lk - 24, th - 20, 16); x.fill(); x.fillStyle = neon; x.fillRect(X, Y + 12, 7, th - 44); x.textAlign = 'left'; x.fillStyle = '#fff'; muat(x, a, lk - 90, Math.min(50, th * 0.36)); x.fillText(a, X + 36, Y + (th - 20) * (b ? 0.34 : 0.5)); if (b) { x.fillStyle = 'rgba(226,236,247,.78)'; muat(x, b, lk - 90, Math.min(38, th * 0.28), 400); x.fillText(b, X + 36, Y + (th - 20) * 0.7); } }); };

  // ---------- Ruang tamu ----------
  const luarG = new T.Group(); let fasad, gerbang;
  { const g = G.lobi, H = BILIK.lobi.h; lantaiBilik('lobi', bahan({ map: ter, roughness: 0.34 }));
    const bp = (z) => ({ c: z, l: LP + 0.07, y0: 0, y1: TP + 0.04 });          // bukaan lebih lebar daripada bingkai supaya permukaan tidak bertindih (kelipan)
    tembok('lobi', 'b', M.cat, [bp(-3), bp(3)]); tembok('lobi', 't', M.cat, [bp(-3), bp(3)]); tembok('lobi', 'u', M.cat, [{ c: 0, l: GERBANG.l + 0.1, y0: 0, y1: GERBANG.t + 0.05 }]);
    silingBilik('lobi', [-4, 4], [-3.4, 0, 3.4], 1.5);
    // Bilah cengal di kiri kanan gerbang, naik menyambung ke siling
    const bl = []; for (const e of [-1, 1]) for (let x = 1.72; x < 5.86; x += 0.105) bl.push({ p: [e * x, H / 2, -5.855] }); g.add(banyak(new T.BoxGeometry(0.052, H, 0.055), cengalBilah, bl)); for (const e of [-1, 1]) g.add(kotak(4.2, H, 0.012, M.arang, e * 3.78, H / 2, -5.892));
    // Gerbang: tiang cengal berjalur loyang dan nama ruangan
    for (const e of [-1, 1]) g.add(kotak(0.34, H, 0.62, cengal, e * (GERBANG.l / 2 + 0.17), H / 2, -6), kotak(0.02, H - 0.1, 0.64, M.loyang, e * (GERBANG.l / 2 + 0.345), H / 2, -6), kotak(0.016, GERBANG.t, 0.016, cahaya('#ffdcae', 1.9), e * (GERBANG.l / 2 - 0.006), GERBANG.t / 2, -5.72, false));
    g.add(kotak(GERBANG.l + 0.68, H - GERBANG.t, 0.6, cengal, 0, (H + GERBANG.t) / 2, -6), kotak(GERBANG.l, 0.02, 0.62, M.loyang, 0, GERBANG.t + 0.008, -6)); const pg = kump(g, 0, -5.67, 0, GERBANG.t + 0.46); pg.add(bulat(3.05, 0.62, 0.05, M.gelap, 0, 0, 0, 0.02), kotak(3.1, 0.67, 0.012, M.cove, 0, 0, -0.03, false)); const tg = papan([['Ruangan Peperiksaan Dalaman', 108, 0.36], ['PPSA, Percubaan SPM dan PASA', 74, 0.76, 500]], 2.95, 0.56); tg.position.z = 0.03; pg.add(tg); gerbang = kotak(3.4, 0.95, 0.7, new T.MeshBasicMaterial(), 0, GERBANG.t + 0.44, -5.9, false); gerbang.visible = false; g.add(gerbang);
    // Skrin panduan ruang dan jam
    skrin(g, -3.85, 1.72, -5.825, 0, 2.5, 1.4, (x, w, h) => { dasar(x, w, h, '#ffcf8a', 'Panduan ruang', 'Tekan pintu atau gerbang untuk masuk'); senaraiKad(x, w, h, 230, [['Bilik PBD', 'PBD Semester 1 dan 2, UPSA, UASA'], ['Bilik SEGAK', 'Semester 1 dan 2'], ['Bilik PAJSK', 'Dokumen PAJSK'], ['Bilik Psikometrik', 'Dokumen Psikometrik'], ['Peperiksaan Dalaman', 'PPSA, Percubaan SPM, PASA']], '#ffcf8a', 2); });
    skrin(g, 3.85, 1.72, -5.825, 0, 2.5, 1.4, (x, w, h) => { const q = x.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#0e1c2b'); q.addColorStop(1, '#223650'); x.fillStyle = q; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9b26d'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.globalAlpha = 0.5 - i * 0.05; x.beginPath(); x.arc(w * 0.98, h * 1.02, 160 + i * 62, PI, PI * 1.5); x.stroke(); } x.globalAlpha = 1; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = `700 150px ${HURUF}`; x.fillText('Bilik PBS', 90, h * 0.34); x.font = `400 60px ${HURUF}`; x.fillStyle = 'rgba(235,242,250,.88)'; x.fillText('Pentaksiran Berasaskan Sekolah', 94, h * 0.51); x.fillStyle = '#d9b26d'; x.fillRect(94, h * 0.6, 190, 7); x.fillStyle = 'rgba(235,242,250,.88)'; x.font = `500 46px ${HURUF}`; x.fillText('SMK Bugaya II, Semporna', 94, h * 0.71); }, '#ffcf8a', ['topi', 0.5, 0.78, 0.12]);
    hologramSiling(g, 0, -0.6, H, 2.26, 'topi', '#8fd0ff');
    // Dinding tengah kiri dan kanan: panel ukiran berbingkai dengan lampu gambar
    for (const e of [-1, 1]) { const q = kump(g, e * 5.895, 0, -e * PI / 2); q.add(bulat(2.5, 1.35, 0.05, M.loyang, 0, 1.75, 0.02, 0.012), jejaring(new T.PlaneGeometry(2.42, 1.27), bahan({ map: ukir, roughness: 0.7 }), 0, 1.75, 0.047, false), kotak(1.2, 0.03, 0.05, M.loyang, 0, 2.58, 0.17), kotak(1.16, 0.008, 0.035, M.cove, 0, 2.562, 0.17, false), kotak(0.02, 0.02, 0.16, M.loyang, 0, 2.58, 0.09));
      q.add(bulat(2.3, 0.06, 0.36, cengal, 0, 0.72, 0.19, 0.012), kotak(2.2, 0.03, 0.3, cengal, 0, 0.24, 0.19)); for (const x of [-1.05, 1.05]) q.add(kotak(0.04, 0.7, 0.3, M.gelap, x, 0.35, 0.19)); const r = rawak(e + 9); for (let i = 0; i < 9; i++) q.add(bulat(0.05 + r() * 0.02, 0.24 + r() * 0.08, 0.2, bahan({ color: ['#26364a', '#6d2f2c', '#cbb98f', '#3b5648', '#7d848b'][(r() * 5) | 0], roughness: 0.75 }), -0.9 + i * 0.075, 0.39, 0.18, 0.004));
      q.add(larik([[0, 0], [0.07, 0], [0.11, 0.09], [0.1, 0.2], [0.045, 0.29], [0.06, 0.34], [0.05, 0.34], [0.035, 0.29], [0, 0.03]], bahan({ color: e < 0 ? '#3b5563' : '#8a5a3c', roughness: 0.25 }), 0.7, 0.75, 0.19), silinder(0.06, 0.07, 0.02, M.loyang, -0.75, 0.76, 0.19), silinder(0.008, 0.008, 0.3, M.loyang, -0.75, 0.91, 0.19, 10), jejaring(new T.CylinderGeometry(0.09, 0.14, 0.18, 36, 1, true), new T.MeshStandardMaterial({ color: '#f5e7cf', emissive: '#ffca86', emissiveIntensity: 1.1, side: T.DoubleSide, roughness: 1 }), -0.75, 1.1, 0.19, false)); bayang(g, e * 5.6, 0, 2.8, 0.9, PI / 2); halang(e * 5.7, 0, 0.2, 1.18); }
    // Permaidani bulat dan lampu gelung bertingkat
    const kr = kanvas(1024, 1024, (x, w) => { x.fillStyle = '#25405a'; x.fillRect(0, 0, w, w); const q = rawak(3); for (let i = 0; i < 60000; i++) { x.fillStyle = `rgba(${q() < 0.5 ? '255,255,255' : '6,12,20'},${q() * 0.1})`; x.fillRect(q() * w, q() * w, 3, 1.5); } x.translate(w / 2, w / 2); x.strokeStyle = '#c9a063'; for (const [r, l] of [[486, 10], [462, 3], [250, 3], [150, 7]]) { x.lineWidth = l; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); } x.lineWidth = 3; for (let i = 0; i < 24; i++) { x.save(); x.rotate(i * PI / 12); x.beginPath(); x.moveTo(0, -250); x.quadraticCurveTo(54, -350, 0, -456); x.quadraticCurveTo(-54, -350, 0, -250); x.stroke(); x.restore(); } });
    const pr = rata(jejaring(new T.CircleGeometry(2.05, 72), bahan({ map: kr, roughness: 1 }), 0, 0.012, -0.6)); pr.castShadow = false; g.add(pr, silinder(2.06, 2.07, 0.012, bahan({ color: '#1c2f43', roughness: 1 }), 0, 0.005, -0.6, 72));
    for (const [r, y, x, z] of [[1.15, 2.95, 0, -0.6], [0.72, 2.72, 0.28, -0.35]]) { const a = jejaring(new T.TorusGeometry(r, 0.028, 12, 96), M.loyang, x, y, z, false), c = jejaring(new T.TorusGeometry(r, 0.014, 8, 96), cahaya('#ffe6bf', 2.1), x, y - 0.022, z, false); a.rotation.x = c.rotation.x = PI / 2; g.add(a, c); for (let i = 0; i < 3; i++) { const u = i * PI * 2 / 3 + r; g.add(silinder(0.003, 0.003, H - y, M.gelap, x + Math.sin(u) * r, (H + y) / 2, z + Math.cos(u) * r, 6)); } }
    const cs = jejaring(new T.RingGeometry(1.9, 2.5, 96), cengal, 0, H - 0.05, -0.6, false), cc = jejaring(new T.TorusGeometry(2.5, 0.02, 8, 96), M.cove, 0, H - 0.03, -0.6, false), cd = jejaring(new T.TorusGeometry(1.9, 0.02, 8, 96), M.cove, 0, H - 0.03, -0.6, false); for (const o of [cs, cc, cd]) { o.rotation.x = PI / 2; g.add(o); } g.add(jejaring(new T.CylinderGeometry(2.5, 2.5, 0.05, 96, 1, true), cengal, 0, H - 0.026, -0.6, false));
    // Fasad kaca selatan dengan pintu keluar
    for (const e of [-1, 1]) { const kc = kotak(4.9, H - 0.3, 0.03, M.kaca, e * 3.5, H / 2, 5.95, false); g.add(kc, kotak(4.9, 0.14, 0.16, M.gelap, e * 3.5, 0.07, 5.95)); for (const x of [1.05, 2.28, 3.5, 4.72, 5.94]) g.add(kotak(0.07, H, 0.14, M.gelap, e * x, H / 2, 5.95)); }
    g.add(kotak(12, 0.3, 0.2, M.gelap, 0, H - 0.15, 5.95), kotak(2.1, 0.08, 0.14, M.gelap, 0, 2.6, 5.95), kotak(2, 0.014, 0.03, cahaya('#7fe0a8', 1.5), 0, 2.55, 5.86, false)); fasad = kotak(12, H, 0.05, M.kaca, 0, H / 2, 5.88, false); fasad.visible = false; g.add(fasad);
    const kel = papan([['Keluar', 150, 0.36], ['Ke Virtual School', 78, 0.77, 500]], 1.5, 0.38); kel.position.set(0, 2.88, 5.82); kel.rotation.y = PI; g.add(kel, kotak(1.7, 0.44, 0.03, M.gelap, 0, 2.88, 5.85));
    pasu(g, -5.3, -5.25, 1.05, 11); pasu(g, 5.3, -5.25, 1.05, 23); pasu(g, -5.45, 5.35, 1.1, 5, '#3d4348'); pasu(g, 5.45, 5.35, 1.1, 17, '#3d4348');
    luarG.add(rata(jejaring(new T.PlaneGeometry(14, 9), bahan({ map: terCerah, color: '#d6d2ca', roughness: 0.8 }), 0, -0.03, 10.6))); const sm = []; for (const e of [-1, 1]) { for (let i = 0; i < 9; i++) sm.push([e * (8 + (i % 2) * 0.35), 7 + i * 0.95, 1.1]); for (let i = 0; i < 6; i++) sm.push([e * (7 + i * 0.95), -8.6 - (i % 2) * 0.4, 0.95], [e * (7 + i * 0.95), 8.5 + (i % 2) * 0.35, 0.95]); for (let i = 0; i < 9; i++) sm.push([e * (8.2 + (i % 2) * 0.4), -8.4 - i * 0.95, 1.05]); } for (let i = 0; i < 20; i++) sm.push([-11 + i * 1.15, 17.2 + (i % 3) * 0.4, 1.35]);
    await taman(luarG, { pokok: [[-9.6, 11, 0.95], [10.2, 10.6, 0.95], [-10.4, -9.6, 0.9], [10.8, -9.4, 0.9], [-5.8, 18.8, 1.15], [6.4, 19.4, 1.15], [0.6, 21.5, 1.2], [-11.2, -13.6], [11.2, -14], [-14, 15, 1.1], [14, 16, 1.1], [-8.5, -19, 1.2], [8.5, -19.5, 1.2], [-3, 26, 1.35], [9, 26, 1.35]], semak: sm, rumputDi: [[-9, 7.4, 5.4, 2], [9, 7.4, 5.4, 2], [-9, -7.3, 5.4, 2], [9, -7.3, 5.4, 2], [-7, -11, 1.6, 8], [7, -11, 1.6, 8]], jejari: 70, ringan: /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) }); s.add(luarG);
    PINTU.forEach(buatPintu);
  }

  // ---------- Empat bilik ----------
  const RUPA = { segak: { aksen: '#a88470', ting: 'u' }, pbd: { aksen: '#7d978a', ting: 's' }, pajsk: { aksen: '#7796a0', ting: 'u' }, psiko: { aksen: '#938aa3', ting: 's' } };
  for (const id of ['segak', 'pbd', 'pajsk', 'psiko']) {
    const b = BILIK[id], g = G[id], kiri = b.x2 <= 0, aksen = bahan({ color: RUPA[id].aksen, roughness: 0.92 }), p = pusatB(id), utara = RUPA[id].ting === 'u';
    lantaiBilik(id, id === 'segak' ? bahan({ map: kanvas(1024, 1024, (x, w) => { x.fillStyle = '#5b6268'; x.fillRect(0, 0, w, w); const r = rawak(4); for (let i = 0; i < 26000; i++) { x.fillStyle = ['rgba(20,24,28,.35)', 'rgba(214,122,70,.5)', 'rgba(200,206,212,.32)'][(r() * 3) | 0]; x.fillRect(r() * w, r() * w, 2 + r() * 3, 2 + r() * 3); } x.strokeStyle = '#f2efe8'; x.lineWidth = 9; x.strokeRect(200, 250, 560, 520); x.beginPath(); x.arc(480, 510, 130, 0, 7); x.stroke(); }), roughness: 0.75 }) : id === 'psiko' ? bahan({ map: terCerah, color: '#e6e1ec', roughness: 0.34 }) : oakLantai);
    const tk = { c: p.x + (kiri ? -0.3 : 0.3), l: 2.6, y0: 0.95, y1: 2.55, kaca: true, jalur: 3 }; tembok(id, 'u', M.cat, utara ? [tk] : [], utara ? 0.2 : 0.1); tembok(id, 's', M.cat, utara ? [] : [tk], utara ? 0.1 : 0.2); tembok(id, kiri ? 'b' : 't', aksen, [], 0.2); tembok(id, kiri ? 't' : 'b', M.cat, [{ c: p.z, l: LP + 0.07, y0: 0, y1: TP + 0.04 }]);
    silingBilik(id, [-1.4, 1.4], [-1.6, 1.4], 1.5);
  }
  { const g = G.pbd, neon = BILIK.pbd.neon;      // PBD: skrin tahap penguasaan dan meja perbincangan
    skrin(g, -8.0, 1.85, 0.105, 0, 2.7, 1.45, (x, w, h) => { dasar(x, w, h, neon, 'Tahap Penguasaan (TP)', 'Pentaksiran Bilik Darjah'); const L = ['Tahu', 'Tahu dan faham', 'Tahu, faham dan boleh buat', 'Dengan beradab', 'Beradab terpuji', 'Beradab mithali']; L.forEach((v, i) => { const lb = (w - 160) / 6, X = 80 + i * lb, t = 120 + i * 74, y = h - 175; const q = x.createLinearGradient(0, y - t, 0, y); q.addColorStop(0, neon); q.addColorStop(1, neon + '33'); x.fillStyle = q; x.beginPath(); x.roundRect(X + 12, y - t, lb - 24, t, 12); x.fill(); x.textAlign = 'center'; x.fillStyle = '#08130d'; x.font = `800 52px ${HURUF}`; x.fillText('TP' + (i + 1), X + lb / 2, y - t + 48); x.fillStyle = '#e9f1fa'; x.font = `500 30px ${HURUF}`; barisan(x, v, lb - 26).forEach((s_, j) => x.fillText(s_, X + lb / 2, h - 135 + j * 36)); }); }, neon);
    const q = kump(g, -7.35, 5.15); q.add(silinder(0.42, 0.42, 0.03, oak, 0, 0.62, 0, 48), silinder(0.028, 0.028, 0.6, M.gelap, 0, 0.31, 0), silinder(0.24, 0.24, 0.014, M.gelap, 0, 0.007, 0, 40)); for (let i = 0; i < 4; i++) { const f = bulat(0.24, 0.03, 0.31, bahan({ color: ['#1f6f43', '#1d4e89', '#d8ccb0', '#7a2e8a'][i], roughness: 0.65 }), 0.04, 0.651 + i * 0.031, 0, 0.004); f.rotation.y = i * 0.35; q.add(f); } bayang(g, -7.35, 5.15, 1.2, 1.2); halang(-7.35, 5.15, 0.4, 0.4); pasu(g, -6.55, 0.6, 0.8, 3); }
  { const g = G.segak, neon = BILIK.segak.neon;   // SEGAK: bangku naik turun, tilam, bola, dambel dan pengukur tinggi
    skrin(g, -6.105, 1.75, -4.85, -PI / 2, 1.5, 1.3, (x, w, h) => { dasar(x, w, h, neon, 'Ujian SEGAK', 'Empat ujian kecergasan'); senaraiKad(x, w, h, 230, [['Naik turun bangku', 'Daya tahan kardiovaskular'], ['Tekan tubi', 'Kekuatan otot bahagian atas'], ['Ringkuk tubi separa', 'Kekuatan otot abdomen'], ['Jangkauan melunjur', 'Kelenturan']], neon); }, neon);
    const bk = kump(g, -9.75, -4.9); bk.add(bulat(1.1, 0.06, 0.42, oak, 0, 0.27, 0, 0.012), kotak(0.05, 0.25, 0.36, oak, -0.48, 0.125, 0), kotak(0.05, 0.25, 0.36, oak, 0.48, 0.125, 0), kotak(1.0, 0.003, 0.3, M.getah, 0, 0.302, 0, false)); bayang(g, -9.75, -4.9, 1.6, 0.9); halang(-9.75, -4.9, 0.55, 0.22);
    // Tilam bergulung dan rak dambel
    const tl = kump(g, -7.0, -0.55, PI); for (let i = 0; i < 4; i++) { const m = silinder(0.085, 0.085, 0.62, bahan({ color: ['#c65a2e', '#2e4a66', '#c65a2e', '#3a3f45'][i], roughness: 0.95 }), 0.3 - i * 0.19, 0.31, 0, 32); tl.add(m, silinder(0.02, 0.02, 0.622, M.getah, 0.3 - i * 0.19, 0.31, 0, 16)); } tl.add(kotak(0.86, 0.025, 0.28, cengal, 0, 0.012, 0), kotak(0.86, 0.2, 0.02, cengal, 0, 0.18, -0.13), kotak(0.86, 0.2, 0.02, cengal, 0, 0.18, 0.13)); bayang(g, -7, -0.55, 1.2, 0.8); halang(-7, -0.55, 0.43, 0.15);
    const dm = kump(g, -10.95, -5.6); dm.add(kotak(0.05, 0.9, 0.36, M.gelap, -0.5, 0.45, 0), kotak(0.05, 0.9, 0.36, M.gelap, 0.5, 0.45, 0)); for (const y of [0.3, 0.8]) { const p = kotak(1, 0.03, 0.34, M.gelap, 0, y, 0.02); p.rotation.x = 0.18; dm.add(p); for (let i = 0; i < 4; i++) { const u = kump(dm, -0.36 + i * 0.24, 0.03, 0, y + 0.075), r = 0.05 + (y < 0.5 ? 0.016 : 0), c = bahan({ color: ['#c65a2e', '#2d3238', '#3f6a8c', '#d9a441'][i], roughness: 0.7 }); const a = silinder(0.014, 0.014, 0.22, M.krom, 0, 0, 0, 12); a.rotation.x = PI / 2; u.add(a); for (const e of [-1, 1]) { const h = silinder(r, r, 0.075, c, 0, 0, e * 0.095, 8); h.rotation.x = PI / 2; u.add(h); } } } bayang(g, -10.95, -5.6, 1.6, 0.8); halang(-10.95, -5.6, 0.52, 0.2);
    // Pengukur tinggi dan penimbang
    const pt = kump(g, -6.5, -5.5, -PI / 4); pt.add(bulat(0.42, 0.06, 0.42, M.putih, 0, 0.03, 0.05, 0.02), kotak(0.34, 0.004, 0.34, M.getah, 0, 0.061, 0.05, false), kotak(0.06, 2.05, 0.03, M.krom, 0, 1.03, -0.16), bulat(0.14, 0.03, 0.26, M.putih, 0, 1.72, -0.03, 0.01), bulat(0.2, 0.13, 0.03, M.gelap, 0, 1.25, -0.13, 0.01)); const sk = jejaring(new T.PlaneGeometry(0.045, 1.9), bahan({ map: kanvas(48, 2000, (x, w, h) => { x.fillStyle = '#f5f3ec'; x.fillRect(0, 0, w, h); x.fillStyle = '#23272c'; for (let i = 0; i < 100; i++) x.fillRect(0, i * 20, i % 10 ? (i % 5 ? 14 : 22) : 36, i % 10 ? 2 : 4); }), roughness: 0.6 }), 0, 1.05, -0.143, false); pt.add(sk); bayang(g, -6.5, -5.5, 0.9, 0.9); halang(-6.5, -5.5, 0.22, 0.22); }
  const trofi = (g, x, y, z, k, w = M.loyang) => { g.add(silinder(0.05 * k, 0.06 * k, 0.06 * k, cengal, x, y + 0.03 * k, z, 24), larik([[0, 0.06], [0.035, 0.06], [0.012, 0.09], [0.012, 0.13], [0.03, 0.15], [0.07, 0.22], [0.08, 0.32], [0.074, 0.32], [0.062, 0.22], [0, 0.17]].map(([a, b]) => [a * k, b * k]), w, x, y, z, 32)); for (const e of [-1, 1]) { const t = jejaring(new T.TorusGeometry(0.04 * k, 0.007 * k, 8, 20, PI * 1.2), w, x + e * 0.082 * k, y + 0.255 * k, z); t.rotation.z = e > 0 ? -PI * 0.6 : PI * 0.4; g.add(t); } };
  { const g = G.pajsk, neon = BILIK.pajsk.neon;   // PAJSK: almari trofi berkaca, bola dan panji
    const m = kump(g, 11.35, -0.5, PI); m.add(kotak(1.0, 0.45, 0.42, cengal, 0, 0.225, 0), kotak(1.0, 0.06, 0.42, cengal, 0, 2.05, 0), kotak(1.0, 1.6, 0.02, bahan({ color: '#173c3b', roughness: 0.9 }), 0, 1.25, -0.2), kotak(0.9, 0.01, 0.03, M.cove, 0, 2.01, 0.12, false), kotak(0.96, 1.56, 0.008, M.kaca, 0, 1.24, 0.205, false)); for (const e of [-1, 1]) m.add(kotak(0.035, 1.6, 0.035, cengal, e * 0.48, 1.25, 0.19), kotak(0.01, 1.56, 0.36, M.kaca, e * 0.485, 1.24, 0, false)); for (const y of [0.98, 1.5]) m.add(kotak(0.94, 0.012, 0.34, M.kaca, 0, y, 0, false), kotak(0.94, 0.012, 0.008, M.loyang, 0, y, 0.17, false)); for (const [x, y, k, w] of [[-0.26, 0.45, 1.35], [0.02, 0.45, 1.1, M.krom], [0.29, 0.45, 1.2], [-0.28, 0.99, 1.15, M.krom], [0.02, 0.99, 1.4], [0.3, 0.99, 1.05, M.krom], [-0.2, 1.51, 1.2], [0.2, 1.51, 1.3]]) trofi(m, x, y, 0, k, w); bayang(g, 11.35, -0.5, 1.5, 1); halang(11.35, -0.5, 0.5, 0.22); const pk = jejaring(new T.BoxGeometry(1.1, 2.2, 0.55), new T.MeshBasicMaterial(), 11.35, 1.1, -0.5, false); pk.visible = false; g.add(pk); sendiri.push(pk); penghalang.push(pk);
    skrin(g, 6.105, 1.75, -4.85, PI / 2, 1.5, 1.3, (x, w, h) => { dasar(x, w, h, neon, 'PAJSK', 'Pentaksiran Aktiviti Jasmani, Sukan dan Kokurikulum'); senaraiKad(x, w, h, 230, [['Badan beruniform'], ['Kelab dan persatuan'], ['Sukan dan permainan'], ['Kecergasan fizikal (SEGAK)']], neon); }, neon);
    // Rak bola
    const q = kump(g, 11.1, -5.35, -PI / 4); for (const e of [-1, 1]) q.add(kotak(0.03, 0.95, 0.03, M.krom, e * 0.5, 0.475, -0.14), kotak(0.03, 0.95, 0.03, M.krom, e * 0.5, 0.475, 0.14)); for (const y of [0.22, 0.62]) for (const z of [-0.12, 0.12]) { const p = silinder(0.012, 0.012, 1, M.krom, 0, y, z, 10); p.rotation.z = PI / 2; q.add(p); } const bola = (x, y, r, w, j) => { q.add(jejaring(new T.SphereGeometry(r, 32, 22), bahan({ color: w, roughness: 0.7 }), x, y + r * 0.82, 0)); if (j) for (const t of [0, PI / 2]) { const c = jejaring(new T.TorusGeometry(r * 1.002, 0.004, 6, 40), M.getah, x, y + r * 0.82, 0, false); c.rotation.set(0.4, t, 0.3); q.add(c); } }; bola(-0.33, 0.22, 0.12, '#c4622d', 1); bola(-0.05, 0.22, 0.12, '#c4622d', 1); bola(0.24, 0.22, 0.11, '#eeece6', 1); bola(-0.32, 0.62, 0.105, '#e6d9a8', 1); bola(-0.07, 0.62, 0.105, '#eeece6', 1); bola(0.2, 0.62, 0.11, '#2f6d8f', 1); bayang(g, 11.1, -5.35, 1.6, 0.9, -PI / 4); halang(11.1, -5.35, 0.42, 0.42);
    // Panji empat rumah sukan di dinding selatan
    [['#b23a32'], ['#2d5a96'], ['#d2a23a'], ['#3b7a4c']].forEach(([w], i) => { const u = kump(g, 7.2 + i * 0.44, -0.115, PI, 2.35), sh = new T.Shape(V2([[-0.17, 0], [0.17, 0], [0.17, -0.62], [0, -0.78], [-0.17, -0.62]])); u.add(jejaring(new T.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }), bahan({ color: w, roughness: 0.95 }), 0, 0, 0.01), silinder(0.009, 0.009, 0.4, M.loyang, 0, 0.005, 0.02, 10)); u.children[1].rotation.z = PI / 2; }); pasu(g, 6.55, -0.6, 0.75, 31); }
  { const g = G.psiko, neon = BILIK.psiko.neon;   // Psikometrik: sudut kaunseling tenang, carta personaliti dan panel akustik
    skrin(g, 8.0, 1.85, 0.105, 0, 2.7, 1.45, (x, w, h) => { dasar(x, w, h, neon, 'Ujian Psikometrik', 'Mengenali potensi diri murid'); senaraiKad(x, w * 0.56, h, 240, [['Inventori minat kerjaya'], ['Kecerdasan pelbagai'], ['Trait personaliti']], neon); const cx = w * 0.77, cy = h * 0.58, R = h * 0.31, n = 6; x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 3; for (let k = 1; k < 5; k++) { x.beginPath(); for (let i = 0; i <= n; i++) x.lineTo(cx + Math.sin(i * PI * 2 / n) * R * k / 4, cy - Math.cos(i * PI * 2 / n) * R * k / 4); x.stroke(); } x.beginPath(); [0.8, 0.62, 0.9, 0.55, 0.75, 0.66].forEach((v, i) => x.lineTo(cx + Math.sin(i * PI * 2 / n) * R * v, cy - Math.cos(i * PI * 2 / n) * R * v)); x.closePath(); x.fillStyle = neon + '66'; x.fill(); x.strokeStyle = neon; x.lineWidth = 7; x.stroke(); }, neon);
    const f = ['#8b78a8', '#c9bedb', '#5f4f7c', '#e4deed'], r = rawak(6), k = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) k.push({ p: [6.13, 0.95 + j * 0.44, 4.35 + i * 0.44], w: f[(r() * 4) | 0] }); g.add(banyak(new RoundedBoxGeometry(0.05, 0.42, 0.42, 2, 0.015), bahan({ roughness: 1 }), k));
    const q = kump(g, 10.35, 5.0); q.add(silinder(0.32, 0.32, 0.03, oak, 0, 0.46, 0, 48), silinder(0.022, 0.022, 0.44, M.gelap, 0, 0.23, 0), silinder(0.2, 0.2, 0.014, M.gelap, 0, 0.007, 0, 40)); const w = ['#8b78a8', '#d9a441', '#4f8f88', '#c9705c']; for (let i = 0; i < 4; i++) { const c = bulat(0.09, 0.05, 0.09, bahan({ color: w[i], roughness: 0.5 }), (i % 2 - 0.5) * 0.098, 0.5, ((i >> 1) - 0.5) * 0.098, 0.008); q.add(c); } bayang(g, 10.35, 5, 1.1, 1.1); halang(10.35, 5, 0.32, 0.32); pasu(g, 11.4, 5.35, 0.9, 19); pasu(g, 6.55, 0.6, 0.75, 41);
    const ps = rata(jejaring(new T.CircleGeometry(1.35, 64), bahan({ color: '#a99bc0', roughness: 1 }), 9, 0.012, 3.2)); g.add(ps, silinder(1.36, 1.37, 0.012, bahan({ color: '#8b7ba6', roughness: 1 }), 9, 0.005, 3.2, 64)); }

  // ---------- Ruangan Peperiksaan Dalaman ----------
  { const id = 'dalaman', g = G[id], H = BILIK[id].h, navy = bahan({ color: '#2b4560', roughness: 0.9 }); lantaiBilik(id, cengalLantai);
    const tk = (c) => ({ c, l: 1.9, y0: 0.95, y1: 3.7, kaca: true, jalur: 2 }); tembok(id, 'b', navy, [tk(-8.15), tk(-13.85)], 0.2); tembok(id, 't', navy, [tk(-8.15), tk(-13.85)], 0.2); tembok(id, 'u', navy, [], 0.2); tembok(id, 's', M.cat, [{ c: 0, l: GERBANG.l + 0.1, y0: 0, y1: GERBANG.t + 0.05 }]); silingBilik(id, [], []);
    // Siling berkotak cengal dengan panel cahaya
    const p = kump(g, 0, -11); for (const z of [-4.85, -1.65, 1.65, 4.85]) p.add(kotak(11.7, 0.32, 0.2, cengal, 0, H - 0.16, z)); for (const x of [-3.9, -1.3, 1.3, 3.9]) p.add(kotak(0.2, 0.32, 9.7, cengal, x, H - 0.16, 0)); for (const x of [-2.6, 0, 2.6]) for (const z of [-3.25, 0, 3.25]) p.add(kotak(1.9, 0.02, 2.3, cahaya('#fff1dc', 0.85), x, H - 0.05, z, false));
    // Tiang pilaster berjalur loyang serta ukiran di atas rak
    for (const e of [-1, 1]) for (const z of [-9.4, -12.6]) g.add(kotak(0.16, H, 0.34, cengal, e * 5.83, H / 2, z), kotak(0.02, H, 0.03, M.loyang, e * 5.745, H / 2, z, false)); for (const x of [-1.3, 1.3]) g.add(kotak(0.34, H, 0.16, cengal, x, H / 2, -15.83), kotak(0.03, H, 0.02, M.loyang, x, H / 2, -15.745, false));
    const ukiran = (x, z, ry) => { const q = kump(g, x, z, ry, 3.45); q.add(bulat(2.1, 1.1, 0.05, M.loyang, 0, 0, 0.02, 0.012), jejaring(new T.PlaneGeometry(2.02, 1.02), bahan({ map: ukir, roughness: 0.7 }), 0, 0, 0.047, false)); }; ukiran(-5.895, -11, PI / 2); ukiran(5.895, -11, -PI / 2); ukiran(0, -15.895, 0);
    // Panel kayu separuh dinding di belakang pembantu
    for (const e of [-1, 1]) { const b = []; for (let x = 1.6; x < 5.85; x += 0.105) b.push({ p: [e * x, 1.3, -15.855] }); g.add(kotak(4.35, 2.6, 0.012, M.arang, e * 3.68, 1.3, -15.892), banyak(new T.BoxGeometry(0.052, 2.6, 0.055), oakBilah, b), kotak(4.35, 0.05, 0.12, cengal, e * 3.68, 2.62, -15.84), kotak(4.3, 0.01, 0.03, M.cove, e * 3.68, 2.66, -15.85, false)); }
    // Meja bacaan arkib berlampu loyang
    const hijau = new T.MeshPhysicalMaterial({ color: '#1f5a45', roughness: 0.18, clearcoat: 1, emissive: '#2c8a62', emissiveIntensity: 0.35, side: T.DoubleSide });
    for (const e of [-1, 1]) { const x = e * 2.55, z = -9.9, q = kump(g, x, z, PI / 2); q.add(bulat(2.3, 0.055, 0.86, cengal, 0, 0.75, 0, 0.014), kotak(2.1, 0.09, 0.03, cengal, 0, 0.68, 0.36), kotak(2.1, 0.09, 0.03, cengal, 0, 0.68, -0.36)); for (const a of [-1.02, 1.02]) for (const b of [-0.34, 0.34]) q.add(kotak(0.07, 0.72, 0.07, cengal, a, 0.36, b), kotak(0.074, 0.05, 0.074, M.loyang, a, 0.03, b));
      for (const a of [-0.6, 0.6]) { q.add(silinder(0.075, 0.09, 0.022, M.loyang, a, 0.79, 0, 32), silinder(0.009, 0.009, 0.3, M.loyang, a, 0.94, 0, 12)); const t = jejaring(new T.CylinderGeometry(0.075, 0.075, 0.27, 28, 1, true, 0, PI), hijau, a, 1.08, 0, false); t.rotation.z = PI / 2; q.add(t, kotak(0.22, 0.012, 0.02, cahaya('#ffe2b0', 1.8), a, 1.095, 0, false)); }
      q.add(bulat(0.44, 0.008, 0.3, M.kertas, -0.15, 0.782, 0.18, 0.002), bulat(0.24, 0.035, 0.31, bahan({ color: '#1d4e89', roughness: 0.6 }), 0.28, 0.795, -0.17, 0.005), bulat(0.24, 0.035, 0.31, bahan({ color: '#9b2c2c', roughness: 0.6 }), 0.3, 0.83, -0.16, 0.005));
      bayang(g, x, z, 2.9, 1.7, PI / 2); halang(x, z, 0.45, 1.16); }
    const jam = kump(g, 0, -6.115, PI, 3.6); jam.add(jejaring(new T.CylinderGeometry(0.42, 0.42, 0.05, 64), M.loyang, 0, 0, 0.02), jejaring(new T.CircleGeometry(0.385, 64), bahan({ map: kanvas(512, 512, (x, w) => { x.fillStyle = '#f6f2e8'; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2); x.fillStyle = '#23272c'; for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * PI / 30); x.fillRect(i % 5 ? -1.5 : -5, -238, i % 5 ? 3 : 10, i % 5 ? 14 : 38); x.restore(); } }), roughness: 0.5 }), 0, 0, 0.047, false)); jam.children[0].rotation.x = PI / 2; const jarum = [[0.2, 0.02, 0.052], [0.3, 0.013, 0.056]].map(([l, t, z]) => { const p = kump(jam, 0, z); p.add(kotak(t, l, 0.004, M.gelap, 0, l / 2 - 0.03, 0, false)); sendiri.push(p); return p; }); gerak.push(() => { const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60; jarum[1].rotation.z = -m * PI / 30; jarum[0].rotation.z = -(d.getHours() % 12 + m / 60) * PI / 6; });
    const kl = kump(g, 0, -6.13, PI, GERBANG.t + 0.3); kl.add(bulat(1.4, 0.36, 0.04, M.gelap, 0, 0, 0, 0.015), kotak(1.4, 0.012, 0.01, cahaya('#7fe0a8', 1.9), 0, -0.185, 0.016, false)); const t2 = papan([['Ruang Tamu', 140, 0.5]], 1.3, 0.32); t2.position.z = 0.023; kl.add(t2);
    pasu(g, -5.35, -15.3, 1.05, 27); pasu(g, 5.35, -15.3, 1.05, 29); pasu(g, -5.4, -6.65, 0.95, 33, '#3d4348'); pasu(g, 5.4, -6.65, 0.95, 35, '#3d4348');
  }
  RAK.forEach(buatRak); PEMBANTU.forEach(mejaGuru); SOFA.forEach(buatSofa);

  // ---------- Cahaya ----------
  const surya = matahari(s, '#ffe6c2', 3.4, 5.5, 9.5, 15, 10); surya.shadow.camera.far = 46;
  const langit = new T.HemisphereLight('#fff7ec', '#a99a86', 0.72); s.add(langit);
  const atas = [0, 1, 2, 3].map(() => { const l = new T.PointLight('#fff0dc', 9, 10, 1.7); s.add(l); return l; });
  const sorot = new T.SpotLight('#fff0d8', 34, 10, 0.95, 0.7, 1.6); sorot.castShadow = true; sorot.shadow.mapSize.set(1024, 1024); sorot.shadow.bias = -0.0006; sorot.shadow.normalBias = 0.03; sorot.shadow.radius = 6; s.add(sorot, sorot.target);
  const p = pantulan(new T.PlaneGeometry(12, 12), { kuat: 0.34, kabur: 0.014 }); s.add(p);
  let kini = 'lobi'; gerak.push((e) => { jam.value = e % 3600; masaTaman.value = e % 3600; });
  function tunjuk(id) {
    kini = id; const b = pusatB(id), besar = id === 'lobi' || id === 'dalaman'; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z], i) => { atas[i].position.set(b.x + x * b.w / 4, b.h - 1.05, b.z + z * b.d / 4); atas[i].intensity = id === 'dalaman' ? 10 : besar ? 3.6 : 2.6; });
    p.position.x = b.x; p.position.z = b.z; p.scale.set((b.w - 0.2) / 12, (b.d - 0.2) / 12, 1); p.material.uniforms.kuat.value = id === 'segak' ? 0.14 : id === 'lobi' ? 0.34 : 0.28;
    const dl = id === 'dalaman'; surya.castShadow = true; surya.intensity = 3.4; surya.target.position.set(b.x, 0, b.z); surya.position.set(b.x + (dl ? 13 : id === 'segak' || id === 'pajsk' ? 3 : 5.5), dl ? 10 : 9.5, b.z + (dl ? 5 : id === 'segak' || id === 'pajsk' ? -13 : 15)); surya.target.updateMatrixWorld();
    sorot.position.set(b.x + 0.4, b.h - 0.05, b.z + 0.3); sorot.target.position.set(b.x, 0, b.z); sorot.intensity = dl ? 26 : besar ? 0 : 15; sorot.shadow.autoUpdate = sorot.intensity > 0; sorot.shadow.needsUpdate = true; /* castShadow kekal: menukarnya memaksa semua bahan disusun semula */ kelihatan();
  }
  /** Hanya bilik semasa, bilik yang pintunya terbuka, serta pasangan ruang tamu dan peperiksaan melalui gerbang dilukis. */
  function kelihatan() {
    for (const id in G) G[id].visible = id === kini || pintu.some((q) => q.buka > 0.01 && ((q.di === kini && q.ke === id) || (q.ke === kini && q.di === id))); if (kini === 'lobi') G.dalaman.visible = true; if (kini === 'dalaman') G.lobi.visible = true;
    for (const q of pintu) q.kump.visible = G.lobi.visible || G[q.ke].visible;
    p.visible = tunjuk.pantul !== false;
  }
  s.updateMatrixWorld(true); const asing = new Set([...semuaDinding, ...Object.values(lantai), fasad, gerbang, p, ...pintu.flatMap((q) => q.daun), ...sendiri]);
  for (const id in G) cantum(G[id], asing); for (const q of pintu) cantum(q.kump, asing); cantum(luarG, asing); s.updateMatrixWorld(true); tunjuk('lobi');
  return { adegan: s, lantai, pintu, rak, gerbang, fasad, dinding: semuaDinding, penghalang, tunjuk, kelihatan, sofa, guru, kumpulan: G, pantulan: p, matahari: surya, sorot, atas, gerak, bloom: [0.2, 0.5, 1], dedahan: 0.86 };
}
