# Pengurutan Lagu Berdasarkan Nama Artis dengan Shell Sort dan Merge Sort

Tugas Besar Analisis Kompleksitas Algoritma (CAK2BAB2) · SE-49-01 · Topik 3

Katalog A–Z adalah web untuk mengurutkan lagu berdasarkan nama artis dan membandingkan Shell Sort dengan Merge Sort. Aplikasi berjalan di browser dengan Vite, HTML, CSS, dan JavaScript murni.

## Anggota kelompok

| Nama lengkap | NIM | Peran |
| --- | --- | --- |
| Fanan Agfian Mozart | 103022530026 | Ketua |
| Alvin Bagaskara | - | Anggota |

## Studi kasus

> Sebagai pengguna aplikasi musik, saya ingin mengurutkan daftar lagu berdasarkan nama artis, sehingga saya bisa menjelajahi katalog berdasarkan nama artis.

Katalog memuat 2.400 lagu dari 114.000 baris **Spotify Tracks Dataset**. Sampel diacak dengan *seed* `490103`. ID yang berulang dan baris tanpa ID, judul, atau artis dilewati. Kedua algoritma membandingkan kolom `artists` dengan `Intl.Collator('id', { sensitivity: 'base' })`. Setiap lagu dipindahkan bersama judul, album, dan durasinya. [Dataset di Kaggle](https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset) · [CSV sumber](https://huggingface.co/datasets/maharshipandya/spotify-tracks-dataset/blob/main/dataset.csv)

## Algoritma dan rancangan aplikasi

**Shell Sort iteratif** menyisipkan lagu di antara posisi yang berjarak `gap`. Jaraknya dimulai dari `⌊n/2⌋` dan dibagi dua setiap putaran sampai `1`. Pengurutan berlangsung langsung di array dengan ruang tambahan konstan.

**Merge Sort rekursif** membagi daftar menjadi dua sampai setiap bagian berisi paling banyak satu lagu. Bagian-bagian itu lalu digabung dalam urutan alfabetis menggunakan satu buffer. Jika nama artis setara, lagu dari bagian kiri diambil dulu sehingga urutan awalnya terjaga.

Kedua algoritma mengikuti kontrak `sort(tracks, compareArtists)` dalam **Strategy Pattern**. Saat pengguna memilih strategi, aplikasi mengirim salinan daftar, menjalankan fungsi pengurutan, lalu menampilkan hasil, durasi, dan jumlah perbandingan.

## Menjalankan aplikasi secara lokal

Siapkan Node.js `22.12+` dan browser. Buka terminal di direktori proyek dan ikuti langkah berikut.

```bash
npm ci
npm run dev
```

Di PowerShell, gunakan `npm.cmd ci` dan `npm.cmd run dev` jika kebijakan eksekusi memblokir `npm.ps1`.

Buka `http://127.0.0.1:5173` atau alamat yang muncul di terminal. Di **Katalog lagu**, pilih jumlah lagu dan salah satu algoritma. Di **Pengujian**, klik **Jalankan pengujian** untuk membandingkan keduanya, lalu pilih skenario untuk melihat grafik. Hasil bisa diunduh sebagai CSV atau gambar.

Jalankan `npm test` untuk memeriksa pengurutan dan benchmark. `npm run build` menyiapkan hasil build di `dist/`.

```text
README.md       Laporan proyek
index.html      Halaman aplikasi
src/            Kode sumber aplikasi
public/data/    Sampel dataset untuk penggunaan lokal
screenshots/    Screenshot aplikasi dan gambar grafik pengujian
```

## Screenshot aplikasi

![Katalog setelah 256 lagu diurutkan berdasarkan artis dengan Merge Sort](screenshots/katalog.png)

Di katalog, daftar lagu sudah berurutan A–Z. Panel pengaturan memilih Merge Sort dan panel hasil mencatat waktu serta jumlah perbandingan untuk 256 lagu.

![Halaman pengujian dengan garis waktu Shell Sort dan Merge Sort](screenshots/pengujian.png)

## Metode pengujian dan grafik running time

`n` adalah jumlah lagu yang diurutkan dalam satu percobaan. Pengujian memakai enam ukuran, yaitu **100, 128, 256, 512, 768, dan 1.000 lagu**. Benchmark memilih artis berbeda menurut pembanding agar skenario Merge Sort dengan elemen yang saling berselang-seling bisa dibentuk dengan jelas. Setiap ukuran menggunakan subset dari sampel teracak yang sama.

| Skenario | Cara menyiapkan data |
| --- | --- |
| *Best case* | Susun sampel secara alfabetis sebelum menjalankan strategi yang diukur. Pada Merge Sort standar, dua bagian yang sudah berurutan dapat mengurangi perbandingan saat penggabungan |
| *Average case* | Acak susunan sampel asli beberapa kali dengan benih pengacakan yang dicatat. Pakai susunan awal yang sama untuk kedua algoritma pada setiap ulangan |
| *Worst case* | Shell Sort memakai kandidat dengan jumlah perbandingan terbesar dari 32 susunan. Kandidatnya meliputi pola paritas, urutan terbalik, 15 susunan uji rata-rata, dan 15 susunan acak tambahan. Hasilnya adalah kasus terberat di antara kandidat yang dicoba. Merge Sort memakai susunan berselang-seling yang memaksimalkan jumlah perbandingan. Kedua strategi memakai lagu yang sama dengan permutasi berbeda |

Setelah pemanasan, Web Worker mengukur setiap ukuran dan skenario selama 15 putaran dengan `performance.now()`. Setiap putaran mengukur delapan pengurutan dari salinan yang sudah disiapkan. Strategi yang berjalan lebih dulu diganti bergantian. Grafik menampilkan median waktu per pengurutan dalam milidetik. Validasi hasil, hitung perbandingan, dan gambar grafik dilakukan di luar waktu ukur.

Katalog mencatat waktu dari satu kali klik. Di Pengujian, **Uji ulang** memakai sampel dan susunan awal yang sama untuk setiap skenario. Jumlah perbandingan tetap konsisten pada browser yang sama. Waktu bisa berubah karena beban perangkat, optimasi JavaScript, dan resolusi timer.

Sumbu X menunjukkan jumlah lagu dan sumbu Y menunjukkan median waktu eksekusi. Grafik berasal dari pengukuran lokal dan bisa dihasilkan kembali melalui halaman **Pengujian**. [CSV pengukuran](screenshots/hasil-pengujian-aka.csv)

![Grafik waktu Shell Sort dan Merge Sort untuk skenario terbaik](screenshots/grafik-best.png)
![Grafik waktu Shell Sort dan Merge Sort untuk skenario rata-rata](screenshots/grafik-average.png)
![Grafik waktu Shell Sort dan Merge Sort untuk skenario terburuk](screenshots/grafik-worst.png)

## Kompleksitas algoritma

Perkiraan di bawah memakai satu perbandingan nama artis dan satu pemindahan referensi lagu sebagai operasi berbiaya tetap. Biaya pembandingan string aktual tetap dapat memengaruhi waktu eksperimen.

| Algoritma | Waktu terbaik | Waktu rata-rata | Waktu terburuk | Ruang tambahan algoritma |
| --- | --- | --- | --- | --- |
| Shell Sort iteratif dengan gap separuh | `Θ(n log n)` | Dianalisis dari distribusi input dan hasil uji. Batas atas `O(n²)` mengikuti batas terburuk | `O(n²)`, dan batas ini tercapai pada keluarga input tertentu | `Θ(1)` untuk inti pengurutan *in-place* |
| Merge Sort rekursif standar | `Θ(n log n)` | `Θ(n log n)` | `Θ(n log n)` | `Θ(n)` untuk buffer, ditambah stack `Θ(log n)` |

Pada Shell Sort ada `Θ(log n)` putaran. Untuk data yang sudah terurut, tiap putaran tetap memeriksa `n − gap` posisi dengan sedikit perpindahan, sehingga waktunya `Θ(n log n)`. Pada ukuran pangkat dua, semua jarak sebelum `1` bernilai genap. Susunan yang menjaga masing-masing kelompok indeks genap dan ganjil tetap terurut tetapi menyimpan banyak inversi di antara kelompok tersebut dapat membuat putaran terakhir membutuhkan kerja kuadratik. [Jiang, Li, dan Vitányi, *Average-Case Complexity of Shellsort*](https://ir.cwi.nl/pub/1906/1906D.pdf)

Pada Merge Sort, untuk `n` pangkat dua, rekurensinya `T(1) = Θ(1)` dan `T(n) = 2T(n/2) + Θ(n)`. Penggabungan dan penyalinan hasil memproses total `Θ(n)` elemen per tingkat. Ada `Θ(log n)` tingkat sehingga waktu totalnya `Θ(n log n)`. Implementasi selalu melakukan penggabungan, termasuk ketika masukan sudah alfabetis.

## Analisis perbandingan dan mini ADR

Pengukuran dilakukan pada **11 Desember 2026 pukul 02.22 WIB** di Chrome 158 *headless*, Windows 11, dan Intel Core Ultra 9 285H menggunakan build produksi yang dijalankan secara lokal.

| Ukuran dan skenario | Shell Sort | Merge Sort |
| --- | ---: | ---: |
| 100 lagu, rata-rata | 0,150 ms | 0,088 ms |
| 512 lagu, terburuk | 5,125 ms | 0,638 ms |
| 1.000 lagu, terbaik | 1,213 ms | 0,775 ms |
| 1.000 lagu, rata-rata | 2,363 ms | 1,438 ms |
| 1.000 lagu, terburuk | 2,863 ms | 1,663 ms |

Pada skenario rata-rata, waktu Merge Sort naik sekitar 16,4 kali dari 100 ke 1.000 lagu. Fungsi `n log n` naik 15 kali pada rentang yang sama, sehingga hasil uji sejalan dengan prediksi pertumbuhan teori. Shell Sort rata-rata membutuhkan 16.577 perbandingan pada 768 lagu dan 15.114 pada 1.000 lagu. Jumlah dan nilai *gap* berubah antarukuran dan memengaruhi jumlah pergeseran. Pada input terberat yang diuji untuk 512 lagu, Shell Sort melakukan 36.992 perbandingan dan Merge Sort melakukan 4.097 perbandingan pada konstruksi input terberatnya sendiri.

Merge Sort mencatat median lebih rendah pada seluruh kombinasi di pengukuran ini. Hasil dipengaruhi lingkungan browser, resolusi timer, biaya `Intl.Collator`, dan susunan lagu. Enam titik pengukuran menunjukkan perilaku pada sampel ini, sedangkan kelas asimtotik diturunkan dari analisis kode. [CSV pengukuran](screenshots/hasil-pengujian-aka.csv)

### Mini ADR untuk katalog yang bertambah

Merge Sort dipilih untuk katalog yang bertambah besar selama memori untuk buffer tersedia. Pada pengujian ini, median waktunya lebih rendah dan implementasinya mempunyai batas `Θ(n log n)`. Shell Sort tetap layak dipertimbangkan ketika ruang tambahan terbatas karena pengurutan intinya memakai `Θ(1)` ruang. Untuk pola `gap` yang dipakai proyek ini, masukan tertentu bisa membuat waktu Shell Sort tumbuh kuadratik.

## Bantuan dalam pengerjaan

AI digunakan untuk membantu penulisan kode awal, penyempurnaan tampilan, pengujian lokal, dan penyuntingan README.

## Referensi

- Maharshi Pandya. [*Spotify Tracks Dataset*](https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset).
- Tao Jiang, Ming Li, dan Paul Vitányi. [*Average-Case Complexity of Shellsort*](https://ir.cwi.nl/pub/1906/1906D.pdf).
- Panduan desain Unslop oleh Damir Sokolovsky, CC BY 4.0. [Unslop](https://heydamir.design/unslop)
