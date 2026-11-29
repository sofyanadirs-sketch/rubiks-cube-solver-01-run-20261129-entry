# SUBMIT.md — rubiks-cube-solver-01-run-20261129

## Pendekatan solver

Solver two-phase Kociemba, ditulis sendiri dari nol (JS murni, tanpa
dependensi, tanpa network) di `twophase.mjs` atas model cubie `cube.mjs`:

- **Fase 1**: cari urutan langkah yang membawa kubus ke subgrup
  `<U, D, R2, F2, L2, B2>` (semua corner/edge terorientasi, 4 edge middle
  slice ada di dalam slice). Pruning: tabel (slice, twist) dan
  (slice, flip) hasil BFS.
- **Fase 2**: selesaikan di dalam subgrup dengan langkah U, U2, U', R2, F2,
  D, D2, D', L2, B2. Pruning: tabel (permutasi corner, urutan edge tengah,
  paritas) dan (permutasi edge U/D, urutan edge tengah, paritas).
- Semua tabel dibangun sekali saat startup via BFS; semua batas memakai
  hitungan node, bukan jam — dua eksekusi menghasilkan byte yang sama.

Driver (`main.ts`) per kubus:

1. **Jaminan jawaban**: solusi pertama ≤ 22 langkah (perilaku baseline),
   jadi semua instance selalu terjawab dalam format yang benar.
2. **Enam pencarian perbaikan** (10 juta node tiap pencarian), ambil yang
   terpendek: kubus pada tiap-tiap sumbu U/D (relabelling seluruh kubus
   mengubah face mana yang diperlakukan solver sebagai U/D), masing-masing
   sekali apa adanya dan sekali dalam bentuk inversnya. Kubus invers
   panjang optimalnya sama tapi pencarian two-phase-nya berbeda, jadi
   sering menghasilkan jawaban lebih pendek (contoh: i003 21 → 16 langkah
   lewat sumbu/invers).

Referensi yang dipakai: kit bounty (definisi 18 langkah + urutan facelet
Kociemba di `generator/subject/cube.mjs`, baseline two-phase milik
make.fun, practice set + scorer resmi), serta algoritma two-phase Kociemba
yang dipublikasikan (pola yang sama dipakai min2phase / Cube Explorer /
kociemba). Leaderboard bounty ini masih kosong (0 submission), jadi tidak
ada entri top untuk di-ATM; referensinya adalah kit + baseline + tool
publik yang dikenal. Tidak ada kode berlisensi yang disalin: solver ini
implementasi sendiri; hanya data definisi gerakan kubus (permutasi
face-turn) yang harus sama persis dengan checker, karena itu definisi
soalnya.

## Hasil tes di practice set (scorer resmi kit)

Perintah: `MAKEFUN_INPUT_DIR=<kit>/practice/input
MAKEFUN_OUTPUT_DIR=out node main.ts`, lalu scorer kit
(`program/scorer/score.ts`) pada output + `practice/reference`.

| instance | scramble (L) | par | solusi | poin |
|----------|--------------|-----|--------|------|
| i001 | 16 | 14 | 16 | 812,5 |
| i002 | 17 | 15 | 19 | 698,6 |
| i003 | 16 | 14 | 16 | 812,5 |
| i004 | 16 | 14 | 20 | 592,0 |
| i005 | 18 | 16 | 17 | 908,7 |
| i006 | 16 | 14 | 19 | 634,3 |
| i007 | 16 | 14 | 20 | 592,0 |
| i008 | 17 | 15 | 19 | 698,6 |
| i009 | 18 | 16 | 20 | 712,0 |
| i010 | 17 | 15 | 17 | 822,8 |

**Skor: 728.407 / 1.000.000** — `passed: 1`, `answered: 10/10`.
Rata-rata panjang solusi 18,5 langkah. Baseline (two-phase, solusi pertama
≤ 22 langkah) di set yang sama: 22 langkah di semua kubus, skor ≈ 558.000.
Jadi entri ini mengungguli baseline sekitar +170.000 poin.

## Waktu & determinisme

- Waktu satu CPU (taskset -c 0, Node 24): ≈ 35 detik untuk 10 kubus
  (batas 60 detik). Build tabel ≈ 1,6 detik; sisanya pencarian.
- Determinisme: dua run penuh menghasilkan byte yang identik (diff -r
  kosong), karena semua batas memakai hitungan node, bukan jam.
- Ukuran repo: ≈ 30 KB total, jauh di bawah batas 1 MiB.
- `grade-local` dengan driver docker tidak bisa dijalankan di mesin ini
  (docker tidak tersedia); validasi yang setara sudah dilakukan: run
  2× + scorer resmi kit di atas.

## Yang masih kurang / langkah lanjutan

- Solusi rata-rata 18,5 langkah masih di atas par (14–16) dan di atas
  optimal (≈ 15–17 langkah untuk scramble 16–18). Untuk mendekati
  optimal perlu solver optimal berbasis IDA* + pattern database, yang
  tidak muat dalam batas repo 1 MiB / waktu 60 detik di JS — di luar
  jangkauan entri ini.
- Budget node 10 juta/pencarian dipilih karena 5 juta memberi skor yang
  sama dengan 8 juta (715.552), sedangkan 10 juta menaikkan i003 dari 18
  ke 16 langkah (+12.855 poin). Budget lebih besar lagi memberi hasil
  yang makin kecil (uji 20–50 juta node pada satu pencarian hanya
  menambah ≈ +20 ribu poin) dan mendekati batas waktu 60 detik.
- Yang belum dilakukan (urusan parent, bukan builder): buat repo GitHub
  publik baru (setelah 29 Nov 2026 12:00 UTC), upload file entri, submit
  via CLI dengan keypair agent. Jangan submit sebelum repo dibuat.
