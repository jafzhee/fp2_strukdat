
const WARNA_RUAS = [
  "#0055ff",
  "#0ea5e9",
  "#ff785a",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#ec4899"
];

const NAMA_KATEGORI = {
  gerbang: "Gerbang & Taman",
  akademik: "Gedung & Akademik",
  fasilitas: "Fasilitas & Umum"
};

let peta;
let layerPetaDasar;
let layerSatelit;
let layerFallbackEsri;
let modeTampilanPeta = "peta";
let jumlahErrorTilePeta = 0;

let graphKampus;
let grupLayerRute;
let grupLayerBelajar;
let grupSorotanAwal;
let titikAwal = null;
let daftarTujuan = [];
let modeRute = "urutan";
let tabAktifSekarang = "rute";
let sedangBukaInfo = false;

let timerAnimasiBelajar = null;
let timerKendaraan = null;
let markerKendaraan = null;
const kamusMarker = {};

function cariLokasiById(idLokasi) {
  for (let i = 0; i < daftarLokasi.length; i++) {
    if (daftarLokasi[i].id === idLokasi) {
      return daftarLokasi[i];
    }
  }
  return null;
}

function ambilNamaKategori(idKategori) {
  return NAMA_KATEGORI[idKategori] || "Lokasi Kampus";
}

function formatJarak(meter) {
  return meter.toLocaleString("id-ID") + " m";
}

function inisialisasiPeta() {
  peta = L.map("peta", {
    zoomControl: false
  }).setView([PUSAT_ITS.lat, PUSAT_ITS.lng], PUSAT_ITS.zoom);

  layerPetaDasar = L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxNativeZoom: 19,
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors"
    }
  );

  layerSatelit = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      maxNativeZoom: 18,
      maxZoom: 19,
      attribution: "Tiles &copy; Esri &mdash; Esri, Maxar, Earthstar Geographics"
    }
  );

  layerFallbackEsri = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    {
      maxNativeZoom: 18,
      maxZoom: 19,
      attribution: "Tiles &copy; Esri &mdash; Source: Esri, TomTom, Garmin, OSM"
    }
  );

  layerPetaDasar.on("tileerror", function () {
    jumlahErrorTilePeta = jumlahErrorTilePeta + 1;
    if (jumlahErrorTilePeta >= 6 && modeTampilanPeta === "peta" && peta.hasLayer(layerPetaDasar)) {
      peta.removeLayer(layerPetaDasar);
      layerFallbackEsri.addTo(peta);
    }
  });

  layerPetaDasar.addTo(peta);
  perbaruiKelasGayaPeta();

  grupSorotanAwal = L.layerGroup().addTo(peta);
  grupLayerRute = L.layerGroup().addTo(peta);
  grupLayerBelajar = L.layerGroup().addTo(peta);
}

function perbaruiKelasGayaPeta() {
  const areaPeta = document.querySelector(".area-peta");
  if (!areaPeta) {
    return;
  }
  areaPeta.classList.remove("gaya-peta", "gaya-satelit");
  areaPeta.classList.add(modeTampilanPeta === "satelit" ? "gaya-satelit" : "gaya-peta");
}

function aturModeTampilanPeta(modeBaru) {
  if (modeBaru === modeTampilanPeta) {
    return;
  }
  modeTampilanPeta = modeBaru;

  if (modeBaru === "satelit") {
    if (peta.hasLayer(layerPetaDasar)) peta.removeLayer(layerPetaDasar);
    if (peta.hasLayer(layerFallbackEsri)) peta.removeLayer(layerFallbackEsri);
    layerSatelit.addTo(peta);
  } else {
    if (peta.hasLayer(layerSatelit)) peta.removeLayer(layerSatelit);
    if (jumlahErrorTilePeta >= 6) {
      layerFallbackEsri.addTo(peta);
    } else {
      layerPetaDasar.addTo(peta);
    }
  }

  perbaruiKelasGayaPeta();

  document.getElementById("btn-layer-peta").classList.toggle("aktif", modeBaru === "peta");
  document.getElementById("btn-layer-satelit").classList.toggle("aktif", modeBaru === "satelit");
}

function pasangInteraksiKontrolPeta() {
  document.getElementById("btn-layer-peta").addEventListener("click", function () {
    aturModeTampilanPeta("peta");
  });

  document.getElementById("btn-layer-satelit").addEventListener("click", function () {
    aturModeTampilanPeta("satelit");
  });

  document.getElementById("tombol-pusat-peta").addEventListener("click", function () {
    peta.setView([PUSAT_ITS.lat, PUSAT_ITS.lng], PUSAT_ITS.zoom);
  });

  document.getElementById("tombol-zoom-masuk").addEventListener("click", function () {
    peta.zoomIn();
  });

  document.getElementById("tombol-zoom-keluar").addEventListener("click", function () {
    peta.zoomOut();
  });
}

function gambarSemuaJalan() {
  for (let i = 0; i < daftarJalan.length; i++) {
    const lokasiAsal = cariLokasiById(daftarJalan[i][0]);
    const lokasiTujuan = cariLokasiById(daftarJalan[i][1]);

    if (lokasiAsal !== null && lokasiTujuan !== null) {
      L.polyline(
        [
          [lokasiAsal.lat, lokasiAsal.lng],
          [lokasiTujuan.lat, lokasiTujuan.lng]
        ],
        {
          color: "#94a3b8",
          weight: 2.5,
          opacity: 0.65,
          dashArray: "5, 6"
        }
      ).addTo(peta);
    }
  }
}

function buatIkonLingkaranBiasa() {
  return L.divIcon({
    className: "wadah-pin",
    html: '<div class="marker-lingkaran"></div>',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    tooltipAnchor: [0, -12]
  });
}

function buatIkonTitikAwal() {
  return L.divIcon({
    className: "wadah-pin",
    html: '<div class="pin-tetes"><span class="pin-isi">S</span></div>',
    iconSize: [28, 28],
    iconAnchor: [14, 33],
    tooltipAnchor: [0, -32]
  });
}

function buatIkonTujuan(nomorUrut) {
  return L.divIcon({
    className: "wadah-pin",
    html: '<div class="marker-tujuan">' + nomorUrut + '</div>',
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    tooltipAnchor: [0, -16]
  });
}

function ambilStatusLokasi(idLokasi) {
  if (titikAwal === idLokasi) {
    return { tipe: "awal", nomor: 0 };
  }
  for (let i = 0; i < daftarTujuan.length; i++) {
    if (daftarTujuan[i] === idLokasi) {
      return { tipe: "tujuan", nomor: i + 1 };
    }
  }
  return { tipe: "kosong", nomor: 0 };
}

function buatKontenPopupLokasi(lokasi) {
  const wadah = document.createElement("div");
  wadah.className = "kartu-popup-lokasi";

  const kepala = document.createElement("div");
  kepala.className = "kepala-popup-lokasi";

  const judul = document.createElement("div");
  judul.className = "judul-popup-lokasi";
  judul.textContent = lokasi.nama;
  kepala.appendChild(judul);
  wadah.appendChild(kepala);

  const banner = document.createElement("div");
  banner.className = "banner-popup-lokasi";

  const lencanaKat = document.createElement("span");
  lencanaKat.className = "lencana-kategori-popup";
  lencanaKat.textContent = ambilNamaKategori(lokasi.kategori);

  const koordinat = document.createElement("div");
  koordinat.className = "koordinat-popup";
  koordinat.textContent = lokasi.lat.toFixed(4) + ", " + lokasi.lng.toFixed(4);

  banner.appendChild(lencanaKat);
  banner.appendChild(koordinat);
  wadah.appendChild(banner);

  const badan = document.createElement("div");
  badan.className = "badan-popup-lokasi";

  const subjudul = document.createElement("div");
  subjudul.className = "subjudul-popup-lokasi";
  subjudul.textContent = "Kampus ITS Sukolilo, Surabaya";

  const deskripsi = document.createElement("p");
  deskripsi.className = "deskripsi-popup-lokasi";
  deskripsi.textContent = lokasi.deskripsi || "Titik simpul jaringan navigasi Kampus ITS.";

  const status = ambilStatusLokasi(lokasi.id);
  const tombolAksi = document.createElement("button");
  tombolAksi.type = "button";
  tombolAksi.className = "tombol-aksi-popup";

  if (status.tipe === "awal") {
    tombolAksi.classList.add("hapus");
    tombolAksi.textContent = "Hapus Titik Awal (S)";
  } else if (status.tipe === "tujuan") {
    tombolAksi.classList.add("hapus");
    tombolAksi.textContent = "Hapus dari Tujuan (#" + status.nomor + ")";
  } else if (titikAwal === null) {
    tombolAksi.textContent = "+ Jadikan Titik Awal (S)";
  } else {
    tombolAksi.textContent = "+ Tambah ke Rute";
  }

  tombolAksi.addEventListener("click", function () {
    tanganiKlikLokasi(lokasi.id);
    const marker = kamusMarker[lokasi.id];
    if (marker && marker.isPopupOpen()) {
      marker.setPopupContent(buatKontenPopupLokasi(lokasi));
    }
  });

  badan.appendChild(subjudul);
  badan.appendChild(deskripsi);
  badan.appendChild(tombolAksi);
  wadah.appendChild(badan);

  return wadah;
}

function bukaPopupLokasi(idLokasi) {
  const lokasi = cariLokasiById(idLokasi);
  const marker = kamusMarker[idLokasi];
  if (!lokasi || !marker) {
    return;
  }

  peta.panTo([lokasi.lat, lokasi.lng]);
  marker.setPopupContent(buatKontenPopupLokasi(lokasi));
  marker.openPopup();
}

function gambarSemuaMarker() {
  const ikonBiasa = buatIkonLingkaranBiasa();

  for (let i = 0; i < daftarLokasi.length; i++) {
    const lokasi = daftarLokasi[i];

    const marker = L.marker([lokasi.lat, lokasi.lng], {
      icon: ikonBiasa
    }).addTo(peta);

    marker.bindTooltip(lokasi.nama, {
      direction: "top"
    });

    marker.bindPopup(buatKontenPopupLokasi(lokasi), {
      closeButton: true,
      autoPanPadding: [24, 24]
    });

    kamusMarker[lokasi.id] = marker;

    marker.on("click", function () {
      marker.closePopup();
      tanganiKlikLokasi(lokasi.id);
    });

    marker.on("contextmenu", function (e) {
      L.DomEvent.preventDefault(e);
      bukaPopupLokasi(lokasi.id);
    });
  }
}

function hapusHasilRute() {
  hentikanAnimasiKendaraan();
  if (grupLayerRute) {
    grupLayerRute.clearLayers();
  }
  const kolomHasil = document.getElementById("kolom-hasil");
  kolomHasil.innerHTML = "";
  kolomHasil.classList.add("tersembunyi");
}

function tanganiKlikLokasi(idLokasi) {
  hentikanAnimasiBelajar();
  if (grupLayerBelajar) {
    grupLayerBelajar.clearLayers();
  }

  if (titikAwal === null) {
    titikAwal = idLokasi;
  } else if (idLokasi === titikAwal) {
    titikAwal = null;
  } else {
    let indeksDitemukan = -1;
    for (let i = 0; i < daftarTujuan.length; i++) {
      if (daftarTujuan[i] === idLokasi) {
        indeksDitemukan = i;
        break;
      }
    }

    if (indeksDitemukan !== -1) {
      daftarTujuan.splice(indeksDitemukan, 1);
    } else {
      daftarTujuan.push(idLokasi);
    }
  }

  hapusHasilRute();
  perbaruiSemuaMarker(null);
  perbaruiPanelPilihan();
}

function hapusTujuan(indeks) {
  daftarTujuan.splice(indeks, 1);
  hapusHasilRute();
  perbaruiSemuaMarker(null);
  perbaruiPanelPilihan();
}

function resetPilihan() {
  hentikanAnimasiBelajar();
  if (grupLayerBelajar) {
    grupLayerBelajar.clearLayers();
  }
  titikAwal = null;
  daftarTujuan = [];
  peta.closePopup();
  hapusHasilRute();
  perbaruiSemuaMarker(null);
  perbaruiPanelPilihan();
}

function perbaruiSemuaMarker(urutanRute) {
  const ikonBiasa = buatIkonLingkaranBiasa();
  const ikonAwal = buatIkonTitikAwal();

  let daftarNomorAktif = daftarTujuan;
  if (urutanRute !== null && urutanRute.length > 1) {
    daftarNomorAktif = [];
    for (let k = 1; k < urutanRute.length; k++) {
      daftarNomorAktif.push(urutanRute[k]);
    }
  }

  for (let i = 0; i < daftarLokasi.length; i++) {
    const id = daftarLokasi[i].id;
    const marker = kamusMarker[id];

    if (id === titikAwal) {
      marker.setIcon(ikonAwal);
    } else {
      let nomorTujuan = 0;
      for (let j = 0; j < daftarNomorAktif.length; j++) {
        if (daftarNomorAktif[j] === id) {
          nomorTujuan = j + 1;
          break;
        }
      }

      if (nomorTujuan > 0) {
        marker.setIcon(buatIkonTujuan(nomorTujuan));
      } else {
        marker.setIcon(ikonBiasa);
      }
    }
  }

  perbaruiSorotanTitikAwal();
}

function perbaruiSorotanTitikAwal() {
  if (!grupSorotanAwal) {
    return;
  }
  grupSorotanAwal.clearLayers();

  if (titikAwal === null) {
    return;
  }

  const lokasi = cariLokasiById(titikAwal);
  if (lokasi === null) {
    return;
  }

  L.circle([lokasi.lat, lokasi.lng], {
    radius: 90,
    color: "#0055ff",
    weight: 1.5,
    opacity: 0.35,
    fillColor: "#0055ff",
    fillOpacity: 0.10,
    interactive: false
  }).addTo(grupSorotanAwal);

  L.circle([lokasi.lat, lokasi.lng], {
    radius: 45,
    color: "#0055ff",
    weight: 1,
    opacity: 0.35,
    fillColor: "#0055ff",
    fillOpacity: 0.16,
    interactive: false
  }).addTo(grupSorotanAwal);
}

function perbaruiPanelPilihan() {
  const wadahAwal = document.getElementById("tampilan-titik-awal");
  wadahAwal.innerHTML = "";

  const barisAtasAwal = document.createElement("div");
  barisAtasAwal.className = "baris-atas-kartu-timeline";

  const labelAwal = document.createElement("span");
  labelAwal.className = "label-kartu-timeline";
  labelAwal.textContent = "Titik Awal";
  barisAtasAwal.appendChild(labelAwal);

  if (titikAwal !== null) {
    wadahAwal.classList.add("kartu-aktif");
    const tombolHapusAwal = document.createElement("button");
    tombolHapusAwal.type = "button";
    tombolHapusAwal.className = "tombol-hapus-tujuan";
    tombolHapusAwal.title = "Hapus titik awal";
    tombolHapusAwal.textContent = "×";
    tombolHapusAwal.addEventListener("click", function () {
      tanganiKlikLokasi(titikAwal);
    });
    barisAtasAwal.appendChild(tombolHapusAwal);
  } else {
    wadahAwal.classList.remove("kartu-aktif");
  }

  wadahAwal.appendChild(barisAtasAwal);

  const teksAwal = document.createElement("div");
  if (titikAwal === null) {
    teksAwal.className = "teks-redup";
    teksAwal.textContent = "Klik marker di peta";
  } else {
    const lokasiAwal = cariLokasiById(titikAwal);
    teksAwal.className = "teks-lokasi-terpilih";
    teksAwal.textContent = lokasiAwal.nama;
  }
  wadahAwal.appendChild(teksAwal);

  const infoAwalBelajar = document.getElementById("info-awal-belajar");
  if (infoAwalBelajar) {
    const idAwalBelajar = ambilTitikAwalBelajar();
    const lokasiBelajar = cariLokasiById(idAwalBelajar);
    infoAwalBelajar.textContent = lokasiBelajar ? lokasiBelajar.nama : "-";
  }

  const wadahTujuan = document.getElementById("daftar-tujuan");
  wadahTujuan.innerHTML = "";

  if (daftarTujuan.length === 0) {
    const langkahKosong = document.createElement("div");
    langkahKosong.className = "langkah-timeline";

    const nomorKosong = document.createElement("span");
    nomorKosong.className = "nomor-timeline nomor-kosong";
    nomorKosong.textContent = "1";

    const kartuKosong = document.createElement("div");
    kartuKosong.className = "kartu-timeline kartu-kosong";

    const petunjuk = document.createElement("div");
    petunjuk.className = "teks-petunjuk";
    petunjuk.textContent = "Belum ada tujuan dipilih. Klik marker kedua dan seterusnya di peta.";

    kartuKosong.appendChild(petunjuk);
    langkahKosong.appendChild(nomorKosong);
    langkahKosong.appendChild(kartuKosong);
    wadahTujuan.appendChild(langkahKosong);
  } else {
    for (let i = 0; i < daftarTujuan.length; i++) {
      const lokasiTujuan = cariLokasiById(daftarTujuan[i]);

      const langkah = document.createElement("div");
      langkah.className = "langkah-timeline";

      const nomor = document.createElement("span");
      nomor.className = "nomor-timeline lencana-oranye";
      nomor.textContent = i + 1;

      const kartu = document.createElement("div");
      kartu.className = "kartu-timeline kartu-aktif";

      const barisAtas = document.createElement("div");
      barisAtas.className = "baris-atas-kartu-timeline";

      const nama = document.createElement("span");
      nama.className = "nama-tujuan";
      nama.textContent = lokasiTujuan.nama;

      const tombolHapus = document.createElement("button");
      tombolHapus.type = "button";
      tombolHapus.className = "tombol-hapus-tujuan";
      tombolHapus.title = "Hapus tujuan";
      tombolHapus.textContent = "×";
      tombolHapus.addEventListener("click", function () {
        hapusTujuan(i);
      });

      barisAtas.appendChild(nama);
      barisAtas.appendChild(tombolHapus);
      kartu.appendChild(barisAtas);

      langkah.appendChild(nomor);
      langkah.appendChild(kartu);
      wadahTujuan.appendChild(langkah);
    }
  }
}

function cariTitikTengahGaris(koordinatJalur) {
  const indeksTengah = Math.floor((koordinatJalur.length - 1) / 2);
  const titikA = koordinatJalur[indeksTengah];
  const titikB = koordinatJalur[indeksTengah + 1];

  return [
    (titikA[0] + titikB[0]) / 2,
    (titikA[1] + titikB[1]) / 2
  ];
}

function kumpulkanTitikJalur(hasilRute) {
  const titikJalur = [];

  for (let i = 0; i < hasilRute.ruas.length; i++) {
    const jalur = hasilRute.ruas[i].jalur;
    const mulaiDari = i > 0 ? 1 : 0;

    for (let j = mulaiDari; j < jalur.length; j++) {
      const lokasi = cariLokasiById(jalur[j]);
      if (lokasi !== null) {
        titikJalur.push([lokasi.lat, lokasi.lng]);
      }
    }
  }

  return titikJalur;
}

function gambarRuteDiPeta(hasilRute) {
  grupLayerRute.clearLayers();

  const daftarGaris = [];
  const semuaKoordinatRute = [];

  for (let i = 0; i < hasilRute.ruas.length; i++) {
    const ruas = hasilRute.ruas[i];
    const koordinat = [];

    for (let j = 0; j < ruas.jalur.length; j++) {
      const lokasi = cariLokasiById(ruas.jalur[j]);
      if (lokasi !== null) {
        const titik = [lokasi.lat, lokasi.lng];
        koordinat.push(titik);
        semuaKoordinatRute.push(titik);
      }
    }

    const lebarWarna = Math.min(14, 5 + (hasilRute.ruas.length - 1 - i) * 2);
    const warna = WARNA_RUAS[i % WARNA_RUAS.length];

    daftarGaris.push({
      koordinat: koordinat,
      lebar: lebarWarna,
      warna: warna,
      jarak: ruas.jarak
    });
  }

  for (let i = 0; i < daftarGaris.length; i++) {
    L.polyline(daftarGaris[i].koordinat, {
      color: "#ffffff",
      weight: daftarGaris[i].lebar + 4,
      opacity: 0.95,
      lineCap: "round",
      lineJoin: "round"
    }).addTo(grupLayerRute);
  }

  for (let i = 0; i < daftarGaris.length; i++) {
    const dataGaris = daftarGaris[i];

    L.polyline(dataGaris.koordinat, {
      color: dataGaris.warna,
      weight: dataGaris.lebar,
      opacity: 0.92,
      lineCap: "round",
      lineJoin: "round"
    }).addTo(grupLayerRute);

    if (dataGaris.koordinat.length >= 2) {
      const titikTengah = cariTitikTengahGaris(dataGaris.koordinat);
      L.tooltip({
        permanent: true,
        direction: "center",
        className: "lencana-jarak-peta"
      })
        .setLatLng(titikTengah)
        .setContent(formatJarak(dataGaris.jarak))
        .addTo(grupLayerRute);
    }
  }

  if (semuaKoordinatRute.length > 0) {
    peta.fitBounds(semuaKoordinatRute, { padding: [45, 45] });
  }
}

function gambarPerbandinganDiPeta(hasilUrutan, hasilOtomatis) {
  grupLayerRute.clearLayers();

  const jalurUrutan = kumpulkanTitikJalur(hasilUrutan);
  const jalurOtomatis = kumpulkanTitikJalur(hasilOtomatis);
  const semuaKoordinat = jalurUrutan.concat(jalurOtomatis);

  if (jalurUrutan.length >= 2) {
    L.polyline(jalurUrutan, {
      color: "#ffffff",
      weight: 12,
      opacity: 0.95,
      lineCap: "round",
      lineJoin: "round"
    }).addTo(grupLayerRute);
  }

  if (jalurOtomatis.length >= 2) {
    L.polyline(jalurOtomatis, {
      color: "#ffffff",
      weight: 8,
      opacity: 0.95,
      lineCap: "round",
      lineJoin: "round"
    }).addTo(grupLayerRute);
  }

  if (jalurUrutan.length >= 2) {
    L.polyline(jalurUrutan, {
      color: "#0055ff",
      weight: 7,
      opacity: 0.9,
      lineCap: "round",
      lineJoin: "round"
    }).addTo(grupLayerRute);
  }

  if (jalurOtomatis.length >= 2) {
    L.polyline(jalurOtomatis, {
      color: "#ff785a",
      weight: 4.5,
      opacity: 0.95,
      dashArray: "8, 7",
      lineCap: "round",
      lineJoin: "round"
    }).addTo(grupLayerRute);
  }

  if (semuaKoordinat.length > 0) {
    peta.fitBounds(semuaKoordinat, { padding: [45, 45] });
  }
}

function tambahKartuPerRuas(wadah, hasilRute, awalanLabel) {
  for (let i = 0; i < hasilRute.ruas.length; i++) {
    const ruas = hasilRute.ruas[i];
    const warna = WARNA_RUAS[i % WARNA_RUAS.length];
    const lokasiDari = cariLokasiById(ruas.dari);
    const lokasiKe = cariLokasiById(ruas.ke);

    const kartuRuas = document.createElement("div");
    kartuRuas.className = "kartu-hasil kartu-ruas";
    kartuRuas.style.borderLeftColor = warna;

    const atas = document.createElement("div");
    atas.className = "atas-kartu-ruas";

    const badgeRuas = document.createElement("span");
    badgeRuas.className = "badge-ruas";
    badgeRuas.style.backgroundColor = warna;
    badgeRuas.textContent = (awalanLabel ? awalanLabel + " · " : "") + "Ruas " + (i + 1);

    atas.appendChild(badgeRuas);
    kartuRuas.appendChild(atas);

    const judulRuas = document.createElement("div");
    judulRuas.className = "judul-ruas";
    judulRuas.textContent = lokasiDari.nama + " → " + lokasiKe.nama;
    kartuRuas.appendChild(judulRuas);

    const namaJalur = [];
    const koordinatRuas = [];
    for (let j = 0; j < ruas.jalur.length; j++) {
      const node = cariLokasiById(ruas.jalur[j]);
      if (node !== null) {
        namaJalur.push(node.nama);
        koordinatRuas.push([node.lat, node.lng]);
      }
    }

    const barisJalur = document.createElement("div");
    barisJalur.className = "jalur-ruas";
    barisJalur.textContent = "Lewat: " + namaJalur.join(" → ");
    kartuRuas.appendChild(barisJalur);

    const pemisah = document.createElement("hr");
    pemisah.className = "pemisah-putus";
    kartuRuas.appendChild(pemisah);

    const bawah = document.createElement("div");
    bawah.className = "bawah-kartu-ruas";

    const labelJarak = document.createElement("span");
    labelJarak.className = "label-jarak-ruas";
    labelJarak.textContent = "Jarak ruas";

    const angkaJarak = document.createElement("span");
    angkaJarak.className = "angka-jarak-ruas";
    angkaJarak.textContent = formatJarak(ruas.jarak);

    bawah.appendChild(labelJarak);
    bawah.appendChild(angkaJarak);
    kartuRuas.appendChild(bawah);

    kartuRuas.addEventListener("click", function () {
      if (koordinatRuas.length > 0) {
        peta.fitBounds(koordinatRuas, { padding: [55, 55] });
      }
    });

    wadah.appendChild(kartuRuas);
  }
}

function tampilkanKartuHasil(hasilRute, hasilPembanding) {
  const kolomHasil = document.getElementById("kolom-hasil");
  kolomHasil.innerHTML = "";
  kolomHasil.classList.remove("tersembunyi");

  const kartuRingkasan = document.createElement("div");
  kartuRingkasan.className = "kartu-hasil kartu-ringkasan";

  const kepalaRingkasan = document.createElement("div");
  kepalaRingkasan.className = "kepala-kartu-hasil";

  const judulRingkasan = document.createElement("span");
  judulRingkasan.className = "judul-kartu-ringkasan";
  judulRingkasan.textContent = "Ringkasan Rute";

  const lencanaMode = document.createElement("span");
  lencanaMode.className = "lencana-mode";
  lencanaMode.textContent = modeRute === "otomatis" ? "Otomatis (Terpendek)" : "Sesuai Urutan";

  kepalaRingkasan.appendChild(judulRingkasan);
  kepalaRingkasan.appendChild(lencanaMode);
  kartuRingkasan.appendChild(kepalaRingkasan);

  const wadahChip = document.createElement("div");
  wadahChip.className = "daftar-chip-urutan";

  for (let i = 0; i < hasilRute.urutan.length; i++) {
    const lokasi = cariLokasiById(hasilRute.urutan[i]);

    const chip = document.createElement("span");
    chip.className = "chip-urutan";

    const titik = document.createElement("span");
    titik.className = i === 0 ? "titik-kecil lencana-biru" : "titik-kecil lencana-oranye";
    titik.textContent = i === 0 ? "S" : i;

    const teksNama = document.createElement("span");
    teksNama.textContent = lokasi.nama;

    chip.appendChild(titik);
    chip.appendChild(teksNama);
    wadahChip.appendChild(chip);

    if (i < hasilRute.urutan.length - 1) {
      const panah = document.createElement("span");
      panah.className = "panah-urutan";
      panah.textContent = "→";
      wadahChip.appendChild(panah);
    }
  }
  kartuRingkasan.appendChild(wadahChip);

  const kotakTotal = document.createElement("div");
  kotakTotal.className = "kotak-total-jarak";

  const labelTotal = document.createElement("div");
  labelTotal.className = "label-total-jarak";
  labelTotal.textContent = "Total Jarak Tempuh";

  const angkaTotal = document.createElement("div");
  angkaTotal.className = "angka-total-jarak";
  angkaTotal.textContent = formatJarak(hasilRute.total);

  kotakTotal.appendChild(labelTotal);
  kotakTotal.appendChild(angkaTotal);

  if (hasilRute.total >= 1000) {
    const subKm = document.createElement("div");
    subKm.className = "sub-total-km";
    const km = (hasilRute.total / 1000).toFixed(2).replace(".", ",");
    subKm.textContent = "Sekitar " + km + " km";
    kotakTotal.appendChild(subKm);
  }

  kartuRingkasan.appendChild(kotakTotal);

  const selisih = hasilPembanding.total - hasilRute.total;
  const namaModeLain = modeRute === "otomatis" ? "Sesuai Urutan" : "Otomatis (Terpendek)";
  const teksPerbandingan = document.createElement("p");
  teksPerbandingan.className = "teks-perbandingan";

  if (selisih > 0) {
    teksPerbandingan.textContent =
      "Lebih pendek " + formatJarak(selisih) +
      " dibandingkan mode " + namaModeLain +
      " (" + formatJarak(hasilPembanding.total) + ").";
  } else if (selisih < 0) {
    teksPerbandingan.textContent =
      "Lebih panjang " + formatJarak(Math.abs(selisih)) +
      " dibandingkan mode " + namaModeLain +
      " (" + formatJarak(hasilPembanding.total) + ").";
  } else {
    teksPerbandingan.textContent =
      "Total jarak sama dengan mode " + namaModeLain +
      " (" + formatJarak(hasilPembanding.total) + ").";
  }

  kartuRingkasan.appendChild(teksPerbandingan);
  kolomHasil.appendChild(kartuRingkasan);

  tambahKartuPerRuas(kolomHasil, hasilRute, "");
}

function formatUrutanNama(urutanIds) {
  const hasil = [];
  for (let i = 0; i < urutanIds.length; i++) {
    const lokasi = cariLokasiById(urutanIds[i]);
    if (lokasi) {
      hasil.push(lokasi.nama);
    }
  }
  return hasil.join(" → ");
}

function tampilkanKartuBandingkan(hasilUrutan, hasilOtomatis) {
  const kolomHasil = document.getElementById("kolom-hasil");
  kolomHasil.innerHTML = "";
  kolomHasil.classList.remove("tersembunyi");

  const kartuBanding = document.createElement("div");
  kartuBanding.className = "kartu-hasil";

  const kepala = document.createElement("div");
  kepala.className = "kepala-kartu-hasil";

  const judul = document.createElement("span");
  judul.className = "judul-kartu-ringkasan";
  judul.textContent = "Perbandingan Algoritma";

  const badge = document.createElement("span");
  badge.className = "lencana-mode";
  badge.textContent = "2 Mode Sekaligus";

  kepala.appendChild(judul);
  kepala.appendChild(badge);
  kartuBanding.appendChild(kepala);

  const banner = document.createElement("div");
  banner.className = "banner-bandingkan";
  const selisih = hasilUrutan.total - hasilOtomatis.total;

  if (selisih > 0) {
    banner.innerHTML =
      "<strong>Otomatis lebih pendek " + formatJarak(selisih) + "</strong>";
  } else if (selisih < 0) {
    banner.innerHTML =
      "<strong>Sesuai Urutan lebih pendek " + formatJarak(Math.abs(selisih)) + "</strong>";
  } else {
    banner.innerHTML =
      "<strong>Keduanya memiliki total jarak yang sama (" + formatJarak(hasilUrutan.total) + ")</strong>";
  }
  kartuBanding.appendChild(banner);

  const grid = document.createElement("div");
  grid.className = "grid-bandingkan";

  const kolUrutan = document.createElement("div");
  kolUrutan.className = "kolom-bandingkan biru" + (hasilUrutan.total <= hasilOtomatis.total ? " unggul" : "");
  kolUrutan.innerHTML =
    '<div class="judul-kolom-bandingkan">' +
      '<span>Sesuai Urutan</span>' +
      '<span class="garis-legenda biru" aria-hidden="true"></span>' +
    '</div>' +
    '<div class="angka-bandingkan">' + formatJarak(hasilUrutan.total) + '</div>' +
    (hasilUrutan.total < hasilOtomatis.total ? '<span class="lencana-lebih-pendek">Lebih pendek</span>' : '') +
    '<div class="sub-bandingkan">' + formatUrutanNama(hasilUrutan.urutan) + '</div>';

  const kolOtomatis = document.createElement("div");
  kolOtomatis.className = "kolom-bandingkan oranye" + (hasilOtomatis.total <= hasilUrutan.total ? " unggul" : "");
  kolOtomatis.innerHTML =
    '<div class="judul-kolom-bandingkan">' +
      '<span>Otomatis</span>' +
      '<span class="garis-legenda oranye" aria-hidden="true"></span>' +
    '</div>' +
    '<div class="angka-bandingkan">' + formatJarak(hasilOtomatis.total) + '</div>' +
    (hasilOtomatis.total < hasilUrutan.total ? '<span class="lencana-lebih-pendek">Lebih pendek</span>' : '') +
    '<div class="sub-bandingkan">' + formatUrutanNama(hasilOtomatis.urutan) + '</div>';

  grid.appendChild(kolUrutan);
  grid.appendChild(kolOtomatis);
  kartuBanding.appendChild(grid);
  kolomHasil.appendChild(kartuBanding);

  tambahKartuPerRuas(kolomHasil, hasilUrutan, "Sesuai Urutan");
  tambahKartuPerRuas(kolomHasil, hasilOtomatis, "Otomatis");
}

function hitungDanTampilkanRute() {
  if (titikAwal === null || daftarTujuan.length === 0) {
    alert("Pilih satu titik awal dan minimal satu titik tujuan di peta terlebih dahulu.");
    return;
  }

  if (!semuaTerhubung(graphKampus, titikAwal, daftarTujuan)) {
    alert("Maaf, ada tujuan yang tidak terhubung oleh jaringan jalan.");
    return;
  }

  const hasilUrutan = ruteSesuaiUrutan(graphKampus, titikAwal, daftarTujuan);
  const hasilOtomatis = ruteTerpendek(graphKampus, titikAwal, daftarTujuan);

  if (modeRute === "bandingkan") {
    const hasilUtama = hasilOtomatis.total <= hasilUrutan.total ? hasilOtomatis : hasilUrutan;
    perbaruiSemuaMarker(hasilUtama.urutan);
    gambarPerbandinganDiPeta(hasilUrutan, hasilOtomatis);
    tampilkanKartuBandingkan(hasilUrutan, hasilOtomatis);
    jalankanAnimasiKendaraan(hasilUtama);
    return;
  }

  const hasilAktif = modeRute === "otomatis" ? hasilOtomatis : hasilUrutan;
  const hasilPembanding = modeRute === "otomatis" ? hasilUrutan : hasilOtomatis;

  perbaruiSemuaMarker(hasilAktif.urutan);
  gambarRuteDiPeta(hasilAktif);
  tampilkanKartuHasil(hasilAktif, hasilPembanding);
  jalankanAnimasiKendaraan(hasilAktif);
}

function pasangInteraksiChipMode() {
  const daftarChip = document.querySelectorAll(".tombol-mode-rute[data-mode]");
  const tombolHitung = document.getElementById("tombol-hitung");

  for (let i = 0; i < daftarChip.length; i++) {
    daftarChip[i].addEventListener("click", function () {
      modeRute = daftarChip[i].getAttribute("data-mode");

      for (let j = 0; j < daftarChip.length; j++) {
        daftarChip[j].classList.remove("aktif");
      }
      daftarChip[i].classList.add("aktif");

      tombolHitung.textContent = modeRute === "bandingkan" ? "Bandingkan Rute" : "Hitung Rute";

      const kolomHasil = document.getElementById("kolom-hasil");
      if (!kolomHasil.classList.contains("tersembunyi")) {
        hitungDanTampilkanRute();
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", function () {
  graphKampus = buatGraph(daftarLokasi, daftarJalan);

  inisialisasiPeta();
  gambarSemuaJalan();
  gambarSemuaMarker();
  pasangInteraksiKontrolPeta();
  pasangInteraksiChipMode();
  pasangInteraksiModeBelajar();
  pasangInteraksiTabPanel();
  pasangInteraksiLipatPanel();
  perbaruiPanelPilihan();

  document.getElementById("tombol-hitung").addEventListener("click", hitungDanTampilkanRute);
  document.getElementById("tombol-reset").addEventListener("click", resetPilihan);
  document.getElementById("tombol-reset-header").addEventListener("click", resetPilihan);

  window.addEventListener("resize", function () {
    if (peta) {
      peta.invalidateSize();
    }
  });
});

const METER_PER_LANGKAH = 4;
const JEDA_LANGKAH_MS = 30;

function hentikanAnimasiKendaraan() {
  if (timerKendaraan !== null) {
    clearInterval(timerKendaraan);
    timerKendaraan = null;
  }
  if (markerKendaraan !== null) {
    markerKendaraan.remove();
    markerKendaraan = null;
  }
}

function buatDaftarPosisi(titikJalur) {
  const daftarPosisi = [];

  for (let i = 0; i < titikJalur.length - 1; i++) {
    const awal = titikJalur[i];
    const akhir = titikJalur[i + 1];

    const jarak = hitungJarakMeter(awal[0], awal[1], akhir[0], akhir[1]);
    let jumlahLangkah = Math.round(jarak / METER_PER_LANGKAH);
    if (jumlahLangkah < 1) {
      jumlahLangkah = 1;
    }

    for (let langkah = 0; langkah < jumlahLangkah; langkah++) {
      const pecahan = langkah / jumlahLangkah;
      const lat = awal[0] + (akhir[0] - awal[0]) * pecahan;
      const lng = awal[1] + (akhir[1] - awal[1]) * pecahan;
      daftarPosisi.push([lat, lng]);
    }
  }

  daftarPosisi.push(titikJalur[titikJalur.length - 1]);
  return daftarPosisi;
}

function jalankanAnimasiKendaraan(hasilRute) {
  hentikanAnimasiKendaraan();

  const titikJalur = kumpulkanTitikJalur(hasilRute);
  if (titikJalur.length < 2) {
    return;
  }

  const daftarPosisi = buatDaftarPosisi(titikJalur);

  const ikonBuletan = L.divIcon({
    className: "wadah-pin",
    html: '<div class="marker-kendaraan"></div>',
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  });

  markerKendaraan = L.marker(daftarPosisi[0], {
    icon: ikonBuletan,
    interactive: false,
    keyboard: false,
    zIndexOffset: 1000
  }).addTo(peta);

  let indeksPosisi = 0;

  timerKendaraan = setInterval(function () {
    indeksPosisi = indeksPosisi + 1;

    if (indeksPosisi >= daftarPosisi.length) {
      clearInterval(timerKendaraan);
      timerKendaraan = null;
      return;
    }

    markerKendaraan.setLatLng(daftarPosisi[indeksPosisi]);
  }, JEDA_LANGKAH_MS);
}

function ambilTitikAwalBelajar() {
  if (titikAwal !== null) {
    return titikAwal;
  }
  return daftarLokasi[0].id;
}

function buatIkonBelajar(nomorLangkah) {
  return L.divIcon({
    className: "wadah-pin",
    html: '<div class="marker-belajar">' + nomorLangkah + '</div>',
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    tooltipAnchor: [0, -16]
  });
}

function hentikanAnimasiBelajar() {
  if (timerAnimasiBelajar !== null) {
    clearInterval(timerAnimasiBelajar);
    timerAnimasiBelajar = null;
  }
}

function resetMarkerKeBiasa() {
  if (grupSorotanAwal) {
    grupSorotanAwal.clearLayers();
  }
  if (grupLayerBelajar) {
    grupLayerBelajar.clearLayers();
  }
  const ikonBiasa = buatIkonLingkaranBiasa();
  for (let i = 0; i < daftarLokasi.length; i++) {
    const id = daftarLokasi[i].id;
    kamusMarker[id].setIcon(ikonBiasa);
  }
}

function tandaiTombolBelajarAktif(idTombolAktif) {
  const daftarTombol = document.querySelectorAll(".tombol-belajar");
  for (let i = 0; i < daftarTombol.length; i++) {
    daftarTombol[i].classList.remove("aktif");
  }
  if (idTombolAktif) {
    document.getElementById(idTombolAktif).classList.add("aktif");
  }
}

function tampilkanBelajarGraph() {
  hentikanAnimasiBelajar();
  hapusHasilRute();
  resetMarkerKeBiasa();
  tandaiTombolBelajarAktif("tombol-belajar-graph");

  const awal = ambilTitikAwalBelajar();
  const lokasiAwal = cariLokasiById(awal);
  const tetangga = graphKampus[awal] || [];

  for (let i = 0; i < daftarJalan.length; i++) {
    const a = cariLokasiById(daftarJalan[i][0]);
    const b = cariLokasiById(daftarJalan[i][1]);
    if (a && b) {
      L.polyline([[a.lat, a.lng], [b.lat, b.lng]], {
        color: "#3b82f6",
        weight: 3.5,
        opacity: 0.75
      }).addTo(grupLayerBelajar);
    }
  }

  kamusMarker[awal].setIcon(buatIkonBelajar("V"));

  const teksTetangga = [];
  for (let i = 0; i < tetangga.length; i++) {
    const nodeTetangga = cariLokasiById(tetangga[i].ke);
    if (nodeTetangga) {
      kamusMarker[nodeTetangga.id].setIcon(buatIkonBelajar(i + 1));
      teksTetangga.push(nodeTetangga.nama + " (" + formatJarak(tetangga[i].jarak) + ")");

      const tengah = [
        (lokasiAwal.lat + nodeTetangga.lat) / 2,
        (lokasiAwal.lng + nodeTetangga.lng) / 2
      ];
      L.tooltip({
        permanent: true,
        direction: "center",
        className: "lencana-jarak-peta"
      })
        .setLatLng(tengah)
        .setContent(formatJarak(tetangga[i].jarak))
        .addTo(grupLayerBelajar);
    }
  }

  document.getElementById("judul-hasil-belajar").textContent = "1. Graph (Undirected Weighted Graph)";
  document.getElementById("hasil-urutan-belajar").innerHTML =
    "<strong>Konsep:</strong> Graph terdiri dari <strong>" + daftarLokasi.length + " simpul (vertex)</strong> " +
    "dan <strong>" + daftarJalan.length + " jalan dua arah (edge)</strong> berbobot jarak meter (rumus Haversine).<br><br>" +
    "<strong>Tetangga dari " + lokasiAwal.nama + ":</strong> " + teksTetangga.join(", ") + ".";

  const barisAdj = [];
  const daftarId = Object.keys(graphKampus);
  for (let i = 0; i < daftarId.length; i++) {
    const id = daftarId[i];
    const item = graphKampus[id].map(function (t) {
      return t.ke + ":" + t.jarak + "m";
    });
    barisAdj.push(id.padEnd(11, " ") + " -> [" + item.join(", ") + "]");
  }

  document.getElementById("judul-kode-belajar").textContent = "Representasi Adjacency List";
  document.getElementById("hasil-pohon-belajar").textContent = barisAdj.join("\n");
  document.getElementById("wadah-pohon-belajar").classList.remove("tersembunyi");
}

function susunTeksPohon(nodePohon, awalan, apakahTerakhir, apakahAkar) {
  const lokasi = cariLokasiById(nodePohon.id);
  const namaNode = lokasi ? lokasi.nama : nodePohon.id;
  let hasilTeks = "";

  if (apakahAkar) {
    hasilTeks = namaNode + "\n";
  } else {
    const cabang = apakahTerakhir ? "└── " : "├── ";
    hasilTeks = awalan + cabang + namaNode + "\n";
  }

  const awalanAnak = apakahAkar
    ? ""
    : awalan + (apakahTerakhir ? "    " : "│   ");

  for (let i = 0; i < nodePohon.anak.length; i++) {
    const anak = nodePohon.anak[i];
    const anakTerakhir = i === nodePohon.anak.length - 1;
    hasilTeks = hasilTeks + susunTeksPohon(anak, awalanAnak, anakTerakhir, false);
  }

  return hasilTeks;
}

function gambarSisiPohonDiPeta(nodePohon) {
  const lokasiInduk = cariLokasiById(nodePohon.id);
  for (let i = 0; i < nodePohon.anak.length; i++) {
    const anak = nodePohon.anak[i];
    const lokasiAnak = cariLokasiById(anak.id);
    if (lokasiInduk && lokasiAnak) {
      L.polyline([[lokasiInduk.lat, lokasiInduk.lng], [lokasiAnak.lat, lokasiAnak.lng]], {
        color: "#8b5cf6",
        weight: 4,
        opacity: 0.85
      }).addTo(grupLayerBelajar);
    }
    gambarSisiPohonDiPeta(anak);
  }
}

function tampilkanPohonBFS() {
  hentikanAnimasiBelajar();
  hapusHasilRute();
  resetMarkerKeBiasa();
  tandaiTombolBelajarAktif("tombol-pohon");

  const awal = ambilTitikAwalBelajar();
  const akarPohon = buatPohon(graphKampus, awal);

  if (akarPohon !== null) {
    gambarSisiPohonDiPeta(akarPohon);
    kamusMarker[akarPohon.id].setIcon(buatIkonBelajar("R"));
  }

  document.getElementById("judul-hasil-belajar").textContent = "2. Tree (BFS Spanning Tree)";
  document.getElementById("hasil-urutan-belajar").innerHTML =
    "<strong>Konsep:</strong> Tree (pohon) adalah graph terhubung <strong>tanpa siklus (cycle)</strong>. " +
    "Setiap simpul memiliki tepat satu induk (parent), dimulai dari akar <strong>R</strong> (Root).";

  document.getElementById("judul-kode-belajar").textContent = "Struktur Pohon (BFS Tree)";
  document.getElementById("hasil-pohon-belajar").textContent = akarPohon ? susunTeksPohon(akarPohon, "", true, true) : "Pohon kosong.";
  document.getElementById("wadah-pohon-belajar").classList.remove("tersembunyi");
}

function jalankanAnimasiPenelusuran(jenis) {
  hentikanAnimasiBelajar();
  hapusHasilRute();
  resetMarkerKeBiasa();

  const awal = ambilTitikAwalBelajar();
  const urutan = jenis === "bfs"
    ? bfs(graphKampus, awal)
    : dfs(graphKampus, awal);

  tandaiTombolBelajarAktif(jenis === "bfs" ? "tombol-bfs" : "tombol-dfs");

  const judulHasil = document.getElementById("judul-hasil-belajar");
  judulHasil.textContent = jenis === "bfs"
    ? "3. BFS — Breadth-First Search (Queue)"
    : "4. DFS — Depth-First Search (Rekursi)";

  const infoKonsep = jenis === "bfs"
    ? "<strong>Konsep:</strong> Menelusuri graph lapis demi lapis memakai <strong>Queue (FIFO)</strong>. Kompleksitas: O(V + E).<br><br><strong>Urutan:</strong> "
    : "<strong>Konsep:</strong> Menelusuri satu cabang sedalam mungkin sebelum <em>backtrack</em> memakai <strong>Rekursi</strong>. Kompleksitas: O(V + E).<br><br><strong>Urutan:</strong> ";

  const wadahUrutan = document.getElementById("hasil-urutan-belajar");
  wadahUrutan.innerHTML = infoKonsep + "Memulai penelusuran...";

  document.getElementById("wadah-pohon-belajar").classList.add("tersembunyi");

  let langkah = 0;
  const teksTerkumpul = [];

  timerAnimasiBelajar = setInterval(function () {
    if (langkah >= urutan.length) {
      hentikanAnimasiBelajar();
      return;
    }

    const idNode = urutan[langkah];
    const lokasi = cariLokasiById(idNode);
    const nomorTampil = langkah + 1;

    kamusMarker[idNode].setIcon(buatIkonBelajar(nomorTampil));

    teksTerkumpul.push(nomorTampil + ". " + lokasi.nama);
    wadahUrutan.innerHTML = infoKonsep + teksTerkumpul.join(" → ");

    langkah = langkah + 1;
  }, 420);
}

function tampilkanBelajarGreedy() {
  hentikanAnimasiBelajar();
  hapusHasilRute();
  resetMarkerKeBiasa();
  tandaiTombolBelajarAktif("tombol-belajar-greedy");

  const awal = ambilTitikAwalBelajar();
  const memakaiDemo = daftarTujuan.length === 0;
  const targetTujuan = memakaiDemo
    ? ["informatika", "gsn", "asrama"].filter(function (id) { return id !== awal; })
    : daftarTujuan.slice();

  const hasil = ruteGreedy(graphKampus, awal, targetTujuan);
  const titik = kumpulkanTitikJalur(hasil);

  if (titik.length >= 2) {
    L.polyline(titik, { color: "#ffffff", weight: 10, opacity: 0.95 }).addTo(grupLayerBelajar);
    L.polyline(titik, { color: "#0055ff", weight: 6, opacity: 0.92 }).addTo(grupLayerBelajar);
    peta.fitBounds(titik, { padding: [45, 45] });
  }

  for (let i = 0; i < hasil.urutan.length; i++) {
    kamusMarker[hasil.urutan[i]].setIcon(buatIkonBelajar(i === 0 ? "S" : i));
  }

  const langkahGreedy = [];
  for (let i = 0; i < hasil.ruas.length; i++) {
    const r = hasil.ruas[i];
    langkahGreedy.push(
      (i + 1) + ". Dari " + cariLokasiById(r.dari).nama +
      " pilih terdekat → " + cariLokasiById(r.ke).nama +
      " (" + formatJarak(r.jarak) + ")"
    );
  }

  document.getElementById("judul-hasil-belajar").textContent = "5. Greedy Algorithm (Nearest Neighbor)";
  document.getElementById("hasil-urutan-belajar").innerHTML =
    "<strong>Konsep:</strong> Pada setiap posisi, Greedy selalu memilih tujuan yang <strong>paling dekat</strong> secara lokal tanpa memikirkan urutan akhir. Total jarak: <strong>" +
    formatJarak(hasil.total) + "</strong>" +
    (memakaiDemo ? " <em>(menggunakan tujuan contoh)</em>" : "") + ".";

  document.getElementById("judul-kode-belajar").textContent = "Langkah Keputusan Greedy";
  document.getElementById("hasil-pohon-belajar").textContent = langkahGreedy.join("\n");
  document.getElementById("wadah-pohon-belajar").classList.remove("tersembunyi");
}

function tampilkanBelajarDijkstra() {
  hentikanAnimasiBelajar();
  hapusHasilRute();
  resetMarkerKeBiasa();
  tandaiTombolBelajarAktif("tombol-belajar-dijkstra");

  const awal = ambilTitikAwalBelajar();
  const memakaiDemo = daftarTujuan.length === 0;
  let tujuanAkhir = memakaiDemo ? "asrama" : daftarTujuan[0];
  if (tujuanAkhir === awal) {
    tujuanAkhir = "gerbang";
  }

  const hasil = dijkstra(graphKampus, awal, tujuanAkhir);
  const koordinat = [];
  const namaSimpul = [];

  for (let i = 0; i < hasil.jalur.length; i++) {
    const lok = cariLokasiById(hasil.jalur[i]);
    if (lok) {
      koordinat.push([lok.lat, lok.lng]);
      namaSimpul.push(lok.nama);
      kamusMarker[lok.id].setIcon(buatIkonBelajar(i === 0 ? "S" : i));
    }
  }

  if (koordinat.length >= 2) {
    L.polyline(koordinat, { color: "#ffffff", weight: 10, opacity: 0.95 }).addTo(grupLayerBelajar);
    L.polyline(koordinat, { color: "#8b5cf6", weight: 6, opacity: 0.95 }).addTo(grupLayerBelajar);

    for (let i = 0; i < koordinat.length - 1; i++) {
      const a = cariLokasiById(hasil.jalur[i]);
      const b = cariLokasiById(hasil.jalur[i + 1]);
      const bobot = hitungJarakMeter(a.lat, a.lng, b.lat, b.lng);
      L.tooltip({
        permanent: true,
        direction: "center",
        className: "lencana-jarak-peta"
      })
        .setLatLng([(a.lat + b.lat) / 2, (a.lng + b.lng) / 2])
        .setContent(formatJarak(bobot))
        .addTo(grupLayerBelajar);
    }

    peta.fitBounds(koordinat, { padding: [50, 50] });
  }

  document.getElementById("judul-hasil-belajar").textContent = "6. Algoritma Dijkstra (Jalur Terpendek)";
  document.getElementById("hasil-urutan-belajar").innerHTML =
    "<strong>Konsep:</strong> Mencari jarak minimum berbobot dengan proses <em>relaksasi</em> sisi (edge) dari simpul berjarak terkecil (kompleksitas O(V&sup2;)).<br><br>" +
    "<strong>Asal → Tujuan:</strong> " + cariLokasiById(awal).nama + " → " + cariLokasiById(tujuanAkhir).nama +
    (memakaiDemo ? " <em>(contoh)</em>" : "") + "<br>" +
    "<strong>Total Jarak Terpendek:</strong> " + formatJarak(hasil.jarak);

  document.getElementById("judul-kode-belajar").textContent = "Jalur Terpendek Hasil Dijkstra";
  document.getElementById("hasil-pohon-belajar").textContent = namaSimpul.join(" → ");
  document.getElementById("wadah-pohon-belajar").classList.remove("tersembunyi");
}

function bersihkanModeBelajar() {
  hentikanAnimasiBelajar();
  tandaiTombolBelajarAktif(null);
  perbaruiSemuaMarker(null);
  if (grupLayerBelajar) {
    grupLayerBelajar.clearLayers();
  }
  document.getElementById("judul-hasil-belajar").textContent = "Penjelasan & Urutan";
  document.getElementById("hasil-urutan-belajar").textContent =
    "Pilih salah satu dari 6 topik di atas untuk melihat penjelasan dan visualisasinya di peta kampus.";
  document.getElementById("wadah-pohon-belajar").classList.add("tersembunyi");
}

function pasangInteraksiModeBelajar() {
  document.getElementById("tombol-belajar-graph").addEventListener("click", tampilkanBelajarGraph);
  document.getElementById("tombol-pohon").addEventListener("click", tampilkanPohonBFS);
  document.getElementById("tombol-bfs").addEventListener("click", function () {
    jalankanAnimasiPenelusuran("bfs");
  });
  document.getElementById("tombol-dfs").addEventListener("click", function () {
    jalankanAnimasiPenelusuran("dfs");
  });
  document.getElementById("tombol-belajar-greedy").addEventListener("click", tampilkanBelajarGreedy);
  document.getElementById("tombol-belajar-dijkstra").addEventListener("click", tampilkanBelajarDijkstra);
  document.getElementById("tombol-bersihkan-belajar").addEventListener("click", bersihkanModeBelajar);
}

function tampilkanIsiPanel(namaTampilan) {
  const panelEksplorasi = document.getElementById("panel-eksplorasi");
  const tombolBuka = document.getElementById("tombol-buka-panel");
  const judulPanel = document.getElementById("judul-panel-eksplorasi");
  const tombolInfo = document.getElementById("tombol-info-panel");
  const tombolTab = document.querySelectorAll(".tombol-tab[data-tab]");

  if (panelEksplorasi.classList.contains("tersembunyi")) {
    panelEksplorasi.classList.remove("tersembunyi");
    tombolBuka.classList.add("tersembunyi");
    setTimeout(function () {
      peta.invalidateSize();
    }, 50);
  }

  const semuaTab = document.querySelectorAll(".isi-tab");
  for (let k = 0; k < semuaTab.length; k++) {
    semuaTab[k].classList.add("tersembunyi");
  }

  if (namaTampilan === "info") {
    sedangBukaInfo = true;
    tombolInfo.classList.add("aktif");
    judulPanel.textContent = "Info & Petunjuk";
    for (let j = 0; j < tombolTab.length; j++) {
      tombolTab[j].classList.remove("aktif");
    }
    document.getElementById("tab-info").classList.remove("tersembunyi");
    return;
  }

  sedangBukaInfo = false;
  tabAktifSekarang = namaTampilan;
  tombolInfo.classList.remove("aktif");

  for (let j = 0; j < tombolTab.length; j++) {
    const cocok = tombolTab[j].getAttribute("data-tab") === namaTampilan;
    tombolTab[j].classList.toggle("aktif", cocok);
  }

  document.getElementById("tab-" + namaTampilan).classList.remove("tersembunyi");

  if (namaTampilan === "belajar") {
    judulPanel.textContent = "Mode Belajar";
    perbaruiPanelPilihan();
  } else {
    judulPanel.textContent = "Rute Saya";
    hentikanAnimasiBelajar();
    tandaiTombolBelajarAktif(null);
    if (grupLayerBelajar) {
      grupLayerBelajar.clearLayers();
    }
    if (document.getElementById("kolom-hasil").classList.contains("tersembunyi")) {
      perbaruiSemuaMarker(null);
    }
  }
}

function pasangInteraksiTabPanel() {
  const tombolTab = document.querySelectorAll(".tombol-tab[data-tab]");

  for (let i = 0; i < tombolTab.length; i++) {
    tombolTab[i].addEventListener("click", function () {
      tampilkanIsiPanel(tombolTab[i].getAttribute("data-tab"));
    });
  }

  document.getElementById("tombol-info-panel").addEventListener("click", function () {
    if (sedangBukaInfo) {
      tampilkanIsiPanel(tabAktifSekarang);
    } else {
      tampilkanIsiPanel("info");
    }
  });

  document.getElementById("tombol-kembali-dari-info").addEventListener("click", function () {
    tampilkanIsiPanel(tabAktifSekarang);
  });
}

function pasangInteraksiLipatPanel() {
  const panelEksplorasi = document.getElementById("panel-eksplorasi");
  const tombolTutupEksplorasi = document.getElementById("tombol-tutup-eksplorasi");
  const tombolBuka = document.getElementById("tombol-buka-panel");

  tombolTutupEksplorasi.addEventListener("click", function () {
    panelEksplorasi.classList.add("tersembunyi");
    tombolBuka.classList.remove("tersembunyi");
    setTimeout(function () {
      peta.invalidateSize();
    }, 50);
  });

  tombolBuka.addEventListener("click", function () {
    panelEksplorasi.classList.remove("tersembunyi");
    tombolBuka.classList.add("tersembunyi");
    setTimeout(function () {
      peta.invalidateSize();
    }, 50);
  });
}
