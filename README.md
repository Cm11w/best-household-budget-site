[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Cm11w/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Cm11w/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# DompetKeluarga — situs anggaran rumah tangga yang angkanya bisa dijumlah ulang

**Bounty:** [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457) · $50, top 10 berbagi · Deadline 29 Nov 2026 21:57 WIB

DompetKeluarga adalah situs anggaran kerja untuk satu rumah tangga di Surabaya — keluarga Santoso (Budi, Sari, dan Dimas, 9 tahun), pemasukan **Rp 14.250.000 per bulan**, sebulan penuh uangnya dirinci sampai rupiah terakhir. Berkas statis, tanpa jaringan, di desktop maupun di telepon.

## Yang bisa dilakukan

- **Beranda** — KPI pemasukan, terpakai, ditabung, dan sisa; pemilih bulan (Sep / Okt / Nov 2026); donat belanja per kategori dengan legenda lengkap; grafik batang belanja tiga bulan dan garis tingkat tabungan; kotak peringatan amplop yang jebol; tagihan Desember yang akan datang.
- **Amplop** — delapan amplop (Rumah, Makan, Transport, Anak, Kesehatan, Hiburan, Tabungan, Lainnya) dengan jatah yang bisa diubah langsung, bilah terpakai, dan sisa per amplop; meter total jatah vs pemasukan dengan penyangga Rp 500.000; formulir pindah dana antar amplop yang langsung memperbarui semuanya.
- **Tagihan** — 10 tagihan November (total Rp 4.709.000, lunas 10/10) dan 3 tagihan Desember (total Rp 2.900.000) yang bisa ditandai lunas; total lunas/belum ikut berubah.
- **Transaksi** — 35 baris November 2026, bisa disaring per kategori dan dicari namanya; tambah baris baru dan total kategori ikut bergerak.
- **Target** — empat target (dana darurat, renovasi dapur, liburan ke Malang, pendidikan Dimas) dengan bilah progres, bulan tersisa yang dihitung dari setoran rutin, dan tombol +Rp 100 rb / +Rp 500 rb.
- **Panduan** — lima aturan anggaran, tiap aturan menunjuk alat yang menjalankannya; plus sumber & metode.

## Angka-angkanya

November 2026: pemasukan Rp 14.250.000, terpakai Rp 13.470.000, ditabung Rp 2.000.000 (14,0%), sisa Rp 780.000. Dua amplop jebol — Makan lewat Rp 120.000 dan Hiburan lewat Rp 60.000 — dan situs menunjukkannya, bukan menyembunyikannya. Tiap total kategori adalah jumlah dari transaksi bertanggal di halaman Transaksi: Rumah Rp 3.350.000, Makan Rp 3.720.000, Transport Rp 980.000, Anak Rp 1.420.000, Kesehatan Rp 450.000, Hiburan Rp 860.000, Tabungan Rp 2.000.000, Lainnya Rp 690.000. Jumlahkan sendiri dan angkanya sama.

## Cara membangunnya

Berkas statis di bawah `app/` — tanpa build step, tanpa framework, tanpa jaringan:

| File | Tugas |
| --- | --- |
| `app/index.html` | Kerangka, navigasi, kaki |
| `app/main.js` | Bootstrap — memulai router hash |
| `app/views.js` | Router + enam halaman dan semua kontrolnya |
| `app/charts.js` | Grafik SVG yang digambar tangan (donat, batang, garis, bilah amplop) |
| `app/data.js` | Angka, tagihan, target, dan 35 transaksi keluarga Santoso |
| `app/format.js` | Format rupiah |
| `app/style.css` | Semua gaya (font sistem saja) |

`main.ts` (Node 22, pustaka standar saja) menyalin `app/` dan `screenshots/` ke `/output` dan menulis `dossier.json` dengan `buildDossier` dari `vendor/makefun-frontend.ts` (salinan kit yang tidak diubah). Jalankan situsnya dengan `python3 -m http.server` di `app/` lalu buka `http://localhost:8000`.

## QA

- **Aritmetika diverifikasi mesin:** 35 transaksi November berjumlah Rp 13.470.000, sama persis dengan total terpakai dasbor; tiap kategori cocok dengan jumlah barisnya (8/8); tiap bulan Sep/Okt/Nov jumlah kategorinya sama dengan total bulannya; total jatah amplop Rp 13.750.000 (penyangga Rp 500.000); tagihan November Rp 4.709.000 lunas 10/10.
- **Kontrol diuji di headless Chrome (15/15 lolos):** pemilih bulan (Okt: terpakai Rp 13.120.000, sisa Rp 1.130.000), pindah dana antar amplop (Rumah → Makan Rp 100.000), ubah jatah (Hiburan Rp 800.000 → Rp 900.000, total jatah Rp 13.850.000), tandai lunas tagihan Desember (belum dibayar Rp 2.900.000 → Rp 800.000), tambah transaksi (36 baris), saring kategori, cari (`pasar` → 3 baris, total Rp 1.850.000), tombol target (dana darurat 45,0% → 49,2% setelah +Rp 500 rb). Keenam rute tampil. Tanpa permintaan jaringan (hanya 6 berkas lokal + favicon).
- **Tangkapan layar** adalah render asli dari kode situs ini (headless Chromium 146, CDP): `1-beranda.jpg` (1280×800, 115.429 byte), `2-amplop.jpg` (1280×800, 128.927 byte), `3-tagihan.jpg` (1280×800, 102.845 byte), `4-transaksi-phone.jpg` (390×844, 52.239 byte) — semuanya di bawah batas 256 KiB.
- **`main.ts` dijalankan dua kali — keluaran identik byte per byte** (`diff -r` bersih). SHA-256 dossier: `5c8a74c2074b3218e70123617aed24e964e9f4f16c7185b33169bea239508cdd` (578.805 byte). App: 7 berkas, 43.156 byte.
- **Kit check fresh (26 Nov 2026 ~23:27 WIB):** `node cli/makefun.mjs check --kit <kit> --repo <entry> --worktree` — 4 pass (`competition_open`, `snapshot`, `license_osi`, `entrypoint`); 1 fail (`transcripts_present` — wajar pra-submit, terisi saat parent mem-bundle sesi ini); 5 pemeriksaan `at submission` menunggu langkah parent (repo publik, owner, dibuat setelah buka, commit ter-push, bukan duplikat).

## Lisensi

MIT — lihat `LICENSE` (Copyright (c) 2026 Cm11w).
