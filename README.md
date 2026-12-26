# freearabcamp

Latihan dan review belajar bahasa Arab untuk membaca berita, dibuat untuk pembelajar berbahasa Indonesia.

Tujuan aplikasi:
1. **Lancar membaca** teks Arab, dengan dan tanpa harakat.
2. **Memahami struktur kata** sampai ke akarnya.
3. **Menghafal kosakata** dengan mudah, lewat akar kata.

## Fitur

- **Kurikulum 6 modul** dengan teori singkat, latihan interaktif, kuis penguasaan, dan proyek akhir (lihat daftar modul di bawah).
- **Tombol Harakat ON/OFF** di header, untuk berlatih membaca teks gundul seperti di koran.
- **Audio pelafalan** per kata dan per kalimat, serta pemutar otomatis untuk teks berita. Rekamannya ada di dalam aplikasi, jadi tidak perlu memasang suara Arab di perangkat. Suara berhenti saat pindah halaman.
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
public/audio/       rekaman pelafalan (MP3)
scripts/            pembuat rekaman audio
netlify/functions/  endpoint umpan balik (stub)
```

## Catatan data

- Setiap paragraf berita memakai `id` (mis. `p1`) untuk identitas dan `translationId` untuk terjemahan Indonesia.
- Latihan isian (`text-input`) dengan `requireHarakat: true` membandingkan jawaban **dengan harakat**. Dipakai di Modul 4 karena bentuk aktif dan pasif hanya berbeda pada harakat.

## Audio

- Setiap teks Arab yang punya tombol suara memiliki rekaman MP3 di `public/audio/`. Daftarnya ada di `src/data/audioManifest.json` (teks berharakat -> nama berkas).
- Rekaman dibuat oleh mesin suara [Piper](https://huggingface.co/rhasspy/piper-voices), suara `ar_JO-kareem-medium`, **bukan penutur asli**. Lisensi data suaranya tidak disebut jelas di kartu modelnya; periksa dulu sebelum memakai aplikasi ini secara komersial.
- Setelah menambah atau mengubah teks Arab, buat ulang rekamannya (butuh `ffmpeg` dan berkas model dari tautan di atas):

  ```bash
  pip install piper-tts
  python scripts/generate_audio.py path/ke/ar_JO-kareem-medium.onnx
  ```

- Teks yang belum punya rekaman memakai suara Arab perangkat. Jika itu juga tidak ada, muncul pesan di samping tombol.

### Jika suara tidak terdengar

1. Periksa volume perangkat dan pastikan tab browser tidak dibisukan.
2. Baca pesan merah di samping tombol. Browser menahan putar otomatis sampai Anda menekan sesuatu di halaman.
3. Muat ulang halaman untuk memastikan versi terbaru yang terbuka.

## Pemeliharaan README

**Setiap kali ada merge ke `main`, README ini ikut diperbarui** (bagian Riwayat perubahan di bawah, dan bagian lain yang terdampak).

## Riwayat perubahan

### PR #5: suara dari rekaman
- Tombol suara memakai rekaman di dalam aplikasi, tidak lagi bergantung pada suara Arab di perangkat.
- Suara berhenti saat pindah halaman, dan saat kartu hafalan atau soal kuis berganti.
- "Putar dari sini" saat audio berjalan tidak lagi menghilangkan tombol Jeda dan Stop.
- Pesan muncul di Contoh Berita dan Proyek jika suara gagal diputar.

### PR #4 (`a312f9e`)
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
