const pilihanSkenario = document.getElementById("skenario");
const panelUji = document.getElementById("hasil-uji");
const statusUji = document.getElementById("status");
const tombolUrut = document.querySelector("#pengaturan button");
let dataUji;
let jadwalUji;
const kanvas = document.getElementById("grafik");
let hasilTerakhir = [];

const keterangan = {
  terbaik: "Kedua algoritma menerima lagu yang sudah terurut dari A sampai Z.",
  rata: "Kedua algoritma menerima urutan acak yang sama pada setiap putaran.",
  terburuk: "Shell Sort memakai susunan dengan perbandingan terbanyak dari 7 kandidat. Merge Sort memakai susunan selang-seling. Urutan awal keduanya berbeda."
};

function angka(nilai) {
  return nilai.toLocaleString("id-ID", { maximumFractionDigits: 3 });
}

function gambarGaris(konteks, titik, warna) {
  konteks.strokeStyle = warna;
  konteks.fillStyle = warna;
  konteks.lineWidth = 2;

  konteks.beginPath();
  konteks.moveTo(titik[0].x, titik[0].y);
  for (let indeks = 1; indeks < titik.length; indeks++) {
    const posisi = titik[indeks];
    konteks.lineTo(posisi.x, posisi.y);
  }
  konteks.stroke();

  for (let indeks = 0; indeks < titik.length; indeks++) {
    const posisi = titik[indeks];
    konteks.beginPath();
    konteks.arc(posisi.x, posisi.y, 3, 0, 2 * Math.PI);
    konteks.fill();
  }
}

function gambarGrafik() {
  if (hasilTerakhir.length === 0) {
    return;
  }

  const lebar = kanvas.clientWidth;
  const tinggi = kanvas.clientHeight;
  const kepadatan = window.devicePixelRatio || 1;
  kanvas.width = Math.round(lebar * kepadatan);
  kanvas.height = Math.round(tinggi * kepadatan);

  const konteks = kanvas.getContext("2d");
  konteks.scale(kepadatan, kepadatan);
  const gaya = getComputedStyle(kanvas);
  konteks.font = "12px " + gaya.fontFamily;
  konteks.textBaseline = "middle";

  let maksimum = 0;
  for (let indeks = 0; indeks < hasilTerakhir.length; indeks++) {
    const hasil = hasilTerakhir[indeks];
    maksimum = Math.max(maksimum, hasil.waktuShell, hasil.waktuMerge);
  }

  // Atur batas sumbu waktu agar memuat kedua hasil pengujian.
  const langkah = Math.max(0.01, Math.ceil(maksimum / 4 * 100) / 100);
  const batasWaktu = langkah * 4;
  const batasJumlah = hasilTerakhir[hasilTerakhir.length - 1].ukuran;
  const kiri = 47;
  const kanan = lebar - 20;
  const atas = 14;
  const bawah = tinggi - 30;

  function posisiTitik(jumlah, waktu) {
    return {
      x: kiri + jumlah / batasJumlah * (kanan - kiri),
      y: bawah - waktu / batasWaktu * (bawah - atas)
    };
  }

  konteks.strokeStyle = gaya.getPropertyValue("--garis").trim();
  konteks.fillStyle = gaya.getPropertyValue("--redup").trim();
  konteks.textAlign = "right";
  for (let tingkat = 0; tingkat <= 4; tingkat++) {
    const waktu = tingkat * langkah;
    const posisi = posisiTitik(0, waktu);
    konteks.beginPath();
    konteks.moveTo(kiri, posisi.y);
    konteks.lineTo(kanan, posisi.y);
    konteks.stroke();
    konteks.fillText(angka(waktu), kiri - 8, posisi.y);
  }

  konteks.textAlign = "center";
  for (let jumlah = 0; jumlah <= batasJumlah; jumlah += 200) {
    konteks.fillText(angka(jumlah), posisiTitik(jumlah, 0).x, bawah + 16);
  }

  const titikShell = new Array(hasilTerakhir.length);
  const titikMerge = new Array(hasilTerakhir.length);
  for (let indeks = 0; indeks < hasilTerakhir.length; indeks++) {
    const hasil = hasilTerakhir[indeks];
    titikShell[indeks] = posisiTitik(hasil.ukuran, hasil.waktuShell);
    titikMerge[indeks] = posisiTitik(hasil.ukuran, hasil.waktuMerge);
  }
  gambarGaris(konteks, titikShell, gaya.getPropertyValue("--hijau").trim());
  gambarGaris(konteks, titikMerge, gaya.getPropertyValue("--biru").trim());
}

function tampilkanGrafik(hasilUji) {
  hasilTerakhir = hasilUji;
  gambarGrafik();

  const rincian = document.getElementById("rincian");
  rincian.replaceChildren();
  for (let indeks = 0; indeks < hasilUji.length; indeks++) {
    const hasil = hasilUji[indeks];
    const baris = rincian.insertRow();
    tulisSel(baris, angka(hasil.ukuran));
    tulisSel(baris, angka(hasil.waktuShell));
    tulisSel(baris, angka(hasil.perbandinganShell));
    tulisSel(baris, angka(hasil.waktuMerge));
    tulisSel(baris, angka(hasil.perbandinganMerge));
  }
}

function kosongkanPengujian() {
  clearTimeout(jadwalUji);
  panelUji.hidden = true;
  hasilTerakhir = [];
  document.getElementById("rincian").replaceChildren();
  statusUji.textContent = "";
  tombolUrut.disabled = false;
  pilihanSkenario.disabled = false;
}

function jalankanPengujian() {
  const skenario = pilihanSkenario.value;
  tombolUrut.disabled = true;
  pilihanSkenario.disabled = true;
  statusUji.textContent = "Mengukur waktu…";
  document.getElementById("keterangan").textContent = keterangan[skenario];

  // Beri browser kesempatan menampilkan status sebelum pengukuran.
  jadwalUji = setTimeout(function () {
    try {
      // Gunakan sampel yang sama untuk semua pengujian selama halaman terbuka.
      if (!dataUji) {
        dataUji = siapkanPengujian();
      }
      const hasilUji = new Array(dataUji.length);
      for (let indeks = 0; indeks < dataUji.length; indeks++) {
        hasilUji[indeks] = ujiUkuran(dataUji[indeks], skenario);
      }
      panelUji.hidden = false;
      panelUji.scrollTop = 0;
      tampilkanGrafik(hasilUji);
      statusUji.textContent = "";
    } catch (kesalahan) {
      panelUji.hidden = true;
      statusUji.textContent = "Pengujian gagal. Klik Urutkan A–Z untuk mencoba lagi.";
      console.error(kesalahan);
    } finally {
      tombolUrut.disabled = false;
      pilihanSkenario.disabled = false;
    }
  }, 30);
}

document.fonts.ready.then(gambarGrafik);
new ResizeObserver(gambarGrafik).observe(kanvas);
pilihanSkenario.onchange = jalankanPengujian;
