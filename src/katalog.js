const pilihanJumlah = document.getElementById("jumlah");
const pengaturan = document.getElementById("pengaturan");
const areaDaftar = document.getElementById("daftar-lagu");

function tulisSel(baris, isi) {
  const sel = baris.insertCell();
  sel.textContent = isi;
  sel.title = isi;
  return sel;
}

function formatDurasi(milidetik) {
  const totalDetik = Math.floor(milidetik / 1000);
  const menit = Math.floor(totalDetik / 60);
  const detik = totalDetik % 60;
  return menit + ":" + String(detik).padStart(2, "0");
}

function tampilkanLagu(daftarLagu) {
  const tabel = document.getElementById("baris-lagu");
  const kumpulanBaris = document.createDocumentFragment();

  for (let indeks = 0; indeks < daftarLagu.length; indeks++) {
    const lagu = daftarLagu[indeks];
    const baris = document.createElement("tr");
    tulisSel(baris, indeks + 1);
    const judul = tulisSel(baris, lagu.judul);
    judul.style.setProperty("--rona", (lagu.durasi * 7) % 360);
    tulisSel(baris, lagu.artis.replaceAll(";", " / "));
    tulisSel(baris, lagu.album);
    tulisSel(baris, formatDurasi(lagu.durasi));
    kumpulanBaris.append(baris);
  }

  tabel.replaceChildren(kumpulanBaris);
  areaDaftar.scrollTop = 0;
}

function tampilkanUrutanAwal() {
  kosongkanPengujian();
  const sampel = dataLagu.slice(0, Number(pilihanJumlah.value));
  document.getElementById("hasil-urut").hidden = true;
  document.getElementById("kolom-artis").textContent = "Artis";
  tampilkanLagu(sampel);
}

function urutkanKatalog() {
  const strategi = { shell: shellSort, merge: mergeSort };
  const pilihan = pengaturan.elements.algoritma.value;
  const algoritma = strategi[pilihan];

  // Setiap klik dimulai dari sampel asli, termasuk setelah berganti algoritma.
  const sampel = dataLagu.slice(0, Number(pilihanJumlah.value));
  const hasil = ukurPengurutan(algoritma, sampel);
  tampilkanLagu(hasil.lagu);

  const nama = pilihan === "shell" ? "Shell Sort" : "Merge Sort";
  const waktu = hasil.waktu.toLocaleString("id-ID", { maximumFractionDigits: 3 });
  const durasi = hasil.waktu === 0 ? "di bawah resolusi timer" : waktu + " ms";
  document.getElementById("hasil-urut").hidden = false;
  document.getElementById("kolom-artis").textContent = "Artis ↑";
  document.getElementById("ringkasan").textContent =
    `${nama} · ${durasi} · ${hasil.perbandingan} perbandingan`;
}

// Enam lagu untuk latihan tracing, enam ukuran uji, atau seluruh katalog.
for (const ukuran of [6, ...ukuranUji, dataLagu.length]) {
  pilihanJumlah.add(new Option(ukuran.toLocaleString("id-ID"), ukuran));
}
pilihanJumlah.value = "100";
document.getElementById("jumlah-tersedia").textContent =
  dataLagu.length.toLocaleString("id-ID") + " lagu tersedia";

pengaturan.onchange = tampilkanUrutanAwal;
pengaturan.onsubmit = function (peristiwa) {
  peristiwa.preventDefault();
  urutkanKatalog();
  jalankanPengujian();
};
document.getElementById("pulihkan").onclick = tampilkanUrutanAwal;
tampilkanUrutanAwal();
