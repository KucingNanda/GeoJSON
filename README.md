# Tugas Sistem Informasi Geografis (SIG) — WebGIS GeoJSON & Vector Map Tile

Repositori ini didedikasikan untuk kumpulan tugas mata kuliah **Sistem Informasi Geografis (SIG)**, mencakup pemodelan data spasial **GeoJSON**, visualisasi peta rute interaktif berbasis **CrootJS + Leaflet**, serta implementasi server statis **Vector Map Tile (VMT) 3D** menggunakan struktur piramid `tiles/{z}/{x}/{y}.pbf` dan **MapLibre GL JS**.

## Demo Langsung (GitHub Pages)

- **Peta Rute Perjalanan (Kost → Kampus ULBI)**: [https://kucingnanda.github.io/GeoJSON/](https://kucingnanda.github.io/GeoJSON/)
- **Vector Map Tile 3D (Pendakian Gunung Sangar)**: [https://kucingnanda.github.io/GeoJSON/vmt.html](https://kucingnanda.github.io/GeoJSON/vmt.html)
- **Landing Page Aplikasi Android GeoNanda**: [https://kucingnanda.github.io/GeoJSON/app.html](https://kucingnanda.github.io/GeoJSON/app.html)

---

## Fitur & Komponen Tugas

### 1. Peta Rute Perjalanan (`index.html`)
Visualisasi fitur geospasial (`Point`, `LineString`, dan `Polygon`) dari titik berangkat menuju Kampus ULBI:
- Memuat dataset aktif `Tugas3_NandaSR_2.geojson` menggunakan fungsi `getJSON` dari **CrootJS** (`crootjs/lib@0.0.16/api.js`).
- Merender layer jalan/rute, poligon bangunan/area, dan popup penanda objek di atas peta dasar OpenStreetMap menggunakan **Leaflet 1.9.4**.

### 2. Vector Map Tile (VMT) 3D — Pendakian Gunung Sangar (`vmt.html`)
Implementasi pembuatan dan penyajian Vector Tile statis tanpa backend khusus:
- Mengolah data rekaman GPS pendakian (`Pendakian_Nanda.csv` — 1.229 baris data `track` dan `waypoint` beserta elevasi).
- Memotong data spasial ke dalam format Protobuf Vector Tile (`.pbf`) pada rentang zoom **z13–z18** menggunakan `geojson-vt` dan `vt-pbf` (`generate-tiles.js`).
- Menampilkan jalur pendakian dan popup elevasi waypoint di atas kontur **3D Terrain DEM** dengan **MapLibre GL JS 4.7.1**.

### 3. Landing Page Aplikasi Android GeoNanda (`app.html`)
Halaman promosi dan unduhan paket `.apk` untuk aplikasi Android **GeoNanda** ([`KucingNanda/GeoNanda`](https://github.com/KucingNanda/GeoNanda)):
- Dibangun menggunakan **CrootJS** sesuai konvensi ES Module terpisah (`app.html`, `app.css`, `app.js`) lengkap dengan meta tag Open Graph, `robots.txt`, dan `sitemap.xml`.
- Memanggil GitHub Releases API secara otomatis menggunakan `getJSON` CrootJS agar tombol unduh langsung mengarah ke file `geonanda-vX.X.X.apk` terbaru hasil build GitHub Actions.

---

## Struktur Proyek

```text
GeoJSON/
├── index.html                  # Halaman utama Peta Rute (Leaflet + CrootJS)
├── style.css                   # Styling halaman Peta Rute
├── main.js                     # Modul ES pemuat & perender GeoJSON Peta Rute
├── vmt.html                    # Halaman Vector Map Tile 3D (MapLibre GL)
├── vmt.css                     # Styling halaman VMT 3D
├── vmt.js                      # Modul ES konfigurasi MapLibre, 3D terrain, & layer VMT
├── app.html                    # Landing Page Aplikasi Android GeoNanda (CrootJS)
├── app.css                     # Styling Landing Page Aplikasi Android
├── app.js                      # Modul ES integrasi GitHub Releases API & preview interaktif
├── robots.txt                  # Konfigurasi crawler SEO GitHub Pages
├── sitemap.xml                 # Peta situs halaman WebGIS & Landing Page
├── generate-tiles.js           # Script CLI Node.js generator piramid tile .pbf
├── tiles/                      # Output piramid Vector Tile: tiles/{z}/{x}/{y}.pbf (z13-z18)
├── Pendakian_Nanda.csv         # Dataset rekaman GPS pendakian Gunung Sangar
├── Tugas2_NandaSR.geojson      # Dataset GeoJSON Tugas 2 (35 fitur)
├── Tugas3_NandaSR.geojson      # Dataset GeoJSON Tugas 3 awal (37 fitur)
├── Tugas3_NandaSR.json         # Ekspor koleksi objek Feature Tugas 3 (66 fitur)
├── Tugas3_NandaSR_2.geojson    # Dataset GeoJSON Tugas 3 versi lengkap/aktif (69 fitur)
├── docs/                       # Dokumentasi referensi CrootJS & skrip presentasi VMT
└── package.json                # Konfigurasi dependency & script Node.js
```

---

## Cara Menjalankan & Generate Vector Tiles

### 1. Instalasi Dependency (untuk generator tile)
```powershell
npm install
```

### 2. Generate Ulang Piramid Vector Tile (`.pbf`)
Jalankan script bawaan untuk mengonversi `Pendakian_Nanda.csv` menjadi `tiles/{z}/{x}/{y}.pbf` (zoom 13–18):
```powershell
npm run generate-tiles
```
Atau dengan parameter kustom:
```powershell
node generate-tiles.js <file_input.csv|geojson> <folder_output> <min_zoom> <max_zoom>
```

### 3. Menjalankan WebGIS Secara Lokal
Karena halaman web menggunakan ES Module (`<script type="module">`) dan memuat file `.geojson` / `.pbf` melalui HTTP, jalankan melalui local static server (misalnya ekstensi **Live Server** di VS Code atau `npx serve .`).

### 4. Pengujian Endpoint Vector Tile dengan `curl`
```powershell
curl.exe -I https://kucingnanda.github.io/GeoJSON/tiles/13/6545/4257.pbf
curl.exe -I https://kucingnanda.github.io/GeoJSON/tiles/15/26181/17031.pbf
```

---

## Standar Kode
Kode frontend pada repositori ini mengikuti [CrootJS Coding Conventions](docs/conventions.md):
- Pemisahan penuh antara file `.html`, `.css`, dan `.js` (tanpa blok `<style>`/`<script>` inline maupun atribut `style=""` / `onclick=""`).
- Seluruh script aplikasi dimuat sebagai ES Module (`type="module"`).
- Import library CrootJS dipin pada versi spesifik CDN.
