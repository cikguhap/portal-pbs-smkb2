# Bilik PBS 1.0.0 (grafik baharu, halaman ujian)

- `baharu/index.html` ialah halaman ujian; `index.html` di akar masih versi asal. Versi asal turut disimpan dalam cabang `3d-asal`.
- `src/susun.js`: bilik, pintu, rak, pembantu, sofa dan pencari laluan. `src/dunia.js`: semua ruang, bahan dan cahaya. `src/dialog.js`: data fail, persona dan jawapan kata kunci (kandungan asal). `src/bunyi.js`: bunyi asal. `src/orang.js`: penyesuai avatar. `src/bilik.js`: pergerakan, rak, fail, perbualan, e-HAP, Aksi, sesi.
- Avatar, tarian, pemilih watak, rakan dan badan e-HAP diimport daripada `/virtual-school/baharu/src/`. Naikkan `?v=` dalam `importmap` setiap kali modul berubah.
- `sembang-sm.js` di sini ialah salinan terbaharu daripada `virtual-school/bilik/`. Semasa pelancaran, gantikan fail di akar dan naikkan `VERSI` dalam `sw.js`.

## 1.0.1
- Masuk bilik tidak lagi tersangkut: semua bahan, bilik dan ketua disediakan semasa memuat (`sediaBahan`, `panaskan`); `castShadow` lampu kekal.
- Tepi pintu tidak berkelip: bukaan dinding lebih lebar daripada bingkai.
- Guru di meja menaip atau menulis (`kerja` dalam `susun.js`), duduk tegak; NPC tidak meletak tangan ke belakang.
- Semua permukaan tempat duduk 0.42 m.
