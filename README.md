# Pengurutan Lagu Berdasarkan Nama Artis dengan Shell Sort dan Merge Sort

Tugas Besar Analisis Kompleksitas Algoritma (CAK2BAB2) · SE-49-01 · Topik 3

**Tahap rancangan.** Studi kasus, rancangan algoritma, dan metode pengujian sudah didokumentasikan. Instruksi menjalankan aplikasi, screenshot, grafik, dan hasil pengujian akan diperbarui setelah implementasi tersedia.

## Anggota kelompok

| Nama lengkap | NIM | Peran |
| --- | --- | --- |
| Fanan Agfian Mozart | 103022530026 | Ketua |
| Alvin Bagaskara | - | Anggota |

## Studi kasus

Daftar lagu pada aplikasi streaming dapat diurutkan secara alfabetis untuk membantu pengguna menemukan dan menjelajahi karya seorang artis. Proyek ini merancang satu fitur pengurutan katalog dengan dua pilihan algoritma. Kedua pilihan digunakan untuk membandingkan waktu eksekusi pada data lagu yang sama.

> Sebagai pengguna aplikasi musik, saya ingin mengurutkan daftar lagu berdasarkan nama artis, sehingga saya bisa menjelajahi katalog berdasarkan nama artis.

Data diambil dari **Spotify Tracks Dataset**. Kunci pengurutan adalah kolom `artists` secara alfabetis A–Z. Kolom pendukung seperti `album_name` tetap melekat pada lagu yang dipindahkan. Kedua algoritma menggunakan aturan pembanding nama artis yang sama, termasuk untuk kapitalisasi, aksen, beberapa nama dalam satu entri, dan nama yang setara menurut pembanding. [Spotify Tracks Dataset di Kaggle](https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset)

## Algoritma dan rancangan aplikasi

**Shell Sort iteratif** membandingkan dan menyisipkan lagu dalam kelompok indeks yang berjarak `gap`. Rancangan awal memakai urutan jarak `⌊n/2⌋`, `⌊n/4⌋`, dan seterusnya hingga `1`. Ketika `gap = 1`, putaran terakhir menuntaskan pengurutan alfabetis. Shell Sort cocok dijadikan pembanding karena dapat mengurutkan array lagu secara *in-place* dengan ruang tambahan konstan.

**Merge Sort rekursif** membagi daftar menjadi dua hingga ukuran bagian paling banyak satu. Setiap bagian diurutkan lewat pemanggilan rekursif. Hasil bagian kiri dan kanan kemudian digabung dengan membandingkan nama artis di posisi terdepan. Rancangan awal memakai satu buffer yang digunakan kembali dan memilih elemen kiri jika kedua nama setara agar urutan awal lagu dengan kunci sama dipertahankan. Merge Sort relevan untuk katalog besar karena waktu teoritisnya tumbuh `Θ(n log n)` pada versi pembagian seimbang yang selalu melakukan penggabungan.

Kedua algoritma akan diimplementasikan sendiri tanpa `Array.sort()`, `sorted()`, atau library pengurutan. Aplikasi memakai **Strategy Pattern** dengan rancangan kontrak `sort(tracks, compareArtists)` yang mengembalikan daftar terurut. Pengguna memilih strategi di antarmuka. Pemanggil memakai kontrak yang sama untuk menjalankan pilihan pengguna, menampilkan lagu yang terurut, serta menampilkan durasi tiap eksekusi dan jumlah perbandingan jika diukur.

## Menjalankan aplikasi secara lokal

Rancangan awal menggunakan HTML, CSS, dan JavaScript yang disajikan melalui server lokal. Setelah berkas aplikasi tersedia di `src/`, siapkan Python 3 dan peramban. Ambil kode dari repositori ini, buka terminal pada direktori repositori, lalu jalankan perintah berikut.

```bash
python -m http.server 8000 --directory src
```

Alamat lokal yang direncanakan adalah `http://localhost:8000`. Lokasi dataset, langkah impor, dan perintah yang sudah diuji akan dituliskan setelah aplikasi tersedia.

Berikut struktur repositori yang dituju sesuai panduan tugas.

```text
README.md       Laporan proyek
src/            Kode sumber aplikasi
screenshots/    Screenshot aplikasi dan gambar grafik pengujian
```

## Screenshot aplikasi

**Menunggu implementasi.** Screenshot akan disimpan di `screenshots/` dan ditampilkan di bagian ini. Gambar akan memperlihatkan pilihan algoritma, hasil pengurutan menurut `artists`, dan durasi yang ditampilkan aplikasi. Keterangan gambar akan menjelaskan data yang digunakan dan algoritma yang dipilih saat demonstrasi.

## Metode pengujian dan grafik running time

`n` adalah jumlah lagu yang diurutkan dalam satu percobaan. Rencana uji memakai enam ukuran dalam rentang yang ditetapkan, yaitu **100, 128, 256, 512, 768, dan 1.000 lagu**. Sampel diambil dari Spotify Tracks Dataset asli. Jika jumlah baris kurang untuk ukuran yang dibutuhkan, sampel dapat diperbesar dengan duplikasi atau bootstrap dari baris asli.

| Skenario | Cara menyiapkan data |
| --- | --- |
| *Best case* | Susun sampel secara alfabetis sebelum menjalankan strategi yang diukur. Pada Merge Sort standar, dua bagian yang sudah berurutan dapat mengurangi perbandingan saat penggabungan |
| *Average case* | Acak susunan sampel asli beberapa kali dengan benih pengacakan yang dicatat. Pakai susunan awal yang sama untuk kedua algoritma pada setiap ulangan |
| *Worst case* | Uji susunan berat yang sesuai dengan algoritma. Untuk Shell Sort dengan `n` pangkat dua, tempatkan paruh nama yang lebih besar secara terurut di indeks genap dan paruh yang lebih kecil secara terurut di indeks ganjil. Pola ini dapat menyisakan banyak inversi untuk `gap = 1`. Untuk Merge Sort, susun kunci agar kedua bagian banyak berselang-seling ketika digabung. Uji juga susunan terbalik pada kedua strategi sebagai skenario bersama. Catat apakah susunan benar-benar memenuhi konstruksi atau hanya mendekatinya karena ada nama artis yang sama |

Siapkan dan salin input sebelum pengukuran, lalu gunakan `performance.now()` tepat sebelum dan sesudah pemanggilan pengurutan. Pengambilan data, pembentukan skenario, pengecekan hasil, dan render antarmuka dikerjakan di luar waktu ukur. Ulangi pengukuran pada lingkungan yang sama dan catat median dalam milidetik. Validasi urutan alfabetis dan bahwa semua rekaman masukan tetap ada pada hasil. Jika jumlah perbandingan dicatat, hitung satu kali untuk tiap pemanggilan pembanding `artists`.

**Grafik menunggu hasil uji.** Grafik akan disematkan sebagai gambar dari `screenshots/`. Sumbu X menunjukkan jumlah lagu, sumbu Y menunjukkan median waktu eksekusi dalam milidetik, dan legenda menunjukkan kedua algoritma. Grafik diberi label skenario agar hasil dari input bersama dapat dibedakan dari uji kasus berat khusus tiap algoritma.

## Kompleksitas algoritma

Perkiraan di bawah memakai satu perbandingan nama artis dan satu pemindahan referensi lagu sebagai operasi berbiaya tetap. Biaya pembandingan string aktual tetap dapat memengaruhi waktu eksperimen.

| Algoritma | Waktu terbaik | Waktu rata-rata | Waktu terburuk | Ruang tambahan algoritma |
| --- | --- | --- | --- | --- |
| Shell Sort iteratif dengan gap separuh | `Θ(n log n)` | Dianalisis dari distribusi input dan hasil uji. Batas atas `O(n²)` mengikuti batas terburuk | `O(n²)`, dan batas ini tercapai pada keluarga input tertentu | `Θ(1)` untuk inti pengurutan *in-place* |
| Merge Sort rekursif standar | `Θ(n log n)` | `Θ(n log n)` | `Θ(n log n)` | `Θ(n)` untuk buffer, ditambah stack `Θ(log n)` |

Pada Shell Sort ada `Θ(log n)` putaran. Untuk data yang sudah terurut, tiap putaran tetap memeriksa `n − gap` posisi dengan sedikit perpindahan, sehingga waktunya `Θ(n log n)`. Pada ukuran pangkat dua, semua jarak sebelum `1` bernilai genap. Susunan yang menjaga masing-masing kelompok indeks genap dan ganjil tetap terurut tetapi menyimpan banyak inversi di antara kelompok tersebut dapat membuat putaran terakhir membutuhkan kerja kuadratik. [Jiang, Li, dan Vitányi, *Average-Case Complexity of Shellsort*](https://ir.cwi.nl/pub/1906/1906D.pdf)

Pada Merge Sort, untuk `n` pangkat dua, rekurensinya `T(1) = Θ(1)` dan `T(n) = 2T(n/2) + Θ(n)`. Penggabungan dan penyalinan hasil memproses total `Θ(n)` elemen per tingkat. Ada `Θ(log n)` tingkat sehingga waktu totalnya `Θ(n log n)`. Kerangka analisis ini mengikuti materi kuliah tentang rekurensi. Jika implementasi akhir mengubah gap, buffer, atau menambahkan jalan pintas untuk data yang sudah terurut, analisis akan disesuaikan dengan kode yang diuji.

## Analisis perbandingan dan mini ADR

**Perbandingan empiris menunggu pengujian.** Hasil akan dibahas dengan melihat perubahan median waktu saat `n` naik, selisih antaralgoritma pada susunan input yang sama, dan dampak urutan awal terhadap keduanya. Kurva Shell Sort akan dibandingkan dengan prediksi `O(n log n)` Merge Sort. Selisih dari prediksi pertumbuhan akan dibahas bersama biaya pembanding, overhead rekursi, dan batas rentang ukuran uji.

### Mini ADR — Pemilihan algoritma untuk katalog yang bertambah

| Aspek | Pertimbangan awal |
| --- | --- |
| Pertanyaan keputusan | Apakah Shell Sort layak dipakai saat katalog terus bertambah, dilihat dari waktu pengurutan dan ruang tambahan? |
| Opsi Shell Sort | Memakai ruang tambahan konstan pada inti pengurutan. Urutan gap separuh memiliki risiko waktu kuadratik pada input tertentu |
| Opsi Merge Sort | Memberi batas waktu `Θ(n log n)` pada rancangan standar. Membutuhkan buffer linear dan stack rekursif. Pemilihan elemen kiri saat kunci sama menjaga stabilitas |
| Rekomendasi sementara | Merge Sort menjadi kandidat awal untuk katalog besar ketika ruang linear tersedia. Shell Sort tetap layak dievaluasi untuk katalog kecil atau ketika penggunaan memori lebih penting |
| Bukti untuk keputusan akhir | Grafik kedua algoritma pada enam ukuran dan tiga skenario, hasil validasi, analisis kompleksitas, serta biaya buffer. Keputusan dicatat setelah bukti eksperimen tersedia |

## Referensi

- Maharshi Pandya. [*Spotify Tracks Dataset*](https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset).
- Tao Jiang, Ming Li, dan Paul Vitányi. [*Average-Case Complexity of Shellsort*](https://ir.cwi.nl/pub/1906/1906D.pdf).
