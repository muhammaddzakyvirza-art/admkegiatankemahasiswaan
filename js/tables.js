/* Halaman tabel generik, Absensi, dan Verifikasi Pengajuan */
(function () {
  const A = window.A, esc = A.esc, nf = A.nf;
  const VIEW_TABLE = { 'Mahasiswa': 'mahasiswa', 'Kegiatan Wajib': 'kegiatan_wajib', 'Kegiatan Pilihan': 'kegiatan_pilihan', 'Kegiatan HMJ': 'kegiatan_hmj',
    'Pelanggaran': 'pelanggaran', 'Prestasi': 'prestasi', 'Arsip Dokumen': 'arsip', 'Penampilan Wajib': 'tampil_wajib', 'Poin Pilihan': 'poin_pilihan', 'Rekap SKPP': 'rekap_skpp' };
  const FILTERS = { mahasiswa: ['semester', 'prodi', 'status'], kegiatan_wajib: ['jenis'], kegiatan_pilihan: ['jenis'], kegiatan_hmj: ['jenis'], pelanggaran: ['kategori', 'status'],
    prestasi: ['tingkat', 'bidang'], arsip: ['jenis', 'status'], rekap_skpp: ['status', 'semester', 'prodi'], tampil_wajib: ['tampil', 'kegiatan'], poin_pilihan: ['jenis'] };
  const cnt = (rows, f) => rows.filter(f).length, sum = (rows, k) => rows.reduce((s, r) => s + (Number(r[k]) || 0), 0), distinct = (rows, k) => new Set(rows.map(r => r[k]).filter(Boolean)).size;
  const STATS = {
    mahasiswa: r => [['Total mahasiswa', nf(r.length, 0)], ['Berstatus Aktif', nf(cnt(r, x => x.status === 'Aktif'), 0)], ['Program studi', distinct(r, 'prodi')]],
    kegiatan: r => { const t = sum(r, 'total'); return [['Jumlah kegiatan', nf(r.length, 0)], ['% hadir', t ? nf(sum(r, 'hadir') / t * 100, 1) + '%' : '0%'], ['Alpa tercatat', nf(sum(r, 'alpa'), 0)]]; },
    pelanggaran: r => [['Total pelanggaran', r.length], ['Ringan · Sedang · Berat', ['Ringan', 'Sedang', 'Berat'].map(k => cnt(r, x => x.kategori === k)).join(' · ')], ['Total poin', nf(sum(r, 'poin'), 0)]],
    prestasi: r => [['Dalam kampus', cnt(r, x => x.tingkat === 'Kampus')], ['Luar kampus', cnt(r, x => x.tingkat && x.tingkat !== 'Kampus')], ['Bidang akademik', cnt(r, x => x.bidang === 'Akademik')]],
    arsip: r => [['Dokumen terarsip', r.length], ['Kode arsip', 'ARS-001 dst. (otomatis)'], ['Jenis dokumen', distinct(r, 'jenis')]],
    rekap_skpp: r => [['Target / semester', (A.s.refs.params.target || 20) + ' SKPP'], ['Target tercapai', nf(cnt(r, x => x.status === 'Target tercapai'), 0)], ['Belum tercapai', nf(cnt(r, x => x.status === 'Belum tercapai'), 0)]],
    tampil_wajib: r => [['Total catatan', nf(r.length, 0)], ['Sudah tampil (Ya)', nf(cnt(r, x => x.tampil === 'Ya'), 0)], ['Belum maju', nf(cnt(r, x => x.tampil === 'Belum Maju'), 0)]],
    poin_pilihan: r => [['Total entri', r.length], ['Total poin sah', nf(sum(r, 'poin'))], ['Mahasiswa', distinct(r, 'nim')]]
  };
  const PER = 50;

  function filtered() {
    const d = A.v.d, q = (A.v.q || '').trim().toLowerCase(), f = A.v.f;
    return d.rows.filter(r => (!f || String(r[f.k]) === f.v) && (!q || d.columns.some(c => String(r[c.k] === undefined ? '' : r[c.k]).toLowerCase().includes(q))));
  }
  function chipsHtml() {
    const d = A.v.d, key = A.v.key, fc = FILTERS[key] || [], f = A.v.f;
    let h = `<button class="chip ${!f ? 'on' : ''}" data-act="flt" data-k="" data-v="">Semua · ${d.rows.length}</button>`;
    fc.forEach(k => {
      const m = {}; d.rows.forEach(r => { const v = r[k]; if (v !== '' && v !== null && v !== undefined) m[v] = (m[v] || 0) + 1; });
      Object.keys(m).sort((a, b) => m[b] - m[a]).slice(0, 7).forEach(v => { const on = f && f.k === k && f.v === v; h += `<button class="chip ${on ? 'on' : ''}" data-act="flt" data-k="${k}" data-v="${esc(v)}">${esc(k === 'semester' ? 'Semester ' + v : v)} · ${m[v]}</button>`; });
    });
    return h;
  }
  function tableInner() {
    const d = A.v.d, rows = filtered(), pages = Math.max(1, Math.ceil(rows.length / PER)); A.v.page = Math.min(A.v.page || 0, pages - 1);
    const slice = rows.slice(A.v.page * PER, A.v.page * PER + PER), canEdit = !d.readonly;
    const head = d.columns.map(c => `<th class="th ${c.m === 'in' ? 'man' : 'aut'}" scope="col">${esc(c.l)}${c.m === 'auto' && !d.readonly ? '*' : ''}</th>`).join('') + (canEdit ? '<th class="th" scope="col">Aksi</th>' : '');
    const body = slice.map(r => `<tr>${d.columns.map(c => `<td class="td ${c.t === 'area' ? 'wrap' : ''}">${esc(A.fmt(r[c.k], c))}</td>`).join('')}${canEdit ? `<td class="td"><button class="btn-s" data-act="edit" data-row="${r._row}">Ubah</button> ${d.noDelete ? '' : `<button class="btn-s d" data-act="del" data-row="${r._row}">Hapus</button>`}</td>` : ''}</tr>`).join('');
    return `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:16px">${chipsHtml()}</div>
<section class="card" style="overflow:hidden"><div class="mx"><table><thead><tr>${head}</tr></thead><tbody>${body || `<tr><td class="td" colspan="${d.columns.length + 1}" style="text-align:center;color:#4A5B70;padding:28px">Tidak ada data yang cocok.</td></tr>`}</tbody></table></div>
<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 16px;border-top:1px solid #E8EEF9;font-size:13px;color:#4A5B70"><span>Menampilkan ${slice.length ? A.v.page * PER + 1 : 0}–${A.v.page * PER + slice.length} dari ${rows.length} baris</span>
<span style="display:flex;gap:8px;align-items:center">${pages > 1 ? `<button class="btn-s" data-act="pg" data-d="-1" ${A.v.page === 0 ? 'disabled' : ''}>‹</button> Hal. ${A.v.page + 1}/${pages} <button class="btn-s" data-act="pg" data-d="1" ${A.v.page >= pages - 1 ? 'disabled' : ''}>›</button>` : ''}
${d.readonly ? '<span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#E6E9EE;margin-right:6px"></span>Dihitung otomatis oleh spreadsheet</span>' : '<span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#C9D9F7;margin:0 6px 0 8px"></span>Isi manual <span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#E6E9EE;margin:0 6px 0 12px"></span>Otomatis (rumus)</span>'}</span></div></section>`;
  }
  function formHtml() {
    const d = A.v.d, ed = A.v.edit, rec = ed ? ed.rec : {};
    return `<section class="card" style="padding:22px;border-color:#9DB9EE"><h2 style="font-size:17px">${ed ? 'Ubah' : 'Formulir'} ${esc(d.title)}</h2><div style="font-size:13px;color:#4A5B70;margin:4px 0 16px">Hanya kolom berheader biru yang diisi manual. Kolom abu-abu terisi otomatis oleh rumus di spreadsheet.</div>
<form id="tbForm" novalidate><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px">${d.columns.filter(c => c.m === 'in').map(c => A.fieldHtml(c, rec[c.k], 'f_')).join('')}</div>
<div style="display:flex;gap:10px;margin-top:18px"><button class="btn" id="tbSave" style="min-height:44px;padding:0 20px;border-radius:12px;font-weight:600">Simpan</button><button type="button" class="btn-g" data-act="toggleForm">Batal</button></div></form></section>`;
  }
  function makeTableView(key) {
    return {
      search: true,
      action() { return A.v.d && !A.v.d.readonly ? { label: A.v.form ? 'Tutup Formulir' : '+ Tambah Data', act: 'toggleForm' } : null; },
      async load() { A.v.key = key; A.v.d = await A.api('table.list', { table: key }); A.v.q = ''; A.v.f = null; A.v.page = 0; A.v.form = false; A.v.edit = null; },
      html() {
        const d = A.v.d, st = (STATS[key] || STATS[key.startsWith('kegiatan_') ? 'kegiatan' : ''])(d.rows);
        return `<section class="grid g-auto">${st.map(s => `<div class="card stat"><div class="l">${esc(s[0])}</div><div class="v">${esc(s[1])}</div></div>`).join('')}</section>
${A.v.form ? formHtml() : ''}<div id="tblWrap">${tableInner()}</div>`;
      },
      after() { const f = A.$('#tbForm'); if (f) { A.bindOrgSel(); f.addEventListener('submit', e => { e.preventDefault(); saveRow(); }); } },
      onSearch(v) { A.v.q = v; A.v.page = 0; A.$('#tblWrap').innerHTML = tableInner(); }
    };
  }
  Object.keys(VIEW_TABLE).forEach(n => { A.views[n] = makeTableView(VIEW_TABLE[n]); });

  function reloadTable() { return A.api('table.list', { table: A.v.key }).then(d => { A.v.d = d; A.v.form = false; A.v.edit = null; A.renderContent(); }); }
  async function saveRow() {
    const d = A.v.d, rec = {}, ed = A.v.edit;
    d.columns.filter(c => c.m === 'in').forEach(c => { const el = A.$('#f_' + c.k); if (el) { const v = el.value.trim(); if (ed || v !== '') rec[c.k] = v; } });
    const miss = d.columns.find(c => c.req && c.m === 'in' && !(rec[c.k] || '')); if (miss) { A.toast('"' + miss.l + '" wajib diisi.', 'err'); A.$('#f_' + miss.k).focus(); return; }
    const btn = A.$('#tbSave'); btn.disabled = true; btn.textContent = 'Menyimpan…';
    await A.run(async () => {
      if (ed) await A.api('table.update', { table: A.v.key, row: ed.row, expect: ed.expect, record: rec }); else await A.api('table.add', { table: A.v.key, record: rec });
      A.toast(ed ? 'Perubahan tersimpan.' : 'Data tersimpan ke spreadsheet.', 'ok'); await reloadTable();
    }, 'Gagal menyimpan: ');
    const b2 = A.$('#tbSave'); if (b2) { b2.disabled = false; b2.textContent = 'Simpan'; }
  }
  Object.assign(A.ACT, {
    toggleForm: () => { if (A.s.view === 'Verifikasi Pengajuan') return; A.v.form = !A.v.form; A.v.edit = null; A.renderContent(); if (A.v.form) { const f = A.$('#tbForm input,#tbForm select'); if (f) f.focus(); } },
    flt: el => { A.v.f = el.dataset.k ? { k: el.dataset.k, v: el.dataset.v } : null; A.v.page = 0; A.$('#tblWrap').innerHTML = tableInner(); },
    pg: el => { A.v.page += Number(el.dataset.d); A.$('#tblWrap').innerHTML = tableInner(); },
    edit: el => { const row = Number(el.dataset.row), r = A.v.d.rows.find(x => x._row === row), d = A.v.d; const key = d.columns.find(c => c.req && c.m === 'in') || d.columns.find(c => c.m === 'in');
      A.v.edit = { row, expect: r[key ? key.k : ''] , rec: r }; A.v.form = true; A.renderContent(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
    del: el => { const row = Number(el.dataset.row), r = A.v.d.rows.find(x => x._row === row); if (!A.confirmBox('Hapus data ini dari spreadsheet?\n(Hanya kolom isian yang dikosongkan; rumus tetap aman.)')) return;
      const key = A.v.d.columns.find(c => c.k === (A.v.d.columns.find(c => c.req && c.m === 'in') || {}).k);
      A.run(async () => { await A.api('table.remove', { table: A.v.key, row, expect: r[key ? key.k : ''] }); A.toast('Data dihapus.', 'ok'); await reloadTable(); }, 'Gagal menghapus: '); }
  });

  // ---------------- ABSENSI ----------------
  const NEXT = { '': 'H', H: 'I', I: 'S', S: 'A', A: '' };
  const katLabel = { wajib: 'Wajib', pilihan: 'Pilihan', hmj: 'HMJ', sisipan: 'Sisipan' };
  function absCols() { const a = A.v.d, g = A.v.grup; return a.kegiatan.filter(k => g === '*' || (k.kat + '|' + k.grup) === g); }
  function absRows() { const q = (A.v.q || '').trim().toLowerCase(); return A.v.d.mahasiswa.filter(m => !q || (m.nim + ' ' + m.nama).toLowerCase().includes(q)); }
  const dshort = t => { const m = /^\d{4}-(\d{2})-(\d{2})/.exec(t || ''); return m ? (+m[2]) + '/' + (+m[1]) : (t || ''); };
  function absInner() {
    const cols = absCols(), rows = absRows(), pages = Math.max(1, Math.ceil(rows.length / PER)); A.v.page = Math.min(A.v.page, pages - 1);
    const slice = rows.slice(A.v.page * PER, A.v.page * PER + PER), ch = A.v.chg;
    const head = cols.map(c => `<th class="th" style="text-align:center" title="${esc(c.nama)}">${esc(dshort(c.tanggal) || '#')}</th>`).join('');
    const body = slice.map(m => `<tr><td class="td sticky1"><b>${esc(m.nama)}</b><div style="font-size:12px;color:#4A5B70">${esc(m.nim)} · ${esc(m.info)}</div></td>${cols.map(c => { const idx = A.v.d.kegiatan.indexOf(c), k = m.row + '|' + c.col, cur = k in ch ? ch[k].v : m.v[idx];
      return `<td class="td" style="text-align:center"><button class="cell ${cur || 'E'} ${k in ch ? 'chg' : ''}" data-act="cyc" data-row="${m.row}" data-col="${c.col}" data-i="${idx}" aria-label="${esc(m.nama + ' – ' + c.nama + ': ' + (cur || 'kosong'))}">${cur || '·'}</button></td>`; }).join('')}</tr>`).join('');
    return `<section class="card" style="overflow:hidden"><div class="mx"><table><thead><tr><th class="th sticky1" style="background:#F2F5FB">Mahasiswa</th>${head}</tr></thead><tbody>${body || `<tr><td class="td" colspan="${cols.length + 1}">Tidak ada mahasiswa yang cocok.</td></tr>`}</tbody></table></div>
<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-top:1px solid #E8EEF9;font-size:13px;color:#4A5B70;flex-wrap:wrap;gap:8px"><span>${rows.length} mahasiswa · ${cols.length} kegiatan</span><span>${pages > 1 ? `<button class="btn-s" data-act="apg" data-d="-1" ${A.v.page === 0 ? 'disabled' : ''}>‹</button> Hal. ${A.v.page + 1}/${pages} <button class="btn-s" data-act="apg" data-d="1" ${A.v.page >= pages - 1 ? 'disabled' : ''}>›</button>` : ''}</span></div></section>`;
  }
  A.views['Absensi'] = {
    search: true,
    action() { const n = A.v.chg ? Object.keys(A.v.chg).length : 0; return { label: 'Simpan Absensi' + (n ? ' (' + n + ')' : ''), act: 'absSave', disabled: !n }; },
    async load() { A.v.d = await A.api('absensi.get'); A.v.chg = {}; A.v.q = ''; A.v.page = 0;
      const gs = []; A.v.d.kegiatan.forEach(k => { const key = k.kat + '|' + k.grup; if (!gs.includes(key)) gs.push(key); }); A.v.gs = gs; A.v.grup = gs[0] || '*'; },
    html() {
      const d = A.v.d, opts = A.v.gs.map(g => { const [kat, nama] = g.split('|'); return `<option value="${esc(g)}" ${g === A.v.grup ? 'selected' : ''}>${katLabel[kat]} · ${esc(nama)}</option>`; }).join('');
      return `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><label class="fld" style="flex-direction:row;align-items:center;gap:8px;font-weight:600">Kegiatan <select id="grp" style="max-width:460px"><option value="*" ${A.v.grup === '*' ? 'selected' : ''}>Semua kegiatan (${d.kegiatan.length} kolom)</option>${opts}</select></label>
${[['H', 'Hadir', '#0F43A8'], ['I', 'Izin', '#2A66C9'], ['S', 'Sakit', '#8A5A00'], ['A', 'Alpa', '#B3261E']].map(c => `<span class="chip"><b style="color:${c[2]};margin-right:6px">${c[0]}</b>${c[1]}</span>`).join('')}</div>
<div id="absWrap">${absInner()}</div><div style="font-size:13px;color:#4A5B70">Klik sel untuk mengganti status (kosong → H → I → S → A). Sel bertanda oranye belum disimpan. Kolom kegiatan terisi otomatis dari sheet Kegiatan Wajib, Pilihan, dan HMJ; sisipan ditampilkan sebagai kelompok terakhir.</div>`;
    },
    after() { const g = A.$('#grp'); if (g) g.onchange = () => { A.v.grup = g.value; A.v.page = 0; A.$('#absWrap').innerHTML = absInner(); }; },
    onSearch(v) { A.v.q = v; A.v.page = 0; A.$('#absWrap').innerHTML = absInner(); }
  };
  Object.assign(A.ACT, {
    cyc: el => { const row = +el.dataset.row, col = +el.dataset.col, i = +el.dataset.i, m = A.v.d.mahasiswa.find(x => x.row === row), k = row + '|' + col;
      const cur = k in A.v.chg ? A.v.chg[k].v : m.v[i], nx = NEXT[cur || ''];
      if (nx === (m.v[i] || '')) delete A.v.chg[k]; else A.v.chg[k] = { row, col, nim: m.nim, v: nx };
      el.className = 'cell ' + (nx || 'E') + (k in A.v.chg ? ' chg' : ''); el.textContent = nx || '·';
      const b = A.$('#tools .btn'); if (b) { const n = Object.keys(A.v.chg).length; b.textContent = 'Simpan Absensi' + (n ? ' (' + n + ')' : ''); b.disabled = !n; } },
    apg: el => { A.v.page += +el.dataset.d; A.$('#absWrap').innerHTML = absInner(); },
    absSave: () => { const list = Object.values(A.v.chg); if (!list.length) return;
      A.run(async () => { const r = await A.api('absensi.save', { changes: list }); list.forEach(c => { const m = A.v.d.mahasiswa.find(x => x.row === c.row); const i = A.v.d.kegiatan.findIndex(k => k.col === c.col); m.v[i] = c.v; });
        A.v.chg = {}; A.toast(r.saved + ' perubahan absensi tersimpan.', 'ok'); A.renderContent(); }, 'Gagal menyimpan absensi: '); }
  });

  // ---------------- VERIFIKASI PENGAJUAN ----------------
  function pjFiltered() { const f = A.v.f; return A.v.d.rows.filter(r => !f || r[f.k] === f.v); }
  function pjInner() {
    const rows = pjFiltered(), all = A.v.d.rows, f = A.v.f, sel = A.v.sel;
    const chip = (k, v, n) => `<button class="chip ${f && f.k === k && f.v === v ? 'on' : ''}" data-act="pflt" data-k="${k}" data-v="${esc(v)}">${esc(v)} · ${n}</button>`;
    const chips = `<button class="chip ${!f ? 'on' : ''}" data-act="pflt" data-k="" data-v="">Semua · ${all.length}</button>` +
      ['Menunggu verifikasi', 'Disetujui', 'Perlu revisi'].map(s => chip('status', s, all.filter(r => r.status === s).length)).join('') +
      ['Prestasi', 'Organisasi', 'Kegiatan Pilihan'].map(s => chip('jenis', s, all.filter(r => r.jenis === s).length)).join('');
    return `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">${chips}</div><section class="card" style="overflow:hidden"><div class="mx"><table><thead><tr><th class="th"><input type="checkbox" data-act="selall" aria-label="Pilih semua"></th>${['Tanggal Kirim', 'NIM', 'Nama Mahasiswa', 'Jenis Pengajuan', 'Judul / Nama', 'Tingkat', 'Bukti', 'Status Verifikasi', 'Catatan Admin', 'Aksi'].map(c => `<th class="th">${c}</th>`).join('')}</tr></thead><tbody>
${rows.length ? rows.map(r => `<tr><td class="td"><input type="checkbox" data-act="selone" data-id="${r.id}" ${sel[r.id] ? 'checked' : ''} ${r.status === 'Disetujui' ? 'disabled' : ''} aria-label="Pilih ${r.id}"></td><td class="td">${A.isoId(r.tanggal)}</td><td class="td">${esc(r.nim)}</td><td class="td">${esc(r.nama)}</td><td class="td">${esc(r.jenis)}</td><td class="td wrap">${esc(r.judul)}</td><td class="td">${esc(r.tingkat)}</td><td class="td">${/^https?:/.test(r.bukti) ? `<a href="${esc(r.bukti)}" target="_blank" rel="noopener">Buka</a>` : esc(r.bukti || '—')}</td><td class="td">${A.stBadge(r.status)}</td><td class="td wrap">${esc(r.catatan || '—')}</td>
<td class="td"><button class="btn-s" data-act="pdet" data-id="${r.id}">Detail</button> ${r.status !== 'Disetujui' ? `<button class="btn-s p" data-act="pok" data-id="${r.id}">Setujui</button> <button class="btn-s d" data-act="prev" data-id="${r.id}">Revisi</button>` : ''}</td></tr>`).join('') : '<tr><td class="td" colspan="11" style="text-align:center;color:#4A5B70;padding:28px">Belum ada pengajuan dari mahasiswa.</td></tr>'}</tbody></table></div>
<div style="padding:12px 16px;border-top:1px solid #E8EEF9;font-size:13px;color:#4A5B70">Pengajuan yang disetujui otomatis ditulis ke sheet Prestasi, Poin Pilihan, atau kolom Organisasi di sheet Mahasiswa, lalu dihitung oleh rumus KHP &amp; Raport.</div></section>`;
  }
  A.views['Verifikasi Pengajuan'] = {
    action() { const n = A.v.sel ? Object.keys(A.v.sel).filter(k => A.v.sel[k]).length : 0; return { label: 'Setujui Terpilih' + (n ? ' (' + n + ')' : ''), act: 'pokSel', disabled: !n }; },
    async load() { A.v.d = await A.api('pengajuan.list'); A.v.f = null; A.v.sel = {}; },
    html() { const r = A.v.d.rows, c = s => r.filter(x => x.status === s).length;
      return `<section class="grid g-auto">${[['Menunggu verifikasi', c('Menunggu verifikasi')], ['Disetujui', c('Disetujui')], ['Perlu revisi', c('Perlu revisi')]].map(s => `<div class="card stat"><div class="l">${s[0]}</div><div class="v">${s[1]}</div></div>`).join('')}</section><div id="pjWrap">${pjInner()}</div>`; }
  };
  const pjRefresh = () => { A.renderContent(); };
  async function review(ids, status, catatan) {
    await A.run(async () => {
      const r = await A.api('pengajuan.review', { ids, status, catatan: catatan || '' });
      const bad = r.results.filter(x => !x.ok); const okN = r.results.length - bad.length;
      if (okN) A.toast(okN + ' pengajuan ' + (status === 'Disetujui' ? 'disetujui dan masuk ke spreadsheet.' : 'diperbarui.'), 'ok');
      if (bad.length) A.toast('Gagal: ' + bad.map(b => b.id + ' (' + b.error + ')').join('; '), 'err');
      A.v.d = await A.api('pengajuan.list'); A.v.sel = {}; pjRefresh();
    }, 'Gagal memproses: ');
  }
  Object.assign(A.ACT, {
    pflt: el => { A.v.f = el.dataset.k ? { k: el.dataset.k, v: el.dataset.v } : null; A.$('#pjWrap').innerHTML = pjInner(); },
    selall: el => { pjFiltered().forEach(r => { if (r.status !== 'Disetujui') A.v.sel[r.id] = el.checked; }); pjRefresh(); },
    selone: el => { A.v.sel[el.dataset.id] = el.checked; const b = A.$('#tools .btn'), n = Object.keys(A.v.sel).filter(k => A.v.sel[k]).length; b.textContent = 'Setujui Terpilih' + (n ? ' (' + n + ')' : ''); b.disabled = !n; },
    pok: el => review([el.dataset.id], 'Disetujui'),
    pokSel: () => { const ids = Object.keys(A.v.sel).filter(k => A.v.sel[k]); if (ids.length && A.confirmBox('Setujui ' + ids.length + ' pengajuan terpilih?')) review(ids, 'Disetujui'); },
    prev: el => { const c = window.prompt('Catatan revisi untuk mahasiswa (wajib diisi):', ''); if (c && c.trim()) review([el.dataset.id], 'Perlu revisi', c.trim()); else if (c !== null) A.toast('Catatan revisi wajib diisi.', 'err'); },
    pdet: el => { const r = A.v.d.rows.find(x => x.id === el.dataset.id), forms = A.s.refs.forms[r.jenis], lab = {}; (forms ? forms.fields : []).forEach(f => lab[f.k] = f.l); lab.combo = 'Organisasi & Jabatan';
      A.modal(`<h2 style="font-size:18px;margin-bottom:4px">${esc(r.judul)}</h2><div class="muted" style="font-size:13px;margin-bottom:14px">${esc(r.id)} · ${esc(r.jenis)} · ${esc(r.nama)} (${esc(r.nim)})</div><div class="kv">${Object.keys(r.data).filter(k => r.data[k]).map(k => `<b>${esc(lab[k] || k)}</b><span style="word-break:break-word">${/^https?:/.test(r.data[k]) ? `<a href="${esc(r.data[k])}" target="_blank" rel="noopener">${esc(r.data[k])}</a>` : esc(k === 'tanggal' ? A.isoId(r.data[k]) : r.data[k])}</span>`).join('')}<b>Bukti</b><span>${/^https?:/.test(r.bukti) ? `<a href="${esc(r.bukti)}" target="_blank" rel="noopener">Buka bukti</a>` : esc(r.bukti || '—')}</span></div><div style="margin-top:18px;text-align:right"><button class="btn-g" data-close>Tutup</button></div>`); }
  });
})();
