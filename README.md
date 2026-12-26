# freearabcamp

Latihan dan review belajar bahasa Arab untuk membaca berita, dibuat untuk pembelajar berbahasa Indonesia.

Tujuan aplikasi:
1. **Lancar membaca** teks Arab, dengan dan tanpa harakat.
2. **Memahami struktur kata** sampai ke akarnya.
3. **Menghafal kosakata** dengan mudah, lewat akar kata.

## Fitur

- **Kurikulum 6 modul** dengan teori singkat, latihan interaktif, kuis penguasaan, dan proyek akhir (lihat daftar modul di bawah).
- **Tombol Harakat ON/OFF** di header, untuk berlatih membaca teks gundul seperti di koran.
- **Audio pelafalan** per kata dan per kalimat, serta pemutar otomatis untuk teks berita.
- **Glosarium** dengan akar kata. Mode *Per Akar* (default) mengelompokkan kata per akar dan menampilkan huruf intinya.
- **Hafalan** (`/hafalan`): kartu kata dengan jadwal ulang. Kata yang lupa muncul lagi dalam sesi yang sama dan lebih sering di hari-hari berikutnya. Anda bisa memilih satu akar saja.
- **Contoh Berita** 10 paragraf fiktif, dengan terjemahan Indonesia yang bisa ditampilkan.
- **Progres belajar** disimpan di browser (localStorage). Tidak ada akun, dan progres tidak ikut ke perangkat lain.

## Daftar modul

| Modul | Judul | Isi |
|---|---|---|
| 1 | Fondasi: Isim, Fi'il, Harf | Mengenali tiga jenis kata dasar |
| 2 | Fi'il & Waktu | Fi'il madhi, mudhari', dan amr di berita |
| 3 | Fa'il, Maf'ul, Mashdar | Pelaku, objek, dan kata benda turunan |
| 4 | Fi'il Majhul (Pasif) | Mengubah aktif ke pasif; latihan isian wajib harakat |
| 5 | Pola Kalimat Berita | Inna/Anna, Lam + mashdar, frasa transisi |
| 6 | Proyek Akhir: Baca Berita | Membaca dan merangkum berita 10 paragraf |
| 7 | Latihan Mendengar (opsional) | Belum tersedia |

## Cara menilai proyek akhir (Modul 6)

Pemeriksaan kata kunci hanya **alat bantu**, bukan bukti bahwa Anda paham:

- Tulisan minimal **40 kata**.
- Skor kata kunci minimal **50%**. Kata yang cocok harus sama persis atau hampir sama (salah satu-dua huruf), bukan sekadar mengandung potongan huruf.
- Setelah itu Anda membandingkan tulisan dengan **terjemahan acuan per paragraf**, lalu mencentang konfirmasi bahwa Anda memahami isinya. Lencana *Pembaca Berita* baru diberikan setelah konfirmasi itu.

## Akar kata dan hafalan

- Setiap kata di glosarium punya `root` (akar tiga huruf). Partikel seperti `في` dan `إن` tidak punya akar.
- Data akar ditulis dari pengetahuan morfologi standar dan **perlu dicek ulang dengan kamus** (mis. Al-Ma'any atau Lisan al-Arab) sebelum dihafal.
- Jadwal hafalan (Leitner): kotak 0 hingga 4, dengan jeda 0, 1, 3, 7, dan 14 hari. Lupa mengembalikan kartu ke kotak 0.

## Menjalankan proyek

```bash
npm install
npm run dev        # server pengembangan
npm run build      # typecheck (tsc --noEmit) lalu build produksi
npm run preview    # pratinjau hasil build
```

## Struktur folder

```
src/
  data/
    curriculum/     modul 1-6 (JSON) dan penggabung di index.ts
    glossary.json   kosakata, kategori, dan akar kata
    sampleNews.json teks berita 10 paragraf + terjemahan (translationId)
  lib/              normalisasi Arab, pencocokan kata kunci, audio, jadwal hafalan
  store/            progres (Zustand + localStorage), pengaturan, kartu hafalan
  pages/            halaman: Landing, Dashboard, Theory, Exercise, Quiz, Project, ...
  components/       komponen bersama (latihan, layout, teks Arab, ...)
netlify/functions/  endpoint umpan balik (stub)
```

## Catatan data

- Setiap paragraf berita memakai `id` (mis. `p1`) untuk identitas dan `translationId` untuk terjemahan Indonesia.
- Latihan isian (`text-input`) dengan `requireHarakat: true` membandingkan jawaban **dengan harakat**. Dipakai di Modul 4 karena bentuk aktif dan pasif hanya berbeda pada harakat.

## Jika tombol suara tidak berbunyi

- Suara memakai fitur suara bawaan browser. Perangkat harus punya suara bahasa Arab (`ar`). Di Windows atau Android, pasang paket bahasa Arab di pengaturan bahasa atau suara sistem.
- Jika perangkat belum punya suara Arab, aplikasi menampilkan pesan di samping tombol.
- Setelah menekan Jeda di Contoh Berita atau Proyek, tombol suara per kata tetap berbunyi. Browser tidak lagi tertahan dalam status jeda.

## Pemeliharaan README

**Setiap kali ada merge ke `main`, README ini ikut diperbarui** (bagian Riwayat perubahan di bawah, dan bagian lain yang terdampak).

## Riwayat perubahan

### Sejak PR #3 (`8140736`)
- Penilaian proyek akhir: pencocokan kata lebih ketat, minimal 40 kata, terjemahan acuan per paragraf, dan konfirmasi mandiri sebelum lencana diberikan.
- Tombol suara: pengucapan tidak lagi diam setelah Jeda di halaman lain, pesan muncul jika perangkat tidak punya suara Arab, dan tombol per kata tidak lagi macet di status "sedang membaca" saat berpindah kata.

### PR #3 (`8140736`): perbaikan audit awal
- Latihan m4: jawaban aktif tanpa harakat tidak lagi diterima.
- Setelah jawaban salah, panel menampilkan jawaban yang benar.
- Kunci `id` ganda di data berita diganti dengan `translationId`.
- Glosarium: akar kata, tampilan per akar, dan pencarian akar.
- Halaman baru `/hafalan`: kartu kata dengan jadwal ulang per akar.

### Sebelumnya
- Lihat riwayat commit di `main` (#1 dan #2).

## Lisensi

Lihat berkas [LICENSE](LICENSE).
