# Navigasi Multi Tujuan
Proyek 2 mata kuliah Struktur Data dan Analisa Algoritma, Teknik Komputer ITS.

## Tentang Web Ini
Aplikasi web navigasi multi tujuan (seperti fitur multi tujuan di Grab atau Gojek), dengan peta **kampus ITS Sukolilo, Surabaya**. Pengguna memilih **satu titik awal** dan **beberapa titik tujuan** di peta, lalu web menampilkan rute yang harus ditempuh, urutan kunjungannya, jarak tiap ruas, dan jarak totalnya.

Semua algoritma ditulis sendiri dengan JavaScript biasa, tidak memakai API routing luar (seperti OSRM atau Google Directions), karena fokus dari tugas ini adalah algoritmanya.

**Teknologi:** HTML, CSS, JavaScript biasa (tanpa framework), Leaflet.js 1.9.4, dan peta OpenStreetMap.

## Cara Menjalankan
1. Buka folder proyek di VS Code, lalu klik kanan `index.html` dan klik **Open with Live Server**. 
2. Perlu jaringan internet karena Leaflet dan tile peta diambil dari internet.

## Cara Memakai
1. Klik satu marker di peta sebagai **Titik Awal (S)**.
2. Klik marker lain untuk menambah **Tujuan**. Klik lagi untuk membatalkan.
3. Pilih mode rute: **Sesuai Urutan**, **Otomatis**, atau **Bandingkan**.
4. Klik **Hitung Rute**. Garis rute berwarna muncul di peta, bar hasil muncul di kanan.
5. Buka tab **Belajar** untuk melihat visualisasi Graph, Tree, BFS, DFS, Greedy, dan Dijkstra di peta.

Klik kanan sebuah marker untuk melihat detail lokasinya.

## Fitur
- **Pilih titik awal dan banyak tujuan** langsung dari marker di peta.
- **Sesuai Urutan:** tujuan dikunjungi persis sesuai urutan yang diklik.
- **Otomatis:** urutan klik diabaikan, web mengatur sendiri urutan kunjungan.
- **Bandingkan:** menampilkan kedua rute sekaligus supaya terlihat mana yang lebih pendek.
- **Hasil rute:** garis berwarna per ruas di peta, urutan kunjungan, satu kartu per ruas berisi jaraknya, dan jarak total.
- **Tampilan Peta / Satelit.**
- **Tab Belajar:** 

## Struktur File
```
├── index.html        
├── css/style.css     
├── js/data.js        
├── js/algoritma.js   
├── js/app.js         
└── README.md
```
Urutan script di `index.html`: Leaflet → `data.js` → `algoritma.js` → `app.js`.

**Data:** ada 15 lokasi (Gerbang, Taman Alumni, GSN, Masjid Manarul Ilmi, Rektorat, Tower 1, Tower 2, DKV, Lingkaran Perpustakaan, Taman INFINITS, Kantin Pusat, Gedung Elektro, Teknik Informatika, Pusat Robotika, Asrama) dan 26 jalan dua arah. Panjang jalan tidak ditulis manual, tetapi dihitung otomatis dari koordinat. Tidak semua lokasi terhubung langsung, jadi Dijkstra benar-benar dibutuhkan untuk mencari jalan.

## Penjelasan Algoritma

Semua ada di `js/algoritma.js`, masing-masing satu fungsi.

**Haversine (`hitungJarakMeter`)**
Menghitung jarak dua koordinat di permukaan bumi dalam meter. Hasilnya dipakai sebagai bobot tiap jalan.

**Graph (`buatGraph`)**
Lokasi menjadi *node* dan jalan menjadi *edge* berbobot. Datanya disimpan sebagai *adjacency list*. Karena jalan dua arah, tiap jalan dicatat di kedua ujungnya.

```js
{ perpus: [{ ke: "rektorat", jarak: 250 }, ...], ... }
```

**BFS (`bfs`)**
Penelusuran melebar, lapis demi lapis, memakai *queue*.Dipakai untuk mengecek apakah semua tujuan bisa dicapai (`semuaTerhubung`) dan untuk membangun pohon.

**DFS (`dfs`)**
Penelusuran mendalam: masuk sedalam mungkin ke satu cabang, lalu kembali. Ditulis dengan rekursi.

**Tree (`buatPohon`)**
BFS dari titik awal, tetapi tiap node baru dicatat sebagai *anak* dari node yang menemukannya. Hasilnya pohon dengan induk dan anak, tanpa siklus walaupun graph aslinya punya siklus.

**Dijkstra (`dijkstra`)**
Mencari jalur terpendek dari satu asal ke satu tujuan lewat jalan:
1. Semua jarak diawali tak hingga, kecuali asal = 0.
2. Ambil node yang belum selesai dengan jarak terkecil.
3. Cek tetangganya: kalau lewat node ini lebih dekat, perbarui jaraknya dan catat node sebelumnya.
4. Ulangi sampai tujuan terpilih.
5. Susun jalur mundur dari catatan node sebelumnya.

Versi sederhana tanpa heap (mencari minimum dengan loop biasa), cukup untuk 15 node.

**Rute Sesuai Urutan (`ruteSesuaiUrutan`)**
Mengunjungi tujuan persis sesuai urutan klik. Tiap ruas dicari dengan Dijkstra, lalu jaraknya dijumlahkan.

**Greedy (`ruteGreedy`)**
*Nearest neighbor*: dari posisi sekarang, hitung jarak lewat jalan (hasil Dijkstra) ke semua tujuan yang belum dikunjungi, pilih yang paling dekat, pindah ke sana, lalu ulangi sampai semua tujuan habis. Fungsi ini ditampilkan di tab Belajar.

**Rute Terpendek (`ruteTerpendek`)**
Mencari urutan kunjungan dengan total jarak paling pendek memakai *dynamic programming bitmask*. Hasilnya optimal, dan dipakai tombol Otomatis serta mode Bandingkan.

Semua mode rute mengembalikan format yang sama: `{ urutan, ruas: [{ dari, ke, jarak, jalur }], total }`.

## Contoh Simulasi

Titik awal **Bundaran / Gerbang Utama**, tujuan diklik berurutan **Kantin Pusat → Taman Alumni → Tower 1**:

| Mode | Urutan kunjungan | Jarak tiap ruas | Total |
|---|---|---|---|
| Sesuai Urutan | Gerbang → Kantin → Alumni → Tower 1 | 721 + 572 + 497 m | **1.790 m** |
| Otomatis | Gerbang → Alumni → Tower 1 → Kantin | 149 + 497 + 385 m | **1.031 m** |

Mode Sesuai Urutan bolak-balik karena mengikuti urutan klik, sedangkan Otomatis mengatur ulang urutannya sehingga jauh lebih pendek. Pada contoh ini, hasil Greedy juga sama dengan Otomatis.

### Simulasi 

![Simulasi navigasi multi tujuan](simulasi.gif)

### Screenshot

![Tampilan utama](screenshot-utama.png)
![Hasil rute](screenshot-rute.png)
![Mode Belajar](screenshot-belajar.png)

## Catatan

- **Greedy tidak selalu menghasilkan rute total terpendek.** Memilih yang terdekat di setiap langkah belum tentu terbaik secara keseluruhan (mirip masalah *Traveling Salesman*).
- Koordinat lokasi adalah perkiraan. Kalau ada marker yang meleset, ubah `lat` dan `lng` di `js/data.js`. Panjang jalan akan terhitung ulang otomatis.
- Jalan digambar sebagai garis lurus antar lokasi, bukan mengikuti bentuk jalan asli, karena graph hanya menyimpan titik dan hubungannya.