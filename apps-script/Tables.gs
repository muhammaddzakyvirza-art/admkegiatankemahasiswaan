/**
 * Tables.gs — PEMETAAN SHEET EXCEL -> API
 * (dihasilkan dari struktur MY_BASE_update_v4.xlsx; jangan ubah kecuali struktur sheet Anda berubah)
 *
 *  c = huruf kolom di sheet | k = nama field di API | l = label | m = 'in' (isi manual) / 'auto' (rumus, tidak pernah ditimpa)
 *  t = tipe data            | ref = nama daftar pilihan (lihat REFS) | req = wajib diisi
 *  first/last = baris data pertama/terakhir | key = kolom penentu baris terisi
 */
var TABLES = {
 "mahasiswa": {
  "sheet": "Mahasiswa",
  "title": "Mahasiswa",
  "first": 6,
  "last": 999,
  "key": "B",
  "unique": "nim",
  "noDelete": true,
  "cols": [
   {
    "c": "A",
    "k": "no",
    "l": "No",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "B",
    "k": "nim",
    "l": "NIM",
    "m": "in",
    "t": "str",
    "req": true
   },
   {
    "c": "C",
    "k": "nama",
    "l": "Nama Lengkap",
    "m": "in",
    "t": "text",
    "req": true
   },
   {
    "c": "D",
    "k": "prodi",
    "l": "Program Studi",
    "m": "in",
    "t": "select",
    "ref": "prodi",
    "req": true
   },
   {
    "c": "E",
    "k": "angkatan",
    "l": "Angkatan",
    "m": "in",
    "t": "int",
    "req": true
   },
   {
    "c": "F",
    "k": "semester",
    "l": "Semester",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "G",
    "k": "jk",
    "l": "L/P",
    "m": "in",
    "t": "select",
    "ref": "jk"
   },
   {
    "c": "H",
    "k": "org",
    "l": "Organisasi / Ormawa",
    "m": "in",
    "t": "suggest",
    "ref": "org_combo"
   },
   {
    "c": "I",
    "k": "jabatan",
    "l": "Jabatan / Keterangan Organisasi",
    "m": "in",
    "t": "text"
   },
   {
    "c": "J",
    "k": "hp",
    "l": "No. HP / WA",
    "m": "in",
    "t": "str"
   },
   {
    "c": "K",
    "k": "email",
    "l": "Email",
    "m": "in",
    "t": "text"
   },
   {
    "c": "L",
    "k": "status",
    "l": "Status",
    "m": "in",
    "t": "select",
    "ref": "status_mhs"
   },
   {
    "c": "M",
    "k": "hadir",
    "l": "Jml Hadir",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "N",
    "k": "alpa",
    "l": "Jml Alpa",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "O",
    "k": "poin",
    "l": "Total Poin Pelanggaran",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "P",
    "k": "prestasi",
    "l": "Jml Prestasi",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "Q",
    "k": "ket",
    "l": "Keterangan",
    "m": "in",
    "t": "text"
   }
  ]
 },
 "kegiatan_wajib": {
  "sheet": "Kegiatan Wajib",
  "title": "Kegiatan Wajib",
  "first": 6,
  "last": 205,
  "key": "B",
  "uniqueAcross": [
   "kegiatan_wajib",
   "kegiatan_pilihan",
   "kegiatan_hmj"
  ],
  "cols": [
   {
    "c": "A",
    "k": "no",
    "l": "No",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "B",
    "k": "nama",
    "l": "Nama Kegiatan",
    "m": "in",
    "t": "text",
    "req": true
   },
   {
    "c": "C",
    "k": "jenis",
    "l": "Jenis Kegiatan",
    "m": "in",
    "t": "select",
    "ref": "jenis_kegiatan"
   },
   {
    "c": "D",
    "k": "penyelenggara",
    "l": "Penyelenggara (Ormawa)",
    "m": "in",
    "t": "select",
    "ref": "ormawa"
   },
   {
    "c": "E",
    "k": "mulai",
    "l": "Tanggal Mulai",
    "m": "in",
    "t": "date"
   },
   {
    "c": "F",
    "k": "selesai",
    "l": "Tanggal Selesai",
    "m": "in",
    "t": "date"
   },
   {
    "c": "G",
    "k": "tempat",
    "l": "Tempat",
    "m": "in",
    "t": "text"
   },
   {
    "c": "H",
    "k": "pj",
    "l": "Penanggung Jawab",
    "m": "in",
    "t": "text"
   },
   {
    "c": "I",
    "k": "target",
    "l": "Target Peserta",
    "m": "in",
    "t": "int"
   },
   {
    "c": "J",
    "k": "hadir",
    "l": "Hadir",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "K",
    "k": "izin",
    "l": "Izin",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "L",
    "k": "sakit",
    "l": "Sakit",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "M",
    "k": "alpa",
    "l": "Alpa",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "N",
    "k": "total",
    "l": "Total Tercatat",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "O",
    "k": "pct",
    "l": "% Hadir",
    "m": "auto",
    "t": "pct"
   },
   {
    "c": "P",
    "k": "dok",
    "l": "Dokumen Terarsip",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "Q",
    "k": "ket",
    "l": "Keterangan",
    "m": "in",
    "t": "text"
   },
   {
    "c": "R",
    "k": "dokumentasi",
    "l": "Dokumentasi",
    "m": "in",
    "t": "text"
   },
   {
    "c": "S",
    "k": "untuk_smt",
    "l": "Untuk Semester",
    "m": "in",
    "t": "text"
   },
   {
    "c": "T",
    "k": "smt_peserta",
    "l": "Semester Peserta",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "U",
    "k": "untuk_prodi",
    "l": "Untuk Program Studi",
    "m": "in",
    "t": "suggest",
    "ref": "prodi"
   }
  ]
 },
 "kegiatan_pilihan": {
  "sheet": "Kegiatan Pilihan",
  "title": "Kegiatan Pilihan",
  "first": 6,
  "last": 205,
  "key": "B",
  "uniqueAcross": [
   "kegiatan_wajib",
   "kegiatan_pilihan",
   "kegiatan_hmj"
  ],
  "cols": [
   {
    "c": "A",
    "k": "no",
    "l": "No",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "B",
    "k": "nama",
    "l": "Nama Kegiatan",
    "m": "in",
    "t": "text",
    "req": true
   },
   {
    "c": "C",
    "k": "jenis",
    "l": "Jenis Kegiatan",
    "m": "in",
    "t": "select",
    "ref": "jenis_kegiatan"
   },
   {
    "c": "D",
    "k": "penyelenggara",
    "l": "Penyelenggara (Ormawa)",
    "m": "in",
    "t": "select",
    "ref": "ormawa"
   },
   {
    "c": "E",
    "k": "mulai",
    "l": "Tanggal Mulai",
    "m": "in",
    "t": "date"
   },
   {
    "c": "F",
    "k": "selesai",
    "l": "Tanggal Selesai",
    "m": "in",
    "t": "date"
   },
   {
    "c": "G",
    "k": "tempat",
    "l": "Tempat",
    "m": "in",
    "t": "text"
   },
   {
    "c": "H",
    "k": "pj",
    "l": "Penanggung Jawab",
    "m": "in",
    "t": "text"
   },
   {
    "c": "I",
    "k": "target",
    "l": "Target Peserta",
    "m": "in",
    "t": "int"
   },
   {
    "c": "J",
    "k": "hadir",
    "l": "Hadir",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "K",
    "k": "izin",
    "l": "Izin",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "L",
    "k": "sakit",
    "l": "Sakit",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "M",
    "k": "alpa",
    "l": "Alpa",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "N",
    "k": "total",
    "l": "Total Tercatat",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "O",
    "k": "pct",
    "l": "% Hadir",
    "m": "auto",
    "t": "pct"
   },
   {
    "c": "P",
    "k": "dok",
    "l": "Dokumen Terarsip",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "Q",
    "k": "ket",
    "l": "Keterangan",
    "m": "in",
    "t": "text"
   },
   {
    "c": "R",
    "k": "dokumentasi",
    "l": "Dokumentasi",
    "m": "in",
    "t": "text"
   },
   {
    "c": "S",
    "k": "untuk_smt",
    "l": "Untuk Semester",
    "m": "in",
    "t": "text"
   },
   {
    "c": "T",
    "k": "smt_peserta",
    "l": "Semester Peserta",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "U",
    "k": "untuk_prodi",
    "l": "Untuk Program Studi",
    "m": "in",
    "t": "suggest",
    "ref": "prodi"
   },
   {
    "c": "V",
    "k": "jenis_skpp",
    "l": "Jenis Kegiatan SKPP",
    "m": "in",
    "t": "select",
    "ref": "bobot_label"
   },
   {
    "c": "Y",
    "k": "cek_poin",
    "l": "Cek Poin Otomatis",
    "m": "auto",
    "t": "text"
   }
  ]
 },
 "kegiatan_hmj": {
  "sheet": "Kegiatan HMJ",
  "title": "Kegiatan HMJ",
  "first": 6,
  "last": 205,
  "key": "B",
  "uniqueAcross": [
   "kegiatan_wajib",
   "kegiatan_pilihan",
   "kegiatan_hmj"
  ],
  "cols": [
   {
    "c": "A",
    "k": "no",
    "l": "No",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "B",
    "k": "nama",
    "l": "Nama Kegiatan",
    "m": "in",
    "t": "text",
    "req": true
   },
   {
    "c": "C",
    "k": "jenis",
    "l": "Jenis Kegiatan",
    "m": "in",
    "t": "select",
    "ref": "jenis_kegiatan"
   },
   {
    "c": "D",
    "k": "penyelenggara",
    "l": "Penyelenggara (Ormawa)",
    "m": "in",
    "t": "select",
    "ref": "ormawa"
   },
   {
    "c": "E",
    "k": "mulai",
    "l": "Tanggal Mulai",
    "m": "in",
    "t": "date"
   },
   {
    "c": "F",
    "k": "selesai",
    "l": "Tanggal Selesai",
    "m": "in",
    "t": "date"
   },
   {
    "c": "G",
    "k": "tempat",
    "l": "Tempat",
    "m": "in",
    "t": "text"
   },
   {
    "c": "H",
    "k": "pj",
    "l": "Penanggung Jawab",
    "m": "in",
    "t": "text"
   },
   {
    "c": "I",
    "k": "target",
    "l": "Target Peserta",
    "m": "in",
    "t": "int"
   },
   {
    "c": "J",
    "k": "hadir",
    "l": "Hadir",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "K",
    "k": "izin",
    "l": "Izin",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "L",
    "k": "sakit",
    "l": "Sakit",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "M",
    "k": "alpa",
    "l": "Alpa",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "N",
    "k": "total",
    "l": "Total Tercatat",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "O",
    "k": "pct",
    "l": "% Hadir",
    "m": "auto",
    "t": "pct"
   },
   {
    "c": "P",
    "k": "dok",
    "l": "Dokumen Terarsip",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "Q",
    "k": "ket",
    "l": "Keterangan",
    "m": "in",
    "t": "text"
   },
   {
    "c": "R",
    "k": "dokumentasi",
    "l": "Dokumentasi",
    "m": "in",
    "t": "text"
   },
   {
    "c": "S",
    "k": "untuk_smt",
    "l": "Untuk Semester",
    "m": "in",
    "t": "text"
   },
   {
    "c": "T",
    "k": "smt_peserta",
    "l": "Semester Peserta",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "U",
    "k": "untuk_prodi",
    "l": "Untuk Program Studi",
    "m": "in",
    "t": "suggest",
    "ref": "prodi"
   }
  ]
 },
 "pelanggaran": {
  "sheet": "Pelanggaran",
  "title": "Pelanggaran",
  "first": 6,
  "last": 505,
  "key": "D",
  "cols": [
   {
    "c": "A",
    "k": "no",
    "l": "No",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "B",
    "k": "tanggal",
    "l": "Tanggal Kejadian",
    "m": "in",
    "t": "date"
   },
   {
    "c": "C",
    "k": "kegiatan",
    "l": "Kegiatan Terkait",
    "m": "in",
    "t": "suggest",
    "ref": "kegiatan_all"
   },
   {
    "c": "D",
    "k": "nim",
    "l": "NIM",
    "m": "in",
    "t": "str",
    "req": true
   },
   {
    "c": "E",
    "k": "nama",
    "l": "Nama Mahasiswa",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "F",
    "k": "smt_prodi",
    "l": "Semester · Program Studi",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "G",
    "k": "uraian",
    "l": "Jenis / Uraian Pelanggaran",
    "m": "in",
    "t": "text",
    "req": true
   },
   {
    "c": "H",
    "k": "kategori",
    "l": "Kategori",
    "m": "in",
    "t": "select",
    "ref": "kategori_pelanggaran",
    "req": true
   },
   {
    "c": "I",
    "k": "poin",
    "l": "Poin",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "J",
    "k": "sanksi",
    "l": "Sanksi / Tindak Lanjut",
    "m": "in",
    "t": "text"
   },
   {
    "c": "K",
    "k": "status",
    "l": "Status Penanganan",
    "m": "in",
    "t": "select",
    "ref": "status_penanganan"
   },
   {
    "c": "L",
    "k": "pelapor",
    "l": "Pelapor / Pencatat",
    "m": "in",
    "t": "text"
   },
   {
    "c": "M",
    "k": "total_poin",
    "l": "Total Poin Mahasiswa",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "N",
    "k": "ket",
    "l": "Keterangan",
    "m": "in",
    "t": "text"
   }
  ]
 },
 "prestasi": {
  "sheet": "Prestasi",
  "title": "Prestasi",
  "first": 6,
  "last": 905,
  "key": "C",
  "cols": [
   {
    "c": "A",
    "k": "no",
    "l": "No",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "B",
    "k": "tanggal",
    "l": "Tanggal",
    "m": "in",
    "t": "date"
   },
   {
    "c": "C",
    "k": "nim",
    "l": "NIM",
    "m": "in",
    "t": "str",
    "req": true
   },
   {
    "c": "D",
    "k": "nama",
    "l": "Nama Mahasiswa",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "E",
    "k": "smt_prodi",
    "l": "Semester · Program Studi",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "F",
    "k": "prestasi",
    "l": "Nama Prestasi / Lomba",
    "m": "in",
    "t": "text",
    "req": true
   },
   {
    "c": "G",
    "k": "bidang",
    "l": "Bidang",
    "m": "in",
    "t": "select",
    "ref": "bidang_prestasi"
   },
   {
    "c": "H",
    "k": "tingkat",
    "l": "Tingkat",
    "m": "in",
    "t": "select",
    "ref": "tingkat_prestasi",
    "req": true
   },
   {
    "c": "I",
    "k": "capaian",
    "l": "Capaian",
    "m": "in",
    "t": "select",
    "ref": "capaian"
   },
   {
    "c": "J",
    "k": "penyelenggara",
    "l": "Penyelenggara",
    "m": "in",
    "t": "text"
   },
   {
    "c": "K",
    "k": "lokasi",
    "l": "Lokasi",
    "m": "in",
    "t": "text"
   },
   {
    "c": "L",
    "k": "tim",
    "l": "Individu / Tim",
    "m": "in",
    "t": "select",
    "ref": "individu_tim"
   },
   {
    "c": "M",
    "k": "dosen",
    "l": "Dosen Pembimbing",
    "m": "in",
    "t": "text"
   },
   {
    "c": "N",
    "k": "sertifikat",
    "l": "No. Sertifikat / SK",
    "m": "in",
    "t": "text"
   },
   {
    "c": "O",
    "k": "link",
    "l": "Link Bukti",
    "m": "in",
    "t": "text"
   },
   {
    "c": "P",
    "k": "ket",
    "l": "Keterangan",
    "m": "in",
    "t": "text"
   },
   {
    "c": "Q",
    "k": "smt_skpp",
    "l": "Semester SKPP",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "R",
    "k": "status",
    "l": "Status ke KHP / Raport",
    "m": "auto",
    "t": "text"
   }
  ]
 },
 "arsip": {
  "sheet": "Arsip Dokumen",
  "title": "Arsip Dokumen",
  "first": 6,
  "last": 505,
  "key": "E",
  "cols": [
   {
    "c": "A",
    "k": "no",
    "l": "No",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "B",
    "k": "kode",
    "l": "Kode Arsip",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "C",
    "k": "tanggal",
    "l": "Tanggal Dokumen",
    "m": "in",
    "t": "date"
   },
   {
    "c": "D",
    "k": "nomor",
    "l": "Nomor Dokumen",
    "m": "in",
    "t": "text"
   },
   {
    "c": "E",
    "k": "judul",
    "l": "Nama / Judul Dokumen",
    "m": "in",
    "t": "text",
    "req": true
   },
   {
    "c": "F",
    "k": "jenis",
    "l": "Jenis Dokumen",
    "m": "in",
    "t": "select",
    "ref": "jenis_dokumen"
   },
   {
    "c": "G",
    "k": "kegiatan",
    "l": "Nama Kegiatan",
    "m": "in",
    "t": "suggest",
    "ref": "kegiatan_all"
   },
   {
    "c": "H",
    "k": "unit",
    "l": "Unit / Ormawa",
    "m": "in",
    "t": "suggest",
    "ref": "ormawa"
   },
   {
    "c": "I",
    "k": "pengelola",
    "l": "Pengelola Arsip",
    "m": "in",
    "t": "text"
   },
   {
    "c": "J",
    "k": "lokasi",
    "l": "Lokasi Simpan Fisik",
    "m": "in",
    "t": "text"
   },
   {
    "c": "K",
    "k": "link",
    "l": "Link File Digital",
    "m": "in",
    "t": "text"
   },
   {
    "c": "L",
    "k": "status",
    "l": "Status Arsip",
    "m": "in",
    "t": "select",
    "ref": "status_arsip"
   },
   {
    "c": "M",
    "k": "ket",
    "l": "Keterangan",
    "m": "in",
    "t": "text"
   }
  ]
 },
 "rekap_skpp": {
  "sheet": "Rekap SKP2",
  "title": "Rekap SKPP",
  "first": 6,
  "last": 1002,
  "key": "B",
  "readonly": true,
  "cols": [
   {
    "c": "A",
    "k": "no",
    "l": "No",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "B",
    "k": "nim",
    "l": "NIM",
    "m": "auto",
    "t": "str"
   },
   {
    "c": "C",
    "k": "nama",
    "l": "Nama Mahasiswa",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "D",
    "k": "prodi",
    "l": "Program Studi",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "E",
    "k": "semester",
    "l": "Semester",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "F",
    "k": "kode",
    "l": "Kode Semester",
    "m": "auto",
    "t": "str"
   },
   {
    "c": "G",
    "k": "wajib",
    "l": "SKPP Wajib",
    "m": "auto",
    "t": "dec"
   },
   {
    "c": "H",
    "k": "pilihan",
    "l": "SKPP Pilihan",
    "m": "auto",
    "t": "dec"
   },
   {
    "c": "I",
    "k": "total",
    "l": "Total SKPP",
    "m": "auto",
    "t": "dec"
   },
   {
    "c": "J",
    "k": "target",
    "l": "Target Semester",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "K",
    "k": "huruf",
    "l": "Huruf",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "L",
    "k": "predikat",
    "l": "Predikat",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "M",
    "k": "ketentuan",
    "l": "Ketentuan Uang Ekstrakurikuler",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "N",
    "k": "status",
    "l": "Status Target",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "O",
    "k": "catatan",
    "l": "Catatan / Kekurangan",
    "m": "auto",
    "t": "text"
   }
  ]
 },
 "tampil_wajib": {
  "sheet": "Tampil Wajib",
  "title": "Penampilan Wajib",
  "first": 6,
  "last": 505,
  "key": "C",
  "cols": [
   {
    "c": "A",
    "k": "no",
    "l": "No",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "B",
    "k": "tanggal",
    "l": "Tanggal",
    "m": "in",
    "t": "date"
   },
   {
    "c": "C",
    "k": "nim",
    "l": "NIM",
    "m": "in",
    "t": "str",
    "req": true
   },
   {
    "c": "D",
    "k": "nama",
    "l": "Nama Mahasiswa",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "E",
    "k": "semester",
    "l": "Semester (1–8)",
    "m": "in",
    "t": "int",
    "req": true
   },
   {
    "c": "F",
    "k": "kegiatan",
    "l": "Kegiatan Wajib",
    "m": "in",
    "t": "select",
    "ref": "tampil_kegiatan",
    "req": true
   },
   {
    "c": "G",
    "k": "tampil",
    "l": "Tampil?",
    "m": "in",
    "t": "select",
    "ref": "tampil_status",
    "req": true
   },
   {
    "c": "H",
    "k": "ket",
    "l": "Keterangan",
    "m": "in",
    "t": "text"
   }
  ]
 },
 "poin_pilihan": {
  "sheet": "Poin Pilihan",
  "title": "Poin Pilihan",
  "first": 6,
  "last": 1005,
  "key": "G",
  "addEmpty": [
   "C",
   "G"
  ],
  "reuseSlot": "C",
  "cols": [
   {
    "c": "A",
    "k": "no",
    "l": "No",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "B",
    "k": "tanggal",
    "l": "Tanggal",
    "m": "in",
    "t": "date"
   },
   {
    "c": "C",
    "k": "nim",
    "l": "NIM",
    "m": "in",
    "t": "str",
    "req": true
   },
   {
    "c": "D",
    "k": "nama",
    "l": "Nama Mahasiswa",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "E",
    "k": "prodi",
    "l": "Program Studi",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "F",
    "k": "semester",
    "l": "Semester",
    "m": "auto",
    "t": "int"
   },
   {
    "c": "G",
    "k": "jenis",
    "l": "Jenis Kegiatan SKPP",
    "m": "in",
    "t": "select",
    "ref": "skpp_pilihan",
    "req": true
   },
   {
    "c": "H",
    "k": "kegiatan",
    "l": "Nama Kegiatan / Keterangan",
    "m": "in",
    "t": "text",
    "req": true
   },
   {
    "c": "I",
    "k": "bidang",
    "l": "Bidang",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "J",
    "k": "tingkat",
    "l": "Tingkat",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "K",
    "k": "jabatan",
    "l": "Jabatan / Partisipasi / Prestasi",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "L",
    "k": "bobot",
    "l": "Bobot SKPP",
    "m": "auto",
    "t": "dec"
   },
   {
    "c": "M",
    "k": "bukti",
    "l": "Bukti Fisik",
    "m": "in",
    "t": "text"
   },
   {
    "c": "N",
    "k": "link",
    "l": "Link Bukti",
    "m": "in",
    "t": "text"
   },
   {
    "c": "O",
    "k": "validasi",
    "l": "Validasi",
    "m": "auto",
    "t": "text"
   },
   {
    "c": "P",
    "k": "poin",
    "l": "Poin Sah",
    "m": "auto",
    "t": "dec"
   }
  ]
 }
};

// Daftar pilihan yang dibaca langsung dari sheet: [nama sheet, rentang]
var REFS = {
 "prodi": [
  "Referensi",
  "L5:L40"
 ],
 "ormawa": [
  "Referensi",
  "M5:M40"
 ],
 "status_mhs": [
  "Referensi",
  "N5:N40"
 ],
 "jk": [
  "Referensi",
  "O5:O40"
 ],
 "kategori_pelanggaran": [
  "Referensi",
  "B5:B40"
 ],
 "status_penanganan": [
  "Referensi",
  "D5:D40"
 ],
 "bidang_prestasi": [
  "Referensi",
  "H5:H40"
 ],
 "tingkat_prestasi": [
  "Referensi",
  "T5:T40"
 ],
 "capaian": [
  "Referensi",
  "G5:G40"
 ],
 "jenis_kegiatan": [
  "Referensi",
  "I5:I40"
 ],
 "jenis_dokumen": [
  "Referensi",
  "J5:J40"
 ],
 "status_arsip": [
  "Referensi",
  "K5:K40"
 ],
 "individu_tim": [
  "Referensi",
  "P5:P40"
 ],
 "kegiatan_all": [
  "Referensi",
  "R5:R230"
 ],
 "skpp_pilihan": [
  "Poin Pilihan",
  "V6:V60"
 ],
 "org_combo": [
  "Pilihan Organisasi",
  "B6:B45"
 ],
 "bobot_label": [
  "Bobot Pilihan",
  "B6:B405"
 ]
};

var STATIC_REFS = {
 "tampil_status": [
  "Ya",
  "Belum Maju",
  "Tidak Ada Jadwal",
  "Tidak"
 ]
};

// Formulir pengajuan di portal mahasiswa
var FORMS = {
 "Kegiatan Pilihan": {
  "note": "Untuk kegiatan yang tidak punya daftar hadir: panitia, pemateri, pengurus, atau kegiatan di luar kampus.",
  "fields": [
   {
    "k": "lokasi",
    "l": "Lokasi kegiatan",
    "t": "static",
    "ref": "Dalam kampus|Luar kampus"
   },
   {
    "k": "jenisSkpp",
    "l": "Jenis Kegiatan SKPP",
    "t": "select",
    "ref": "skpp_pilihan",
    "req": true
   },
   {
    "k": "nama",
    "l": "Nama Kegiatan",
    "t": "text",
    "req": true
   },
   {
    "k": "tanggal",
    "l": "Tanggal Kegiatan",
    "t": "date",
    "req": true
   },
   {
    "k": "penyelenggara",
    "l": "Penyelenggara",
    "t": "text"
   },
   {
    "k": "tempat",
    "l": "Tempat",
    "t": "text"
   },
   {
    "k": "jabatan",
    "l": "Jabatan / Peran",
    "t": "text"
   },
   {
    "k": "link",
    "l": "Link Bukti",
    "t": "text",
    "ph": "https://"
   },
   {
    "k": "ket",
    "l": "Keterangan",
    "t": "area"
   }
  ]
 },
 "Prestasi": {
  "note": "Prestasi atau perlombaan di dalam kampus (tingkat Kampus) maupun di luar kampus.",
  "fields": [
   {
    "k": "nama",
    "l": "Nama Prestasi / Lomba",
    "t": "text",
    "req": true
   },
   {
    "k": "tanggal",
    "l": "Tanggal",
    "t": "date",
    "req": true
   },
   {
    "k": "bidang",
    "l": "Bidang",
    "t": "select",
    "ref": "bidang_prestasi"
   },
   {
    "k": "tingkat",
    "l": "Tingkat",
    "t": "select",
    "ref": "tingkat_prestasi",
    "req": true
   },
   {
    "k": "capaian",
    "l": "Capaian",
    "t": "select",
    "ref": "capaian",
    "req": true
   },
   {
    "k": "penyelenggara",
    "l": "Penyelenggara",
    "t": "text"
   },
   {
    "k": "lokasi",
    "l": "Lokasi",
    "t": "text"
   },
   {
    "k": "tim",
    "l": "Individu / Tim",
    "t": "select",
    "ref": "individu_tim"
   },
   {
    "k": "dosen",
    "l": "Dosen Pembimbing",
    "t": "text"
   },
   {
    "k": "sertifikat",
    "l": "No. Sertifikat / SK",
    "t": "text"
   },
   {
    "k": "link",
    "l": "Link Bukti",
    "t": "text",
    "ph": "https://"
   },
   {
    "k": "ket",
    "l": "Keterangan",
    "t": "area"
   }
  ]
 },
 "Organisasi": {
  "note": "Jabatan organisasi dibuktikan dengan SK pengurus yang sah.",
  "fields": [
   {
    "k": "org",
    "l": "Organisasi / Ormawa",
    "t": "orgsel",
    "ref": "org_combo",
    "req": true
   },
   {
    "k": "jabatan",
    "l": "Jabatan",
    "t": "jabsel",
    "ref": "org_combo",
    "req": true
   },
   {
    "k": "periode",
    "l": "Periode Kepengurusan",
    "t": "text",
    "ph": "2026/2027"
   },
   {
    "k": "sk",
    "l": "No. SK Kepengurusan",
    "t": "text"
   },
   {
    "k": "link",
    "l": "Link Bukti SK",
    "t": "text",
    "ph": "https://"
   },
   {
    "k": "ket",
    "l": "Keterangan",
    "t": "area"
   }
  ]
 }
};
