// Susun atur Bilik PBS: kedudukan bilik, pintu, rak, pembantu dan sofa sama seperti versi asal. Semua koordinat ialah koordinat dunia.
const PI = Math.PI;
/** Warna kulit cerah untuk semua watak NPC. */
export const CERAH = '#f3cfae';
export const LEBAR_PINTU = 1.6, TINGGI_PINTU = 2.4;
export const BILIK = {
  lobi: { id: 'lobi', nama: 'Ruang Tamu', x1: -6, x2: 6, z1: -6, z2: 6, h: 3.5, tuju: [0, 2.6] },
  segak: { id: 'segak', nama: 'Bilik SEGAK', penuh: 'Standard Kecergasan Fizikal Kebangsaan', x1: -12, x2: -6, z1: -6, z2: 0, h: 3.3, tuju: [-9.3, -3], warna: '#c2410c', neon: '#ff9a5c' },
  pbd: { id: 'pbd', nama: 'Bilik PBD', penuh: 'Pentaksiran Bilik Darjah', x1: -12, x2: -6, z1: 0, z2: 6, h: 3.3, tuju: [-9.3, 3], warna: '#1f6f43', neon: '#5fe39a' },
  pajsk: { id: 'pajsk', nama: 'Bilik PAJSK', penuh: 'Aktiviti Jasmani, Sukan dan Kokurikulum', x1: 6, x2: 12, z1: -6, z2: 0, h: 3.3, tuju: [9.3, -3], warna: '#0f766e', neon: '#4fd8cb' },
  psiko: { id: 'psiko', nama: 'Bilik Psikometrik', penuh: 'Ujian Psikometrik', x1: 6, x2: 12, z1: 0, z2: 6, h: 3.3, tuju: [9.3, 3], warna: '#6d28d9', neon: '#c0a0ff' },
  dalaman: { id: 'dalaman', nama: 'Ruangan Peperiksaan Dalaman', penuh: 'PPSA, Percubaan SPM dan PASA', x1: -6, x2: 6, z1: -16, z2: -6, h: 4.7, tuju: [0, -10.6], warna: '#1d4e89', neon: '#7fb4ff' } };
/** Pintu: ry menghala ke ruang tamu. */
export const PINTU = [
  { id: 'segak', x: -6, z: -3, ry: PI / 2, guru: 'Cikgu Redzuan' }, { id: 'pbd', x: -6, z: 3, ry: PI / 2, guru: 'Cikgu Joe' },
  { id: 'pajsk', x: 6, z: -3, ry: -PI / 2, guru: 'Cikgu Mega' }, { id: 'psiko', x: 6, z: 3, ry: -PI / 2, guru: 'Cikgu Baiduri' }];
export const GERBANG = { x: 0, z: -6, l: 2.6, t: 2.6 };
/** Rak: fail pada rak, kedudukan, arah dan lebar. */
export const RAK = [
  { fail: ['pbd_s1'], di: 'pbd', x: -11.67, z: 5.07, ry: PI / 2, l: 1.3 }, { fail: ['pbd_s2'], di: 'pbd', x: -11.67, z: 3.69, ry: PI / 2, l: 1.3 },
  { fail: ['upsa'], di: 'pbd', x: -11.67, z: 2.31, ry: PI / 2, l: 1.3 }, { fail: ['uasa'], di: 'pbd', x: -11.67, z: 0.93, ry: PI / 2, l: 1.3 },
  { fail: ['segak_s1'], di: 'segak', x: -11.67, z: -2.2, ry: PI / 2, l: 1.4 }, { fail: ['segak_s2'], di: 'segak', x: -11.67, z: -3.8, ry: PI / 2, l: 1.4 },
  { fail: ['pajsk'], di: 'pajsk', x: 11.67, z: -3, ry: -PI / 2, l: 1.5 }, { fail: ['psiko'], di: 'psiko', x: 11.67, z: 3, ry: -PI / 2, l: 1.5 },
  { fail: ['ppsa_t4', 'ppsa_t5'], di: 'dalaman', no: 1, x: -5.67, z: -11, ry: PI / 2, l: 2 }, { fail: ['ppc'], di: 'dalaman', no: 2, x: 0, z: -15.67, ry: 0, l: 2 }, { fail: ['pasa'], di: 'dalaman', no: 3, x: 5.67, z: -11, ry: -PI / 2, l: 2 }];
export const FAIL = {
  pbd_s1: { tajuk: 'PBD Semester 1', pendek: 'PBD Semester 1', warna: '#1f6f43' }, pbd_s2: { tajuk: 'PBD Semester 2', pendek: 'PBD Semester 2', warna: '#2c7d5a' }, upsa: { tajuk: 'Ujian Pertengahan Sesi Akademik (UPSA)', pendek: 'UPSA', warna: '#1d4e89' }, uasa: { tajuk: 'Ujian Akhir Sesi Akademik (UASA)', pendek: 'UASA', warna: '#7a2e8a' },
  segak_s1: { tajuk: 'SEGAK Semester 1', pendek: 'SEGAK Semester 1', warna: '#b4531b' }, segak_s2: { tajuk: 'SEGAK Semester 2', pendek: 'SEGAK Semester 2', warna: '#c2410c' }, pajsk: { tajuk: 'Dokumen PAJSK', pendek: 'PAJSK', warna: '#0f766e' }, psiko: { tajuk: 'Dokumen Psikometrik', pendek: 'Psikometrik', warna: '#6d28d9' },
  ppsa_t4: { tajuk: 'PPSA Tingkatan 4', pendek: 'PPSA T4', warna: '#1d4e89' }, ppsa_t5: { tajuk: 'PPSA Tingkatan 5', pendek: 'PPSA T5', warna: '#0e7490' }, ppc: { tajuk: 'Peperiksaan Percubaan SPM (PPC)', pendek: 'Percubaan SPM', warna: '#9b2c2c' }, pasa: { tajuk: 'PASA Tingkatan 4', pendek: 'PASA T4', warna: '#5b3a8a' } };
export const PEMBANTU = [
  { id: 'alex', di: 'dalaman', nama: 'Sir Alex', peranan: 'Penyelaras Peperiksaan Dalaman', x: -3.4, z: -13.9, kerja: 'taip', watak: { wajah: 3, k: 'L', jenis: 'lelaki', kepala: 'rambut-tepi', baju: 'l-kot', kulit: CERAH, spek: 1 } },
  { id: 'martha', di: 'dalaman', nama: 'Teacher Martha', peranan: 'Penyelaras Peperiksaan Dalaman', x: 3.4, z: -13.9, kerja: 'tulis', watak: { wajah: 7, k: 'P', jenis: 'rambut', kepala: 'rambut-bob-lembut', baju: 'p-martha', kasut: 'pam#2b2a30', kulit: CERAH } },
  { id: 'joe', di: 'pbd', nama: 'Cikgu Joe', peranan: 'Penyelaras Bilik PBD', x: -7.9, z: 1.15, kerja: 'tulis', watak: { wajah: 6, k: 'L', jenis: 'lelaki', kepala: 'rambut-pendek', baju: 'l-kasual', kulit: CERAH } },
  { id: 'due', di: 'segak', nama: 'Cikgu Redzuan', peranan: 'Penyelaras Bilik SEGAK', x: -7.9, z: -4.85, kerja: 'taip', watak: { wajah: 1, k: 'L', jenis: 'lelaki', kepala: 'rambut-pendek', baju: 'l-santai', kasut: 'larian#7d3b33', kulit: CERAH } },
  { id: 'mega', di: 'pajsk', nama: 'Cikgu Mega', peranan: 'Penyelaras Bilik PAJSK', x: 7.9, z: -4.85, kerja: 'tulis', watak: { wajah: 3, k: 'P', jenis: 'tudung', kepala: 'tudung-shawl', baju: 'kurung-sulam', kasut: 'loaferP#6f4a3a', kulit: CERAH } },
  { id: 'baiduri', di: 'psiko', nama: 'Cikgu Baiduri', peranan: 'Penyelaras Bilik Psikometrik', x: 7.9, z: 1.15, kerja: 'taip', watak: { wajah: 5, k: 'P', jenis: 'tudung', kepala: 'tudung-bawal', baju: 'kurung-klasik', kasut: 'balet#4b3f46', kulit: CERAH } }];
export const SOFA = [
  { di: 'lobi', x: -3.9, z: 5.2, l: 2.1, w: '#37505f' }, { di: 'lobi', x: 3.9, z: 5.2, l: 2.1, w: '#37505f' }, { di: 'pbd', x: -8.6, z: 5.4, l: 1.7, w: '#41695a' }, { di: 'segak', x: -8.6, z: -0.6, l: 1.7, w: '#a05a3a' },
  { di: 'pajsk', x: 8.6, z: -0.6, l: 1.7, w: '#2f6f6c' }, { di: 'psiko', x: 8.6, z: 5.4, l: 1.7, w: '#6c5a86' }, { di: 'dalaman', x: -3.6, z: -6.6, l: 1.7, w: '#2f4a6b' }, { di: 'dalaman', x: 3.6, z: -6.6, l: 1.7, w: '#2f4a6b' }];
/** Halangan diisi oleh dunia.js; pejalan kaki dianggap berjejari 0.25 m. */
export const HALANG = [];
const LORONG = [...PINTU.map((p) => ({ x1: p.x - 0.7, x2: p.x + 0.7, z1: p.z - 0.5, z2: p.z + 0.5 })), { x1: -1, x2: 1, z1: -6.7, z2: -5.3 }];
const dalam = (k, x, z, t = 0) => x >= k.x1 + t && x <= k.x2 - t && z >= k.z1 + t && z <= k.z2 - t;
export function bilikDi(x, z) { for (const id of ['segak', 'pbd', 'pajsk', 'psiko', 'dalaman']) if (dalam(BILIK[id], x, z)) return id; return 'lobi'; }
export const boleh = (x, z) => (Object.values(BILIK).some((b) => dalam(b, x, z, 0.4)) || LORONG.some((k) => dalam(k, x, z))) && !HALANG.some((h) => x > h.x1 - 0.25 && x < h.x2 + 0.25 && z > h.z1 - 0.25 && z < h.z2 + 0.25);

// ---------- Pencari laluan: grid 0.2 m seluruh bangunan, kemudian diluruskan ----------
const S = 0.2, GX = -12, GZ = -16, NX = 121, NZ = 111; let peta = null;
/** Jarak lega kecil dari tiang dan perabot supaya avatar tidak tersangkut semasa membelok. */
const lega = (x, z) => boleh(x, z) && boleh(x + 0.09, z) && boleh(x - 0.09, z) && boleh(x, z + 0.09) && boleh(x, z - 0.09);
const bina = () => { peta = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) peta[j * NX + i] = lega(GX + i * S, GZ + j * S) ? 1 : 0; };
export function lurus(a, b) { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1); for (let i = 1; i <= n; i++) if (!lega(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; }
function petak(p) { const i0 = Math.round((p.x - GX) / S), j0 = Math.round((p.z - GZ) / S); for (let r = 0; r < 12; r++) { let baik = -1, d = 1e9; for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) if (i >= 0 && j >= 0 && i < NX && j < NZ && peta[j * NX + i]) { const q = Math.hypot(GX + i * S - p.x, GZ + j * S - p.z); if (q < d) { d = q; baik = j * NX + i; } } if (baik >= 0) return baik; } return -1; }
/** Titik laluan dari a ke b (termasuk b); b yang terhalang diganti dengan titik bebas terdekat. */
export function laluanKe(a, b) {
  if (!peta) bina(); if (lurus(a, b)) return [{ x: b.x, z: b.z }]; const m = petak(a); let t = petak(b); if (m < 0 || t < 0) return [{ x: b.x, z: b.z }];
  const jauh = new Float32Array(NX * NZ).fill(1e9), dari = new Int32Array(NX * NZ).fill(-1), baldi = [[m]]; jauh[m] = 0;      // Dijkstra berbaldi (kos 5 lurus, 7 serong)
  cari: for (let k = 0; k < baldi.length; k++) for (const c of baldi[k] || []) { if (jauh[c] !== k) continue; if (c === t) break cari; const i = c % NX, j = (c / NX) | 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const u = i + x, v = j + y, n = v * NX + u; if ((!x && !y) || u < 0 || v < 0 || u >= NX || v >= NZ || !peta[n] || (x && y && (!peta[j * NX + u] || !peta[v * NX + i]))) continue; const d = k + (x && y ? 7 : 5); if (d < jauh[n]) { jauh[n] = d; dari[n] = c; (baldi[d] ??= []).push(n); } } }
  if (jauh[t] > 1e8) { let d = 1e9; for (let c = 0; c < jauh.length; c++) if (jauh[c] < 1e8) { const q = Math.hypot(GX + (c % NX) * S - b.x, GZ + ((c / NX) | 0) * S - b.z); if (q < d) { d = q; t = c; } } b = { x: GX + (t % NX) * S, z: GZ + ((t / NX) | 0) * S }; }      // sasaran terkurung: titik terdekat yang boleh dicapai
  const L = []; for (let c = t; c >= 0; c = dari[c]) L.unshift({ x: GX + (c % NX) * S, z: GZ + ((c / NX) | 0) * S }); if (boleh(b.x, b.z)) L.push({ x: b.x, z: b.z });
  const o = []; let kini = a, i = 0; while (i < L.length) { let j = L.length - 1; while (j > i && !lurus(kini, L[j])) j--; o.push(L[j]); kini = L[j]; i = j + 1; } return o;
}
