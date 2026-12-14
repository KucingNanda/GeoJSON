# Skrip Video Tutorial: Vector Map Tile (VMT) di GitHub Pages

## 1. Pembukaan (0:00 – 0:30)
- **Tampilan Layar**: Buka folder project `GeoJSON` di VS Code / Explorer.
- **Narasi**:
  > "Halo, pada video ini saya akan mendemonstrasikan pembuatan server **Vector Map Tile (VMT)** menggunakan struktur piramid `(z, x, y)` yang di-host secara statis di **GitHub Pages**, lengkap dengan pengujian menggunakan `curl`."

---

## 2. Pengenalan Data & Lokasi (0:30 – 1:15)
- **Tampilan Layar**: Buka file `Pendakian_Nanda.csv` dan jelaskan sekilas kolomnya (`record_type`, `latitude`, `longitude`, `elevation_m`, `label`).
- **Narasi**:
  > "Data yang digunakan adalah data GPS pendakian Gunung Sangar (`Pendakian_Nanda.csv`) dengan rentang koordinat sekitar `-7.097` sampai `-7.106` lintang dan `107.635` sampai `107.638` bujur. Lokasi ini dipilih agar tidak bertabrakan dengan data peta rute sebelumnya."

---

## 3. Generate Piramid Tile `z/x/y` (1:15 – 2:30)
- **Tampilan Layar**: Buka `generate-tiles.js`, lalu buka terminal di VS Code.
- **Perintah yang dijalankan**:
  ```powershell
  node generate-tiles.js Pendakian_Nanda.csv tiles 13 18
  ```
- **Tampilan Layar**: Tunjukkan output terminal (total 29 tile dari zoom 13 sampai 18) dan buka folder `tiles/` untuk memperlihatkan struktur piramid `tiles/{z}/{x}/{y}.pbf`.
- **Narasi**:
  > "Script `generate-tiles.js` membaca file CSV, mengubah `track` menjadi `LineString` dan `waypoint` menjadi `Point`, lalu memotongnya menjadi potongan Vector Tile berformat `.pbf` untuk level zoom 13 hingga 18. Hasilnya tersusun rapi seperti piramid di folder `tiles/{z}/{x}/{y}.pbf`."

---

## 4. Deploy & Tampilan Web di GitHub Pages (2:30 – 3:45)
- **Tampilan Layar**:
  1. Tunjukkan repository GitHub `KucingNanda/GeoJSON` dan pengaturan **Settings → Pages**.
  2. Buka `https://kucingnanda.github.io/GeoJSON/` di browser.
  3. Klik switch **Vector Map Tile** untuk berpindah ke `vmt.html`.
  4. Putar/miringkan peta 3D Gunung Sangar dan klik salah satu titik `waypoint` untuk menampilkan popup elevasi.
- **Narasi**:
  > "Folder `tiles/` dan halaman `vmt.html` di-push ke GitHub Pages. Pada halaman utama terdapat switch navigasi untuk berpindah antara Peta Rute dan Vector Map Tile. Di halaman VMT, tile `.pbf` dirender menggunakan MapLibre GL JS di atas 3D Terrain sehingga kontur Gunung Sangar dan jalur pendakiannya terlihat secara 3D."

---

## 5. Pengujian dengan `curl.exe` (3:45 – 4:45)
- **Tampilan Layar**: Buka PowerShell dan jalankan perintah `curl.exe -I` dengan beberapa angka `z, x, y` yang berbeda:
  ```powershell
  curl.exe -I https://kucingnanda.github.io/GeoJSON/tiles/13/6545/4257.pbf
  curl.exe -I https://kucingnanda.github.io/GeoJSON/tiles/14/13090/8515.pbf
  curl.exe -I https://kucingnanda.github.io/GeoJSON/tiles/15/26181/17031.pbf
  curl.exe -I https://kucingnanda.github.io/GeoJSON/tiles/16/52362/34062.pbf
  ```
- **Narasi**:
  > "Sekarang kita uji endpoint tile di GitHub Pages menggunakan `curl.exe` dengan beberapa kombinasi `z`, `x`, dan `y` yang berbeda. Semua permintaan mengembalikan status `HTTP/2 200`, yang menandakan server VMT berjalan dengan baik."

---

## 6. Penutup (4:45 – 5:00)
- **Narasi**:
  > "Sekian tutorial pembuatan dan pengujian Vector Map Tile di GitHub Pages. Terima kasih."
