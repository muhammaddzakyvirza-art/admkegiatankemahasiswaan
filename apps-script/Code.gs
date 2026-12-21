/**
 * Sistem Kemahasiswaan STAI As-Sunnah — API Google Apps Script
 * ---------------------------------------------------------------------------
 * Skrip ini "menempel" pada Google Sheet (hasil unggah MY_BASE_update_v4.xlsx).
 * Sheet tetap menjadi MESIN HITUNG: semua rumus SKPP/KHP/Rekap Anda tidak diubah.
 * Web hanya membaca hasilnya dan menulis ke sel input (header biru tua).
 *
 * Pemetaan kolom ada di Tables.gs. Panduan pemasangan: lihat README.md.
 */

var VERSION = '1.0.0';
var TOKEN_TTL = 21600;               // 6 jam (batas maksimum CacheService)
var SHEET_PENGAJUAN = 'Pengajuan';
var ABS = { first: 6, colFrom: 5, colTo: 189, hdrName: 4, hdrDate: 5 };   // Absensi!E:GG
var ABS_KAT = [[5, 64, 'wajib'], [65, 104, 'pilihan'], [105, 144, 'hmj'], [145, 189, 'sisipan']];
var PJ = { ID: 1, TGL: 2, NIM: 3, NAMA: 4, JENIS: 5, JUDUL: 6, TINGKAT: 7, BUKTI: 8, STATUS: 9, CATATAN: 10, DATA: 11, APPLIED: 12, TGLV: 13 };
var PJ_HEAD = ['ID', 'Tanggal Kirim', 'NIM', 'Nama Mahasiswa', 'Jenis Pengajuan', 'Judul / Nama', 'Tingkat / Peran', 'Bukti (Link)',
  'Status Verifikasi', 'Catatan Admin', 'Data (JSON)', 'Diterapkan ke Sheet', 'Tanggal Verifikasi'];
var STATUS_PJ = ['Menunggu verifikasi', 'Disetujui', 'Perlu revisi'];
var JABATAN = ['Sekertaris/Bendahara', 'Wakil Ketua', 'Ketua Divisi', 'Ketua', 'Anggota'];

// =============================================================================
//  PINTU MASUK
// =============================================================================
function doGet() {
  return json_({ ok: true, data: { name: 'API Sistem Kemahasiswaan STAI As-Sunnah', version: VERSION, time: new Date().toISOString() } });
}

function doPost(e) {
  var out;
  try {
    var req = JSON.parse(e.postData.contents);
    out = { ok: true, data: route_(req) };
  } catch (err) {
    out = { ok: false, error: err.userMessage || 'Terjadi kesalahan di server. Coba lagi atau hubungi admin.', code: err.code || 'ERR' };
    if (!err.userMessage) console.error(err.stack || err);
  }
  return json_(out);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function fail_(msg, code) {
  var e = new Error(msg); e.userMessage = msg; e.code = code || 'BAD'; throw e;
}

var ACTIONS = {
  'ping':             { auth: null,    fn: ping_ },
  'login.admin':      { auth: null,    fn: loginAdmin_ },
  'login.mhs':        { auth: null,    fn: loginMhs_ },
  'logout':           { auth: 'any',   fn: logout_ },
  'refs':             { auth: 'any',   fn: function () { return getRefs_(); } },
  'dashboard':        { auth: 'admin', fn: dashboard_ },
  'table.list':       { auth: 'admin', fn: tableList_ },
  'table.add':        { auth: 'admin', fn: tableAdd_ },
  'table.update':     { auth: 'admin', fn: tableUpdate_ },
  'table.remove':     { auth: 'admin', fn: tableRemove_ },
  'absensi.get':      { auth: 'admin', fn: absensiGet_ },
  'absensi.save':     { auth: 'admin', fn: absensiSave_ },
  'pengajuan.list':   { auth: 'admin', fn: pengajuanList_ },
  'pengajuan.review': { auth: 'admin', fn: pengajuanReview_ },
  'khp.get':          { auth: 'any',   fn: khpGet_ },
  'raport.massal':    { auth: 'admin', fn: raportMassal_ },
  'surat.templates':  { auth: 'admin', fn: suratTemplates_ },
  'mhs.me':           { auth: 'mhs',   fn: mhsMe_ },
  'mhs.submit':       { auth: 'mhs',   fn: mhsSubmit_ },
  'mhs.riwayat':      { auth: 'mhs',   fn: mhsRiwayat_ }
};

function route_(req) {
  var a = ACTIONS[req.action];
  if (!a) fail_('Aksi tidak dikenal.', 'BAD');
  var sess = null;
  if (a.auth) {
    sess = getSession_(req.token);
    if (!sess) fail_('Sesi berakhir. Silakan masuk lagi.', 'AUTH');
    if (a.auth !== 'any' && sess.role !== a.auth) fail_('Anda tidak punya akses ke fitur ini.', 'FORBIDDEN');
  }
  return a.fn(req, sess);
}

// =============================================================================
//  SESI & LOGIN
// =============================================================================
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k); }

function newSession_(data) {
  var token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  CacheService.getScriptCache().put('sess_' + token, JSON.stringify(data), TOKEN_TTL);
  return token;
}

function getSession_(token) {
  if (!token || typeof token !== 'string' || token.length < 40) return null;
  var raw = CacheService.getScriptCache().get('sess_' + token);
  return raw ? JSON.parse(raw) : null;
}

function logout_(req) {
  if (req.token) CacheService.getScriptCache().remove('sess_' + req.token);
  return { bye: true };
}

function safeEq_(a, b) {
  a = String(a); b = String(b);
  var d = a.length ^ b.length;
  for (var i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}

function loginAdmin_(req) {
  var pw = prop_('ADMIN_PASSWORD');
  if (!pw) fail_('Sandi admin belum diatur di server (Script Properties → ADMIN_PASSWORD).', 'CONFIG');
  var cache = CacheService.getScriptCache();
  var fails = Number(cache.get('adminfail') || 0);
  if (fails >= 8) fail_('Terlalu banyak percobaan salah. Coba lagi dalam beberapa menit.', 'LOCKED');
  if (!safeEq_(req.password || '', pw)) {
    cache.put('adminfail', String(fails + 1), 300);
    Utilities.sleep(700);
    fail_('Kata sandi salah.', 'LOGIN');
  }
  cache.remove('adminfail');
  return { token: newSession_({ role: 'admin' }), role: 'admin' };
}

function loginMhs_(req) {
  var nim = String(req.nim || '').trim();
  if (!nim) fail_('NIM belum diisi.', 'LOGIN');
  var found = findMahasiswa_(nim);
  if (!found) { Utilities.sleep(400); fail_('NIM tidak ditemukan. Periksa lagi atau hubungi admin.', 'LOGIN'); }
  var token = newSession_({ role: 'mhs', nim: found.nim, nama: found.nama });
  return { token: token, role: 'mhs', nim: found.nim, nama: found.nama };
}

function ping_() {
  var missing = [];
  var need = ['Mahasiswa', 'Absensi', 'Rekap SKP2', 'Beranda', 'KHP', 'Referensi'];
  need.forEach(function (n) { if (!ss_().getSheetByName(n)) missing.push(n); });
  return { name: 'API Sistem Kemahasiswaan', version: VERSION, sheetsOk: missing.length === 0, missingSheets: missing };
}

// =============================================================================
//  UTILITAS SHEET
// =============================================================================
var _ss = null;
function ss_() {
  if (_ss) return _ss;
  var id = prop_('SPREADSHEET_ID');
  _ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!_ss) throw new Error('Spreadsheet tidak ditemukan. Pasang skrip dari menu Ekstensi → Apps Script di Google Sheet.');
  return _ss;
}

function sheet_(name) {
  var sh = ss_().getSheetByName(name);
  if (!sh) fail_('Sheet "' + name + '" tidak ditemukan di Google Sheet. Pastikan nama sheet sama dengan di Excel.', 'CONFIG');
  return sh;
}

function colNum_(letter) {
  var n = 0;
  for (var i = 0; i < letter.length; i++) n = n * 26 + (letter.charCodeAt(i) - 64);
  return n;
}

function blank_(v) { return v === null || v === undefined || String(v).trim() === ''; }
var ERR_RE = /^#(N\/A|REF!|VALUE!|DIV\/0!|NAME\?|NUM!|NULL!|ERROR!)/;

function tz_() { return ss_().getSpreadsheetTimeZone() || 'Asia/Jakarta'; }

function clean_(v, type) {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return Utilities.formatDate(v, tz_(), 'yyyy-MM-dd');
  if (typeof v === 'string') {
    if (ERR_RE.test(v)) return '';
    return (type === 'str') ? v.trim() : v;
  }
  if (typeof v === 'number') {
    if (type === 'str') return String(v);
    if (isNaN(v)) return '';
    return v;
  }
  return v;
}

function tableDef_(name) {
  var t = TABLES[name];
  if (!t) fail_('Tabel tidak dikenal.', 'BAD');
  return t;
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  try { lock.waitLock(28000); } catch (e) { fail_('Server sedang sibuk. Coba lagi sebentar lagi.', 'BUSY'); }
  try { return fn(); } finally { lock.releaseLock(); }
}

function invalidateRefs_() { try { CacheService.getScriptCache().remove('refs_v1'); } catch (e) {} }

// =============================================================================
//  DAFTAR PILIHAN (dropdown)
// =============================================================================
function readList_(sheetName, a1) {
  var sh = ss_().getSheetByName(sheetName);
  if (!sh) return [];
  var vals = sh.getRange(a1).getValues();
  var seen = {}, out = [];
  for (var i = 0; i < vals.length; i++) for (var j = 0; j < vals[i].length; j++) {
    var v = vals[i][j];
    if (blank_(v)) continue;
    v = String(v).trim();
    if (/^Catatan:/i.test(v) || ERR_RE.test(v) || seen[v]) continue;
    seen[v] = 1; out.push(v);
  }
  return out;
}

function tampilKegiatan_() {
  var sh = ss_().getSheetByName('Bobot SKP2');
  if (!sh) return [];
  var v = sh.getRange('D31:H130').getValues(), seen = {}, out = [];
  for (var i = 0; i < v.length; i++) {
    var nama = String(v[i][0] || '').trim();
    if (nama && String(v[i][4]).trim() === 'Tampil' && !seen[nama]) { seen[nama] = 1; out.push(nama); }
  }
  return out;
}

function params_() {
  var sh = ss_().getSheetByName('Bobot SKP2');
  if (!sh) return {};
  var g = function (a1) { return clean_(sh.getRange(a1).getValue()); };
  return { tahun: g('B6'), semesterBerjalan: g('B7'), wajibMax: g('E6'), pilihanMin: g('E7'), target: g('B10'), periode: g('B12') };
}

function getRefs_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('refs_v1');
  if (hit) return JSON.parse(hit);
  var lists = {};
  Object.keys(REFS).forEach(function (k) { lists[k] = readList_(REFS[k][0], REFS[k][1]); });
  lists.tampil_kegiatan = tampilKegiatan_();
  Object.keys(STATIC_REFS).forEach(function (k) { lists[k] = STATIC_REFS[k]; });
  var out = { lists: lists, forms: FORMS, params: params_() };
  try { cache.put('refs_v1', JSON.stringify(out), 300); } catch (e) { /* >100KB: tidak di-cache */ }
  return out;
}

function listOf_(ref) {
  var r = getRefs_().lists[ref];
  return r || [];
}

// =============================================================================
//  TABEL GENERIK (Mahasiswa, Kegiatan, Pelanggaran, Prestasi, Arsip, Rekap, ...)
// =============================================================================
function lastRowOf_(t, sh) { return Math.min(t.last, sh.getMaxRows()); }
function maxColOf_(t) { return Math.max.apply(null, t.cols.map(function (c) { return colNum_(c.c); })); }

function colByKey_(t, k) {
  for (var i = 0; i < t.cols.length; i++) if (t.cols[i].k === k) return t.cols[i];
  return null;
}

function rowToObj_(t, rowVals, rowNum) {
  var o = { _row: rowNum };
  t.cols.forEach(function (c) { o[c.k] = clean_(rowVals[colNum_(c.c) - 1], c.t); });
  return o;
}

function metaCols_(t) {
  return t.cols.map(function (c) {
    var m = { k: c.k, l: c.l, m: t.readonly ? 'auto' : c.m, t: c.t };
    if (c.ref) m.ref = c.ref;
    if (c.req) m.req = true;
    return m;
  });
}

function readTable_(t) {
  var sh = sheet_(t.sheet);
  var last = lastRowOf_(t, sh), n = last - t.first + 1;
  if (n < 1) return [];
  var vals = sh.getRange(t.first, 1, n, maxColOf_(t)).getValues();
  var keyIdx = colNum_(t.key) - 1, rows = [];
  for (var i = 0; i < n; i++) if (!blank_(vals[i][keyIdx])) rows.push(rowToObj_(t, vals[i], t.first + i));
  return rows;
}

function tableList_(req) {
  var t = tableDef_(req.table);
  return { table: req.table, title: t.title, readonly: !!t.readonly, noDelete: !!t.noDelete, columns: metaCols_(t), rows: readTable_(t) };
}

function needWrite_(t) { if (t.readonly) fail_('Tabel ini hanya-baca (diisi otomatis oleh rumus).', 'BAD'); }

// --- konversi nilai web -> sel sheet
function toCell_(col, v) {
  if (v === null || v === undefined) v = '';
  if (col.t === 'date') {
    if (blank_(v)) return '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v))) fail_('Tanggal "' + col.l + '" tidak valid.', 'BAD');
    return Utilities.parseDate(String(v), tz_(), 'yyyy-MM-dd');
  }
  if (col.t === 'int' || col.t === 'num' || col.t === 'dec') {
    if (blank_(v)) return '';
    var n = Number(String(v).replace(',', '.'));
    if (!isFinite(n)) fail_('"' + col.l + '" harus berupa angka.', 'BAD');
    return n;
  }
  v = String(v).trim();
  if (v.length > 1000) fail_('Isi "' + col.l + '" terlalu panjang.', 'BAD');
  // cegah injeksi rumus: teks yang diawali = + @ diperlakukan sebagai teks biasa
  if (col.t !== 'str' && /^[=+@]|^-\S/.test(v)) v = "'" + v;
  return v;
}

function applyFormat_(range, col) {
  if (col.t === 'date') range.setNumberFormat('dd/mm/yyyy');
  else if (col.t === 'str') range.setNumberFormat('@');
}

function validateRecord_(t, rec, isNew) {
  t.cols.forEach(function (c) {
    if (c.m !== 'in') return;
    var has = Object.prototype.hasOwnProperty.call(rec, c.k);
    var v = rec[c.k];
    if (c.req && (isNew || has) && blank_(v)) fail_('"' + c.l + '" wajib diisi.', 'BAD');
    if (has && !blank_(v) && c.t === 'select' && c.ref) {
      var opts = listOf_(c.ref), s = String(v).trim().toLowerCase(), ok = false;
      for (var i = 0; i < opts.length; i++) if (String(opts[i]).toLowerCase() === s) { ok = true; break; }
      if (!ok && opts.length) fail_('Nilai "' + v + '" tidak ada di daftar pilihan "' + c.l + '".', 'BAD');
    }
  });
}

function sameStr_(a, b) { return String(a).trim().toLowerCase() === String(b).trim().toLowerCase(); }

function checkUnique_(t, rec, selfRow, selfTable) {
  if (t.unique) {
    var c = colByKey_(t, t.unique), v = rec[t.unique];
    if (!blank_(v)) {
      var sh = sheet_(t.sheet), col = colNum_(c.c);
      var vals = sh.getRange(t.first, col, lastRowOf_(t, sh) - t.first + 1, 1).getValues();
      for (var i = 0; i < vals.length; i++) if (!blank_(vals[i][0]) && sameStr_(vals[i][0], v) && (t.first + i) !== selfRow)
        fail_(c.l + ' "' + v + '" sudah terdaftar.', 'DUP');
    }
  }
  if (t.uniqueAcross && !blank_(rec.nama)) {
    t.uniqueAcross.forEach(function (tn) {
      var u = TABLES[tn], sh2 = sheet_(u.sheet), col2 = colNum_(u.key);
      var vals2 = sh2.getRange(u.first, col2, lastRowOf_(u, sh2) - u.first + 1, 1).getValues();
      for (var i = 0; i < vals2.length; i++) {
        var isSelf = (u.sheet === t.sheet && (u.first + i) === selfRow);
        if (!blank_(vals2[i][0]) && sameStr_(vals2[i][0], rec.nama) && !isSelf)
          fail_('Nama kegiatan "' + rec.nama + '" sudah dipakai (di ' + u.title + '). Nama kegiatan harus unik.', 'DUP');
      }
    });
  }
}

function findAddRow_(t, sh, rec) {
  var last = lastRowOf_(t, sh), n = last - t.first + 1;
  var empties = (t.addEmpty || [t.key]).map(function (L) { return sh.getRange(t.first, colNum_(L), n, 1).getValues(); });
  if (t.reuseSlot && !blank_(rec.nim)) {              // pakai baris "slot" milik mahasiswa itu bila masih kosong
    var slot = sh.getRange(t.first, colNum_(t.reuseSlot), n, 1).getValues();
    var keyv = sh.getRange(t.first, colNum_(t.key), n, 1).getValues();
    for (var j = 0; j < n; j++) if (!blank_(slot[j][0]) && sameStr_(slot[j][0], rec.nim) && blank_(keyv[j][0])) return t.first + j;
  }
  for (var i = 0; i < n; i++) {
    var all = true;
    for (var k = 0; k < empties.length; k++) if (!blank_(empties[k][i][0])) { all = false; break; }
    if (all) return t.first + i;
  }
  fail_('Kapasitas sheet "' + t.sheet + '" penuh (sampai baris ' + last + '). Perpanjang baris & rumus di Google Sheet.', 'FULL');
}

function writeRecord_(t, sh, row, rec, isUpdate) {
  var formulas = null;
  if (isUpdate) {
    var mc = maxColOf_(t);
    formulas = sh.getRange(row, 1, 1, mc).getFormulas()[0];
  }
  t.cols.forEach(function (c) {
    if (c.m !== 'in') return;
    if (!Object.prototype.hasOwnProperty.call(rec, c.k)) return;
    var v = rec[c.k], rng = sh.getRange(row, colNum_(c.c));
    if (blank_(v)) {
      if (isUpdate && !formulas[colNum_(c.c) - 1]) rng.clearContent();   // jangan hapus sel berisi rumus
      return;
    }
    applyFormat_(rng, c);
    rng.setValue(toCell_(c, v));
  });
}

function tableAdd_(req) {
  var t = tableDef_(req.table); needWrite_(t);
  var rec = req.record || {};
  return withLock_(function () {
    validateRecord_(t, rec, true);
    checkUnique_(t, rec, -1);
    var sh = sheet_(t.sheet);
    var row = findAddRow_(t, sh, rec);
    writeRecord_(t, sh, row, rec, false);
    SpreadsheetApp.flush(); invalidateRefs_();
    return { row: row };
  });
}

function checkRow_(t, sh, row, expect) {
  row = Number(row);
  if (!row || row < t.first || row > lastRowOf_(t, sh)) fail_('Baris tidak valid.', 'BAD');
  var cur = sh.getRange(row, colNum_(t.key)).getValue();
  if (blank_(cur)) fail_('Baris ini sudah kosong / berubah. Muat ulang data.', 'STALE');
  if (!blank_(expect) && !sameStr_(cur, expect)) fail_('Data pada baris ini sudah berubah oleh pengguna lain. Muat ulang lalu coba lagi.', 'STALE');
  return row;
}

function tableUpdate_(req) {
  var t = tableDef_(req.table); needWrite_(t);
  var rec = req.record || {};
  return withLock_(function () {
    var sh = sheet_(t.sheet);
    var row = checkRow_(t, sh, req.row, req.expect);
    validateRecord_(t, rec, false);
    checkUnique_(t, rec, row);
    writeRecord_(t, sh, row, rec, true);
    SpreadsheetApp.flush(); invalidateRefs_();
    return { row: row };
  });
}

function tableRemove_(req) {
  var t = tableDef_(req.table); needWrite_(t);
  if (t.noDelete) fail_('Data ini tidak dihapus dari web. Ubah kolom Status menjadi Nonaktif / Lulus / Cuti.', 'BAD');
  return withLock_(function () {
    var sh = sheet_(t.sheet);
    var row = checkRow_(t, sh, req.row, req.expect);
    var mc = maxColOf_(t), formulas = sh.getRange(row, 1, 1, mc).getFormulas()[0];
    t.cols.forEach(function (c) {
      if (c.m === 'in' && !formulas[colNum_(c.c) - 1]) sh.getRange(row, colNum_(c.c)).clearContent();
    });
    SpreadsheetApp.flush(); invalidateRefs_();
    return { row: row };
  });
}

// =============================================================================
//  DASHBOARD
// =============================================================================
function dashboard_() {
  var sh = sheet_('Beranda');
  var kpi = sh.getRange('B6:I6').getValues()[0];
  var rekap = sh.getRange('B10:I13').getValues();
  var att = sh.getRange('B32:C35').getValues();
  var pel = sh.getRange('E32:F34').getValues();
  var bid = sh.getRange('H32:I38').getValues();
  var N = function (v) { v = Number(v); return isFinite(v) ? v : 0; };
  return {
    kpi: { mahasiswa: N(kpi[0]), kegiatan: N(kpi[1]), absensi: N(kpi[2]), pctHadir: N(kpi[3]), pelanggaran: N(kpi[4]),
      prestasiDalam: N(kpi[5]), prestasiLuar: N(kpi[6]), arsip: N(kpi[7]) },
    rekap: rekap.map(function (r) { return { label: String(r[0]), jumlah: N(r[2]), hadir: N(r[3]), izin: N(r[4]), sakit: N(r[5]), alpa: N(r[6]), pct: N(r[7]) }; }),
    kehadiran: att.map(function (r) { return { label: String(r[0]), n: N(r[1]) }; }),
    pelanggaran: pel.map(function (r) { return { label: String(r[0]), n: N(r[1]) }; }),
    bidang: bid.filter(function (r) { return r[0] && /\S/.test(String(r[0])) && !/^Bidang prestasi =/.test(String(r[0])); })
      .map(function (r) { return { label: String(r[0]), n: N(r[1]) }; }),
    params: params_()
  };
}

// =============================================================================
//  ABSENSI (matriks mahasiswa x kegiatan; sel diisi H / I / S / A)
// =============================================================================
function absensiKat_(col) {
  for (var i = 0; i < ABS_KAT.length; i++) if (col >= ABS_KAT[i][0] && col <= ABS_KAT[i][1]) return ABS_KAT[i][2];
  return 'sisipan';
}

function lastMahasiswaRow_() {
  var t = TABLES.mahasiswa, sh = sheet_(t.sheet);
  var v = sh.getRange(t.first, colNum_(t.key), lastRowOf_(t, sh) - t.first + 1, 1).getValues(), last = t.first - 1;
  for (var i = 0; i < v.length; i++) if (!blank_(v[i][0])) last = t.first + i;
  return last;
}

function absensiGet_() {
  var sh = sheet_('Absensi'), nCols = ABS.colTo - ABS.colFrom + 1;
  var last = lastMahasiswaRow_(), n = last - ABS.first + 1;
  var head = sh.getRange(ABS.hdrName, ABS.colFrom, 2, nCols).getValues();
  var keg = [];
  for (var c = 0; c < nCols; c++) {
    var nama = String(head[0][c] === null ? '' : head[0][c]).trim();
    if (!nama || ERR_RE.test(nama)) continue;
    var tgl = head[1][c];
    keg.push({
      col: ABS.colFrom + c, idx: c, nama: nama, kat: absensiKat_(ABS.colFrom + c),
      grup: nama.replace(/\s+Pertemuan\s+\d+\s*$/i, ''),
      tanggal: tgl instanceof Date ? Utilities.formatDate(tgl, tz_(), 'yyyy-MM-dd') : (tgl === null ? '' : String(tgl))
    });
  }
  var mhs = [];
  if (n > 0) {
    var idCols = sh.getRange(ABS.first, 2, n, 3).getValues();          // B NIM, C Nama, D Smt·Prodi
    var vals = sh.getRange(ABS.first, ABS.colFrom, n, nCols).getValues();
    for (var i = 0; i < n; i++) {
      if (blank_(idCols[i][0])) continue;
      mhs.push({
        row: ABS.first + i, nim: String(idCols[i][0]).trim(), nama: String(idCols[i][1]), info: String(idCols[i][2]),
        v: keg.map(function (k) { var x = vals[i][k.idx]; return x === null || x === undefined ? '' : String(x).trim().toUpperCase(); })
      });
    }
  }
  return { kegiatan: keg.map(function (k) { return { col: k.col, nama: k.nama, kat: k.kat, grup: k.grup, tanggal: k.tanggal }; }), mahasiswa: mhs };
}

function absensiSave_(req) {
  var ch = req.changes;
  if (!ch || !ch.length) return { saved: 0 };
  if (ch.length > 3000) fail_('Terlalu banyak perubahan sekaligus. Simpan per kelompok kegiatan.', 'BAD');
  return withLock_(function () {
    var sh = sheet_('Absensi'), nCols = ABS.colTo - ABS.colFrom + 1, last = lastMahasiswaRow_();
    var byRow = {}, names = sh.getRange(ABS.hdrName, ABS.colFrom, 1, nCols).getValues()[0];
    ch.forEach(function (x) {
      var row = Number(x.row), col = Number(x.col), v = String(x.v === undefined || x.v === null ? '' : x.v).trim().toUpperCase();
      if (!(row >= ABS.first && row <= last)) fail_('Baris absensi tidak valid.', 'BAD');
      if (!(col >= ABS.colFrom && col <= ABS.colTo)) fail_('Kolom absensi tidak valid.', 'BAD');
      if (['H', 'I', 'S', 'A', ''].indexOf(v) < 0) fail_('Status absensi harus H, I, S, atau A.', 'BAD');
      if (blank_(names[col - ABS.colFrom])) fail_('Kolom kegiatan belum terpakai.', 'BAD');
      (byRow[row] = byRow[row] || { nim: String(x.nim), cells: [] }).cells.push([col, v]);
    });
    var rows = Object.keys(byRow), saved = 0;
    rows.forEach(function (r) {
      r = Number(r);
      var nim = sh.getRange(r, 2).getValue();
      if (!sameStr_(nim, byRow[r].nim)) fail_('Urutan data berubah (NIM di baris ' + r + ' tidak cocok). Muat ulang halaman absensi.', 'STALE');
      var rng = sh.getRange(r, ABS.colFrom, 1, nCols), cur = rng.getValues();
      byRow[r].cells.forEach(function (p) { cur[0][p[0] - ABS.colFrom] = p[1]; saved++; });
      rng.setValues(cur);
    });
    SpreadsheetApp.flush();
    return { saved: saved };
  });
}

// =============================================================================
//  KHP & RAPORT (dibaca dari sheet KHP / Raport Massal, lalu dirapikan)
// =============================================================================
function parseKhp_(grid) {
  // grid: baris-baris [A..E] (string tampilan). Parser berbasis isi, bukan nomor baris tetap.
  var o = { nama: '', semester: '', nim: '', prodi: '', wajib: [], wajibTotal: '', pilihan: [], pilihanTotal: '', total: '', ringkasan: '', catatan: '', ttdMahasiswa: '' };
  var sec = '', bidang = '', started = false;
  var S = function (v) { return v === null || v === undefined ? '' : String(v).trim(); };
  var strip = function (v) { return S(v).replace(/^:\s*/, ''); };
  grid.forEach(function (r) {
    var a = S(r[0]), b = S(r[1]), c = S(r[2]), d = S(r[3]), e = S(r[4]);
    if (a === 'Nama') { o.nama = strip(r[1]); o.semester = strip(r[3]); return; }
    if (a === 'NIM') { o.nim = strip(r[1]); o.prodi = strip(r[3]); return; }
    if (a === 'No' && b === 'Nama Kegiatan') { started = true; return; }
    if (!started) return;
    if (/^Kegiatan Wajib/i.test(a)) { sec = 'wajib'; return; }
    if (/^Jumlah SKPP Kegiatan Wajib/i.test(a)) { o.wajibTotal = e; return; }
    if (a === 'Kegiatan Pilihan') { sec = 'pilihan'; return; }
    if (/^Jumlah SKPP Kegiatan Pilihan/i.test(a)) { o.pilihanTotal = e; return; }
    if (/^Jumlah Total SKPP/i.test(a)) { o.total = e; return; }
    if (/^Total SKPP:/i.test(a)) { o.ringkasan = a; return; }
    if (/^Catatan:/i.test(a)) { o.catatan = a; return; }
    if (sec === 'pilihan' && /^\d\.\s+\S/.test(a) && !b) { bidang = a; return; }
    if (/^\d+\.$/.test(a) && b) {
      var item = { no: a, nama: b, tingkat: c, hasil: d, nilai: e };
      if (sec === 'wajib') o.wajib.push(item); else { item.bidang = bidang; o.pilihan.push(item); }
      return;
    }
    if (/^\(.+\)$/.test(e) && !/_{3,}/.test(e)) o.ttdMahasiswa = e;
  });
  return o;
}

function khpGet_(req, sess) {
  var nim = String(req.nim || '').trim();
  if (sess.role === 'mhs') nim = sess.nim;                       // mahasiswa hanya boleh melihat KHP miliknya
  if (!nim) fail_('NIM belum diisi.', 'BAD');
  return withLock_(function () {
    var sh = sheet_('KHP');
    var c2 = sh.getRange('C2');
    c2.setNumberFormat('@'); c2.setValue(nim);
    SpreadsheetApp.flush();
    if (blank_(sh.getRange('H2').getValue())) fail_('NIM tidak ditemukan di sheet Mahasiswa.', 'NOTFOUND');
    var grid = sh.getRange('A3:E53').getDisplayValues();
    return parseKhp_(grid);
  });
}

function raportMassal_(req) {
  var prodi = String(req.prodi || '').trim(), angkatan = String(req.angkatan || '').trim();
  return withLock_(function () {
    var sh = sheet_('Raport Massal');
    var pCell = sh.getRange('P9'), aCell = sh.getRange('P10');
    var oldP = pCell.getValue(), oldA = aCell.getValue();
    try {
      pCell.setValue(prodi); aCell.setNumberFormat('0'); aCell.setValue(angkatan === '' ? '' : Number(angkatan));
      SpreadsheetApp.flush();
      var kCol = sh.getRange(6, 11, 997, 1).getValues(), count = 0;
      for (var i = 0; i < kCol.length; i++) if (Number(kCol[i][0]) === 1) count++;
      var n = Math.min(count, 400);
      if (!n) return { total: 0, kartu: [], terpotong: false };
      var grid = sh.getRange(6, 1, n * 45, 5).getDisplayValues(), kartu = [];
      for (var b = 0; b < n; b++) kartu.push(parseKhp_(grid.slice(b * 45, b * 45 + 45)));
      return { total: count, kartu: kartu, terpotong: count > 400 };
    } finally {
      pCell.setValue(oldP); aCell.setValue(oldA); SpreadsheetApp.flush();
    }
  });
}

// =============================================================================
//  GENERATOR SURAT (template dari sheet Isi Template + isian dari Generator Surat)
// =============================================================================
function suratTemplates_() {
  var it = sheet_('Isi Template').getRange('A6:N25').getValues(), tpl = [];
  it.forEach(function (r) {
    if (blank_(r[0])) return;
    var det = [];
    for (var i = 0; i < 4; i++) if (!blank_(r[4 + i * 2])) det.push([String(r[4 + i * 2]), String(r[5 + i * 2] || '')]);
    tpl.push({ jenis: String(r[0]), perihal: String(r[1] || ''), salam: String(r[2] || ''), open: String(r[3] || ''), det: det, mid: String(r[12] || ''), close: String(r[13] || '') });
  });
  var g = sheet_('Generator Surat'), c = g.getRange('C6:C28').getValues(), d = g.getRange('D15:D24').getDisplayValues();
  var C = function (row) { return clean_(c[row - 6][0]); };
  var D = function (row) { return String(d[row - 15][0] || ''); };
  var tglSurat = c[12 - 6][0];
  return {
    templates: tpl,
    defaults: {
      inst: String(C(6)), unit: String(C(7)), alamat: String(C(8)), nomor: String(C(9)), lampiran: String(C(10)), kota: String(C(11)),
      tgl: tglSurat instanceof Date ? Utilities.formatDate(tglSurat, tz_(), 'd MMMM yyyy') : String(C(12)), tujuan: String(C(13)),
      kegiatan: D(15), hari: D(16), waktu: D(17), tempat: D(18), ormawa: D(19), jumlah: D(20), nama: D(21), nim: D(22), prodi: D(23), capaian: D(24),
      jabatan: String(C(26)), ttd: String(C(27)), nipttd: String(C(28))
    }
  };
}

// =============================================================================
//  PORTAL MAHASISWA
// =============================================================================
function findMahasiswa_(nim) {
  var t = TABLES.mahasiswa, sh = sheet_(t.sheet), n = lastRowOf_(t, sh) - t.first + 1;
  var keys = sh.getRange(t.first, colNum_(t.key), n, 1).getValues();
  for (var i = 0; i < n; i++) {
    if (!blank_(keys[i][0]) && sameStr_(keys[i][0], nim)) {
      var vals = sh.getRange(t.first + i, 1, 1, maxColOf_(t)).getValues()[0];
      var o = rowToObj_(t, vals, t.first + i);
      return o;
    }
  }
  return null;
}

function mhsMe_(req, sess) {
  var m = findMahasiswa_(sess.nim);
  if (!m) fail_('Data mahasiswa tidak ditemukan.', 'NOTFOUND');
  var rt = TABLES.rekap_skpp, rs = sheet_(rt.sheet);
  var rv = rs.getRange(m._row, 1, 1, maxColOf_(rt)).getValues()[0], rk = rowToObj_(rt, rv, m._row);
  if (!sameStr_(rk.nim, m.nim)) {                                  // jaga-jaga bila baris tidak sejajar
    rk = null;
    var all = readTable_(rt);
    for (var i = 0; i < all.length; i++) if (sameStr_(all[i].nim, m.nim)) { rk = all[i]; break; }
  }
  var pend = 0, ps = ss_().getSheetByName(SHEET_PENGAJUAN);
  if (ps && ps.getLastRow() > 1) {
    var rows = ps.getRange(2, 1, ps.getLastRow() - 1, PJ.STATUS).getValues();
    rows.forEach(function (r) { if (sameStr_(r[PJ.NIM - 1], m.nim) && r[PJ.STATUS - 1] === STATUS_PJ[0]) pend++; });
  }
  var p = params_();
  return {
    profil: { nim: m.nim, nama: m.nama, prodi: m.prodi, angkatan: m.angkatan, semester: m.semester, org: m.org, jabatan: m.jabatan, status: m.status },
    skpp: rk ? { wajib: rk.wajib, pilihan: rk.pilihan, total: rk.total, target: rk.target, status: rk.status, catatan: rk.catatan } : null,
    kehadiran: { hadir: m.hadir, alpa: m.alpa }, poinPelanggaran: m.poin, prestasi: m.prestasi, pengajuanMenunggu: pend, params: p
  };
}

function ensurePengajuan_() {
  var sh = ss_().getSheetByName(SHEET_PENGAJUAN);
  if (sh) return sh;
  sh = ss_().insertSheet(SHEET_PENGAJUAN);
  sh.getRange(1, 1, 1, PJ_HEAD.length).setValues([PJ_HEAD]).setFontWeight('bold').setBackground('#1F3A5F').setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
  sh.getRange(2, PJ.NIM, 2000, 1).setNumberFormat('@');
  sh.setColumnWidth(PJ.JUDUL, 280); sh.setColumnWidth(PJ.BUKTI, 220);
  return sh;
}

function buktiFolder_() {
  var id = prop_('BUKTI_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* buat baru */ } }
  var name = 'Bukti Kemahasiswaan STAI As-Sunnah', it = DriveApp.getFoldersByName(name);
  var f = it.hasNext() ? it.next() : DriveApp.createFolder(name);
  PropertiesService.getScriptProperties().setProperty('BUKTI_FOLDER_ID', f.getId());
  return f;
}

function saveBukti_(nim, file) {
  if (!file || !file.base64) return '';
  var okMime = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
  if (okMime.indexOf(file.mime) < 0) fail_('Format file harus PDF atau gambar (JPG / PNG / WEBP).', 'BAD');
  var bytes = Utilities.base64Decode(file.base64);
  if (bytes.length > 5 * 1024 * 1024) fail_('Ukuran file maksimal 5 MB.', 'BAD');
  var safe = String(file.name || 'bukti').replace(/[^\w.\-]+/g, '_').slice(-60);
  var stamp = Utilities.formatDate(new Date(), tz_(), 'yyyyMMdd-HHmmss');
  var f = buktiFolder_().createFile(Utilities.newBlob(bytes, file.mime, nim + '_' + stamp + '_' + safe));
  return f.getUrl();
}

function isUrl_(s) { return /^https?:\/\/\S+$/i.test(String(s || '').trim()); }

function mhsSubmit_(req, sess) {
  var jenis = String(req.jenis || ''), form = FORMS[jenis];
  if (!form) fail_('Jenis pengajuan tidak dikenal.', 'BAD');
  var d = req.data || {}, clean = {};
  var refs = getRefs_().lists;
  form.fields.forEach(function (f) {
    var v = d[f.k]; v = (v === undefined || v === null) ? '' : String(v).trim();
    if (f.req && !v) fail_('"' + f.l + '" wajib diisi.', 'BAD');
    if (v.length > 600) fail_('Isi "' + f.l + '" terlalu panjang.', 'BAD');
    if (v && (f.t === 'select') && f.ref && refs[f.ref] && refs[f.ref].indexOf(v) < 0) fail_('Pilihan "' + f.l + '" tidak valid.', 'BAD');
    if (v && f.t === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) fail_('Tanggal "' + f.l + '" tidak valid.', 'BAD');
    if (f.k === 'link' && v && !isUrl_(v)) fail_('Link bukti harus diawali http:// atau https://', 'BAD');
    clean[f.k] = v;
  });
  var judul, tingkat;
  if (jenis === 'Organisasi') {
    var combo = clean.org + '/' + clean.jabatan;
    if (refs.org_combo.indexOf(combo) < 0) fail_('Kombinasi organisasi dan jabatan tidak tersedia. Pilih jabatan lain.', 'BAD');
    clean.combo = combo; judul = combo; tingkat = clean.jabatan;
  } else if (jenis === 'Prestasi') { judul = clean.nama; tingkat = clean.tingkat + ' · ' + clean.capaian; }
  else { judul = clean.nama; tingkat = clean.jenisSkpp; }
  var m = findMahasiswa_(sess.nim);
  if (!m) fail_('Data mahasiswa tidak ditemukan.', 'NOTFOUND');
  if (!req.file && !clean.link) fail_('Lampirkan bukti: unggah file atau isi link bukti.', 'BAD');
  return withLock_(function () {
    var url = saveBukti_(sess.nim, req.file);
    var sh = ensurePengajuan_(), n = sh.getLastRow();
    var id = 'PGJ-' + ('00000' + n).slice(-5);
    var row = n + 1;
    sh.getRange(row, PJ.NIM).setNumberFormat('@');
    sh.getRange(row, 1, 1, PJ_HEAD.length).setValues([[id, new Date(), String(sess.nim), m.nama, jenis, judul, tingkat, url || clean.link,
      STATUS_PJ[0], '', JSON.stringify(clean), '', '']]);
    SpreadsheetApp.flush();
    return { id: id };
  });
}

function pjRow_(r, i) {
  var data = {}; try { data = JSON.parse(r[PJ.DATA - 1] || '{}'); } catch (e) {}
  var t = r[PJ.TGL - 1];
  return {
    row: i + 2, id: String(r[PJ.ID - 1]), tanggal: t instanceof Date ? Utilities.formatDate(t, tz_(), 'yyyy-MM-dd') : String(t),
    nim: String(r[PJ.NIM - 1]), nama: String(r[PJ.NAMA - 1]), jenis: String(r[PJ.JENIS - 1]), judul: String(r[PJ.JUDUL - 1]),
    tingkat: String(r[PJ.TINGKAT - 1]), bukti: String(r[PJ.BUKTI - 1]), status: String(r[PJ.STATUS - 1]), catatan: String(r[PJ.CATATAN - 1]),
    applied: String(r[PJ.APPLIED - 1]) === 'Ya', data: data
  };
}

function pengajuanAll_() {
  var sh = ensurePengajuan_(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, PJ_HEAD.length).getValues().map(pjRow_).filter(function (x) { return x.id; });
}

function mhsRiwayat_(req, sess) {
  var rows = pengajuanAll_().filter(function (x) { return sameStr_(x.nim, sess.nim); });
  rows.sort(function (a, b) { return a.id < b.id ? 1 : -1; });
  return { rows: rows.map(function (x) { return { id: x.id, tanggal: x.tanggal, jenis: x.jenis, judul: x.judul, tingkat: x.tingkat, bukti: x.bukti, status: x.status, catatan: x.catatan }; }) };
}

function pengajuanList_() {
  var rows = pengajuanAll_();
  rows.sort(function (a, b) { return a.id < b.id ? 1 : -1; });
  return { rows: rows };
}

// --- menerapkan pengajuan yang disetujui ke sheet "mesin hitung"
function applyPengajuan_(p, bukti) {
  var d = p.data;
  if (p.jenis === 'Kegiatan Pilihan') {
    var t = TABLES.poin_pilihan, sh = sheet_(t.sheet);
    var rec = { tanggal: d.tanggal, nim: p.nim, jenis: d.jenisSkpp,
      kegiatan: d.nama + (d.penyelenggara ? ' · ' + d.penyelenggara : ''), bukti: d.ket || 'Pengajuan via web', link: bukti };
    validateRecord_(t, rec, true);
    writeRecord_(t, sh, findAddRow_(t, sh, rec), rec, false);
  } else if (p.jenis === 'Prestasi') {
    var t2 = TABLES.prestasi, sh2 = sheet_(t2.sheet);
    var rec2 = { tanggal: d.tanggal, nim: p.nim, prestasi: d.nama, bidang: d.bidang, tingkat: d.tingkat, capaian: d.capaian,
      penyelenggara: d.penyelenggara, lokasi: d.lokasi, tim: d.tim, dosen: d.dosen, sertifikat: d.sertifikat, link: bukti, ket: d.ket };
    validateRecord_(t2, rec2, true);
    writeRecord_(t2, sh2, findAddRow_(t2, sh2, rec2), rec2, false);
  } else if (p.jenis === 'Organisasi') {
    var m = findMahasiswa_(p.nim);
    if (!m) throw new Error('NIM tidak ditemukan');
    var t3 = TABLES.mahasiswa, sh3 = sheet_(t3.sheet), cur = String(m.org || '').trim();
    var parts = cur ? cur.split(',').map(function (s) { return s.trim(); }) : [];
    if (parts.indexOf(d.combo) < 0) parts.push(d.combo);
    if (parts.length > 4) throw new Error('Maksimal 4 organisasi per mahasiswa (aturan sheet Rekap Pilihan).');
    sh3.getRange(m._row, colNum_('H')).setValue(parts.join(', '));
    var info = [d.periode ? 'Periode ' + d.periode : '', d.sk ? 'SK ' + d.sk : ''].filter(String).join(' · ');
    if (info && blank_(m.jabatan)) sh3.getRange(m._row, colNum_('I')).setValue(info);
  } else throw new Error('Jenis pengajuan tidak dikenal');
}

function pengajuanReview_(req) {
  var ids = req.ids || [], status = String(req.status || ''), catatan = String(req.catatan || '').slice(0, 500);
  if (STATUS_PJ.indexOf(status) < 0) fail_('Status tidak valid.', 'BAD');
  if (!ids.length) fail_('Pilih minimal satu pengajuan.', 'BAD');
  return withLock_(function () {
    var sh = ensurePengajuan_(), all = pengajuanAll_(), results = [];
    ids.forEach(function (id) {
      var p = null;
      for (var i = 0; i < all.length; i++) if (all[i].id === id) { p = all[i]; break; }
      if (!p) { results.push({ id: id, ok: false, error: 'Pengajuan tidak ditemukan' }); return; }
      try {
        if (status === 'Disetujui' && !p.applied) {
          applyPengajuan_(p, p.bukti);
          sh.getRange(p.row, PJ.APPLIED).setValue('Ya');
        }
        sh.getRange(p.row, PJ.STATUS).setValue(status);
        if (catatan || status !== 'Disetujui') sh.getRange(p.row, PJ.CATATAN).setValue(catatan);
        sh.getRange(p.row, PJ.TGLV).setValue(new Date());
        results.push({ id: id, ok: true });
      } catch (err) {
        results.push({ id: id, ok: false, error: err.userMessage || err.message });
      }
    });
    SpreadsheetApp.flush(); invalidateRefs_();
    return { results: results };
  });
}

// =============================================================================
//  PEMASANGAN (dijalankan satu kali dari editor Apps Script)
// =============================================================================
function setup() {
  var log = [];
  ensurePengajuan_(); log.push('✔ Sheet "Pengajuan" siap.');
  var pw = prop_('ADMIN_PASSWORD');
  log.push(pw ? '✔ ADMIN_PASSWORD sudah diatur.' : '✖ ADMIN_PASSWORD BELUM diatur: buka Project Settings → Script properties → tambahkan ADMIN_PASSWORD.');
  var p = ping_();
  log.push(p.sheetsOk ? '✔ Semua sheet penting ditemukan.' : '✖ Sheet tidak ditemukan: ' + p.missingSheets.join(', '));
  Object.keys(TABLES).forEach(function (k) {
    var t = TABLES[k];
    log.push((ss_().getSheetByName(t.sheet) ? '✔ ' : '✖ ') + 'Sheet "' + t.sheet + '"');
  });
  try { buktiFolder_(); log.push('✔ Folder Drive untuk bukti siap.'); } catch (e) { log.push('✖ Folder Drive: ' + e.message); }
  console.log(log.join('\n'));
  return log.join('\n');
}
