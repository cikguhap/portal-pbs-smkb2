// Bunyi Bilik PBS: muzik latar lembut, kesan dan irama tarian (dijana, tiada fail audio).
function hR(n = 2.6, e = 3) {
  let t = Math.floor(be.sampleRate * n), i = be.createBuffer(2, t, be.sampleRate);
  for (let s = 0; s < 2; s++) {
    let r = i.getChannelData(s);
    for (let a = 0; a < t; a++) r[a] = (Math.random() * 2 - 1) * Math.pow(1 - a / t, e);
  }
  return i;
}
function $m() {
  if (!be) return;
  let n = be.currentTime;
  uo.gain.setTargetAtTime(Ci === 0 ? 0 : 1, n, 0.15), Gr.gain.setTargetAtTime(Ci === 2 ? 0.16 : 0, n, 0.6);
}
function Ab(n, e, t) {
  let i = be.createGain();
  i.gain.value = 0;
  let s = be.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = 900, s.Q.value = 0.3, i.connect(s), s.connect(Gr), s.connect(gs);
  for (let [r, a, o] of [["sine", 0, 0.06], ["triangle", 5, 0.035], ["sine", -6, 0.03]]) {
    let l = be.createOscillator();
    l.type = r, l.frequency.value = Ht(n), l.detune.value = a;
    let c = be.createGain();
    c.gain.value = o, l.connect(c), c.connect(i), l.start(e), l.stop(e + t + 4);
  }
  i.gain.setValueAtTime(0, e), i.gain.linearRampToValueAtTime(1, e + 2.8), i.gain.setValueAtTime(1, e + t - 0.5), i.gain.linearRampToValueAtTime(0, e + t + 3.5);
}
function fR(n, e, t = 0.05) {
  let i = be.createOscillator();
  i.type = "sine", i.frequency.value = Ht(n);
  let s = be.createOscillator();
  s.type = "sine", s.frequency.value = Ht(n) * 2;
  let r = be.createGain();
  r.gain.value = 0.15;
  let a = be.createGain();
  a.gain.setValueAtTime(0, e), a.gain.linearRampToValueAtTime(t, e + 0.01), a.gain.exponentialRampToValueAtTime(1e-4, e + 2.2), i.connect(a), s.connect(r), r.connect(a), a.connect(Gr), a.connect(gs), i.start(e), s.start(e), i.stop(e + 2.3), s.stop(e + 2.3);
}
function pR() {
  let n = be.currentTime;
  if (n + 0.5 > Pl) {
    let e = wb[Mb % wb.length];
    for (let t of e) Ab(t, Pl, 8);
    Ab(e[0] - 12, Pl, 8), Mb++, Pl += 8;
  }
  n + 0.3 > lh && (Math.random() < 0.6 && fR(Tb[Math.floor(Math.random() * Tb.length)], lh, 0.035 + Math.random() * 0.025), lh += 0.9 + Math.random() * 1.8);
}
function zt({ jenis: n = "sine", f0: e, f1: t = e, lama: i = 0.1, v: s = 0.1, mula: r = 0, rev: a = 0 }) {
  if (!be) return;
  let o = be.currentTime + r, l = be.createOscillator();
  l.type = n, l.frequency.setValueAtTime(e, o), t !== e && l.frequency.exponentialRampToValueAtTime(t, o + i);
  let c = be.createGain();
  if (c.gain.setValueAtTime(0, o), c.gain.linearRampToValueAtTime(s, o + 8e-3), c.gain.exponentialRampToValueAtTime(1e-4, o + i), l.connect(c), c.connect(Gn), a) {
    let u = be.createGain();
    u.gain.value = a, c.connect(u), u.connect(gs);
  }
  l.start(o), l.stop(o + i + 0.05);
}
function ki({ jenis: n = "bandpass", f0: e = 800, f1: t = e, q: i = 1, lama: s = 0.1, v: r = 0.2, mula: a = 0, serang: o = 5e-3 }) {
  if (!be) return;
  let l = be.currentTime + a, c = be.createBufferSource();
  c.buffer = ch;
  let u = be.createBiquadFilter();
  u.type = n, u.Q.value = i, u.frequency.setValueAtTime(e, l), t !== e && u.frequency.exponentialRampToValueAtTime(t, l + s);
  let h = be.createGain();
  h.gain.setValueAtTime(0, l), h.gain.linearRampToValueAtTime(r, l + o), h.gain.exponentialRampToValueAtTime(1e-4, l + s), c.connect(u), u.connect(h), h.connect(Gn), c.start(l, Math.random() * 0.8), c.stop(l + s + 0.05);
}
function Vr(n, e, t = 0.1, i = 1.6) {
  for (let [s, r] of [[1, 1], [2.01, 0.35], [2.76, 0.18], [5.4, 0.06]]) {
    let a = be.createOscillator();
    a.type = "sine", a.frequency.value = n * s;
    let o = be.createGain();
    o.gain.setValueAtTime(0, e), o.gain.linearRampToValueAtTime(t * r, e + 6e-3), o.gain.exponentialRampToValueAtTime(1e-4, e + i / Math.sqrt(s)), a.connect(o), o.connect(Gn);
    let l = be.createGain();
    l.gain.value = 0.35, o.connect(l), l.connect(gs), a.start(e), a.stop(e + i + 0.1);
  }
}
function co(n, e, t = 1) {
  if (n === "kick") {
    let i = be.createOscillator();
    i.frequency.setValueAtTime(130, e), i.frequency.exponentialRampToValueAtTime(42, e + 0.14);
    let s = be.createGain();
    s.gain.setValueAtTime(0.32 * t, e), s.gain.exponentialRampToValueAtTime(1e-4, e + 0.22), i.connect(s), s.connect(Gn), i.start(e), i.stop(e + 0.25);
  } else {
    let i = be.createBufferSource();
    i.buffer = ch;
    let s = be.createBiquadFilter();
    s.type = n === "hat" ? "highpass" : "bandpass", s.frequency.value = n === "hat" ? 7e3 : n === "tepuk" ? 1200 : 1800, s.Q.value = n === "tepuk" ? 1.5 : 0.8;
    let r = be.createGain(), a = n === "hat" ? 0.04 : 0.14;
    r.gain.setValueAtTime((n === "hat" ? 0.05 : 0.16) * t, e), r.gain.exponentialRampToValueAtTime(1e-4, e + a), i.connect(s), s.connect(r), r.connect(Gn), i.start(e, Math.random() * 0.5), i.stop(e + a + 0.02);
  }
}
function oh(n, e, t, i = "sawtooth", s = 0.07) {
  let r = be.createOscillator();
  r.type = i, r.frequency.value = n;
  let a = be.createBiquadFilter();
  a.type = "lowpass", a.frequency.value = 500;
  let o = be.createGain();
  o.gain.setValueAtTime(0, e), o.gain.linearRampToValueAtTime(s, e + 0.01), o.gain.exponentialRampToValueAtTime(1e-4, e + t), r.connect(a), a.connect(o), o.connect(Gn), r.start(e), r.stop(e + t + 0.05);
}
function mR(n) {
  let e = be.createOscillator();
  e.type = "sine", e.frequency.setValueAtTime(180, n), e.frequency.exponentialRampToValueAtTime(700, n + 0.25);
  let t = be.createOscillator();
  t.frequency.value = 18;
  let i = be.createGain();
  i.gain.value = 40, t.connect(i), i.connect(e.frequency);
  let s = be.createGain();
  s.gain.setValueAtTime(0.08, n), s.gain.exponentialRampToValueAtTime(1e-4, n + 0.4), e.connect(s), s.connect(Gn), e.start(n), t.start(n), e.stop(n + 0.45), t.stop(n + 0.45);
}
function bR(n, e) {
  let t = be.createOscillator();
  t.type = "sawtooth", t.frequency.value = n;
  let i = be.createBiquadFilter();
  i.type = "lowpass", i.frequency.setValueAtTime(2600, e), i.frequency.exponentialRampToValueAtTime(500, e + 0.3);
  let s = be.createGain();
  s.gain.setValueAtTime(0, e), s.gain.linearRampToValueAtTime(0.06, e + 5e-3), s.gain.exponentialRampToValueAtTime(1e-4, e + 0.4), t.connect(i), i.connect(s), s.connect(Gn);
  let r = be.createGain();
  r.gain.value = 0.3, s.connect(r), r.connect(gs), t.start(e), t.stop(e + 0.45);
}
function xR(n, e, t) {
  let i = be.createOscillator();
  i.type = "sawtooth", i.frequency.value = n;
  let s = be.createOscillator();
  s.frequency.value = 6;
  let r = be.createGain();
  r.gain.value = n * 0.012, s.connect(r), r.connect(i.frequency);
  let a = be.createBiquadFilter();
  a.type = "bandpass", a.frequency.value = 1300, a.Q.value = 1.6;
  let o = be.createGain();
  o.gain.setValueAtTime(0, e), o.gain.linearRampToValueAtTime(0.045, e + 0.06), o.gain.setValueAtTime(0.045, e + t - 0.1), o.gain.linearRampToValueAtTime(0, e + t), i.connect(a), a.connect(o), o.connect(Gn);
  let l = be.createGain();
  l.gain.value = 0.25, o.connect(l), l.connect(gs), i.start(e), s.start(e), i.stop(e + t + 0.05), s.stop(e + t + 0.05);
}
function Jm(n, e, t = 0.22) {
  let i = be.createOscillator();
  i.frequency.setValueAtTime(n, e), i.frequency.exponentialRampToValueAtTime(n * 0.6, e + 0.15);
  let s = be.createGain();
  s.gain.setValueAtTime(t, e), s.gain.exponentialRampToValueAtTime(1e-4, e + 0.2), i.connect(s), s.connect(Gn), i.start(e), i.stop(e + 0.22);
}
function Zm(n) {
  return Ym = Math.max(0, Math.min(n.length - 1, Ym + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])), Ht(n[Ym]);
}
function Cb() {
  if (!be || !Gi) return;
  if (Ci < 2) {
    Ll = be.currentTime + 0.1;
    return;
  }
  let n = { twist: 60 / 160 / 2, sumazau: 0.26, mengalai: 0.2, zapin: 0.18, silat: 0.22 }[Gi] || 0.22;
  for (; Ll < be.currentTime + 0.3; ) {
    let e = Nl % 8, t = Math.floor(Nl / 8), i = Ll;
    if (Gi === "twist") (e === 0 || e === 4) && co("kick", i), (e === 2 || e === 6) && co("snare", i), co("hat", i, e % 2 ? 0.6 : 1), e % 2 === 0 && oh(Ht(gR[t % 2 * 4 + e / 2]), i, n * 1.8);
    else if (Gi === "sumazau") e === 0 && Vr(Ht(45), i, 0.16, 2.4), e === 4 && Vr(Ht(50), i, 0.1, 1.8), e % 2 === 1 && Vr(Ht(57 + (e === 3 || e === 7 ? 2 : 0)), i, 0.05, 0.6), Math.random() < 0.75 && Vr(Ht(kb[Math.floor(Math.random() * kb.length)]), i, 0.035, 0.5);
    else if (Gi === "mengalai") (e === 0 || e === 4) && Vr(Ht(43), i, 0.13, 2), Math.random() < 0.85 && Vr(Zm(_R), i, 0.04, 0.45), (e === 2 || e === 6) && zt({ jenis: "triangle", f0: Ht(76), lama: 0.15, v: 0.035, mula: i - be.currentTime });
    else if (Gi === "zapin") {
      let s = Nl % 16;
      [0, 3, 6, 8, 11, 14].includes(s) && Jm(s % 8 === 0 ? 150 : 210, i), [2, 5, 10, 13].includes(s) && co("tepuk", i, 0.9), s % 2 === 0 && bR(Zm(yR), i);
    } else Gi === "silat" ? ((e === 0 || e === 3 || e === 6) && Jm(105, i, 0.3), (e === 2 || e === 5 || e === 7) && (co("tepuk", i, 0.7), Jm(260, i, 0.08)), e === 0 && t % 2 === 0 && Vr(Ht(40), i, 0.14, 2.2), e % 4 === 0 && xR(Zm(vR), i, n * 4 - 0.02)) : ((e === 0 || e === 4) && oh(Ht(e === 0 ? 48 : 43), i, 0.2, "square", 0.06), (e === 2 || e === 6) && (oh(Ht(64), i, 0.12, "triangle", 0.05), oh(Ht(67), i, 0.12, "triangle", 0.04), co("tepuk", i, 0.8)), e === 7 && t % 2 && mR(i));
    Nl++, Ll += n;
  }
}
let be, uo, Gr, Gn, gs, ch, Sb, Ci, Ht, wb, Tb, Pl, Mb, lh, dR, Gi, Km, Nl, Ll, gR, _R, yR, vR, Ym, kb, dt;
  be = null, ch = null, Sb = ["Bunyi: senyap", "Bunyi: kesan sahaja", "Bunyi: semua"], Ci = 2;
  try {
    let n = JSON.parse(localStorage.getItem("upp_bunyi"));
    (n === 0 || n === 1 || n === 2) && (Ci = n);
  } catch {
  }
  Ht = (n) => 440 * Math.pow(2, (n - 69) / 12), wb = [[48, 52, 55, 59], [45, 48, 52, 55], [41, 45, 48, 52], [43, 47, 50, 52]], Tb = [72, 74, 76, 79, 81, 84], Pl = 0, Mb = 0, lh = 0, dR = null;
  Gi = null, Km = null, Nl = 0, Ll = 0;
  gR = [36, 40, 43, 45, 46, 45, 43, 40], _R = [64, 67, 69, 71, 74, 76], yR = [62, 63, 66, 67, 69, 70, 72, 74], vR = [62, 64, 65, 67, 69, 70, 72], Ym = 0;
  kb = [67, 69, 72, 74, 76];
  dt = { get label() {
    return Sb[Ci];
  }, get mod() {
    return Ci;
  }, mula() {
    if (be) {
      be.state === "suspended" && be.resume().catch(() => {
      });
      return;
    }
    try {
      be = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      be = null;
      return;
    }
    uo = be.createGain(), uo.connect(be.destination), Gr = be.createGain(), Gr.gain.value = 0, Gr.connect(uo), Gn = be.createGain(), Gn.gain.value = 0.9, Gn.connect(uo);
    let n = be.createConvolver();
    n.buffer = hR();
    let e = be.createGain();
    e.gain.value = 0.55, gs = be.createGain(), gs.gain.value = 1, gs.connect(n), n.connect(e), e.connect(uo), ch = be.createBuffer(1, be.sampleRate, be.sampleRate);
    let t = ch.getChannelData(0);
    for (let i = 0; i < t.length; i++) t[i] = Math.random() * 2 - 1;
    Pl = be.currentTime + 0.3, lh = be.currentTime + 3, dR = setInterval(pR, 250), $m(), document.addEventListener("visibilitychange", () => {
      be && (document.hidden ? be.suspend().catch(() => {
      }) : be.resume().catch(() => {
      }));
    }), be.state === "suspended" && be.resume().catch(() => {
    });
  }, tukarMod() {
    Ci = (Ci + 2) % 3;
    try {
      localStorage.setItem("upp_bunyi", JSON.stringify(Ci));
    } catch {
    }
    return $m(), Sb[Ci];
  }, klik() {
    zt({ f0: 1500, f1: 900, lama: 0.06, v: 0.06 });
  }, langkah(n = "kayu") {
    let e = n === "jubin";
    ki({ jenis: "lowpass", f0: e ? 1600 : 700 + Math.random() * 200, q: 0.7, lama: e ? 0.06 : 0.09, v: e ? 0.12 : 0.2 }), zt({ f0: e ? 140 : 95 + Math.random() * 15, f1: 60, lama: 0.07, v: 0.06 });
  }, pintu(n, e = 1) {
    if (!(!be || e <= 0)) if (n) {
      ki({ jenis: "highpass", f0: 2500, lama: 0.04, v: 0.12 * e });
      let t = be.currentTime + 0.05, i = be.createOscillator();
      i.type = "sawtooth", i.frequency.setValueAtTime(95, t), i.frequency.linearRampToValueAtTime(150, t + 0.25), i.frequency.linearRampToValueAtTime(115, t + 0.55);
      let s = be.createBiquadFilter();
      s.type = "bandpass", s.frequency.value = 900, s.Q.value = 9;
      let r = be.createGain();
      r.gain.setValueAtTime(0, t), r.gain.linearRampToValueAtTime(0.05 * e, t + 0.08), r.gain.exponentialRampToValueAtTime(1e-4, t + 0.6), i.connect(s), s.connect(r), r.connect(Gn), i.start(t), i.stop(t + 0.65);
    } else zt({ f0: 85, f1: 48, lama: 0.22, v: 0.28 * e, mula: 0.25 }), ki({ jenis: "lowpass", f0: 380, lama: 0.15, v: 0.25 * e, mula: 0.25 }), ki({ jenis: "highpass", f0: 3e3, lama: 0.03, v: 0.08 * e, mula: 0.27 });
  }, fail(n) {
    n ? (ki({ jenis: "bandpass", f0: 300, f1: 2400, q: 0.8, lama: 0.35, v: 0.14, serang: 0.08 }), ki({ jenis: "highpass", f0: 3200, lama: 0.12, v: 0.07, mula: 0.55 }), zt({ f0: 880, lama: 0.5, v: 0.03, mula: 0.75, rev: 0.6 })) : (ki({ jenis: "bandpass", f0: 2200, f1: 350, q: 0.8, lama: 0.35, v: 0.12, serang: 0.06 }), zt({ f0: 110, f1: 70, lama: 0.12, v: 0.12, mula: 0.62 }));
  }, halaman() {
    ki({ jenis: "bandpass", f0: 1800, f1: 4200, q: 1.2, lama: 0.14, v: 0.08, serang: 0.03 });
  }, dialog() {
    zt({ f0: Ht(76), lama: 0.5, v: 0.05, rev: 0.5 }), zt({ f0: Ht(83), lama: 0.7, v: 0.05, mula: 0.12, rev: 0.5 });
  }, taip(n) {
    zt(n === "alex" ? { jenis: "square", f0: 520 + Math.random() * 120, lama: 0.035, v: 0.012 } : { jenis: "triangle", f0: 400 + Math.random() * 60, lama: 0.04, v: 0.025 });
  }, sambut() {
    [72, 76, 79, 84].forEach((n, e) => zt({ f0: Ht(n), lama: 1.2, v: 0.045, mula: e * 0.14, rev: 0.7 }));
  }, tepuk() {
    for (let n = 0; n < 3; n++) ki({ jenis: "bandpass", f0: 1500 + Math.random() * 900, q: 0.8, lama: 0.05, v: 0.16, mula: n * 0.11 + Math.random() * 0.03, serang: 2e-3 });
  }, pop() {
    zt({ f0: 660, f1: 990, lama: 0.09, v: 0.07 });
  }, reaksi() {
    zt({ f0: 1320, lama: 0.6, v: 0.04, rev: 0.5 }), zt({ f0: 1980, lama: 0.5, v: 0.02, rev: 0.5 });
  }, masukGuru() {
    zt({ f0: Ht(79), lama: 0.5, v: 0.035, rev: 0.6 }), zt({ f0: Ht(84), lama: 0.7, v: 0.035, mula: 0.1, rev: 0.6 });
  }, keluarGuru() {
    zt({ f0: Ht(79), lama: 0.5, v: 0.03, rev: 0.6 }), zt({ f0: Ht(72), lama: 0.7, v: 0.03, mula: 0.1, rev: 0.6 });
  }, ralat() {
    zt({ jenis: "square", f0: 180, f1: 150, lama: 0.2, v: 0.04 });
  }, tanda() {
    zt({ f0: 1100, f1: 1400, lama: 0.05, v: 0.03 });
  }, lompat() {
    zt({ f0: 220, f1: 520, lama: 0.18, v: 0.05 });
  }, mendarat() {
    ki({ jenis: "lowpass", f0: 500, lama: 0.1, v: 0.18 }), zt({ f0: 90, f1: 55, lama: 0.1, v: 0.08 });
  }, duduk(n) {
    ki({ jenis: "lowpass", f0: n ? 600 : 300, lama: 0.2, v: 0.2 });
  }, tarian(n) {
    if (!be || n === Gi) return;
    Gi = n || null, clearInterval(Km), Km = null;
    let e = be.currentTime;
    Gi ? (Nl = 0, Ll = e + 0.08, Km = setInterval(Cb, 90), Cb(), Gr.gain.setTargetAtTime(Ci === 2 ? 0.03 : 0, e, 0.3)) : $m();
  } };

export { dt as bunyi };
