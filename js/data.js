
const PUSAT_ITS = {
  lat: -7.2820,
  lng: 112.7952,
  zoom: 16
};

const daftarLokasi = [
  {
    id: "gerbang",
    nama: "Bundaran / Gerbang Utama ITS",
    kategori: "gerbang",
    deskripsi: "Pintu masuk utama kawasan Kampus ITS Sukolilo dari arah Jl. Raya ITS.",
    lat: -7.2820,
    lng: 112.7908
  },
  {
    id: "alumni",
    nama: "Taman Alumni",
    kategori: "gerbang",
    deskripsi: "Area ruang terbuka hijau yang berada di dekat gerbang utama dan Masjid Manarul Ilmi.",
    lat: -7.2811,
    lng: 112.7918
  },
  {
    id: "gsn",
    nama: "Graha Sepuluh Nopember",
    kategori: "fasilitas",
    deskripsi: "Gedung serbaguna utama untuk wisuda, seminar, dan acara besar kampus ITS.",
    lat: -7.2839,
    lng: 112.7921
  },
  {
    id: "masjid",
    nama: "Masjid Manarul Ilmi",
    kategori: "fasilitas",
    deskripsi: "Masjid utama kampus ITS yang menjadi pusat ibadah dan kegiatan mahasiswa.",
    lat: -7.2806,
    lng: 112.7933
  },
  {
    id: "rektorat",
    nama: "Rektorat",
    kategori: "akademik",
    deskripsi: "Gedung pusat administrasi dan pimpinan Institut Teknologi Sepuluh Nopember.",
    lat: -7.2822,
    lng: 112.7947
  },
  {
    id: "tower1",
    nama: "Tower 1 (ITS Tower 1)",
    kategori: "akademik",
    deskripsi: "Gedung perkuliahan dan pusat kegiatan akademik bertingkat di tengah kampus.",
    lat: -7.2835,
    lng: 112.7942
  },
  {
    id: "dkv",
    nama: "Gedung DKV",
    kategori: "akademik",
    deskripsi: "Gedung Departemen Desain Komunikasi Visual di sisi selatan kawasan kampus ITS.",
    lat: -7.2851,
    lng: 112.7946
  },
  {
    id: "perpus",
    nama: "Lingkaran Perpustakaan",
    kategori: "gerbang",
    deskripsi: "Simpul akses menuju Perpustakaan Pusat ITS dan kawasan akademik sekitar.",
    lat: -7.2804,
    lng: 112.7955
  },
  {
    id: "infinits",
    nama: "Taman INFINITS",
    kategori: "gerbang",
    deskripsi: "Taman tematik dan ruang interaksi terbuka mahasiswa di sisi utara perpustakaan.",
    lat: -7.2795,
    lng: 112.7963
  },
  {
    id: "kantin",
    nama: "Kantin Pusat",
    kategori: "fasilitas",
    deskripsi: "Pusat kuliner dan tempat makan mahasiswa di jantung kawasan akademik ITS.",
    lat: -7.2816,
    lng: 112.7967
  },
  {
    id: "elektro",
    nama: "Gedung Elektro",
    kategori: "akademik",
    deskripsi: "Kawasan gedung perkuliahan dan laboratorium Teknik Elektro & Teknik Komputer.",
    lat: -7.2842,
    lng: 112.7964
  },
  {
    id: "tower2",
    nama: "Tower 2 (ITS Tower 2)",
    kategori: "akademik",
    deskripsi: "Gedung menara akademik dan fasilitas riset di bagian timur-tengah kampus.",
    lat: -7.2828,
    lng: 112.7976
  },
  {
    id: "informatika",
    nama: "Gedung Teknik Informatika",
    kategori: "akademik",
    deskripsi: "Gedung Departemen Teknik Informatika di kawasan timur laut kampus ITS.",
    lat: -7.2793,
    lng: 112.7978
  },
  {
    id: "robotika",
    nama: "Pusat Robotika ITS",
    kategori: "akademik",
    deskripsi: "Pusat riset dan pengembangan robotika ITS di sisi tenggara kawasan kampus.",
    lat: -7.2840,
    lng: 112.7985
  },
  {
    id: "asrama",
    nama: "Asrama Mahasiswa ITS",
    kategori: "fasilitas",
    deskripsi: "Area hunian asrama mahasiswa yang berada di sisi timur kawasan kampus ITS.",
    lat: -7.2817,
    lng: 112.8004
  }
];

const daftarJalan = [
  ["gerbang", "alumni"],
  ["gerbang", "gsn"],
  ["alumni", "masjid"],
  ["alumni", "rektorat"],
  ["gsn", "tower1"],
  ["gsn", "dkv"],
  ["masjid", "rektorat"],
  ["masjid", "perpus"],
  ["rektorat", "perpus"],
  ["rektorat", "tower1"],
  ["rektorat", "kantin"],
  ["tower1", "dkv"],
  ["tower1", "elektro"],
  ["dkv", "elektro"],
  ["perpus", "infinits"],
  ["perpus", "kantin"],
  ["infinits", "informatika"],
  ["kantin", "informatika"],
  ["kantin", "tower2"],
  ["kantin", "elektro"],
  ["elektro", "tower2"],
  ["elektro", "robotika"],
  ["tower2", "robotika"],
  ["tower2", "asrama"],
  ["informatika", "asrama"],
  ["robotika", "asrama"]
];
