# Fitur Urutkan Lagu berdasarkan Nama artis

Buka **index.html** di browser. Jika memindahkan proyek, salin seluruh folder `AKA-Sederhana` agar browser tetap menemukan folder `src`. Semua data dan kode tersedia secara lokal.

## Latihan presentasi dengan 6 lagu

Pilih **6** di Jumlah lagu. Catat urutan awal dan coba urutkan di kertas. Pilih satu algoritma, klik **Urutkan A–Z**, lalu cocokkan hasil dan jumlah perbandingan. Ulangi dengan algoritma kedua. Setiap kali tombol diklik, program mengambil kembali sampel awal.

Untuk memudahkan penulisan, contoh ini menyingkat nama artis. Program membandingkan nama lengkap pada kolom `artis` dan memindahkan seluruh data lagu.

```text
Indeks   0         1     2           3      4      5
Awal     Scooter   Roy   Cigarettes  Fear   Coti   Rain
```

Buka [algoritma.js](src/algoritma.js). Setiap pemanggilan `bandingkanArtis` dihitung satu kali. Hasil negatif berarti artis pertama mendahului artis kedua. Nol berarti setara, sedangkan hasil positif berarti artis pertama berada setelah artis kedua. Pembanding mengabaikan perbedaan kapital dan aksen dasar.

### Shell Sort · 12 perbandingan

`jarak` dimulai dari pembulatan ke bawah 6 ÷ 2, yaitu 3. Simpan Fear dari indeks 3 sebagai `laguSisipan`. Bandingkan dengan Scooter di indeks 0. Geser Scooter ke indeks 3, lalu taruh Fear di indeks 0. Lanjutkan dari indeks 4.

| Jarak | Indeks | Lagu sisipan | Urutan setelah disisipkan | Perbandingan |
| --- | --- | --- | --- | ---: |
| 3 | 3 | Fear | Fear, Roy, Cigarettes, Scooter, Coti, Rain | 1 |
| 3 | 4 | Coti | Fear, Coti, Cigarettes, Scooter, Roy, Rain | 1 |
| 3 | 5 | Rain | Fear, Coti, Cigarettes, Scooter, Roy, Rain | 1 |
| 1 | 1 | Coti | Coti, Fear, Cigarettes, Scooter, Roy, Rain | 1 |
| 1 | 2 | Cigarettes | Cigarettes, Coti, Fear, Scooter, Roy, Rain | 2 |
| 1 | 3 | Scooter | Cigarettes, Coti, Fear, Scooter, Roy, Rain | 1 |
| 1 | 4 | Roy | Cigarettes, Coti, Fear, Roy, Scooter, Rain | 2 |
| 1 | 5 | Rain | Cigarettes, Coti, Fear, Rain, Roy, Scooter | 3 |

Setiap putaran membagi dua jarak dan membulatkannya ke bawah. Urutannya 3 → 1 → 0. Saat jarak mencapai 0, perulangan berhenti. Dengan pola jarak ini, waktu terbaik Θ(n log n), waktu terburuk Θ(n²), dan ruang tambahan Θ(1) di dalam fungsi.

### Merge Sort · 10 perbandingan

`tengah` membagi enam lagu menjadi dua bagian berisi tiga lagu. Setiap bagian berisi tiga lagu terbagi lagi menjadi satu dan dua lagu. Rekursi berhenti ketika panjang daftar paling banyak satu. Saat panggilan kembali, `gabungkan` melihat dua lagu terdepan yang belum diambil.

| Kiri | Kanan | Hasil gabungan | Perbandingan |
| --- | --- | --- | ---: |
| Roy | Cigarettes | Cigarettes, Roy | 1 |
| Scooter | Cigarettes, Roy | Cigarettes, Roy, Scooter | 2 |
| Coti | Rain | Coti, Rain | 1 |
| Fear | Coti, Rain | Coti, Fear, Rain | 2 |
| Cigarettes, Roy, Scooter | Coti, Fear, Rain | Cigarettes, Coti, Fear, Rain, Roy, Scooter | 4 |

Pada gabungan terakhir, ambil Cigarettes, Coti, Fear, lalu Rain. Bagian kanan habis. Salin Roy dan Scooter langsung dari kiri. Itu sebabnya enam lagu cukup digabung dengan empat perbandingan di langkah terakhir.

Ada sekitar log₂ n tingkat pembagian. Setiap tingkat memproses total n lagu, sehingga waktunya Θ(n log n). Ruang tambahan puncaknya Θ(n). Dua perulangan `for` menyalin lagu ke bagian kiri dan kanan. Saat menggabungkan, `indeksKiri` dan `indeksKanan` menunjuk lagu yang akan dibandingkan, sedangkan `indeksHasil` menunjuk tempat menulis lagu berikutnya.

## Membaca pengujian

[Katalog](src/katalog.js) memilih `shellSort` atau `mergeSort` dengan `if/else` dan mengirim fungsi terpilih ke `ukurPengurutan` (pola Strategy). [Pengujian](src/pengujian.js) menjalankan keduanya pada 100, 128, 256, 512, 768, dan 1.000 lagu. Fungsi `ukurPengurutan` menerima fungsi algoritma dan data. Salinan siap sebelum `performance.now()` dipanggil. Timer mencakup pengurutan dan hitungan perbandingan. [Grafik](src/grafik.js) menampilkan rata-rata dari 5 putaran × 10 salinan per ukuran. Grafik dan tabel muncul otomatis setelah katalog diurutkan. Mengganti skenario langsung memperbarui keduanya.

- **Terbaik** memakai nama artis yang sudah terurut A–Z.
- **Rata-rata** memakai lima susunan acak. Kedua algoritma mendapat urutan yang sama pada tiap putaran.
- **Terburuk** memakai susunan berbeda untuk tiap algoritma. Shell Sort mengambil jumlah perbandingan tertinggi dari tujuh kandidat, yaitu urutan selang-seling, terbalik, dan lima acakan. Ini perkiraan empiris. Merge Sort memakai susunan berselang-seling pada setiap pembagian agar perbandingan maksimal. Untuk membandingkan waktu pada masukan identik, gunakan dua skenario pertama.

Klik **Urutkan A–Z** lagi untuk mengulang pengujian dengan susunan yang sama selama halaman terbuka. Memuat ulang halaman membuat sampel uji acak baru. Waktu bisa berubah mengikuti beban perangkat. Enam lagu kadang selesai lebih cepat daripada ketelitian timer browser.

[Data lokal](src/data-lagu.js) memuat 2.400 lagu dari sampel proyek awal. Kolom `artists` disimpan sebagai `artis`. Katalog mempertahankan lagu dengan nama artis yang sama. Pengujian memilih satu lagu per nama artis agar tiap nama memiliki peringkat berbeda. [Spotify Tracks Dataset](https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset)
