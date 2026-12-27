const ukuranUji = [100, 128, 256, 512, 768, 1000];
const jumlahPutaran = 5;
const jumlahSalinan = 10;

// Katalog dan pengujian menerima fungsi pengurutan dengan cara yang sama.
// Salinan dibuat sebelum timer karena Shell Sort mengubah array masukan.
function ukurPengurutan(algoritma, masukan, banyakSalinan = 1) {
  const salinan = new Array(banyakSalinan);
  for (let nomor = 0; nomor < banyakSalinan; nomor++) {
    salinan[nomor] = masukan.slice();
  }

  let hasil;
  jumlahPerbandingan = 0;
  const mulai = performance.now();
  for (let nomor = 0; nomor < banyakSalinan; nomor++) {
    hasil = algoritma(salinan[nomor]);
  }
  const selesai = performance.now();

  return {
    lagu: hasil,
    waktu: (selesai - mulai) / banyakSalinan,
    perbandingan: jumlahPerbandingan / banyakSalinan
  };
}

function acakLagu(daftar) {
  const salinan = daftar.slice();
  for (let indeks = salinan.length - 1; indeks > 0; indeks--) {
    const pilihan = Math.floor(Math.random() * (indeks + 1));
    const sementara = salinan[indeks];
    salinan[indeks] = salinan[pilihan];
    salinan[pilihan] = sementara;
  }
  return salinan;
}

// Satu lagu per artis agar peringkat tiap artis berbeda pada uji terburuk.
function pilihSampel() {
  const terurut = mergeSort(dataLagu);
  const unik = [terurut[0]];
  for (let indeks = 1; indeks < terurut.length; indeks++) {
    if (bandingkanArtis(terurut[indeks - 1], terurut[indeks]) !== 0) {
      unik.push(terurut[indeks]);
    }
  }
  return acakLagu(unik);
}

// Bagi menurut indeks ganjil dan genap agar kedua sisi berselang-seling
// saat digabung. Bagian kiri lebih pendek saat jumlah lagu ganjil.
function susunTerburukMerge(terurut) {
  if (terurut.length <= 1) {
    return terurut;
  }

  const kiri = [];
  const kanan = [];
  for (let indeks = 0; indeks < terurut.length; indeks++) {
    if (indeks % 2 === 1) {
      kiri.push(terurut[indeks]);
    } else {
      kanan.push(terurut[indeks]);
    }
  }
  return susunTerburukMerge(kiri).concat(susunTerburukMerge(kanan));
}

// Untuk Shell Sort, ambil kandidat dengan perbandingan terbanyak.
// Ini pendekatan empiris karena tingkat kesulitan bergantung pada jarak.
function pilihTerberatShell(terurut, susunanAcak) {
  const selangSeling = [];
  const tengah = terurut.length / 2; // Semua ukuran uji genap.
  for (let indeks = 0; indeks < tengah; indeks++) {
    selangSeling.push(terurut[tengah + indeks]);
    selangSeling.push(terurut[indeks]);
  }

  const terbalik = terurut.slice().reverse();
  const kandidat = [selangSeling, terbalik].concat(susunanAcak);
  let terbanyak = -1;
  let terberat;
  for (let indeks = 0; indeks < kandidat.length; indeks++) {
    const daftar = kandidat[indeks];
    jumlahPerbandingan = 0;
    shellSort(daftar.slice());
    if (jumlahPerbandingan > terbanyak) {
      terbanyak = jumlahPerbandingan;
      terberat = daftar;
    }
  }
  return terberat;
}

// Siapkan satu kali agar pengujian berikutnya memakai masukan yang sama.
function siapkanPengujian() {
  const sampel = pilihSampel();
  const kumpulan = new Array(ukuranUji.length);
  for (let indeks = 0; indeks < ukuranUji.length; indeks++) {
    const ukuran = ukuranUji[indeks];
    const terurut = mergeSort(sampel.slice(0, ukuran));
    const acak = new Array(jumlahPutaran);
    for (let putaran = 0; putaran < jumlahPutaran; putaran++) {
      acak[putaran] = acakLagu(terurut);
    }
    kumpulan[indeks] = {
      ukuran: ukuran,
      terurut: terurut,
      acak: acak,
      terberatShell: pilihTerberatShell(terurut, acak),
      terburukMerge: susunTerburukMerge(terurut)
    };
  }
  return kumpulan;
}

function ujiUkuran(data, skenario) {
  let waktuShell = 0;
  let waktuMerge = 0;
  let perbandinganShell = 0;
  let perbandinganMerge = 0;

  for (let putaran = 0; putaran < jumlahPutaran; putaran++) {
    let masukanShell = data.terurut;
    let masukanMerge = data.terurut;
    if (skenario === "rata") {
      masukanShell = data.acak[putaran];
      masukanMerge = data.acak[putaran];
    } else if (skenario === "terburuk") {
      masukanShell = data.terberatShell;
      masukanMerge = data.terburukMerge;
    }

    const shell = ukurPengurutan(shellSort, masukanShell, jumlahSalinan);
    const merge = ukurPengurutan(mergeSort, masukanMerge, jumlahSalinan);
    waktuShell += shell.waktu;
    waktuMerge += merge.waktu;
    perbandinganShell += shell.perbandingan;
    perbandinganMerge += merge.perbandingan;
  }

  return {
    ukuran: data.ukuran,
    waktuShell: waktuShell / jumlahPutaran,
    waktuMerge: waktuMerge / jumlahPutaran,
    perbandinganShell: perbandinganShell / jumlahPutaran,
    perbandinganMerge: perbandinganMerge / jumlahPutaran
  };
}
