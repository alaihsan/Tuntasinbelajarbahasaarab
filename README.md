# freearabcamp

Latihan dan review belajar bahasa Arab untuk membaca berita, dibuat untuk pembelajar berbahasa Indonesia.

Tujuan aplikasi:
1. **Lancar membaca** teks Arab, dengan dan tanpa harakat.
2. **Memahami struktur kata** sampai ke akarnya.
3. **Menghafal kosakata** dengan mudah, lewat akar kata.

## Fitur

- **Kurikulum 6 modul** dengan teori singkat, latihan interaktif, kuis penguasaan, dan proyek akhir (lihat daftar modul di bawah).
- **Materi Lengkap** (`/materi`): 70 bab teori dalam 8 bagian, dari huruf hijaiyah, kalimat, i'rab, dan sharaf sampai bilangan, balaghah, dan bahasa berita. Setiap bab berisi inti satu kalimat, perumpamaan sehari-hari, tabel dan contoh bersuara, kesalahan umum, dan cek paham (211 soal). Bab yang sudah dipahami bisa ditandai.
- **Tombol Harakat ON/OFF** di header, untuk berlatih membaca teks gundul seperti di koran.
- **Audio pelafalan** per kata dan per kalimat, serta pemutar otomatis untuk teks berita. Rekamannya ada di dalam aplikasi, jadi tidak perlu memasang suara Arab di perangkat. Suara berhenti saat pindah halaman.
- **Kamus Arab–Indonesia** (`/kamus`): 7.516 kata dari alif sampai ya, tersusun seperti direktori. Pilih huruf, lompat ke dua huruf pertama, saring menurut jenis kata, atau cari lewat arti, kata Arab (dengan atau tanpa harakat), dan akar. Setiap kata punya tombol suara.
- **Glosarium** dengan akar kata. Mode *Per Akar* (default) mengelompokkan kata per akar dan menampilkan huruf intinya.
- **Hafalan** (`/hafalan`): kartu kata dengan jadwal ulang. Kata yang lupa muncul lagi dalam sesi yang sama dan lebih sering di hari-hari berikutnya. Anda bisa memilih satu akar saja.
- **Berita & Dialog** (`/berita`): 20 jenis berita pendek dan 30 dialog, dibagi menurut level Dasar, Menengah, dan Mahir. Setiap baris punya tombol **Lihat terjemahan**, **Per kata** (arti muncul di bawah setiap kata), dan **Putar dari sini**, dan setiap bacaan punya kosakata kunci dengan akarnya. Ada juga satu berita panjang 10 paragraf (`/berita/panjang`). Semua isinya fiktif dan ditulis AI.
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

## Kamus

- Kata diurutkan menurut huruf pertamanya (bukan akarnya). Awalan `الـ` tidak dihitung.
- **Sumber:** kata, harakat, jamak, mudhari', mashdar, dan sebagian besar akar diambil dari [Wiktionary](https://en.wiktionary.org/wiki/Category:Arabic_lemmas) berbahasa Inggris melalui [wiktextract](https://github.com/tatuylonen/wiktextract) (data 1 Oktober 2026). Kata dipilih menurut seberapa sering dipakai. Sekitar 240 kata lain ditambahkan sendiri: kosakata rumah, dapur, hewan, pakaian, dan ibadah, serta kata dari glosarium.
- **Yang perlu Anda tahu:** arti Indonesianya ditulis AI berdasarkan arti Inggris di Wiktionary dan **belum diperiksa ahli bahasa**. Untuk hal penting, cocokkan dengan kamus cetak.
- **Akar:** akar yang tidak cocok dengan huruf katanya dibuang. Sekitar 1.900 akar yang tidak ada di sumber diturunkan dari pola kata (wazan). Saat diuji pada 2.336 kata yang akarnya sudah diketahui, 99,6% hasilnya sama. Kata yang akarnya belum pasti tidak diberi akar.
- **Lisensi data:** isi `src/data/kamus/` adalah turunan Wiktionary, jadi memakai lisensi [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.id), bukan lisensi kode aplikasi ini. Jika Anda menyebarkannya lagi, sebutkan sumbernya dan pakai lisensi yang sama.
- **Mengubah atau menambah kata:** ubah berkas hurufnya, misalnya `src/data/kamus/ba.json`. Taruh kata di urutannya, isi `urut` dengan dua huruf pertamanya, dan sesuaikan `jumlah` di `index.json`. Lalu jalankan pembuat rekaman (lihat bagian Audio); kolom `suara` terisi otomatis.

  | Kolom | Isi |
  |---|---|
  | `ar`, `arti` | kata berharakat; arti (`;` memisahkan arti berbeda, `,` memisahkan sinonim) |
  | `jenis` | `isim`, `fiil`, `sifat`, `ket`, `harf`, `nama`, `frasa` |
  | `akar`, `jamak`, `mudhari`, `masdar` | boleh kosong |
  | `no` | peringkat sering dipakai; menentukan urutan hasil pencarian |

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
    kamus/          kamus: satu berkas per huruf, index.json = daftar huruf
    materi/         materi.json: 8 bagian, 70 bab teori
    berita/         berita.json (20 berita pendek) dan dialog.json (30 dialog)
    sampleNews.json berita panjang 10 paragraf + terjemahan (translationId)
  lib/              normalisasi Arab, pencocokan kata kunci, audio, jadwal hafalan, pencarian kamus
  store/            progres (Zustand + localStorage), pengaturan, kartu hafalan
  pages/            halaman: Landing, Dashboard, Theory, Exercise, Quiz, Project, ...
  components/       komponen bersama (latihan, layout, teks Arab, ...)
public/audio/       rekaman pelafalan (MP3); kamus/ untuk kata kamus, berita/ untuk berita dan dialog, materi/ untuk teori
scripts/            pembuat rekaman audio
netlify/functions/  endpoint umpan balik (stub)
```

## Catatan data

- Materi (`src/data/materi/materi.json`): setiap bab punya `inti`, `ibarat`, `bagian` (isi berjenis `teks`, `langkah`, `contoh`, atau `tabel`), `awas`, dan `soal`. **Ditulis AI dan belum diperiksa ahli**; cocokkan dengan kitab nahwu dan sharaf untuk hal yang penting.
- Berita pendek dan dialog: `level` berisi `dasar`, `menengah`, atau `mahir`; setiap kalimat punya `ar`, `ar_no_harakat`, `arti`, `kata`, dan `suara`. `kata` berisi arti setiap kata menurut kalimatnya, satu untuk setiap kata yang dipisah spasi, jadi jumlahnya harus sama. Untuk menambah bacaan, tambahkan entri baru, lalu jalankan pembuat rekaman; kolom `suara` diisi otomatis.
- Setiap paragraf berita panjang memakai `id` (mis. `p1`) untuk identitas dan `translationId` untuk terjemahan Indonesia. `kata` berisi arti per kata, satu daftar untuk setiap kalimat; untuk judul namanya `titleKata`.
- Latihan isian (`text-input`) dengan `requireHarakat: true` membandingkan jawaban **dengan harakat**. Dipakai di Modul 4 karena bentuk aktif dan pasif hanya berbeda pada harakat.

## Audio

- Setiap teks Arab yang punya tombol suara memiliki rekaman MP3 di `public/audio/`. Daftarnya ada di `src/data/audioManifest.json` (teks berharakat -> nama berkas). Rekaman kamus ada di `public/audio/kamus/` (sekitar 31 MB, diunduh satu per satu saat tombolnya ditekan), dan nama berkasnya ada di kolom `suara` setiap kata. Berita pendek dan dialog memakai cara yang sama, di `public/audio/berita/`, dan materi di `public/audio/materi/`. Teks dengan `"suara": null` sengaja tidak direkam (huruf lepas dan akar).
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

### PR #7: terjemahan per kata
- Setiap judul dan baris di semua berita dan dialog, termasuk berita panjang, punya tombol *Per kata*. Arti muncul tepat di bawah setiap kata Arab.
- Tombol *Lihat semua per kata* membuka semuanya sekaligus.
- Artinya ditulis menurut kalimatnya (409 kalimat dan judul, 2.619 kata). Ditulis AI dan belum diperiksa ahli bahasa.

### PR #6: materi teori lengkap
- Menu baru **Materi** (`/materi`): 70 bab dari alif sampai balaghah, dengan pencarian bab dan tanda sudah paham.
- Halaman teori setiap modul kini punya tautan *Pelajari lebih dalam* ke bab yang sesuai.
- Rekaman kata lebih jelas, terutama kata berawalan ش dan ز.

### PR #6: berita dan dialog per level
- Menu **Berita** kini berupa daftar: 20 jenis berita dan 30 dialog, dengan pilihan level. Berita 10 paragraf yang lama pindah ke `/berita/panjang`.
- Setiap bacaan dibaca otomatis kalimat demi kalimat, dan suaranya berhenti saat pindah halaman.
- Setiap baris di semua berita dan dialog punya tombol *Lihat terjemahan*; ada juga tombol untuk membuka semuanya sekaligus.
- Kosakata kunci tersambung ke kamus lewat akar katanya.

### PR #6: kamus Arab–Indonesia
- Menu baru **Kamus** (`/kamus`): 7.516 kata, 28 huruf, pencarian Arab, Indonesia, dan akar, serta rekaman suara setiap kata.
- Pembuat rekaman kini juga membuat suara kamus dan bekerja paralel.
- Menu di layar tablet pindah ke baris kedua supaya enam menunya muat.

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
