# WebToAPK - Convert Website to Android App
**Developer:** faisdobleng | **Tema:** Dark Transparan
Website modern, responsif, dan elegan untuk mengkonversi situs web menjadi file .APK menggunakan integrasi API pihak ketiga (AppMaker).

## 🚀 Fitur Utama
- **UI/UX Premium:** Menggunakan desain Glassmorphism tanpa efek neon.
- **Mobile First:** Sepenuhnya responsif untuk ukuran layar perangkat mobile maupun desktop.
- **Animasi Halus:** Ripple effects pada tombol, fade/slide pada navigasi dan modal.
- **Validasi Formulir Otomatis:** Memeriksa format URL, Email, serta persyaratan file gambar (Icon dan Splash).
- **Limit Pengguna:** Simulasi pembatasan (maks. 2 konversi/hari) menggunakan LocalStorage.
- **Live Progress:** Status real-time (Poling API).
- **JavaScript Modern:** Integrasi penuh ke API menggunakan Async/Await & Fetch API.

## 🛠️ Persyaratan Instalasi
Proyek ini dibuat menggunakan **HTML, CSS, dan JavaScript Native** (Vanilla). Tidak memerlukan dependensi Node.js di sisi client.

1. Letakkan `index.html`, `style.css`, dan `script.js` dalam satu folder (struktur root).
2. Buka `index.html` pada browser modern (Chrome, Firefox, Safari).

## ⚠️ Catatan Pengembangan (CORS)
Kode pada file `script.js` menggunakan Fetch API yang langsung mengirim *request* ke server `standalone-app-api.appmaker.xyz`. Jika server tujuan menerapkan kebijakan blokir lintas asal (CORS - Cross Origin Resource Sharing), browser secara alami akan menolak akses tersebut.
Jika dijalankan secara komersial (production), sangat disarankan membuat jembatan *backend/proxy* (misal: Node.js Express atau PHP) untuk mem-forward API calls tanpa memicu peringatan CORS di browser klien.

## 📝 Penggunaan
1. Isi form URL Website, Email, dan Nama Aplikasi.
2. Upload Icon & Splash Screen berformat `.png` atau `.jpeg`.
3. Tentukan pengaturan Toolbar aplikasi.
4. Klik **Mulai Build APK**.
5. Tunggu proses *polling* selesai dan download APK Anda pada halaman *Result*.

---
*Copyright © 2026 - All Rights Reserved.*
