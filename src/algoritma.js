// Nilai negatif berarti artis pertama lebih dulu, nol berarti setara.
const pembandingNama = new Intl.Collator("id", { sensitivity: "base" });
let jumlahPerbandingan = 0;

function bandingkanArtis(laguPertama, laguKedua) {
  jumlahPerbandingan++;
  return pembandingNama.compare(laguPertama.artis, laguKedua.artis);
}

// SHELL SORT — sisipkan lagu dengan jarak yang makin kecil.
function shellSort(daftarLagu) {
  let jarak = Math.floor(daftarLagu.length / 2);

  while (jarak > 0) {
    for (let indeks = jarak; indeks < daftarLagu.length; indeks++) {
      const laguSisipan = daftarLagu[indeks];
      let posisiSisip = indeks;

      // Geser lagu sebelumnya ke kanan selama artisnya lebih besar.
      while (posisiSisip >= jarak) {
        const posisiSebelum = posisiSisip - jarak;
        const laguSebelum = daftarLagu[posisiSebelum];

        if (bandingkanArtis(laguSebelum, laguSisipan) <= 0) {
          break;
        }

        daftarLagu[posisiSisip] = laguSebelum;
        posisiSisip = posisiSebelum;
      }

      daftarLagu[posisiSisip] = laguSisipan;
    }

    jarak = Math.floor(jarak / 2);
  }

  return daftarLagu;
}

// MERGE SORT — bagi daftar, urutkan kedua bagian, lalu gabungkan.
function mergeSort(daftarLagu) {
  // Basis rekursi. Daftar kosong atau satu lagu sudah terurut.
  if (daftarLagu.length <= 1) {
    return daftarLagu;
  }

  const tengah = Math.floor(daftarLagu.length / 2);
  const bagianKiri = daftarLagu.slice(0, tengah);
  const bagianKanan = daftarLagu.slice(tengah);

  const kiriTerurut = mergeSort(bagianKiri);
  const kananTerurut = mergeSort(bagianKanan);

  return gabungkan(kiriTerurut, kananTerurut);
}

function gabungkan(kiri, kanan) {
  const hasil = [];
  let indeksKiri = 0;
  let indeksKanan = 0;

  while (indeksKiri < kiri.length && indeksKanan < kanan.length) {
    const laguKiri = kiri[indeksKiri];
    const laguKanan = kanan[indeksKanan];

    // Saat nama artis setara, ambil dari kiri untuk menjaga urutan awal.
    if (bandingkanArtis(laguKiri, laguKanan) <= 0) {
      hasil.push(laguKiri);
      indeksKiri++;
    } else {
      hasil.push(laguKanan);
      indeksKanan++;
    }
  }

  // Setelah salah satu sisi habis, salin sisa lagu dari sisi lainnya.
  while (indeksKiri < kiri.length) {
    hasil.push(kiri[indeksKiri]);
    indeksKiri++;
  }

  while (indeksKanan < kanan.length) {
    hasil.push(kanan[indeksKanan]);
    indeksKanan++;
  }

  return hasil;
}
