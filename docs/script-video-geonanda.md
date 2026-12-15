# Skrip Video Penjelasan Kode & Demo: GeoNanda (MapLibre Android, CI/CD Auto-Release APK, & Landing Page CrootJS)

> **Konsep Video**: Seluruh kode dan deployment sudah jadi, sehingga alur video berfokus pada **bedah fungsi/kode inti** di VS Code lalu memperlihatkan **hasil nyatanya** di GitHub Releases, GitHub Pages, dan perangkat Android.

---

## 1. Pembukaan & Arsitektur Dua Repositori (0:00 – 0:40)
- **Tampilan Layar**: Tampilkan Explorer VS Code yang memperlihatkan dua folder proyek terpisah: **`GeoNanda`** (repo aplikasi Android) dan **`GeoJSON`** (repo WebGIS & Landing Page).
- **Poin yang Dijelaskan**: Pemisahan repo agar setiap perubahan web tidak memicu build ulang APK Android.
- **Narasi**:
  > "Halo, pada video ini saya akan menjelaskan implementasi dan fungsi kode dari proyek Sistem Informasi Geografis bernama **GeoNanda**. Proyek ini dibagi menjadi dua repositori yang saling terhubung: pertama repositori **`GeoNanda`** yang berisi source code aplikasi Android berbasis **MapLibre Native SDK** beserta **GitHub Actions Workflow** untuk auto-tag dan auto-release APK; dan kedua repositori **`GeoJSON`** di GitHub Pages yang menyajikan data spasial sekaligus **Landing Page unduhan aplikasi** berbasis **CrootJS**."

---

## 2. Bedah Kode Konfigurasi Gradle & MapLibre Android (`GeoNanda`) (0:40 – 2:15)

### Bagian 2A — Dependency & Signing Otomatis (`app/build.gradle.kts`)
- **Tampilan Layar**: Buka `GeoNanda/app/build.gradle.kts`, sorot:
  - Baris **6–18 & 33–53** (`appVersionName`, `appVersionCode`, `signingConfigs`, dan `buildTypes.release`).
  - Baris **68–75** (`dependencies`: `org.maplibre.gl:android-sdk:11.12.0` dan `okhttp:4.12.0`).
- **Narasi**:
  > "Kita mulai dari `app/build.gradle.kts`. Pada bagian `dependencies`, saya menggunakan library resmi **MapLibre Native Android SDK** versi `11.12.0` dan `OkHttp`. Di bagian atasnya, `versionName` dan `versionCode` dibuat dinamis membaca parameter dari Gradle agar bisa diisi otomatis oleh GitHub Actions sesuai tag rilis. Selain itu, blok `signingConfigs` membaca variabel environment keystore sehingga proses build `release` selalu menghasilkan file APK yang sudah tertandatangani (*signed*) dan siap di-install di HP Android."

### Bagian 2B — Fungsi Peta & Interaksi di `MainActivity.kt`
- **Tampilan Layar**: Buka `GeoNanda/app/src/main/java/com/kucingnanda/geonanda/MainActivity.kt`, lalu scroll bertahap ke fungsi-fungsi berikut:
  1. **`onCreate` & `configureHttpClient()` (Baris 41–84)**: Inisialisasi `MapLibre.getInstance(this)` dan injeksi header `User-Agent` lewat `HttpRequestUtil.setOkHttpClient`.
  2. **`buildVmtSangarStyleJson()` & `buildRuteUlbiStyleJson()` (Baris 299–422)**: Definisi JSON Style v8 untuk Vector Tile `.pbf` Gunung Sangar (`z13–z18`) dan GeoJSON Rute Kampus ULBI.
  3. **`switchMode()` & `moveCameraToCurrentMode()` (Baris 145–200)**: Pergantian style peta dan animasi kamera (`tilt 45°` untuk Gunung Sangar, `tilt 0°` untuk Rute ULBI).
  4. **`setupMapListeners()` & `displayFeatureDetails()` (Baris 116–143 & 236–268)**: Deteksi ketukan layar dengan area toleransi sentuh `RectF` dan `map.queryRenderedFeatures(...)`.
- **Narasi**:
  > "Selanjutnya pada `MainActivity.kt`, di dalam `onCreate` kita memanggil `MapLibre.getInstance(this)` sebelum `MapView` dimuat, diikuti fungsi `configureHttpClient()`. Fungsi ini menyisipkan custom `User-Agent` melalui `HttpRequestUtil` agar request base tile ke server OpenStreetMap diizinkan dan tidak terkena blokir HTTP 403.
  >
  > Aplikasi memiliki dua mode peta yang diatur oleh fungsi `switchMode()`. Mode pertama menggunakan `buildVmtSangarStyleJson()`, yang memuat sumber bertipe `vector` dari piramid tile `tiles/{z}/{x}/{y}.pbf` Gunung Sangar pada zoom 13 hingga 18, lengkap dengan kamera miring 45 derajat. Mode kedua menggunakan `buildRuteUlbiStyleJson()`, yang memuat sumber `geojson` rute perjalanan menuju Kampus ULBI dan memfilternya ke dalam layer poligon bangunan, garis rute, serta titik lokasi.
  >
  > Untuk interaktivitasnya, pada fungsi `setupMapListeners()`, saat pengguna mengetuk peta, koordinat ketukan dikonversi menjadi kotak piksel layar (`RectF`) lalu diproses oleh `queryRenderedFeatures`. Hasil fitur yang diketuk dikirim ke `displayFeatureDetails()` untuk menampilkan nama objek, tipe geometri, hingga elevasi dalam satuan mdpl pada kartu informasi di bagian bawah layar."

---

## 3. Bedah Kode GitHub Workflow Auto-Tag & Release APK (`release.yml`) (2:15 – 3:30)
- **Tampilan Layar**:
  1. Buka `GeoNanda/.github/workflows/release.yml`, sorot tiap tahapan (`steps`):
     - **Baris 3–10**: Trigger `on: push` ke branch `main` dan `permissions: contents: write`.
     - **Baris 27–57**: Step `Determine next semantic version tag` (logika increment `v1.0.0` → `v1.0.1` dan perhitungan `VERSION_CODE`).
     - **Baris 59–133**: Setup JDK 17, konfigurasi Android SDK bawaan runner (`ANDROID_HOME` & `local.properties`), Gradle 8.7, pembuatan/pembacaan keystore `keytool`, dan `gradle assembleRelease` yang menghasilkan `geonanda-vX.X.X.apk`.
     - **Baris 134–150**: Push Git Tag baru dan upload APK menggunakan `softprops/action-gh-release@v2`.
  2. Beralih ke browser: tunjukkan tab **Actions** dan halaman **Releases** di `https://github.com/KucingNanda/GeoNanda/releases` yang sudah berisi rilis APK hasil workflow tersebut.
- **Narasi**:
  > "Berikutnya kita lihat cara kerja otomatisasi CI/CD pada `.github/workflows/release.yml`. Workflow ini berjalan otomatis setiap ada `push` ke branch `main` dengan izin `contents: write`.
  >
  > Pada tahap penentuan versi, script membaca daftar Git Tag berawalan `v` yang sudah ada. Jika belum ada tag, versi dimulai dari `v1.0.0`; jika sudah ada, angka *patch*-nya otomatis dinaikkan satu tingkat menjadi `v1.0.1` dan seterusnya, sekaligus dihitung nilai numerik `versionCode`-nya untuk Android.
  >
  > Selanjutnya runner menyiapkan JDK 17, Android SDK, dan Gradle 8.7. Pada tahap *Prepare Release Keystore*, workflow mengecek apakah ada keystore di GitHub Secrets; bila belum diatur, script otomatis men-generate keystore rilis menggunakan `keytool`, lalu menjalankan `gradle assembleRelease` dan menamai hasilnya menjadi `geonanda-vX.X.X.apk`. Penting dicatat, pembuatan dan push Git Tag baru diletakkan **setelah** proses build APK sukses agar tag tidak terbuat jika terjadi gagal kompilasi. Terakhir, action `softprops/action-gh-release` mempublikasikan halaman GitHub Release beserta lampiran file APK-nya seperti yang terlihat di halaman Releases ini."

---

## 4. Bedah Kode Landing Page CrootJS (`app.html`, `app.css`, `app.js`) (3:30 – 4:35)
- **Tampilan Layar**:
  1. Buka `GeoJSON/app.html` di VS Code: sorot meta tag Open Graph (baris **10–21**), struktur HTML bersih tanpa inline `style`/`onclick`, dan pemanggilan `<script type="module" src="app.js"></script>` di baris **241**.
  2. Buka `GeoJSON/app.js`:
     - Sorot baris **1–6** (`import { getJSON }` dari CDN CrootJS `@0.0.16` dan endpoint `LATEST_RELEASE_API`).
     - Sorot fungsi **`applyReleaseData()` (baris 48–102)** dan **`setupPhonePreviewSwitch()` (baris 109–140)**.
  3. Beralih ke browser: buka `https://kucingnanda.github.io/GeoJSON/app.html`, tunjukkan badge versi rilis yang otomatis terisi, klik tab mockup **VMT Sangar** / **Rute ULBI**, dan arahkan kursor ke tombol **Unduh APK**.
- **Narasi**:
  > "Sekarang kita beralih ke kode Landing Page di repositori `GeoJSON`. Sesuai aturan konvensi **CrootJS**, kode dipisahkan penuh menjadi `app.html`, `app.css`, dan ES Module `app.js` tanpa satu pun blok style atau script inline. Di bagian `<head>` `app.html` juga sudah dilengkapi meta tag Open Graph agar tampilan pratinjau tautan muncul rapi saat dibagikan di media sosial atau WhatsApp.
  >
  > Di dalam `app.js`, saya mengimpor fungsi `getJSON` dari CDN CrootJS dengan versi ter-pin `0.0.16` untuk memanggil REST API `releases/latest` milik repositori `GeoNanda`. Ketika data diterima oleh fungsi `applyReleaseData()`, script mencari file aset berakhiran `.apk`, lalu secara otomatis memperbarui teks versi, ukuran file dalam megabyte, tanggal rilis, dan mengubah tautan tombol utama langsung ke URL unduhan APK terbaru. Selain itu, fungsi `setupPhonePreviewSwitch()` menangani interaksi pratinjau ponsel pada halaman web."

---

## 5. Demo Hasil Aplikasi di Android & Penutup (4:35 – 5:15)
- **Tampilan Layar**:
  1. Tampilkan aplikasi **GeoNanda** yang berjalan di HP Android / Emulator.
  2. Tunjukkan mode **VMT Sangar** → ketuk waypoint kuning sehingga nama pos & elevasi (`mdpl`) muncul di kartu bawah.
  3. Ketuk tombol **Rute ULBI** → tunjukkan perpindahan kamera & layer GeoJSON → ketuk titik lokasi atau garis rute biru, lalu ketuk tombol **Fokus**.
- **Narasi**:
  > "Sebagai penutup, berikut hasil akhir aplikasi **GeoNanda** yang di-install langsung dari file APK di Landing Page tadi. Saat dibuka, aplikasi menampilkan mode **VMT Gunung Sangar** dari tile `.pbf`, dan ketika titik waypoint diketuk, kartu bawah langsung menampilkan nama pos beserta elevasinya. Ketika kita beralih ke mode **Rute ULBI**, kamera bergeser menampilkan jalur rute dan poligon bangunan dari GeoJSON secara interaktif. Sekian penjelasan kode dan demonstrasi ekosistem aplikasi Android GeoNanda. Terima kasih."
