# Sistem Kemahasiswaan STAI As-Sunnah (Web + Google Sheet)

Web ini mengubah file Excel **MY_BASE_update_v4.xlsx** menjadi aplikasi web (desain mengikuti *Desain UI Sistem Kemahasiswaan*).

```
Browser (GitHub Pages)  ──►  Google Apps Script (API)  ──►  Google Sheet (hasil unggah Excel Anda)
   index.html + js/css        apps-script/Code.gs            semua rumus SKPP / KHP / Rekap tetap di sini
```

**Prinsipnya:** Google Sheet tetap menjadi *mesin hitung*. Rumus bobot, batas maksimal, kehadiran, KHP, dan rekap **tidak ditulis ulang**, jadi angkanya sama dengan Excel. Web hanya (1) membaca hasil perhitungan dan (2) menulis ke sel **input** (kolom berheader biru tua). Kolom rumus (abu-abu) tidak pernah ditimpa.

## Isi folder

```
├── index.html               halaman utama web
├── css/styles.css           tampilan (responsif HP, siap cetak)
├── js/
│   ├── config.js            ★ tempat menempel API_URL
│   ├── core.js app.js tables.js docs.js    logika aplikasi
│   └── demo.js demo-seed.js                 MODE DEMO (data fiktif)
├── assets/                  logo & foto kampus
├── apps-script/             ★ ditempel ke Google Sheet (backend)
│   ├── Code.gs  Tables.gs  appsscript.json
├── .github/workflows/deploy-pages.yml   deploy otomatis ke GitHub Pages
├── .gitignore               mencegah file Excel ikut terunggah
└── README.md
```

## Coba dulu tanpa menghubungkan apa pun (Mode Demo)
Buka `index.html` di browser. Selama `API_URL` di `js/config.js` kosong, web berjalan dengan **data contoh fiktif**.
Mahasiswa: NIM `25400001` · Admin: sandi `demo`.

---

## LANGKAH 1 — Siapkan Google Sheet
1. Buka <https://drive.google.com> → **Baru → Unggah file** → pilih `MY_BASE_update_v4.xlsx`.
2. Klik kanan file → **Buka dengan → Google Spreadsheet**, lalu **File → Simpan sebagai Google Spreadsheet**. Gunakan Sheet hasil konversi ini (bukan file .xlsx).
3. **File → Setelan**: *Lokal* = **Indonesia**, *Zona waktu* = **(GMT+07:00) Jakarta**. (Penting agar angka koma desimal dan tanggal tampil seperti di Excel.)
4. **Periksa hasil konversi** (workbook Anda berat, ±430 ribu rumus; tunggu sampai selesai menghitung):
   - Buka sheet **Rekap SKP2** dan **Beranda**. Bandingkan 3 mahasiswa dan angka KPI dengan Excel. Harus sama.
   - Pastikan tidak ada sel `#NAME?`, `#REF!`, atau `Loading…` yang menetap.
   - Jika ada yang berbeda, jangan lanjut dulu; catat sheet & sel yang bermasalah.
5. Jangan mengubah nama sheet, urutan kolom, atau menyortir baris. Baris **Absensi** sejajar dengan baris **Mahasiswa**.

## LANGKAH 2 — Pasang backend (Apps Script)
1. Di Google Sheet: **Ekstensi → Apps Script**.
2. Di editor, ganti isi `Code.gs` dengan isi file `apps-script/Code.gs`. Klik **＋ → Script**, beri nama `Tables`, tempel isi `apps-script/Tables.gs`.
3. Klik ⚙ **Project Settings** → centang **Show "appsscript.json" manifest file in editor**, lalu ganti isinya dengan `apps-script/appsscript.json`.
4. Masih di **Project Settings → Script properties → Add script property**:
   | Properti | Nilai |
   |---|---|
   | `ADMIN_PASSWORD` | kata sandi admin pilihan Anda (panjang & unik) |
5. Pilih fungsi **`setup`** di bar atas → **Run**. Setujui izin akses (Google akan menampilkan peringatan “aplikasi belum diverifikasi”; klik *Advanced → Go to … (unsafe)*, ini skrip milik Anda sendiri). Lihat **Execution log**: semua baris harus berawalan ✔. Fungsi ini juga membuat sheet **Pengajuan** dan folder Drive **Bukti Kemahasiswaan STAI As-Sunnah**.
6. **Deploy → New deployment → ⚙ Web app**:
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**
   - **Deploy**, lalu salin **Web app URL** (berakhiran `/exec`).
7. Uji: buka URL itu di browser; harus tampil JSON `{"ok":true,...}`.

> Setiap kali Anda mengubah kode Apps Script, pakai **Deploy → Manage deployments → ✎ → Version: New version → Deploy** agar URL yang sama memakai kode terbaru.

## LANGKAH 3 — Hubungkan web ke backend
Edit `js/config.js`:
```js
API_URL: "https://script.google.com/macros/s/XXXXXXXX/exec",
```
Buka `index.html` lagi: banner “MODE DEMO” hilang, dan login memakai data sungguhan (sandi admin = `ADMIN_PASSWORD`).

## LANGKAH 4 — Deploy ke GitHub Pages
1. Buat repository baru di GitHub (mis. `sistem-kemahasiswaan`) dan unggah **seluruh isi folder ini**.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push ke branch `main`; tab **Actions** akan men-deploy. Alamat web: `https://NAMA-AKUN.github.io/sistem-kemahasiswaan/`.

---

## Cara kerja per fitur
| Menu web | Sheet yang dipakai | Baca / tulis |
|---|---|---|
| Beranda | Beranda, Bobot SKP2 | baca |
| Mahasiswa, Kegiatan Wajib/Pilihan/HMJ, Pelanggaran, Prestasi, Arsip, Penampilan Wajib, Poin Pilihan | sheet bernama sama | baca + tambah/ubah/hapus **kolom input** |
| Absensi | Absensi (kolom E:GG) | baca + tulis H/I/S/A |
| Rekap SKPP | Rekap SKP2 | baca |
| KHP & Raport | KHP (sel C2 = NIM), Raport Massal (P9/P10 = filter) | baca hasil rumus |
| Generator Surat | Isi Template, Generator Surat | baca template (cetak dari browser) |
| Verifikasi Pengajuan | **Pengajuan** (sheet baru) | disetujui → ditulis ke Prestasi / Poin Pilihan / kolom Organisasi Mahasiswa |
| Portal Mahasiswa | Mahasiswa, Rekap SKP2, KHP, Pengajuan | baca data sendiri + kirim pengajuan |

Catatan penting:
- **Hapus** pada web hanya mengosongkan kolom input baris itu (rumus aman). Mahasiswa tidak dihapus lewat web; ubah *Status* menjadi Nonaktif/Lulus/Cuti.
- Nama kegiatan harus unik di ketiga daftar kegiatan (aturan yang sama dengan Excel).
- Tambah data masuk ke **baris kosong pertama**. Jika sheet penuh (mis. Kegiatan > 200 baris), web memberi pesan agar baris/rumus diperpanjang di Sheet.
- Bukti yang diunggah mahasiswa disimpan di folder Drive **milik akun pemilik Apps Script** (privat). Admin membukanya lewat tautan di tabel Verifikasi, dengan akun Google yang sama.
- Hanya satu orang menulis pada satu saat (dikunci); permintaan lain menunggu beberapa detik.

## Keamanan — baca sebelum dipublikasikan
- Situs GitHub Pages dan `API_URL` **bersifat publik**. Data hanya terbuka lewat login: admin memakai sandi di server (bukan di kode web), sesi berlaku 6 jam, ada pembatasan percobaan salah.
- **Login mahasiswa hanya NIM** (sesuai desain). Siapa pun yang tahu NIM seseorang dapat melihat SKPP & KHP orang itu dan mengirim pengajuan atas namanya (pengajuan tetap harus disetujui admin). Jika ini kurang aman, minta penambahan PIN/tanggal lahir.
- **Jangan mengunggah file Excel/CSV ke GitHub.** `.gitignore` sudah memblokirnya. Data mahasiswa cukup berada di Google Sheet.
- Teks isian yang diawali `=`, `+`, `@` otomatis dinetralkan agar tidak menjadi rumus (anti injeksi rumus).
- Bagikan Google Sheet hanya ke pengelola. Mahasiswa tidak perlu akses Sheet.

## Pemecahan masalah
| Gejala | Penyebab / solusi |
|---|---|
| “Tidak bisa terhubung ke server” | `API_URL` salah/belum diisi, atau akses Web App belum **Anyone**. Deploy ulang sebagai versi baru. |
| “Sandi admin belum diatur” | Tambah `ADMIN_PASSWORD` di Script properties. |
| “Sheet … tidak ditemukan” | Nama sheet di Google Sheet berbeda dari Excel. Kembalikan nama aslinya. |
| Angka berbeda dengan Excel | Rumus belum selesai dihitung, atau fungsi tertentu tidak kompatibel di Google Sheets (periksa sel galat). |
| Respons lambat 3–10 detik | Normal untuk workbook berat; KHP & Raport Massal paling lama. |
| “Data … sudah berubah oleh pengguna lain” | Muat ulang halaman lalu ulangi perubahan. |
| Perubahan kode tidak terlihat | Deploy **New version** (lihat Langkah 2). |

## Mengubah struktur sheet di masa depan
Pemetaan kolom ada di `apps-script/Tables.gs` (huruf kolom, mana yang input/otomatis, daftar pilihan). Jika Anda menambah kolom di Excel, sesuaikan di file itu lalu deploy versi baru.
