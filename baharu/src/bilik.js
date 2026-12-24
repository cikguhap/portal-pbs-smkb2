// Bilik PBS (grafik baharu): pergerakan, rak fail, guru pembantu, e-HAP, Aksi, rakan guru dan sesi.
// Kandungan dan jawapan dikekalkan daripada versi asal (dialog.js, bunyi.js); dunia, avatar dan pelukis ialah versi realistik Virtual School.
import { Scene, Group, Mesh, Vector2, Vector3, Quaternion, Raycaster, MathUtils, PerspectiveCamera, WebGLRenderer, WebGLRenderTarget, HalfFloatType, PCFSoftShadowMap, ACESFilmicToneMapping, AdditiveBlending, DoubleSide, SpotLight, Color, MeshBasicMaterial, BoxGeometry, PlaneGeometry, RingGeometry, ConeGeometry } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { TARI, LUCU, sahTari } from '/virtual-school/baharu/src/tari.js';
import { wataktersimpan, kongsiWatak, pemilihWatak } from '/virtual-school/baharu/src/watak.js';
import { buatRakan } from '/virtual-school/baharu/src/rakan.js';
import { badanRobot } from '/virtual-school/baharu/src/ehap.js';
import { BILIK, PEMBANTU, bilikDi, boleh, laluanKe } from './susun.js';
import { PERSONA, KAWASAN, FAIL, BILIK_FAIL, jawab, celoteh } from './dialog.js';
import { cahayaBulat } from './alat3d.js';
import { orang, sedangMuat, gelembung } from './orang.js';
import { bunyi } from './bunyi.js';
import { bina } from './dunia.js';

const MULA = { x: 0, z: 8.4 }, TELEFON = matchMedia('(pointer: coarse)').matches, HADAP = { segak: -Math.PI / 2, pbd: -Math.PI / 2, pajsk: Math.PI / 2, psiko: Math.PI / 2, dalaman: Math.PI, lobi: Math.PI };
const SIAPA = { lobi: 'e-HAP', dalaman: 'Sir Alex atau Teacher Martha', pbd: 'Cikgu Joe', segak: 'Cikgu Redzuan', pajsk: 'Cikgu Mega', psiko: 'Cikgu Baiduri' }, REAKSI = { lambai: 'Hai!', tahniah: 'Tahniah!', bagus: 'Bagus!', terima: 'Terima kasih!' };
// Kilauan melampau (Infinity/NaN) pada satu piksel akan menggelapkan seluruh skrin melalui bloom; hadkan sebelum itu.
const HAD_CAHAYA = { uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D tDiffuse;varying vec2 u;void main(){vec4 c=texture2D(tDiffuse,u);if(isnan(c.r)||isnan(c.g)||isnan(c.b)||isinf(c.r)||isinf(c.g)||isinf(c.b))c=vec4(vec3(0.),1.);gl_FragColor=vec4(clamp(c.rgb,0.,30.),1.);}' };
const TARIAN = new Set([...TARI.map((x) => x[0]), ...Object.keys(LUCU)]);
const bacaJson = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const profil = bacaJson('sekolah-maya-profil') || {}, KUNCI_WATAK = `virtual-school-watak:${profil.id || 'tetamu'}`, ingatTahap = bacaJson('virtual-school-tahap');
let watak = wataktersimpan(KUNCI_WATAK, profil.peranan).pilihan, tahap = ingatTahap && Date.now() - ingatTahap.m < 7 * 864e5 ? Math.max(0, Math.min(3, ingatTahap.t | 0)) : TELEFON ? 2 : 3;
let komposer = null, isi = null, rakan = null, robot = null, bukaanFail = null, tokenFail = 0, pautanFail = {}, sebelumPilih = null, mulaX = 0; const kiraan = { n: 0, jum: 0, rehat: 3, laju: 0, naik: 0 }, TAHAP_ASAL = TELEFON ? 2 : 3;
const pemilih = pemilihWatak({ cuba: (p) => pemain.tetapkan(p), simpan(p) { watak = { ...p }; try { localStorage.setItem(KUNCI_WATAK, JSON.stringify(p)); } catch { /* storan disekat */ } kongsiWatak(p); }, tutup: () => tamatWatak() });


// ---------- Panel ----------
function alihPapar(i, t, e, n, s) {
  clearTimeout(pemasa.get(i)), t ? (i.hidden = false, i.getBoundingClientRect(), e && i.classList.add(e), n && i.classList.remove(n)) : (e && i.classList.remove(e), n && i.classList.add(n), pemasa.set(i, setTimeout(() => {
    i.hidden = true;
  }, s)));
}
function paparKad(i) {
  for (let t of KAD) {
    let e = el(t);
    t === i ? alihPapar(e, true, null, "pergi", 0) : e.hidden || alihPapar(e, false, null, "pergi", 400);
  }
}
function bukaPanel(i, t) {
  let e = el(i);
  panelBuka.includes(i) || panelBuka.push(i), e._kembali = document.activeElement, alihPapar(e, true, "nampak", null, 0), (t || e.querySelector("button, a[href]"))?.focus({ preventScroll: true });
}
function tutupPanel(i) {
  let t = el(i), e = panelBuka.indexOf(i);
  if (e < 0) return;
  panelBuka.splice(e, 1), alihPapar(t, false, "nampak", null, 300);
  let n = t._onTutup;
  t._onTutup = null, n && n(), t._kembali && document.body.contains(t._kembali) && t._kembali.focus({ preventScroll: true });
}
function tutupSemua() {
  [...panelBuka].forEach(tutupPanel);
}
let el, pemasa, KAD, panelBuka, adaPanel, panelDibuka, panelAtas;
  el = (i) => document.getElementById(i), pemasa = /* @__PURE__ */ new WeakMap();
  KAD = ["login", "tukar"];
  panelBuka = [];
  adaPanel = () => panelBuka.length > 0, panelDibuka = (i) => panelBuka.includes(i), panelAtas = () => panelBuka[panelBuka.length - 1];
  window.addEventListener("keydown", (i) => {
    i.key === "Escape" && panelBuka.length && tutupPanel(panelAtas());
  });
// ---------- Alat ----------
const pembantu = PEMBANTU.map((d) => ({ d, w: null, tp: null, kena: null, keadaan: "duduk", yaw: 0, tepukAkhir: -1e9, reaksi: null }));
const gerakan = [], mudah = (k) => k * k * (3 - 2 * k);
/** Animasi pendek yang digerakkan oleh gelung bingkai. */
const animasi = (ms, fn) => new Promise((selesai) => gerakan.push({ t0: performance.now(), ms, fn, selesai }));
const tunggu = (ms) => new Promise((f) => setTimeout(f, ms));
const adaAkses = () => { const SM = window.SekolahMaya; if (SM && SM.akses === false) { SM.tiadaAkses?.(); return false; } return true; };
let jamToast = 0;
function toast(s) { const t = el("toast"); t.textContent = s; t.hidden = false; clearTimeout(jamToast); jamToast = setTimeout(() => { t.hidden = true; }, 2800); }

// ---------- Bar, petunjuk dan kawasan ----------
function paparUI(i) {
  for (const t of ["atas", "bawah", "petunjuk"]) el(t).hidden = !i;
  el("kawalan").hidden = !i || !pelukis; el("btnWatak").hidden = el("btnAksi").hidden = !pelukis;
}
function tunjukPetunjuk() {
  const i = el("petunjuk"), k = kawasan.id, t = k === "lobi" ? "Tekan pintu atau gerbang untuk masuk. Ada soalan? Tekan e-HAP, robot pembantu yang meronda di sekitar bilik." : `Tekan rak untuk mengambil fail, atau tekan ${SIAPA[k]} untuk berbual.`;
  i.textContent = t + (sentuh() ? " Kayu bedik untuk berjalan, seret untuk pusing." : " W A S D untuk berjalan, seret untuk pusing, roda tetikus untuk zum."); i.classList.remove("pudar"); clearTimeout(jamPetunjuk); jamPetunjuk = setTimeout(() => i.classList.add("pudar"), 7e3);
}
function tukarKawasan(i) {
  if (i === kawasan.id) return; kawasan = BILIK[i]; dunia.tunjuk(i); el("lokasi").textContent = kawasan.nama; if (mod !== "main") return; tunjukPetunjuk();
  const p = pembantu.find((q) => q.d.di === i && q.w), t = p && celoteh(p.d.id); if (t && bual !== p && jam() - sapaAkhir > 8) { sapaAkhir = jam(); setTimeout(() => { if (kawasan.id === i && bual !== p) { p.w.cakap(t, 7); p.w.lambai(1.8); } }, 900); }
}
const jalanBilik = (x, z, hadap) => jalanKe(laluanKe(pemain.g.position, { x, z }), { hadap });
function keKawasan(id) {
  if (mod !== "main") return; let [x, z] = BILIK[id].tuju; if (rakan.senarai().length) { const a = x + (Math.random() - 0.5) * 1.4, b = z + (Math.random() - 0.5); if (boleh(a, b)) { x = a; z = b; } } return jalanBilik(x, z, HADAP[id]);
}

// ---------- Rak dan fail ----------
function sorotRak(id) { if (rakSorot === id) return; if (rakSorot) dunia.rak[rakSorot].kulit.emissiveIntensity = 0; rakSorot = id; if (id) dunia.rak[id].kulit.emissiveIntensity = 0.09; }
/** Tempat berdiri di hadapan fail: berpusat pada fail itu, cukup dekat untuk mencapainya. */
function hadapanFail(id) { const r = dunia.rak[id], v = new Vector3(r.asal.x - 0.06, 0, 0.66); r.induk.updateWorldMatrix(true, false); r.induk.localToWorld(v); return v; }
async function keRak(id, hal = 0) {
  if (mod !== "main" || !adaAkses()) return; if (!pelukis) { bukaFail(id, hal); return; }
  const v = hadapanFail(id); if (await jalanBilik(v.x, v.z, dunia.rak[id].hadap) && mod === "main") { await tunggu(260); if (mod === "main" && !laluan.titik.length) bukaFail(id, hal); }
}
/** Rak berkongsi (PPSA Tingkatan 4 dan 5): pilih fail dahulu. */
async function keRakPilih(L) {
  if (L.length === 1) return keRak(L[0]); if (mod !== "main" || !adaAkses()) return; const r = dunia.rak[L[0]]; if (!await jalanBilik(r.depan.x, r.depan.z, r.hadap) || mod !== "main") return;
  el("pilihFailTajuk").textContent = `Rak ${FAIL[L[0]].no || ""} ada ${L.length} fail. Pilih satu:`.replace("Rak  ", "Rak ini ");
  el("pilihFailIsi").replaceChildren(...L.map((id) => { const b = document.createElement("button"); b.type = "button"; b.className = "pf-btn"; b.style.setProperty("--warna", FAIL[id].warna); b.textContent = FAIL[id].tajuk; b.onclick = () => { tutupPanel("pilihFail"); keRak(id); }; return b; })); bukaPanel("pilihFail", el("pilihFailIsi").firstChild);
}
// Buku di tangan: berat setiap tangan dan condong badan diubah oleh fasa animasi; sasaran tangan mengikut buku setiap bingkai.
let buku = null; const P = () => new Vector3();
function kemasBuku() {
  if (!buku) return; const k = dunia.rak[buku.id].fail; k.updateWorldMatrix(true, false); const q = k.getWorldQuaternion(new Quaternion()), arahKe = (x, y, z) => P().set(x, y, z).applyQuaternion(q);
  const tangan = (e, w) => ({ w, lurus: e > 0 ? buku.lurus : 1, p: k.localToWorld(P().set(e * 0.195, 0.13 - 0.03 * buku.baca, 0.115 - 0.1 * buku.baca)), f: arahKe(-e * 0.3, 0.12 + 0.75 * buku.baca, -0.95 + 0.6 * buku.baca), t: arahKe(-e, 0, -0.12 - 0.25 * buku.baca), j: 0.12 + 0.2 * buku.genggam });
  pemain.capai({ w: buku.w, condong: buku.condong, pandang: k.localToWorld(P().set(0, 0.22, 0)), Right: tangan(1, 1), Left: tangan(-1, buku.kiri) });
}
/** Kedudukan membaca: di hadapan dada, kulit menghadap muka pemain. */
function letakBaca() { const g = pemain.g, v = P().set(0, 1.08, 0.27).applyAxisAngle(new Vector3(0, 1, 0), g.rotation.y).add(g.position), q = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), g.rotation.y + Math.PI).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -0.46)); return [v, q]; }
/** Kamera ke sisi yang lebih lapang supaya gerakan tangan kelihatan. */
function sisiKamera(hadap) { const e = pemain.g.position, jauh = (y) => { sinarKam.set(P().set(e.x, 1.35, e.z), P().set(-Math.sin(y), 0.1, -Math.cos(y)).normalize()); sinarKam.far = 3; return sinarKam.intersectObjects([...dunia.dinding, ...dunia.penghalang], false)[0]?.distance ?? 3; }; const a = hadap + 1.05, b = hadap - 1.05; return jauh(b) > jauh(a) + 0.2 ? b : a; }
async function bukaFail(id, hal = 0) {
  if (mod !== "main" || bukaanFail || !adaAkses()) return; const token = ++tokenFail; bukaanFail = id; kekunci.clear();
  if (pelukis) {                    // capai, tarik keluar, kemudian pegang dengan dua tangan di hadapan dada
    const r = dunia.rak[id], k = r.fail, lepas = () => token !== tokenFail; mod = "ambil"; el("petunjuk").classList.add("pudar"); henti(false); arah.yaw = r.hadap; arah.hadap = null; sorotRak(id); kam.sisi = sisiKamera(r.hadap); buku = { id, w: 0, lurus: 0, kiri: 0, condong: 0, genggam: 0, baca: 0 };
    await animasi(950, (f) => { buku.w = mudah(Math.min(1, f / 0.42)); buku.lurus = mudah(Math.max(0, (f - 0.3) / 0.7)); buku.condong = 0.27 * buku.lurus; });          // siku berlipat dahulu, kemudian lengan dihulur
    if (lepas()) return; if (lepas()) return; await animasi(160, (f) => { buku.genggam = f; }); if (lepas()) return; bunyi.fail(true);
    await animasi(380, (f) => { k.position.copy(r.asal); k.position.z += 0.26 * mudah(f); buku.condong = 0.27 - 0.13 * f; }); if (lepas()) return; dunia.adegan.attach(k); const p0 = k.position.clone(), q0 = k.quaternion.clone(), [p1, q1] = letakBaca();
    await animasi(700, (f) => { f = mudah(f); k.position.lerpVectors(p0, p1, f); k.quaternion.slerpQuaternions(q0, q1, f); buku.kiri = buku.baca = f; buku.condong = 0.14 * (1 - f); }); if (lepas()) return; await tunggu(420); if (lepas()) return; sorotRak(null);
  } else bunyi.fail(true);
  const d = FAIL[id]; el("failBilik").textContent = KAWASAN[d.kawasan].nama + (d.no ? ` · Rak ${d.no}` : ""); el("failTajuk").textContent = d.tajuk; document.querySelector("#fail .folder").style.setProperty("--warna", d.warna); const s = el("halaman"), r = el("titik"); s.replaceChildren(); r.replaceChildren();
  d.halaman.forEach((o, i) => {
    const u = (pautanFail[id] || [])[i], a = document.createElement("a"); a.className = "hal" + (u ? "" : " mati"); a.target = "_blank"; a.rel = "noopener noreferrer"; if (u) a.href = u; else { a.setAttribute("role", "button"); a.tabIndex = 0; }
    a.innerHTML = '<span class="no"></span><span class="grid" aria-hidden="true"></span><strong></strong><span class="buka"></span>'; a.querySelector(".no").textContent = `Muka surat ${i + 1} / ${d.halaman.length}`; a.querySelector("strong").textContent = o; a.querySelector(".buka").textContent = u ? "Tekan untuk buka Google Sheet" : "Pautan belum disambung"; a.addEventListener("click", (e) => { if (!u) { e.preventDefault(); toast("Pautan muka surat ini belum ditetapkan."); } }); s.append(a);
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", `Muka surat ${i + 1}: ${o}`); b.onclick = () => keHalaman(i); r.append(b);
  });
  el("fail")._onTutup = () => simpanFail(id); halKini = -1; bukaPanel("fail", el("failTutup")); requestAnimationFrame(() => { keHalaman(hal, true); if (hal) s.children[hal]?.classList.add("sorot"); });
}
async function simpanFail(id) {
  const token = ++tokenFail, lepas = () => token !== tokenFail; if (!pelukis) { bukaanFail = null; bunyi.fail(false); return; } const r = dunia.rak[id], k = r.fail, p1 = P(), q1 = new Quaternion(); r.induk.updateWorldMatrix(true, false); p1.copy(r.asal); p1.z += 0.26; r.induk.localToWorld(p1); r.induk.getWorldQuaternion(q1).multiply(r.asalQ);
  const p0 = k.position.clone(), q0 = k.quaternion.clone(); await animasi(620, (f) => { f = mudah(f); k.position.lerpVectors(p0, p1, f); k.quaternion.slerpQuaternions(q0, q1, f); buku.kiri = buku.baca = 1 - f; buku.condong = 0.14 * f; }); if (lepas()) return; bunyi.fail(false);
  r.induk.attach(k); k.quaternion.copy(r.asalQ); await animasi(320, (f) => { k.position.copy(r.asal); k.position.z += 0.26 * (1 - mudah(f)); buku.condong = 0.14 + 0.13 * f; }); if (lepas()) return; k.position.copy(r.asal); buku.genggam = 0;
  await animasi(700, (f) => { buku.lurus = 1 - mudah(Math.min(1, f / 0.65)); buku.w = 1 - mudah(Math.max(0, (f - 0.45) / 0.55)); buku.condong = 0.27 * buku.lurus; }); if (lepas()) return; buku = null; pemain.capai(null); bukaanFail = null; kam.sisi = null; arah.hadap = r.hadap; if (mod === "ambil") mod = "main";
}
/** Kembalikan fail serta-merta (log keluar). */
function pulihFail() { tokenFail++; gerakan.length = 0; if (bukaanFail && pelukis) { const r = dunia.rak[bukaanFail]; r.induk.attach(r.fail); r.fail.position.copy(r.asal); r.fail.quaternion.copy(r.asalQ); r.fail.scale.setScalar(1); } bukaanFail = null; buku = null; kam.sisi = null; pemain?.capai(null); }
function tandaHalaman(n) { if (n !== halKini && halKini !== -1 && panelDibuka("fail")) bunyi.halaman(); halKini = n; [...el("titik").children].forEach((e, i) => e.setAttribute("aria-current", String(i === n))); }
function keHalaman(n, terus) { const t = el("halaman"), i = t.children[n]; if (!i) return; t.scrollTo({ left: i.offsetLeft - t.offsetLeft - (t.clientWidth - i.offsetWidth) / 2, behavior: terus ? "auto" : "smooth" }); tandaHalaman(n); }
const halamanKini = () => { const t = el("halaman"), e = t.children[0]; return e ? Math.min(t.children.length - 1, Math.round(t.scrollLeft / (e.offsetWidth + 14))) : 0; };

// ---------- Perbualan guru pembantu dan e-HAP ----------
const kaliBual = {}, ingatan = { rakTerakhir: null }; let jamTaip = 0, jamTamat = 0;
const konteks = () => ({ nama: String(watak.nama || namaPanggilan(namaAkaun)).replace(/^(cikgu|cg|teacher|sir|puan|encik|tuan|madam|mr|mrs|ms)\.?\s+/i, "").trim() || "Cikgu", kali: kaliBual[bual?.d.id] || 1, rakTerakhir: ingatan.rakTerakhir, lain: rakan ? rakan.senarai().map((r) => ({ nama: r.nama, tempat: BILIK[bilikDi(r.x, r.z)].nama })) : [], ingat: (t) => Object.assign(ingatan, t) });
function paparJawapan(n) {
  clearInterval(jamTaip); const e = el("dlgTeks"), i = n.teks, siapa = bual?.d.id; let t = 0; e.textContent = ""; if (matchMedia("(prefers-reduced-motion: reduce)").matches) e.textContent = i; else jamTaip = setInterval(() => { t += 2; e.textContent = i.slice(0, t); if (t % 6 === 0) bunyi.taip(siapa === "alex" ? "alex" : siapa); if (t >= i.length) clearInterval(jamTaip); }, 18); e.onclick = () => { clearInterval(jamTaip); e.textContent = i; };
  el("dlgPilihan").replaceChildren(...n.pilihan.map((p) => { const b = document.createElement("button"), a = p.aksi; b.type = "button"; b.className = "dlg-pil" + (a.jenis === "tanya" ? "" : " utama"); b.textContent = p.label; b.onclick = () => { if (a.jenis === "tanya") { soalanSaya(p.label); paparJawapan(jawab(bual.d.id, a.input, konteks())); } else { tutupBual(); setTimeout(() => (a.jenis === "rak" ? keRak(a.rak, a.hal) : keKawasan(a.id)), 50); } }; return b; }));
  clearTimeout(jamTamat); if (n.tamat) jamTamat = setTimeout(tutupBual, 2200);
}
const soalanSaya = (s) => { el("dlgAnda").hidden = !s; el("dlgAnda").querySelector("span").textContent = s; };
const tutupBual = () => { if (bual) tutupPanel("dialog"); };
function mulaBual(p) {
  bual = p; const id = p.d.id, o = PERSONA[id]; kaliBual[id] = (kaliBual[id] || 0) + 1; clearTimeout(jamPetunjuk); el("petunjuk").classList.add("pudar");
  if (p.w) { if (TARIAN.has(pemain.aksiKini()) || pemain.aksiKini() === "tidur") pemain.aksi(null, jam()); if (p !== robot) { p.keadaan = "berdiri"; p.w.aksi(null, jam()); } p.w.lambai(1.8); }
  const t = el("dialog"); t.style.setProperty("--warna", o.warna); el("dlgNama").textContent = o.nama; el("dlgPeranan").textContent = o.peranan; el("dlgAv").textContent = o.inisial; el("dlgInput").value = ""; soalanSaya(""); bunyi.dialog();
  t._onTutup = () => { clearInterval(jamTaip); clearTimeout(jamTamat); if (bual === p) bual = null; if (p === robot) { robot.rehat = 2.5; robot.tunggu = false; } else p.keadaan = "duduk"; }; bukaPanel("dialog", el("dlgTeks")); paparJawapan(jawab(id, { jenis: "mula" }, konteks()));
}
async function dekati(p) {
  if (!p || mod !== "main" || bual === p) return; tutupBual(); const e = pemain.g.position; let t;
  if (p === robot) { p.tunggu = true; p.titik = []; const b = p.w.g.position, dx = e.x - b.x, dz = e.z - b.z, d = Math.hypot(dx, dz) || 1; let x = b.x + dx / d * 1.25, z = b.z + dz / d * 1.25; for (let i = 0; i < 12 && !boleh(x, z); i++) { x = b.x + Math.sin(i * 0.52) * 1.25; z = b.z + Math.cos(i * 0.52) * 1.25; } t = { x, z, yaw: Math.atan2(b.x - x, b.z - z) }; }
  else t = { ...p.tp.depan, yaw: p.tp.yawDepan };
  if (Math.hypot(e.x - t.x, e.z - t.z) < 0.4) { henti(false); bangun(); arah.hadap = t.yaw; mulaBual(p); return; }
  const ok = await jalanBilik(t.x, t.z, t.yaw); if (ok && mod === "main") mulaBual(p); else if (p === robot) p.tunggu = false;
}

// ---------- e-HAP meronda semua bilik ----------
const RONDA = [[0, 1.5], [-3, -2.5], [3, -2.5], [-2.5, 3.2], [2.5, 3.2], [-9.3, 3], [-9.3, -3], [9.3, -3], [9.3, 3], [0, -9.5], [0, -13], [-4.4, -11.6], [4.4, -11.6]];
function buatRobot(adegan) {
  const B = badanRobot({ badan: "#eef0f2", aksen: "#ffcf8a" }), g = B.g; g.position.set(2.2, 0, -2.5); adegan.add(g); let kata = null, kataT = 0, lambai = 0, ry = 0, kelip = 2, v = 0; B.kena.position.y = 0.95;
  const w = { g, avatar: () => null, cakap(s, saat = 4) { if (kata) { kata.removeFromParent(); kata.material.map.dispose(); kata.material.dispose(); } kata = gelembung(s); kata.position.y = 1.85; kataT = saat; g.add(kata); }, lambai(s = 2) { lambai = s; }, aksi() {} };
  const R = { d: { id: "henry", di: null, nama: "e-HAP" }, w, kena: B.kena, titik: [], rehat: 3, tunggu: false, kemas(dt, t) {
    const p = g.position, e = pemain.g.position, dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz), menari = bergerak() && TARIAN.has(pemain.aksiKini()) && bilikDi(p.x, p.z) === kawasan.id; let mahu = 0, hala = ry;
    if (bual === R || R.tunggu || menari) { hala = Math.atan2(dx, dz); if (menari) { lambai = Math.max(lambai, 0.4); R.titik = []; } }
    else if (!R.titik.length) { if ((R.rehat -= dt) <= 0) { const [x, z] = RONDA[(Math.random() * RONDA.length) | 0], q = { x: x + (Math.random() - 0.5) * 0.6, z: z + (Math.random() - 0.5) * 0.6 }; R.titik = laluanKe(p, q); R.rehat = 4 + Math.random() * 6; } else if (d < 2.4) hala = Math.atan2(dx, dz); }
    else { const q = R.titik[0], x = q.x - p.x, z = q.z - p.z, j = Math.hypot(x, z); if (j < 0.06) R.titik.shift(); else if (!(d < 0.8 && bergerak())) { mahu = 1; const l = Math.min(j, 1.15 * v * dt); p.x += x / j * l; p.z += z / j * l; hala = Math.atan2(x, z); } else hala = Math.atan2(dx, dz); }
    v += (mahu - v) * (1 - Math.exp(-dt * 3)); ry += beza(ry, hala) * (1 - Math.exp(-dt * 4)); const nampak = dunia.kumpulan[bilikDi(p.x, p.z)].visible; g.visible = nampak; if (!nampak) return;
    const ap = Math.sin(t * 1.7) * 0.025; B.badan.rotation.y = ry; B.badan.position.y = 0.62 + ap; B.badan.rotation.x = v * 0.1; B.kepala.rotation.set(Math.sin(t * 0.8) * 0.03 - v * 0.08, v > 0.2 || d < 2.4 ? 0 : Math.sin(t * 0.45) * 0.3, Math.sin(t * 0.6) * 0.04); if ((kelip -= dt) < 0) kelip = 2 + Math.random() * 3; const k = kelip < 0.14 ? Math.max(0.1, Math.abs(kelip - 0.07) / 0.07) : 1; B.mata.forEach((m) => { m.scale.y = k; });
    lambai = Math.max(0, lambai - dt); const an = B.lengan, u = Math.min(1, lambai * 3); an[1].rotation.z += ((u ? 2.5 + Math.sin(t * 11) * 0.28 : 0.28 + ap * 2) - an[1].rotation.z) * (1 - Math.exp(-dt * 9)); an[0].rotation.z = -0.28 - ap * 2; an[0].rotation.x = an[1].rotation.x = v * 0.3; B.gelang.material.opacity = 0.42 + Math.sin(t * 2.4) * 0.12;
    if (kata && (kataT -= dt) <= 0) { kata.removeFromParent(); kata = null; } B.nama.position.y = 1.68 + ap; B.nama.rotation.y = Math.atan2(kamera.position.x - p.x, kamera.position.z - p.z); B.nama.visible = bergerak() && bual !== R && !kata && kamera.position.distanceTo(p) < 8;
  } }; B.kena.userData.p = R; return R;
}

// ---------- Rakan guru ----------
let hangatAkhir = 0, bilRakan = 0, namaRakan = new Map(), jamRakan = 0;
function semakRakan(t) {
  if (t - jamRakan < 1) return; const pertama = !jamRakan; jamRakan = t; const L = rakan.senarai(), n = new Map(L.map((r) => [r.id, r.nama]));
  if (!pertama && mod === "main") { for (const [id, nama] of n) if (!namaRakan.has(id)) { toast(`${nama} masuk ke Bilik PBS`); bunyi.masukGuru(); } for (const [id, nama] of namaRakan) if (!n.has(id)) { toast(`${nama} keluar dari Bilik PBS`); bunyi.keluarGuru(); } }
  namaRakan = n; bilRakan = L.length; const b = el("bilGuru"); b.hidden = !rakan.bersambung(); b.textContent = `${bilRakan + 1} guru`; b.setAttribute("aria-label", `${bilRakan + 1} guru di Bilik PBS. Tekan untuk senarai.`);
}
function reaksi(jenis, kepada, nama) { pemain.cakap(nama ? `${REAKSI[jenis]} ${nama}` : REAKSI[jenis], 4); if (jenis === "lambai") pemain.lambai(1.8); bunyi.reaksi(); rakan.reaksi(jenis, kepada); }
async function lambaiRakan(id) {
  const r = rakan.senarai().find((q) => q.id === id); if (!r || mod !== "main") return; const e = pemain.g.position, dx = e.x - r.x, dz = e.z - r.z, d = Math.hypot(dx, dz) || 1, x = r.x + dx / d * 1.2, z = r.z + dz / d * 1.2;
  if (await jalanBilik(x, z, Math.atan2(r.x - x, r.z - z))) reaksi("lambai", id, r.nama);
}

// ---------- Adegan 3D ----------
async function sedia3D() {
  pelukis = new WebGLRenderer({ canvas: el("kanvas"), antialias: tahap < 2 || TELEFON, powerPreference: "high-performance" });
  pelukis.shadowMap.enabled = true; pelukis.shadowMap.type = PCFSoftShadowMap; pelukis.toneMapping = ACESFilmicToneMapping;
  kamera = new PerspectiveCamera(55, 1, 0.1, 160); sinar = new Raycaster(); sinarKam = new Raycaster();
  const adegan = new Scene(); dunia = await bina(adegan); pelukis.toneMappingExposure = dunia.dedahan;
  komposer = new EffectComposer(pelukis, new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 }));
  for (const p of [new RenderPass(adegan, kamera), new ShaderPass(HAD_CAHAYA), new UnrealBloomPass(new Vector2(256, 256), ...dunia.bloom), new OutputPass()]) komposer.addPass(p);
  isi = new SpotLight("#fff1dd", 1.5, 14, 0.34, 0.95, 0); adegan.add(isi, isi.target); pemain = orang(watak); pemain.g.visible = false; adegan.add(pemain.g);
  penanda = new Mesh(new RingGeometry(0.2, 0.25, 48), new MeshBasicMaterial({ color: "#e8c27a", transparent: true, depthWrite: false })); penanda.rotation.x = -Math.PI / 2; penanda.visible = false; adegan.add(penanda);
  for (const id in dunia.rak) { const m = dunia.rak[id].kulit; m.emissive.set("#fff0d8"); m.emissiveMap = m.map; m.emissiveIntensity = 0; }
  window.addEventListener("resize", saiz); gunaTahap();
  for (const n of pembantu) {
    n.tp = dunia.guru[n.d.id]; n.w = orang({ ...n.d.watak, npc: 1 }); n.w.kerja(n.tp.meja); n.w.sedia.then(() => sediaBahan(n.w.g, true)).then(() => { n.bolehHangat = 1; }); n.w.label(n.d.nama, "Tekan untuk berbual"); n.w.tunjukLabel(false); n.w.g.position.set(n.tp.duduk.x, 0, n.tp.duduk.z); n.yaw = n.tp.yaw; n.w.g.rotation.y = n.yaw; n.w.aksi("duduk_kerusi", 0);
    n.kena = new Mesh(new BoxGeometry(0.8, 1.9, 0.8), new MeshBasicMaterial({ visible: false })); n.kena.position.y = 0.95; n.kena.userData.p = n; n.w.g.add(n.kena); adegan.add(n.w.g);
  }
  robot = buatRobot(adegan);
  const kon = (n) => new MeshBasicMaterial({ color: "#fff1c1", transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, ...n }), t = new Mesh(new ConeGeometry(0.85, 3.3, 32, 1, true), kon({ side: DoubleSide })); t.position.y = 1.65;
  const e = new Mesh(new PlaneGeometry(2.2, 2.2), kon({ map: cahayaBulat() })); e.rotation.x = -Math.PI / 2; e.position.y = 0.02; cahayaTari = new Group(); cahayaTari.add(t, e); cahayaTari.userData = { k: 0, kon: t, bulatan: e }; cahayaTari.visible = false; adegan.add(cahayaTari);
  sediaInput();
  rakan = buatRakan({ adegan, lokasi: "pbs", sembang: "pbs", kamera, tahap: () => tahap, had: [-12, 12, -16, 9], bilaMesej: (m) => pemain.cakap(m, 6), papar: (r) => bergerak() && dunia.kumpulan[bilikDi(r.x, r.z)].visible,
    bilaReaksi: ({ nama, jenis, kepadaSaya }) => { const s = REAKSI[jenis]; if (!s || !bergerak()) return null; bunyi.reaksi(); if (kepadaSaya) toast(jenis === "lambai" ? `${nama} melambai kepada anda` : `${nama} berkata: ${s}`); return s; },
    saya: () => { const a = pemain.aksiKini(), duduk = a === "duduk_sofa"; return { x: pemain.g.position.x, z: pemain.g.position.z, ry: pemain.g.rotation.y, duduk, tari: buku ? "tekan" : !duduk && sahTari(a) ? a : null, lompatN: pemain.lompatN(), nama: watak.nama || namaPanggilan(namaAkaun), watak, mata: false }; } });
}

// ---------- Pemanasan: program, tekstur dan geometri setiap bilik disediakan semasa skrin memuatkan, bukan semasa pintu dibuka ----------
const petaBahan = ["map", "normalMap", "emissiveMap", "roughnessMap", "alphaMap"], rehatSekejap = () => new Promise((f) => setTimeout(f, 0));
async function sediaBahan(objek, sabar) {
  const L = new Set(); objek.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) for (const p of petaBahan) if (m[p]?.image) L.add(m[p]); });
  const lama = pelukis.getRenderTarget(); pelukis.setRenderTarget(tahap > 1 ? komposer.renderTarget1 : null); const siap = pelukis.compileAsync(objek, kamera, dunia.adegan); pelukis.setRenderTarget(lama); await siap.catch(() => {});
  let t = performance.now(); for (const m of L) { pelukis.initTexture(m); if (performance.now() - t > (sabar ? 6 : 40)) { await rehatSekejap(); t = performance.now(); } }
}
async function panaskan() {
  const G = Object.values(dunia.kumpulan), nampak = G.map((g) => g.visible), tapis = []; for (const g of G) g.visible = true; await sediaBahan(dunia.adegan);
  dunia.adegan.traverse((o) => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; tapis.push(o); } }); if (tahap > 1) komposer.render(0); else pelukis.render(dunia.adegan, kamera);
  for (const o of tapis) o.frustumCulled = true; G.forEach((g, i) => { g.visible = nampak[i]; });
}

// ---------- Tekanan pada adegan ----------
function sasaran(h) {
  sinar.setFromCamera(titikSkrin(h), kamera); const L = [...dunia.dinding, ...Object.values(dunia.lantai), dunia.gerbang, robot.kena, ...pembantu.map((p) => p.kena), ...new Set(Object.values(dunia.rak).map((r) => r.kena))], q = sinar.intersectObjects(L, false)[0], d = sinar.intersectObjects(dunia.pintu.flatMap((p) => p.daun), true)[0];
  if (d && (!q || d.distance < q.distance + 0.05)) for (const p of dunia.pintu) { let o = d.object; while (o) { if (p.daun.includes(o)) return { jenis: "pintu", id: p.id }; o = o.parent; } }
  if (!q) return null; const o = q.object; if (o.userData.p) return { jenis: "orang", p: o.userData.p }; if (o === dunia.gerbang) return { jenis: "gerbang" };
  if (o.userData.fail) { const L2 = o.userData.fail, b = L2.length > 1 && sinar.intersectObjects(L2.map((id) => dunia.rak[id].badan), false)[0]; return { jenis: "rak", fail: b ? [L2.find((id) => dunia.rak[id].badan === b.object)] : L2 }; }
  return Object.values(dunia.lantai).includes(o) ? { jenis: "lantai", titik: q.point } : null;
}
function hover(h) { const s = sasaran(h); el("kanvas").style.cursor = s && s.jenis !== "lantai" ? "pointer" : ""; if (s?.jenis === "rak") sorotRak(s.fail[0]); }
function tekan(h) {
  const s = sasaran(h); if (!s || panelDibuka("fail")) return; if (s.jenis === "orang") { dekati(s.p); return; } tutupBual();
  if (s.jenis === "rak") keRakPilih(s.fail); else if (s.jenis === "pintu") keKawasan(kawasan.id === s.id ? "lobi" : s.id); else if (s.jenis === "gerbang") keKawasan(kawasan.id === "dalaman" ? "lobi" : "dalaman");
  else { const L = laluanKe(pemain.g.position, s.titik), t = L[L.length - 1]; if (!boleh(t.x, t.z)) return; bunyi.tanda(); jalanKe(L, { auto: false }); penanda.position.set(t.x, 0.02, t.z); penanda.visible = true; penanda.material.opacity = 1; }
}
function dudukSofa() {
  const i = pemain.g.position, isi_ = rakan.senarai(), t = (n) => Math.hypot(n.keluar.x - i.x, n.keluar.z - i.z) + (n.di === kawasan.id ? 0 : 20), e = dunia.sofa.filter((s) => !isi_.some((r) => Math.hypot(r.x - s.x, r.z - s.z) < 0.35)).sort((n, s) => t(n) - t(s))[0];
  if (!e) { toast("Semua tempat duduk di sofa sudah penuh."); return; } if (tempatDuduk === e) return; jalanBilik(e.keluar.x, e.keluar.z, e.yaw).then((n) => { if (n && mod === "main") { tempatDuduk = e; pemain.aksi("duduk_sofa", jam()); bunyi.duduk(false); } });
}
function bukaPeta() {
  const i = [], t = (fn) => () => { tutupPanel("peta"); setTimeout(fn, 30); }, seksi = (...n) => { const d = document.createElement("div"); d.className = "peta-sek"; d.append(...n); return d; }, rakP = (...n) => { const d = document.createElement("div"); d.className = "peta-rak"; d.append(...n); return d; };
  const L = rakan ? rakan.senarai() : []; if (L.length) { const p = document.createElement("p"); p.className = "peta-tajuk"; p.textContent = `Guru dalam Bilik PBS sekarang (${L.length + 1})`; i.push(seksi(p, ...L.map((r) => butangPeta("subjek guru", r.nama, "Di " + BILIK[bilikDi(r.x, r.z)].nama + ". Tekan untuk pergi dan melambai.", t(() => lambaiRakan(r.id)))))); }
  if (pelukis) { const b = butangPeta("kawasan", "Ruang Tamu", "Pintu ke semua bilik", t(() => keKawasan("lobi"))); if (kawasan.id === "lobi") b.setAttribute("aria-current", "true"); const h = butangPeta("subjek guru", "\u{1F4AC} Cari e-HAP (Robot Pentadbir)", "Sedang di " + BILIK[bilikDi(robot.w.g.position.x, robot.w.g.position.z)].nama, t(() => dekati(robot))); h.style.setProperty("--warna", PERSONA.henry.warna); i.push(b, h, butangPeta("subjek", "Keluar ke Virtual School", "Kembali ke lobi", t(() => window.__keHub?.(true)))); }
  for (const id of BILIK_FAIL) {
    const s = butangPeta("kawasan", BILIK[id].nama, KAWASAN[id].penuh, pelukis ? t(() => keKawasan(id)) : null, BILIK[id].warna); if (!pelukis) s.disabled = true; else if (kawasan.id === id) s.setAttribute("aria-current", "true");
    const r = KAWASAN[id].rak.map((f) => butangPeta("subjek", (FAIL[f].no ? `Rak ${FAIL[f].no}: ` : "") + FAIL[f].tajuk, "", t(() => keRak(f)))); if (pelukis) for (const p of pembantu) if (p.d.di === id) { const o = butangPeta("subjek guru", "\u{1F4AC} Berbual dengan " + p.d.nama, "", t(() => dekati(p))); o.style.setProperty("--warna", PERSONA[p.d.id].warna); r.push(o); } i.push(seksi(s, rakP(...r)));
  }
  el("petaIsi").replaceChildren(...i); kekunci.clear(); bukaPanel("peta", el("petaTutup"));
}
function sediaButang() {
  el("btnPeta").onclick = bukaPeta; el("bilGuru").onclick = bukaPeta; el("petaTutup").onclick = () => tutupPanel("peta"); el("peta").addEventListener("click", (i) => { if (i.target.id === "peta") tutupPanel("peta"); }); el("btnWatak").onclick = () => bukaWatak();
  el("btnAksi").onclick = () => (el("aksiPanel").classList.contains("nampak") ? tutupPanel("aksiPanel") : bukaAksi()); el("aksiTutup").onclick = () => tutupPanel("aksiPanel");
  el("aksiPanel").addEventListener("click", (i) => { const r = i.target.closest("[data-reaksi]"); if (r) { if (mod === "main") reaksi(r.dataset.reaksi); tutupPanel("aksiPanel"); return; } const t = i.target.closest("[data-aksi]"); if (t) { aksi(t.dataset.aksi); if (t.dataset.aksi === "lari") kemasAksi(); else tutupPanel("aksiPanel"); } });
  el("dlgTutup").onclick = tutupBual; el("dlgForm").addEventListener("submit", (i) => { i.preventDefault(); const t = el("dlgInput").value.trim(); if (!t || !bual) return; el("dlgInput").value = ""; soalanSaya(t); paparJawapan(jawab(bual.d.id, { jenis: "teks", teks: t }, konteks())); });
  el("pilihFailTutup").onclick = () => tutupPanel("pilihFail"); el("failTutup").onclick = el("failX").onclick = () => tutupPanel("fail"); el("fail").addEventListener("click", (i) => { if (i.target.id === "fail") tutupPanel("fail"); });
  let h = 0; el("halaman").addEventListener("scroll", () => { clearTimeout(h); h = setTimeout(() => tandaHalaman(halamanKini()), 60); }); el("halSebelum").onclick = () => keHalaman(Math.max(0, halamanKini() - 1)); el("halSelepas").onclick = () => keHalaman(Math.min(el("halaman").children.length - 1, halamanKini() + 1));
  addEventListener("keydown", (e) => { if (panelDibuka("fail") && (e.key === "ArrowRight" || e.key === "ArrowLeft")) el(e.key === "ArrowRight" ? "halSelepas" : "halSebelum").click(); });
  const b = el("btnBunyi"), rupa = () => { b.textContent = ["\u{1F507}", "\u{1F509}", "\u{1F50A}"][bunyi.mod]; b.title = bunyi.label; b.setAttribute("aria-label", bunyi.label); }; rupa(); b.onclick = () => { bunyi.mula(); bunyi.tukarMod(); rupa(); }; const m = () => bunyi.mula(); addEventListener("pointerdown", m, { capture: true }); addEventListener("keydown", m, { capture: true });
  document.addEventListener("click", (n) => { if (n.target.closest?.("button:not(#btnBunyi), .hal")) bunyi.klik(); }, true);
}
async function masukRuang() {
  pemain.tunjukLabel(false); mod = "masuk"; kam.yaw = Math.PI; kam.pitch = 0.2; kam.segera = true; bukaSambutan(); bunyi.sambut(); await tunggu(500); if (mod !== "masuk") return;
  await jalanKe([{ x: mulaX, z: 6.6, bebas: true }, { x: mulaX, z: 5.2, bebas: true }, { x: mulaX * 3, z: 2.2 + Math.random() * 0.8 }], { hadap: Math.PI }); if (mod !== "masuk") return; tutupSambutan(); mod = "main"; paparUI(true); tunjukPetunjuk();
}
function gerakKamera(i, t) {
  const e = pemain.g.position, n = anjakPandangan(); let s = 1 - Math.exp(-i * 9);
  if (mod === "latar") { const r = t * 0.07; kamKe.set(Math.sin(r) * 4, 2.2, Math.cos(r) * 4); kamLihat.set(0, 1.4, -0.5); s = 1 - Math.exp(-i * 3.2); }
  else if (mod === "pilih") { const r = 2.7 / n / (2 * Math.tan(MathUtils.degToRad(kamera.fov / 2))); kamKe.set(e.x, 1.2, e.z + Math.max(2.4, r)); kamLihat.set(e.x, 0.95, e.z); s = 1 - Math.exp(-i * 6); }
  else {
    let r = (tegak() ? 5 : 3.9) * zum; kamLihat.set(e.x, 1.35, e.z);
    if (mod === "ambil" && kam.sisi != null) { kam.yaw += beza(kam.yaw, kam.sisi) * (1 - Math.exp(-i * 4)); kam.pitch += (0.12 - kam.pitch) * (1 - Math.exp(-i * 4)); r = tegak() ? 2.9 : 2.3; kamLihat.set(e.x + Math.sin(arah.yaw) * 0.3, 1.28, e.z + Math.cos(arah.yaw) * 0.3); }
    if (bual && mod === "main") { const u = bual.w.g.position, h = Math.atan2(u.x - e.x, u.z - e.z); if (performance.now() - kam.seretAkhir > 1500) { kam.yaw += beza(kam.yaw, h + 0.55) * Math.min(1, i * 3); kam.pitch += (0.2 - kam.pitch) * Math.min(1, i * 3); } r = (tegak() ? 3.6 : 3.3) * Math.min(zum, 1.2); kamLihat.set(e.x + (u.x - e.x) * 0.6, 1.25, e.z + (u.z - e.z) * 0.6); }
    const a = Math.cos(kam.pitch); kamArah.set(Math.sin(kam.yaw) * a, -Math.sin(kam.pitch), Math.cos(kam.yaw) * a); sinarKam.set(kamLihat, kamArah.clone().negate()); sinarKam.far = r + 0.3; const o = sinarKam.intersectObjects(mod === "main" || mod === "ambil" ? [...dunia.dinding, ...dunia.penghalang, dunia.fasad, ...dunia.pintu.flatMap((p) => (p.buka < 0.6 ? p.daun : []))] : dunia.dinding, true)[0], l = o ? Math.max(0.55, o.distance - 0.25) : r;
    kamKe.copy(kamLihat).addScaledVector(kamArah, -l); kamKe.y = Math.min(kamKe.y, kawasan.h - 0.4); if (o && kamKe.distanceToSquared(kamLihat) < kam.pos.distanceToSquared(kamLihat)) s = 1 - Math.exp(-i * 20);
  }
  if (kam.segera) { s = 1; kam.segera = false; } kam.pos.lerp(kamKe, s); kam.lihat.lerp(kamLihat, s); if (mod === "main" || mod === "masuk" || mod === "ambil") pemain.g.visible = kam.pos.distanceTo(kamLihat) > 0.62; kamera.position.copy(kam.pos); kamera.lookAt(kam.lihat);
}
let jejak = { x: 0, z: 0, j: 0 };
function bingkai(i) {
  const sebenar = Math.max(0, (i - masaLalu) / 1e3 || 0), t = Math.min(0.05, sebenar), e = i / 1e3, n = pemain.g.position; masaLalu = i;
  for (let k = gerakan.length - 1; k >= 0; k--) { const g = gerakan[k], u = Math.min(1, (performance.now() - g.t0) / g.ms); g.fn(u); if (u >= 1) { gerakan.splice(k, 1); g.selesai(); } }
  if (bergerak()) { kemasBuku(); gerakPemain(t, e); tukarKawasan(bilikDi(n.x, n.z)); } else if (mod === "pilih") { pemain.g.rotation.y = arah.yaw; pemain.anim(t, 0, e); }
  // Langkah kaki
  if (bergerak() && !tempatDuduk) { const d = Math.hypot(n.x - jejak.x, n.z - jejak.z); if (d < 0.6) jejak.j += d; if (jejak.j > 0.72) { jejak.j = 0; bunyi.langkah(["lobi", "psiko", "segak"].includes(kawasan.id) ? "jubin" : "kayu"); } } jejak.x = n.x; jejak.z = n.z;
  const L = bergerak() ? rakan.senarai() : [], rb = robot.w.g.position;
  for (const o of dunia.pintu) { const dekat = (p) => Math.hypot(p.x - o.x, p.z - o.z) < 1.9, l = bergerak() && dekat(n) || dekat(rb) || L.some(dekat); o.buka += ((l ? 1 : 0) - o.buka) * Math.min(1, t * 6); if (o.buka > 0.5 !== !!o._s) { o._s = o.buka > 0.5; const d = Math.hypot(n.x - o.x, n.z - o.z); if (bergerak() && d < 7) bunyi.pintu(o._s, 1 - d / 7); } o.daun.forEach((c, u) => { c.position.x = (u ? 1 : -1) * (o.LP / 4 + o.buka * (o.LP / 2 - 0.05)); }); }
  penanda.visible && penanda.scale.setScalar(1 + Math.sin(e * 6) * 0.08); dunia.kelihatan(); kemasPembantu(t, e); robot.kemas(t, e); gerakKamera(t, e); if (bergerak()) { rakan.kemas(t, e); semakRakan(e); } for (const f of dunia.gerak) f(e);
  const a = bergerak() ? pemain.aksiKini() : null; bunyi.tarian(TARIAN.has(a) ? (a in LUCU ? "lucu" : a) : null); if (a !== aksiLalu) { if (a === "duduk_lantai" || a === "tidur") bunyi.duduk(true); aksiLalu = a; }
  isi.position.set(kamera.position.x, Math.max(1.8, kamera.position.y + 0.4), kamera.position.z); isi.target.position.set(n.x, 1.3, n.z); isi.visible = tahap > 0; semakKualiti(sebenar); if (tahap > 1) komposer.render(t); else pelukis.render(dunia.adegan, kamera);
}
function kemasPembantu(i, t) {
  const e = pemain.g.position, menari = bergerak() && TARIAN.has(pemain.aksiKini()); let tepuk = false;
  for (const s of pembantu) {
    const r = s.tp, a = s.keadaan === "berdiri", o = a ? r.berdiri : r.duduk, l = s.w.g.position, c = Math.min(1, i * 4), sini = kawasan.id === s.d.di; l.x += (o.x - l.x) * c; l.z += (o.z - l.z) * c; s.yaw += beza(s.yaw, a ? Math.atan2(e.x - l.x, e.z - l.z) : r.yaw) * Math.min(1, i * 6); s.w.g.rotation.y = s.yaw;
    if (!a && s.w.aksiKini() !== "duduk_kerusi" && Math.hypot(o.x - l.x, o.z - l.z) < 0.12) s.w.aksi("duduk_kerusi", t); if (menari && sini && bual !== s) { tepuk = true; if (t - s.tepukAkhir > 2.6) { s.tepukAkhir = t; s.w.tepuk(2.2); } }
    s.w.g.visible = dunia.kumpulan[s.d.di].visible; if (s.ringkas !== !sini && s.w.avatar()) { s.ringkas = !sini; s.w.ringan(!sini); } if (s.bolehHangat && !s.hangat && t - hangatAkhir > 0.3) { s.hangat = 1; hangatAkhir = t; s.ringkas = false; s.w.ringan(false); s.w.g.visible = true; }          // dilukis sekali lebih awal supaya tidak tersangkut semasa pintu dibuka
    if (s.w.g.visible) s.w.anim(i, 0, t); s.w.tunjukLabel(bergerak() && sini && bual !== s);
  }
  if (tepuk && t - tepukBunyi > 0.45) { tepukBunyi = t; bunyi.tepuk(); }
  if (bual && Math.hypot(e.x - bual.w.g.position.x, e.z - bual.w.g.position.z) > 3.2) tutupBual();
  const s = cahayaTari.userData; s.k += ((menari ? 1 : 0) - s.k) * Math.min(1, i * 4); cahayaTari.visible = s.k > 0.01; cahayaTari.position.set(e.x, 0, e.z); s.kon.material.opacity = 0.12 * s.k; s.bulatan.material.opacity = 0.55 * s.k;
}
async function mula3D() { await sedia3D(); mod = "latar"; dunia.tunjuk("lobi"); await panaskan().catch((r) => console.warn("Pemanasan", r)); masaLalu = performance.now(); if (!window.__UJI) pelukis.setAnimationLoop(bingkai); else window.__bingkai = bingkai; }
function masukBilik(nama) {
  namaAkaun = nama || ""; sudahMasuk = true; paparKad(null); if (!pelukis) { mod = "main"; paparUI(true); el("lokasi").textContent = "Bilik PBS"; el("petunjuk").hidden = true; bukaPeta(); return; }
  pemain.g.visible = true; mulaX = (Math.random() - 0.5) * 0.8; pemain.g.position.set(mulaX, 0, MULA.z); arah.yaw = Math.PI; masukRuang();
}
async function keluarBilik() {
  if (!pelukis || mod !== "main") return; bangun(); mod = "keluar"; tutupSemua(); paparUI(false); kekunci.clear(); bedik.x = bedik.z = 0; pemain.aksi(null, 0); const L = laluanKe(pemain.g.position, { x: 0, z: 4.9 }); L.push({ x: 0, z: 6.6, bebas: true }, { x: 0, z: 9.4, bebas: true }); await jalanKe(L); await tunggu(400);
}

// ---------- Enjin pergerakan (sama dengan Bilik e-RPH) ----------
function henti(i = false) {
  let t = laluan.selesai;
  laluan.titik = [], laluan.selesai = null, penanda.visible = false, t && t(i);
}
function jalanKe(i, { hadap: t = null, auto: e = true } = {}) {
  henti(false), bangun(), laluan.titik = i.map((r) => ({ x: r.x, z: r.z, bebas: !!r.bebas })), laluan.hadap = t, laluan.auto = e, laluan.sekat = 0;
  let n = 0, s = pemain.g.position;
  for (let r of laluan.titik) n += Math.hypot(r.x - s.x, r.z - s.z), s = r;
  return laluan.laju = Math.min(5, Math.max(2.8, n / 3.2)), arah.hadap = null, new Promise((r) => {
    laluan.selesai = r;
  });
}
function saiz() {
  const l = window.innerWidth, t = window.innerHeight, n = Math.min(devicePixelRatio, [0.75, 1, 1.25, 1.5][tahap]);
  pelukis.setPixelRatio(n); pelukis.setSize(l, t, false); if (tahap > 1) { komposer.setPixelRatio(n); komposer.setSize(l, t); }
  kamera.aspect = l / t; kamera.fov = l < t ? 66 : 52; kamera.updateProjectionMatrix();
}
function gunaTahap() {
  dunia.tunjuk.pantul = tahap > 2; const m = dunia.matahari.shadow, z = tahap > 1 ? 2048 : 1024; if (m.mapSize.x !== z) { m.mapSize.set(z, z); m.map?.dispose(); m.map = null; }
  pelukis.shadowMap.autoUpdate = tahap > 0; pelukis.shadowMap.needsUpdate = true; dunia.kelihatan(); saiz();
}
function semakKualiti(dt) {
  // Bingkai yang tersangkut semasa memuatkan avatar atau menukar pentas tidak dikira
  if (document.hidden || dt > 0.12 || sedangMuat()) { kiraan.n = kiraan.jum = 0; kiraan.rehat = Math.max(kiraan.rehat, 1); return; }
  if ((kiraan.rehat -= dt) > 0) return; kiraan.n++; kiraan.jum += dt; if (kiraan.n < 90) return;
  const p = kiraan.jum / kiraan.n, tukar = (t) => { tahap = t; try { localStorage.setItem("virtual-school-tahap", JSON.stringify({ t, m: Date.now() })); } catch { /* storan disekat */ } gunaTahap(); kiraan.rehat = 2; kiraan.laju = 0; }; kiraan.n = kiraan.jum = 0;
  if (p > 0.0335 && tahap > 0) tukar(tahap - 1);
  else if (p < 0.019 && tahap < TAHAP_ASAL && kiraan.naik < 3) { if (++kiraan.laju >= 3) { kiraan.naik++; tukar(tahap + 1); } } else kiraan.laju = 0;      // peranti ternyata mampu: naik semula
}
function titikSkrin(i) {
  return new Vector2(i.clientX / window.innerWidth * 2 - 1, 1 - i.clientY / window.innerHeight * 2);
}
function maklum(i) {
  let t = el("petunjuk");
  t.textContent = i, t.classList.remove("pudar"), clearTimeout(jamPetunjuk), clearTimeout(jamMaklum), jamMaklum = setTimeout(() => t.classList.add("pudar"), 2200);
}
function bangun() {
  tempatDuduk && (pemain.g.position.set(tempatDuduk.keluar.x, 0, tempatDuduk.keluar.z), tempatDuduk = null, pemain.aksiKini() === "duduk_sofa" && pemain.aksi(null, jam()));
}
function kemasAksi() {
  let i = pemain ? pemain.aksiKini() : null;
  for (let t of el("aksiPanel").querySelectorAll("[data-aksi]")) {
    let e = t.dataset.aksi;
    e === "lari" ? (t.textContent = "Lari: " + (lari ? "On" : "Off"), t.setAttribute("aria-pressed", lari ? "true" : "false")) : t.hasAttribute("aria-pressed") && t.setAttribute("aria-pressed", i === e ? "true" : "false");
  }
}
function butangPeta(i, t, e, n, s) {
  let r = document.createElement("button");
  r.type = "button", r.className = "peta-btn " + i;
  let a = document.createElement("span");
  if (i === "kawasan") {
    let o = document.createElement("i");
    s && o.style.setProperty("--warna", s), a.append(o);
  }
  if (a.append(t), r.append(a), e) {
    let o = document.createElement("small");
    o.textContent = e, r.append(o);
  }
  return r.onclick = n, r;
}
function bukaAksi() {
  kemasAksi(), bukaPanel("aksiPanel");
}
function anjakPandangan() {
  let i = window.innerWidth, t = window.innerHeight;
  if (bergerak()) {
    let a = panelDibuka("dialog") ? el("dialog").querySelector(".dlg") : null, o = a ? a.getBoundingClientRect().top : t;
    if (anjakDialog += (Math.max(0, (t - o) / 2) - anjakDialog) * 0.12, anjakDialog > 1) return kamera.setViewOffset(i, t, 0, anjakDialog, i, t), 1;
    anjakDialog = 0;
  }
  let e = bergerak() ? null : ["login", "tukar", "watak"].map(el).find((a) => !a.hidden && !a.classList.contains("pergi"));
  if (!e) return kamera.view && kamera.view.enabled && kamera.clearViewOffset(), 1;
  let n = 0, s = 0, r = 1;
  if (kadBawah()) {
    let a = e.offsetTop;
    s = t / 2 - a / 2, r = Math.max(0.25, a / t);
  } else n = e.id === "watak" ? (i - e.offsetLeft) / 2 : -((e.offsetLeft + e.offsetWidth + i) / 2 - i / 2);
  return kamera.setViewOffset(i, t, n, s, i, t), r;
}
function namaPanggilan(i) {
  let t = String(i || "").replace(/^(cikgu|cg\.?|encik|en\.?|puan|pn\.?|tuan|dr\.?|ustaz|ustazah)\s+/i, "").trim().split(/\s+/)[0] || "";
  return t ? ("Cikgu " + t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()).slice(0, 20) : "Cikgu";
}
function bukaSambutan() {
  let i = el("sambut");
  clearTimeout(jamSambut), i.hidden = false, i.getBoundingClientRect(), i.classList.add("nampak");
}
function tutupSambutan() {
  let i = el("sambut");
  clearTimeout(jamSambut), i.classList.remove("nampak"), jamSambut = setTimeout(() => {
    i.hidden = true;
  }, 700);
}
function buangSambutan() {
  clearTimeout(jamSambut), el("sambut").classList.remove("nampak"), el("sambut").hidden = true;
}
function gerakPemain(i, t) {
  let e = pemain.g.position, n = e.x, s = e.z, r = (...d) => d.some((m) => kekunci.has(m)) ? 1 : 0, a = mod === "main" ? r("KeyW", "ArrowUp") - r("KeyS", "ArrowDown") - bedik.z : 0, o = mod === "main" ? r("KeyD", "ArrowRight") - r("KeyA", "ArrowLeft") + bedik.x : 0, l = false, c = 2.2, u = Math.abs(a) > 0.05 || Math.abs(o) > 0.05;
  u || (kam.ruj = null);
  if (tempatDuduk && !u && !laluan.titik.length) {
    let d = Math.min(1, i * 5);
    e.x += (tempatDuduk.x - e.x) * d, e.z += (tempatDuduk.z - e.z) * d, arah.yaw += beza(arah.yaw, tempatDuduk.yaw) * Math.min(1, i * 8), arah.hadap != null && (kam.yaw += beza(kam.yaw, arah.hadap) * Math.min(1, i * 4), (Math.abs(beza(kam.yaw, arah.hadap)) < 0.01 || performance.now() - kam.seretAkhir < 1500) && (arah.hadap = null)), arah.laju = 0, pemain.g.rotation.y = arah.yaw, pemain.anim(i, 0, t);
    return;
  }
  if (tempatDuduk && bangun(), u) {
    let k = Math.atan2(o, a);
    (kam.ruj == null || Math.abs(beza(kam.ruk, k)) > 0.35 || performance.now() - kam.seretAkhir < 200) && (kam.ruj = kam.yaw, kam.ruk = k);
    let d = Math.sin(kam.ruj), m = Math.cos(kam.ruj), _ = d * a - m * o, x = m * a + d * o, p = Math.hypot(_, x);
    henti(false), arah.hadap = null, l = true, c = 3.3;
    for (let S of dunia.pintu) {
      let w = Math.sin(S.ry), T = Math.cos(S.ry), g = Math.cos(S.ry), b = -Math.sin(S.ry), D = e.x - S.x, P = e.z - S.z, U = D * w + P * T, N = D * g + P * b;
      if (U > 0 && U < 2.2 && Math.abs(N) < 1.3 && _ * w + x * T < -0.3 * p) {
        let z = N * Math.min(1, i * 5);
        boleh(e.x - g * z, e.z - b * z) && (e.x -= g * z, e.z -= b * z);
      }
    }
    let f = 3.2 * gandaLaju() * i / Math.max(1, p), v = e.x + _ * f, E = e.z + x * f;
    boleh(v, e.z) && (e.x = v), boleh(e.x, E) && (e.z = E), arah.yaw += beza(arah.yaw, Math.atan2(_, x)) * Math.min(1, i * 12);
  } else if (laluan.titik.length) {
    let d = laluan.titik[0], m = d.x - e.x, _ = d.z - e.z, x = Math.hypot(m, _);
    if (x < 0.06) {
      if (laluan.titik.shift(), !laluan.titik.length) {
        let p = laluan.selesai;
        laluan.selesai = null, arah.hadap = laluan.hadap, penanda.visible = false, p && p(true);
      }
    } else {
      let p = Math.min(x, laluan.laju * gandaLaju() * i), f = e.x + m / x * p, v = e.z + _ / x * p;
      d.bebas || boleh(f, v) ? (e.x = f, e.z = v) : boleh(f, e.z) ? e.x = f : boleh(e.x, v) && (e.z = v), arah.yaw += beza(arah.yaw, Math.atan2(m, _)) * Math.min(1, i * 10), l = true, laluan.auto && (c = 4), Math.hypot(e.x - n, e.z - s) < 1e-4 ? ++laluan.sekat > 12 && henti(false) : laluan.sekat = 0;
    }
  } else if (arah.hadap != null) {
    arah.yaw += beza(arah.yaw, arah.hadap) * Math.min(1, i * 6);
    let d = performance.now() - kam.seretAkhir < 1500 || !!bual;
    d || (kam.yaw += beza(kam.yaw, arah.hadap) * Math.min(1, i * 4)), Math.abs(beza(arah.yaw, arah.hadap)) < 0.01 && (d || Math.abs(beza(kam.yaw, arah.hadap)) < 0.01) && (arah.hadap = null);
  }
  if (u || laluan.titik.length || performance.now() - kam.seretAkhir < 300) kam.depan = null;       // kamera ke hadapan semasa menari sehingga pemain bergerak atau menyeret
  if (kam.depan != null) kam.yaw += beza(kam.yaw, kam.depan) * (1 - Math.exp(-i * 2.5));
  let h = Math.hypot(e.x - n, e.z - s);
  arah.laju += (h / Math.max(i, 1e-3) - arah.laju) * Math.min(1, i * 10);
  if (performance.now() - kam.seretAkhir < 1500 || bual || arah.hadap != null || kam.depan != null) kam.ikut = false;
  else if (h > 1e-4 && l || kam.ikut) {
    let d = beza(kam.yaw, arah.yaw);
    Math.abs(d) < c ? (kam.yaw += Math.sign(d) * Math.min(Math.abs(d) * Math.min(1, i * 1.8), i * 1.5), kam.ikut = Math.abs(d) > 0.01) : kam.ikut = false;
  }
  pemain.g.rotation.y = arah.yaw, pemain.anim(i, arah.laju, t);
}
function tamatWatak() {
  const a = sebelumPilih; pemain.g.position.set(a.x, 0, a.z); arah.yaw = a.yaw; kam.yaw = a.kamYaw; kam.segera = true; mod = "main"; tukarKawasan(bilikDi(a.x, a.z)); paparUI(true);
}
function bukaWatak() {
  if (mod !== "main") return; henti(false); bangun(); tutupSemua(); paparUI(false); kekunci.clear(); pemain.aksi(null, jam());
  sebelumPilih = { x: pemain.g.position.x, z: pemain.g.position.z, yaw: arah.yaw, kamYaw: kam.yaw }; mod = "pilih"; tukarKawasan("lobi"); pemain.g.position.set(MULA.x, 0, MULA.z + 0.6); arah.yaw = 0; kam.segera = true; pemilih.buka(watak);
}
function aksi(i) {
  if (!pemain || !sudahMasuk || mod !== "main") return;
  let t = jam();
  if (kekunci.clear(), i === "lari") {
    lari = !lari, maklum("Lari: " + (lari ? "On" : "Off"));
    return;
  }
  if (i === "lompat") {
    (tempatDuduk || pemain.aksiKini() === "tidur" || pemain.aksiKini() === "duduk_lantai") && (bangun(), pemain.aksi(null, t)), pemain.lompat(), bunyi.lompat(), setTimeout(() => bunyi.mendarat(), 700);
    return;
  }
  if (i === "lambai") {
    kam.depan = arah.yaw + Math.PI - 0.55;
    pemain.lambai(2.4);
    return;
  }
  if (i === "tepuk") {
    kam.depan = arah.yaw + Math.PI - 0.55;
    pemain.tepuk(2.4);
    return;
  }
  if (henti(false), i === "duduk_sofa") {
    dudukSofa();
    return;
  }
  if (bangun(), i === "berdiri") {
    pemain.aksi(null, t);
    return;
  }
  if (i === "random") {
    let e = Object.keys(LUCU).filter((n) => n !== rawakAkhir);
    i = rawakAkhir = e[Math.floor(Math.random() * e.length)], maklum(LUCU[i]);
  }
  pemain.aksi(i, t);
  if (TARIAN.has(i) || i === "duduk_lantai") kam.depan = arah.yaw + Math.PI - 0.55;
}
function sediaInput() {
  let i = el("kanvas"), t = /* @__PURE__ */ new Map(), e = null, n = 0, s = false, r = (h) => Math.min(1.6, Math.max(0.5, h));
  i.addEventListener("pointerdown", (h) => {
    t.set(h.pointerId, { x: h.clientX, y: h.clientY }), e = t.size === 1 ? { x: h.clientX, y: h.clientY, lx: h.clientX, ly: h.clientY } : null, s = false, n = 0, adaPanel() && document.getElementById("aksiPanel").classList.contains("nampak") && tutupPanel("aksiPanel");
  }), i.addEventListener("pointermove", (h) => {
    if (!t.has(h.pointerId)) {
      h.pointerType === "mouse" && mod === "main" && (sorotRak(null), hover(h));
      return;
    }
    if (t.set(h.pointerId, { x: h.clientX, y: h.clientY }), t.size === 2) {
      let [d, m] = [...t.values()], _ = Math.hypot(d.x - m.x, d.y - m.y);
      n && mod === "main" && (zum = r(zum * n / _)), n = _;
      return;
    }
    if (e && (!s && Math.hypot(h.clientX - e.x, h.clientY - e.y) > 10 && (s = true), s)) {
      let d = h.clientX - e.lx, m = h.clientY - e.ly;
      e.lx = h.clientX, e.ly = h.clientY, mod === "pilih" ? arah.yaw += d * 0.012 : mod === "main" && (kam.yaw -= d * 6e-3, kam.pitch = Math.max(0.02, Math.min(0.85, kam.pitch + m * 4e-3))), kam.seretAkhir = performance.now();
    }
  });
  let a = (h) => {
    if (t.delete(h.pointerId), n = 0, h.type !== "pointerup" || !e || s || mod !== "main") {
      t.size || (e = null);
      return;
    }
    e = null;
    tekan(h);
  };
  i.addEventListener("pointerup", a), i.addEventListener("pointercancel", a), i.addEventListener("wheel", (h) => {
    mod === "main" && (zum = r(zum + Math.sign(h.deltaY) * 0.1));
  }, { passive: true }), el("zumMasuk").onclick = () => {
    zum = r(zum - 0.15);
  }, el("zumKeluar").onclick = () => {
    zum = r(zum + 0.15);
  }, window.addEventListener("keydown", (h) => {
    if (!sudahMasuk || mod !== "main" || h.target instanceof HTMLElement && h.target.closest("input, textarea") || adaPanel() && !["aksiPanel", "dialog"].includes(panelAtas())) return;
    let d = KEKUNCI_AKSI[h.code];
    if (d) {
      if (h.preventDefault(), h.repeat) return;
      document.activeElement instanceof HTMLButtonElement && document.activeElement.blur(), aksi(d), panelDibuka("aksiPanel") && kemasAksi();
      return;
    }
    h.repeat || kekunci.add(h.code);
  }), window.addEventListener("keyup", (h) => kekunci.delete(h.code)), window.addEventListener("blur", () => kekunci.clear());
  let o = el("bedik"), l = el("bedikTombol"), c = (h) => {
    if (bedik.tahan) {
      l.style.transform = "";
      return;
    }
    let d = o.getBoundingClientRect(), m = d.width / 2, _ = (h.clientX - d.left - m) / m, x = (h.clientY - d.top - m) / m, p = Math.max(1, Math.hypot(_, x));
    bedik.x = _ / p, bedik.z = x / p, l.style.transform = `translate(${bedik.x * 35}px, ${bedik.z * 35}px)`;
  }, u = () => {
    bedik.x = bedik.z = 0, bedik.tahan = false, l.style.transform = "", o.classList.remove("aktif");
  };
  o.addEventListener("pointerdown", (h) => {
    o.setPointerCapture(h.pointerId), o.classList.add("aktif"), mod === "main" && henti(false), c(h);
  }), o.addEventListener("pointermove", (h) => {
    o.hasPointerCapture(h.pointerId) && c(h);
  }), o.addEventListener("lostpointercapture", u);
}
function tamatSesi() {
  sudahMasuk = false, kekunci.clear(), tutupSemua(), paparUI(false), buangSambutan(), pelukis && (henti(false), tempatDuduk = null, mod = "latar", pemain.aksi(null, 0), pemain.g.visible = false, penanda.visible = false, tukarKawasan("lobi"));
}

let dunia, pemain, pelukis, kamera, penanda, sinar, sinarKam, sudahMasuk = false, mod = "latar", zum = 1, masaLalu = 0, kawasan = BILIK.lobi, namaAkaun = "", jamSambut = 0, lari = false, tempatDuduk = null, cahayaTari = null, rawakAkhir = null, anjakDialog = 0, bual = null, jamPetunjuk = 0, jamMaklum = 0, sapaAkhir = -1e9, rakSorot = null, halKini = -1, aksiLalu = null, tepukBunyi = 0;
const bedik = { x: 0, z: 0, tahan: false }, kekunci = new Set(), arah = { yaw: Math.PI, laju: 0, hadap: null }, laluan = { titik: [], laju: 3.2, hadap: null, auto: false, selesai: null, sekat: 0 }, kam = { yaw: Math.PI, pitch: 0.3, seretAkhir: -1e9, segera: true, pos: new Vector3(), lihat: new Vector3(), sisi: null }, kamKe = new Vector3(), kamLihat = new Vector3(), kamArah = new Vector3();
const jam = () => performance.now() / 1e3, gandaLaju = () => (lari && mod === "main" ? 1.6 : 1), KEKUNCI_AKSI = { ShiftLeft: "lari", ShiftRight: "lari", Space: "lompat", Digit1: "twist", Digit2: "sumazau", Digit3: "mengalai", Digit4: "zapin", Digit5: "silat", Digit6: "random", Numpad1: "twist", Numpad2: "sumazau", Numpad3: "mengalai", Numpad4: "zapin", Numpad5: "silat", Numpad6: "random" };
const beza = (i, t) => Math.atan2(Math.sin(t - i), Math.cos(t - i)), tegak = () => innerWidth < innerHeight, kadBawah = () => matchMedia("(max-aspect-ratio: 9/10)").matches, sentuh = () => !matchMedia("(pointer:fine)").matches, bergerak = () => mod === "main" || mod === "masuk" || mod === "keluar" || mod === "ambil";
sediaButang();
window.__bilik = { dunia: () => dunia, kamera: () => kamera, pemain: () => pemain, pelukis: () => pelukis, rakan: () => rakan, robot: () => robot, pembantu: () => pembantu, tahap: (t) => { if (t != null) { tahap = t; gunaTahap(); } return tahap; } };
window.__pbs = { keluarJalan: () => keluarBilik(), kawasan: () => kawasan.id, mod: () => mod, pos: () => (pemain ? { x: pemain.g.position.x, z: pemain.g.position.z } : null), berjalan: () => laluan.titik.length > 0, aksi: () => pemain?.aksiKini() ?? null, diSofa: () => !!tempatDuduk, mulaAksi: aksi, bual: () => (bual ? bual.d.id : null), bualDengan: (i) => dekati(i === "henry" ? robot : pembantu.find((t) => t.d.id === i)), keRak, keRakPilih, keKawasan, fail: () => bukaanFail, letak: (x, z) => { henti(false); pemain.g.position.set(x, 0, z); }, kam: () => ({ yaw: kam.yaw, pitch: kam.pitch, x: kamera.position.x, y: kamera.position.y, z: kamera.position.z }) };

// ---------- Sesi ----------
(function () {
  const KUNCI = "upp_token"; let token = ""; try { token = localStorage.getItem(KUNCI) || ""; } catch { /* storan disekat */ } const simpan = (t) => { token = t; try { if (t) localStorage.setItem(KUNCI, t); else localStorage.removeItem(KUNCI); } catch { /* storan disekat */ } };
  async function api(fn, ...args) {
    if (!window.API_URL) throw new Error("Portal belum disambungkan ke pelayan. Sila hubungi pentadbir."); let r; try { r = await (await fetch(window.API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ fn, args }) })).json(); } catch { throw new Error("Tidak dapat menghubungi pelayan. Semak sambungan Internet."); }
    if (!r.ok) throw new Error(r.ralat || "Ralat pelayan."); return r.data;
  }
  function terima(c) { if (c.token) simpan(c.token); document.querySelectorAll("#borangMasuk, #borangTukar").forEach((u) => u.reset()); pautanFail = c.pautan || {}; if (c.mestiTukar) { paparKad("tukar"); return; } masukBilik(c.nama || c.id); }
  function tamat() { pautanFail = {}; pulihFail(); tamatSesi(); simpan(""); paparKad("login"); }
  function hantar(borang, mesej, fn) { const d = borang.querySelector("button[type=submit]"); d.disabled = true; el(mesej).textContent = ""; fn().then(terima).catch((m) => { bunyi.ralat(); if (m.message === "SESI_TAMAT") { tamat(); el("mesej").textContent = "Sesi tamat. Sila log masuk semula."; } else el(mesej).textContent = m.message; }).finally(() => { d.disabled = false; }); }
  el("borangMasuk").onsubmit = function (c) { c.preventDefault(); if (!el("id").value.trim() || !el("kata").value) { el("mesej").textContent = "Sila isi ID pengguna dan kata laluan."; return; } hantar(this, "mesej", () => api("logMasuk", el("id").value.trim(), el("kata").value)); };
  el("borangTukar").onsubmit = function (c) { c.preventDefault(); if (el("baharu").value.length < 8) { el("mesejTukar").textContent = "Kata laluan baharu mesti sekurang-kurangnya 8 aksara."; return; } if (el("baharu").value !== el("ulang").value) { el("mesejTukar").textContent = "Kedua-dua kata laluan tidak sama."; return; } hantar(this, "mesejTukar", () => api("tukarKataLaluan", token, el("lama").value, el("baharu").value)); };
  el("btnLogKeluar").onclick = () => { const t = token; if (t) api("logKeluar", t).catch(() => {}); el("mesej").textContent = ""; keluarBilik().then(tamat, tamat); };
  (async () => {              // sesi disemak serentak dengan pembinaan dunia
    const sesi = token ? api("semakSesi", token) : null; if (sesi) { sesi.catch(() => {}); el("login").hidden = true; }
    try { await mula3D(); } catch (r) { console.error(r); pelukis = null; document.body.classList.add("tanpa3d"); } el("muat").classList.add("pudar"); setTimeout(() => { el("muat").hidden = true; }, 500); if (sesi) sesi.then(terima).catch(tamat);
  })();
})();
