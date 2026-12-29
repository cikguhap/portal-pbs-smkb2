# Bilik PBS 1.0.0 (grafik baharu)

- `src/susun.js`: bilik, pintu, rak, pembantu, sofa dan pencari laluan. `src/dunia.js`: semua ruang, bahan dan cahaya. `src/dialog.js`: data fail, persona dan jawapan kata kunci (kandungan asal). `src/bunyi.js`: bunyi asal. `src/orang.js`: penyesuai avatar. `src/bilik.js`: pergerakan, rak, fail, perbualan, e-HAP, Aksi, sesi.
- Avatar, tarian, pemilih watak, rakan dan badan e-HAP diimport daripada `/virtual-school/baharu/src/`. Naikkan `?v=` dalam `importmap` setiap kali modul berubah.
- `sembang-sm.js` di akar sama dengan salinan dalam `virtual-school/bilik/`; selaraskan kedua-duanya apabila berubah.

## 1.0.1
- Masuk bilik tidak lagi tersangkut: semua bahan, bilik dan ketua disediakan semasa memuat (`sediaBahan`, `panaskan`); `castShadow` lampu kekal.
- Tepi pintu tidak berkelip: bukaan dinding lebih lebar daripada bingkai.
- Guru di meja menaip atau menulis (`kerja` dalam `susun.js`), duduk tegak; NPC tidak meletak tangan ke belakang.
- Semua permukaan tempat duduk 0.42 m.

## 1.1.0 (dilancarkan)
- Halaman utama (`index.html`) kini menggunakan grafik baharu; `baharu/` hanya mengalih ke halaman utama. Modul kekal dalam `baharu/src/`.
- Versi asal disimpan di `lama/` sebagai sandaran (dan pada cabang `3d-asal`). Jangan dipadam.
- Untuk kembali ke versi asal: salin `lama/index.html` ke `index.html` dan buang dua baris `<base>` serta `noindex`.
- Naikkan `?v=` dalam peta import dan `VERSI` dalam `sw.js` setiap kali modul berubah.

## 1.2.0

- Tangan mencapai: jari terbuka semula jadi, sebaris dengan lengan (`R.capai`: buka, ikut, sebaris, siku dalam avatar.js).
- Duduk: gaya rawak tanpa gerakan berbual (lelaki 4, perempuan 4; `DUDUK` dan `gayaDuduk` dalam avatar.js). `R.sandaran` = ada penyandar, `R.meja` = duduk bekerja.
- Kamera beralih ke hadapan semasa duduk di sofa.
- Fail dipegang condong dari bawah, ibu jari di hadapan; pendiri kekal di rak.

## 1.1.1
- Berjalan 2.5 m/s tanpa joging; butang **Lari** di skrin (atau Shift) untuk berlari 4.4 m/s.
- Semua NPC berkulit cerah (`CERAH` dalam `susun.js`, `cerahkan` dalam `orang.js`); NPC wanita bertudung kecuali Teacher Martha.
- e-HAP dibuang dari Bilik PBS; robot itu hanya berada di lobi utama.

## 1.3.0 (menyentuh skrin dan fail)

- Telunjuk menyentuh tulang fail dahulu, kemudian menggenggam.

## 1.10.0
- Daun pokok pasu dikurung di dalam bilik (`kurungDaun`).
- Buku dan fail lebih realistik (`rupa.js`).
- NPC boleh bersuara: klip MP3 dalam `virtual-school/baharu/suara/` (ElevenLabs, dijana awal; tiada kunci API di laman).
- Semua "Pembantu" ditukar kepada "Penyelaras".
