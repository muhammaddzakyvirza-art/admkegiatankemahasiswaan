/* Backend tiruan untuk MODE DEMO: meniru perilaku API Apps Script dengan data contoh di memori. */
(function () {
  const S = JSON.parse(JSON.stringify(window.DEMO_SEED));
  const sessions = {}, pengajuan = [];
  let adminFails = 0;
  const err = (m, code) => { const e = new Error(m); e.code = code || 'BAD'; throw e; };
  const blank = v => v === null || v === undefined || String(v).trim() === '';
  const D = S.data, L = S.refs.lists, P = S.refs.params;
  const ACT = S.acts.map((a, i) => ({ i, kat: a[0], nama: a[1], tanggal: a[2] }));
  const grup = n => n.replace(/\s+Pertemuan\s+\d+\s*$/i, '');
  const smt = m => Math.max(1, (P.tahun - m.angkatan) * 2 + P.semesterBerjalan);
  const byNim = n => D.mahasiswa.find(m => m.nim === n);
  const POIN = { Ringan: 1, Sedang: 3, Berat: 5 };
  const num = (v, d) => Math.round(v * Math.pow(10, d || 2)) / Math.pow(10, d || 2);

  function rekapOf(m) {
    const v = S.absensi[m.nim] || [];
    const w = ACT.filter(a => a.kat === 'wajib'), hw = w.filter(a => v[a.i] === 'H').length;
    const wajib = w.length ? Math.min(P.wajibMax, num(hw / w.length * P.wajibMax)) : 0;
    const hp = ACT.filter(a => a.kat === 'pilihan' && v[a.i] === 'H').length;
    const extra = D.poin_pilihan.filter(p => p.nim === m.nim).length * 1.75 + D.prestasi.filter(p => p.nim === m.nim).length * 2;
    const pilihan = num(hp * 0.25 + extra), total = num(wajib + pilihan);
    const ok = total >= P.target && pilihan >= P.pilihanMin;
    let cat = '';
    if (!ok) { const a = []; if (total < P.target) a.push('Total kurang ' + num(P.target - total) + ' SKPP'); if (pilihan < P.pilihanMin) a.push('Pilihan kurang ' + num(P.pilihanMin - pilihan) + ' SKPP'); cat = a.join('; ').replace(/\./g, ','); }
    return { nim: m.nim, nama: m.nama, prodi: m.prodi, semester: smt(m), kode: String(smt(m)), wajib, pilihan, total, target: P.target, huruf: '', predikat: '', ketentuan: '', status: ok ? 'Target tercapai' : 'Belum tercapai', catatan: cat };
  }
  function derive(key) {
    const rows = D[key].map((r, i) => Object.assign({}, r, { _row: i + 6 }));
    rows.forEach((r, i) => {
      r.no = i + 1;
      if (key === 'mahasiswa') {
        const v = S.absensi[r.nim] || [];
        r.semester = smt(r); r.hadir = v.filter(x => x === 'H').length; r.alpa = v.filter(x => x === 'A').length;
        r.poin = D.pelanggaran.filter(p => p.nim === r.nim).reduce((s, p) => s + (POIN[p.kategori] || 0), 0);
        r.prestasi = D.prestasi.filter(p => p.nim === r.nim).length;
      } else if (key.startsWith('kegiatan_')) {
        const a = ACT.find(x => x.nama === r.nama); const col = a ? Object.values(S.absensi).map(v => v[a.i]) : [];
        r.hadir = col.filter(x => x === 'H').length; r.izin = col.filter(x => x === 'I').length; r.sakit = col.filter(x => x === 'S').length; r.alpa = col.filter(x => x === 'A').length;
        r.total = r.hadir + r.izin + r.sakit + r.alpa; r.pct = r.total ? r.hadir / r.total : 0; r.dok = D.arsip.filter(x => x.kegiatan === r.nama).length;
        r.smt_peserta = r.untuk_smt || ''; if (key === 'kegiatan_pilihan') r.cek_poin = r.jenis_skpp ? 'OK – otomatis masuk KHP & Raport' : 'Pilih Jenis Kegiatan SKPP';
      } else {
        const m = byNim(r.nim);
        if (m) { r.nama = m.nama; r.smt_prodi = 'Smt ' + smt(m) + ' · ' + m.prodi; r.prodi = m.prodi; r.semester = r.semester || smt(m); }
        else { r.nama = 'NIM tidak ditemukan'; r.smt_prodi = ''; }
        if (key === 'pelanggaran') { r.poin = POIN[r.kategori] || 0; r.total_poin = D.pelanggaran.filter(p => p.nim === r.nim).reduce((s, p) => s + (POIN[p.kategori] || 0), 0); }
        if (key === 'prestasi') { r.smt_skpp = m ? smt(m) : ''; r.status = 'Masuk KHP & Raport semester ini'; }
        if (key === 'arsip') r.kode = 'ARS-' + String(i + 1).padStart(3, '0');
        if (key === 'poin_pilihan') { r.bobot = 1.75; r.poin = 1.75; r.validasi = 'Valid'; r.bidang = ''; r.tingkat = ''; r.jabatan = ''; }
      }
    });
    return rows;
  }
  const meta = k => S.tables[k];
  const tableOf = k => { if (!S.tables[k]) err('Tabel tidak dikenal.'); return S.tables[k]; };
  const FILT = { mahasiswa: 'nim', pelanggaran: 'nim', prestasi: 'nim', arsip: 'judul', tampil_wajib: 'nim', poin_pilihan: 'jenis' };
  function validate(key, rec, isNew, selfIdx) {
    const t = tableOf(key);
    t.columns.forEach(c => {
      if (c.m !== 'in') return;
      const has = c.k in rec, v = rec[c.k];
      if (c.req && (isNew || has) && blank(v)) err('"' + c.l + '" wajib diisi.');
      if (has && !blank(v) && c.t === 'select' && c.ref && L[c.ref] && L[c.ref].length && !L[c.ref].some(o => o.toLowerCase() === String(v).trim().toLowerCase()))
        err('Nilai "' + v + '" tidak ada di daftar pilihan "' + c.l + '".');
    });
    const u = S.tablesMeta[key].unique;
    if (u && !blank(rec[u]) && D[key].some((r, i) => i !== selfIdx && String(r[u]).toLowerCase() === String(rec[u]).toLowerCase())) err('NIM "' + rec[u] + '" sudah terdaftar.', 'DUP');
    const ua = S.tablesMeta[key].uniqueAcross;
    if (ua && !blank(rec.nama) && ua.some(tn => D[tn].some((r, i) => !(tn === key && i === selfIdx) && r.nama.toLowerCase() === rec.nama.toLowerCase()))) err('Nama kegiatan "' + rec.nama + '" sudah dipakai. Nama kegiatan harus unik.', 'DUP');
  }
  function cleanRec(key, rec) { const o = {}; tableOf(key).columns.forEach(c => { if (c.m === 'in' && c.k in rec) o[c.k] = (c.t === 'int' && !blank(rec[c.k])) ? Number(rec[c.k]) : (rec[c.k] ?? ''); }); return o; }

  function khpOf(m) {
    const r = rekapOf(m), v = S.absensi[m.nim] || [], wajib = [];
    const groups = {};
    ACT.filter(a => a.kat === 'wajib').forEach(a => { (groups[grup(a.nama)] = groups[grup(a.nama)] || []).push(a); });
    Object.keys(groups).forEach((g, i) => {
      const as = groups[g], h = as.filter(a => v[a.i] === 'H').length, tot = as.length;
      wajib.push({ no: (i + 1) + '.', nama: g, tingkat: 'Institusi', hasil: 'Hadir ' + h + ' dari ' + tot + ' (' + Math.round(h / tot * 100) + '%)', nilai: String(num(h / tot * 4.5)) });
    });
    const pil = D.poin_pilihan.filter(p => p.nim === m.nim).map((p, i) => ({ no: (i + 1) + '.', nama: p.kegiatan, tingkat: '', hasil: p.jenis, nilai: '1.75', bidang: '4. Kepanitiaan dan Pelaksana Kegiatan Mahasiswa' }));
    const f = x => String(x).replace('.', ',');
    return { nama: m.nama, semester: r.semester + ' (Ganjil 2026/2027)', nim: m.nim, prodi: m.prodi, wajib, wajibTotal: String(r.wajib), pilihan: pil, pilihanTotal: String(r.pilihan), total: String(r.total),
      ringkasan: 'Total SKPP: ' + f(r.total) + '   |   Target semester: ' + P.target + ' SKPP   |   ' + r.status + (r.catatan ? ' – ' + r.catatan : ''), catatan: 'Catatan: DATA CONTOH (mode demo).', ttdMahasiswa: '(' + m.nama + ')' };
  }
  const auth = (req, role) => {
    const s = sessions[req.token]; if (!s) err('Sesi berakhir. Silakan masuk lagi.', 'AUTH');
    if (role && role !== 'any' && s.role !== role) err('Anda tidak punya akses ke fitur ini.', 'FORBIDDEN'); return s;
  };
  const tok = () => 'demo' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + 'x'.repeat(20);
  const today = () => new Date().toISOString().slice(0, 10);

  const H = {
    'ping': () => ({ name: 'DEMO', version: 'demo', sheetsOk: true }),
    'login.admin': r => { if (r.password !== 'demo') { err('Kata sandi salah. (Mode demo: sandi = demo)', 'LOGIN'); } const t = tok(); sessions[t] = { role: 'admin' }; return { token: t, role: 'admin' }; },
    'login.mhs': r => { const m = byNim(String(r.nim || '').trim()); if (!m) err('NIM tidak ditemukan. Periksa lagi atau hubungi admin.', 'LOGIN'); const t = tok(); sessions[t] = { role: 'mhs', nim: m.nim, nama: m.nama }; return { token: t, role: 'mhs', nim: m.nim, nama: m.nama }; },
    'logout': r => { delete sessions[r.token]; return { bye: true }; },
    'refs': r => { auth(r, 'any'); return S.refs; },
    'dashboard': r => {
      auth(r, 'admin');
      const g = (k) => derive(k), rec = { 'Kegiatan Wajib': g('kegiatan_wajib'), 'Kegiatan Pilihan': g('kegiatan_pilihan'), 'Kegiatan HMJ': g('kegiatan_hmj') };
      const rekap = Object.keys(rec).map(l => { const a = rec[l], s = k => a.reduce((x, y) => x + y[k], 0), tot = s('total'); return { label: l, jumlah: a.length, hadir: s('hadir'), izin: s('izin'), sakit: s('sakit'), alpa: s('alpa'), pct: tot ? s('hadir') / tot : 0 }; });
      const all = { label: 'Total Semua Kegiatan', jumlah: 0, hadir: 0, izin: 0, sakit: 0, alpa: 0 }; rekap.forEach(x => ['jumlah', 'hadir', 'izin', 'sakit', 'alpa'].forEach(k => all[k] += x[k]));
      all.pct = (all.hadir + all.izin + all.sakit + all.alpa) ? all.hadir / (all.hadir + all.izin + all.sakit + all.alpa) : 0; rekap.push(all);
      const pr = D.prestasi;
      const bid = {}; pr.forEach(p => bid[p.bidang] = (bid[p.bidang] || 0) + 1);
      return { kpi: { mahasiswa: D.mahasiswa.length, kegiatan: all.jumlah, absensi: all.hadir + all.izin + all.sakit + all.alpa, pctHadir: all.pct, pelanggaran: D.pelanggaran.length, prestasiDalam: pr.filter(p => p.tingkat === 'Kampus').length, prestasiLuar: pr.filter(p => p.tingkat !== 'Kampus').length, arsip: D.arsip.length },
        rekap, kehadiran: [['Hadir', all.hadir], ['Izin', all.izin], ['Sakit', all.sakit], ['Alpa', all.alpa]].map(x => ({ label: x[0], n: x[1] })),
        pelanggaran: ['Ringan', 'Sedang', 'Berat'].map(k => ({ label: k, n: D.pelanggaran.filter(p => p.kategori === k).length })),
        bidang: (L.bidang_prestasi || []).map(b => ({ label: b, n: bid[b] || 0 })), params: P };
    },
    'table.list': r => { auth(r, 'admin'); const t = tableOf(r.table); const rows = r.table === 'rekap_skpp' ? D.mahasiswa.map((m, i) => Object.assign(rekapOf(m), { _row: i + 6, no: i + 1 })) : derive(r.table);
      return { table: r.table, title: t.title, readonly: t.readonly, noDelete: t.noDelete, columns: t.columns, rows }; },
    'table.add': r => { auth(r, 'admin'); const t = tableOf(r.table); if (t.readonly) err('Tabel ini hanya-baca.'); validate(r.table, r.record || {}, true, -1); D[r.table].push(cleanRec(r.table, r.record)); return { row: D[r.table].length + 5 }; },
    'table.update': r => { auth(r, 'admin'); const t = tableOf(r.table); if (t.readonly) err('Tabel ini hanya-baca.'); const i = r.row - 6; if (!D[r.table][i]) err('Baris tidak valid.', 'STALE'); validate(r.table, r.record || {}, false, i); Object.assign(D[r.table][i], cleanRec(r.table, r.record)); return { row: r.row }; },
    'table.remove': r => { auth(r, 'admin'); const t = tableOf(r.table); if (t.noDelete) err('Data ini tidak dihapus dari web. Ubah kolom Status menjadi Nonaktif / Lulus / Cuti.'); const i = r.row - 6; if (!D[r.table][i]) err('Baris tidak valid.', 'STALE'); D[r.table].splice(i, 1); return { row: r.row }; },
    'absensi.get': r => { auth(r, 'admin'); return { kegiatan: ACT.map(a => ({ col: 5 + a.i, nama: a.nama, kat: a.kat, grup: grup(a.nama), tanggal: a.tanggal })),
      mahasiswa: D.mahasiswa.map((m, i) => ({ row: 6 + i, nim: m.nim, nama: m.nama, info: 'Smt ' + smt(m) + ' · ' + m.prodi, v: (S.absensi[m.nim] || []).slice() })) }; },
    'absensi.save': r => { auth(r, 'admin'); let n = 0; (r.changes || []).forEach(c => { const m = D.mahasiswa[c.row - 6]; if (!m || m.nim !== String(c.nim)) err('Urutan data berubah. Muat ulang halaman absensi.', 'STALE'); if (!['H', 'I', 'S', 'A', ''].includes(String(c.v).toUpperCase())) err('Status absensi harus H, I, S, atau A.'); (S.absensi[m.nim] = S.absensi[m.nim] || [])[c.col - 5] = String(c.v).toUpperCase(); n++; }); return { saved: n }; },
    'pengajuan.list': r => { auth(r, 'admin'); return { rows: pengajuan.slice().reverse() }; },
    'pengajuan.review': r => { auth(r, 'admin'); const res = []; (r.ids || []).forEach(id => { const p = pengajuan.find(x => x.id === id); if (!p) { res.push({ id, ok: false, error: 'Pengajuan tidak ditemukan' }); return; }
      if (r.status === 'Disetujui' && !p.applied) { const d = p.data;
        if (p.jenis === 'Prestasi') D.prestasi.push({ tanggal: d.tanggal, nim: p.nim, prestasi: d.nama, bidang: d.bidang || '', tingkat: d.tingkat, capaian: d.capaian, penyelenggara: d.penyelenggara || '', lokasi: d.lokasi || '', tim: d.tim || '', dosen: d.dosen || '', sertifikat: d.sertifikat || '', link: p.bukti, ket: d.ket || '' });
        else if (p.jenis === 'Kegiatan Pilihan') D.poin_pilihan.push({ tanggal: d.tanggal, nim: p.nim, jenis: d.jenisSkpp, kegiatan: d.nama, bukti: d.ket || '', link: p.bukti });
        else { const m = byNim(p.nim), parts = m.org ? m.org.split(',').map(s => s.trim()) : []; if (!parts.includes(d.combo)) parts.push(d.combo); m.org = parts.join(', '); }
        p.applied = true; }
      p.status = r.status; p.catatan = r.catatan || p.catatan; res.push({ id, ok: true }); }); return { results: res }; },
    'khp.get': (r) => { const s = auth(r, 'any'); const m = byNim(s.role === 'mhs' ? s.nim : String(r.nim || '').trim()); if (!m) err('NIM tidak ditemukan di sheet Mahasiswa.', 'NOTFOUND'); return khpOf(m); },
    'raport.massal': r => { auth(r, 'admin'); const l = D.mahasiswa.filter(m => (!r.prodi || m.prodi === r.prodi) && (!r.angkatan || String(m.angkatan) === String(r.angkatan))); return { total: l.length, kartu: l.map(khpOf), terpotong: false }; },
    'surat.templates': r => { auth(r, 'admin'); return { templates: S.templates, defaults: S.defaults }; },
    'mhs.me': r => { const s = auth(r, 'mhs'); const m = byNim(s.nim), k = rekapOf(m), d = derive('mahasiswa').find(x => x.nim === m.nim);
      return { profil: { nim: m.nim, nama: m.nama, prodi: m.prodi, angkatan: m.angkatan, semester: smt(m), org: m.org, jabatan: m.jabatan, status: m.status }, skpp: k, kehadiran: { hadir: d.hadir, alpa: d.alpa }, poinPelanggaran: d.poin, prestasi: d.prestasi,
        pengajuanMenunggu: pengajuan.filter(p => p.nim === m.nim && p.status === 'Menunggu verifikasi').length, params: P }; },
    'mhs.submit': r => { const s = auth(r, 'mhs'); const form = S.refs.forms[r.jenis]; if (!form) err('Jenis pengajuan tidak dikenal.'); const d = r.data || {}, c = {};
      form.fields.forEach(f => { const v = String(d[f.k] ?? '').trim(); if (f.req && !v) err('"' + f.l + '" wajib diisi.'); if (f.k === 'link' && v && !/^https?:\/\/\S+$/i.test(v)) err('Link bukti harus diawali http:// atau https://'); c[f.k] = v; });
      let judul = c.nama, tingkat = c.jenisSkpp || '';
      if (r.jenis === 'Organisasi') { c.combo = c.org + '/' + c.jabatan; if (!L.org_combo.includes(c.combo)) err('Kombinasi organisasi dan jabatan tidak tersedia. Pilih jabatan lain.'); judul = c.combo; tingkat = c.jabatan; }
      if (r.jenis === 'Prestasi') tingkat = c.tingkat + ' · ' + c.capaian;
      if (!r.file && !c.link) err('Lampirkan bukti: unggah file atau isi link bukti.');
      const m = byNim(s.nim); const id = 'PGJ-' + String(pengajuan.length + 1).padStart(5, '0');
      pengajuan.push({ id, tanggal: today(), nim: m.nim, nama: m.nama, jenis: r.jenis, judul, tingkat, bukti: r.file ? '(file contoh: ' + r.file.name + ')' : c.link, status: 'Menunggu verifikasi', catatan: '', applied: false, data: c }); return { id }; },
    'mhs.riwayat': r => { const s = auth(r, 'mhs'); return { rows: pengajuan.filter(p => p.nim === s.nim).reverse() }; }
  };
  window.DemoBackend = { handle: async req => { await new Promise(r => setTimeout(r, 120)); const f = H[req.action]; if (!f) err('Aksi tidak dikenal.'); return JSON.parse(JSON.stringify(f(req))); } };
})();
