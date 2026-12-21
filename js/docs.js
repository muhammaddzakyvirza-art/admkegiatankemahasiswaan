/* KHP & Raport, KHP Saya, Generator Surat */
(function () {
  const A = window.A, esc = A.esc;
  const BIDANG = ['1. Kepemimpinan dan Manajemen Organisasi', '2. Pengembangan Keilmuan, Keterampilan dan Kompetensi', '3. Perlombaan dan Prestasi Mahasiswa', '4. Kepanitiaan dan Pelaksana Kegiatan Mahasiswa', '5. Kegiatan Sosial dan Kesejahteraan'];
  const num = v => (v === '' || v === undefined || v === null) ? '' : String(v);

  function khpCard(k) {
    const tr = (cells, cls) => `<tr>${cells.join('')}</tr>`;
    const td = (t, x) => `<td class="td wrap" ${x || ''}>${t}</td>`;
    const sec = t => `<tr><td colspan="5" class="td" style="background:#E9F0FD;font-weight:700;color:#0F43A8">${t}</td></tr>`;
    const items = (list) => list.map(i => `<tr>${td(esc(i.no))}${td(esc(i.nama))}${td(esc(i.tingkat))}${td(esc(i.hasil))}${td('<b>' + esc(i.nilai) + '</b>')}</tr>`).join('');
    const pil = BIDANG.map((b, n) => { const l = k.pilihan.filter(i => String(i.bidang || '').startsWith((n + 1) + '.')); return `<tr><td colspan="5" class="td wrap" style="font-weight:600">${esc(b)}</td></tr>` + items(l); }).join('');
    return `<div class="card khp" style="font-size:13px">
<div style="text-align:center;border-bottom:3px double #0F1B2D;padding-bottom:14px"><img src="assets/logo.png" alt="Logo STAI As-Sunnah" style="width:72px;height:72px;object-fit:contain"><div style="font-size:20px;direction:rtl">جامعة السنة الإسلامية</div><div style="font:800 15px 'Plus Jakarta Sans',Inter,system-ui,sans-serif">SEKOLAH TINGGI AGAMA ISLAM AS-SUNNAH</div><div style="font:700 14px 'Plus Jakarta Sans',Inter,system-ui,sans-serif">BIRO PENGEMBANGAN MINAT DAN BAKAT</div><div style="font-size:11px;color:#4A5B70;margin-top:4px">Jl. Medan-Tj. Morawa, KM 13, Desa Bangun Sari, Kec. Tanjung Morawa, Kab. Deli Serdang, 20362 Sumatera Utara · Telp. (061) 7946245<br>www.assunnah.ac.id · info@assunnah.ac.id</div></div>
<div style="text-align:center;font:800 16px 'Plus Jakarta Sans',Inter,system-ui,sans-serif;text-decoration:underline">KARTU HASIL PARTISIPASI (KHP)</div>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 24px"><div>Nama : <b>${esc(k.nama)}</b></div><div>Semester : <b>${esc(k.semester)}</b></div><div>NIM : <b>${esc(k.nim)}</b></div><div>Jurusan/Prodi : <b>${esc(k.prodi)}</b></div></div>
<div class="mx"><table style="font-size:13px"><thead><tr>${['No', 'Nama Kegiatan', 'Tingkat', 'Partisipasi/Prestasi', 'Nilai/SKPP'].map(c => `<th class="th">${c}</th>`).join('')}</tr></thead><tbody>
${sec('Kegiatan Wajib Institusi')}${items(k.wajib)}<tr><td colspan="4" class="td wrap" style="font-weight:700">Jumlah SKPP Kegiatan Wajib (diperhitungkan)</td><td class="td"><b style="color:#0F43A8">${esc(num(k.wajibTotal))}</b></td></tr>
${sec('Kegiatan Pilihan')}${pil}<tr><td colspan="4" class="td" style="font-weight:700">Jumlah SKPP Kegiatan Pilihan</td><td class="td"><b>${esc(num(k.pilihanTotal))}</b></td></tr>
<tr><td colspan="4" class="td" style="font-weight:700">Jumlah Total SKPP</td><td class="td"><b style="color:#0F43A8">${esc(num(k.total))}</b></td></tr></tbody></table></div>
<div style="font-weight:600">${esc(k.ringkasan)}</div><div style="font-size:11px;color:#4A5B70">${esc(k.catatan)}</div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;margin-top:18px;font-size:12px"><div>Menyetujui,<br>Kasubbag. AKAL<br><br><br>(____________________)</div><div>Mengetahui,<br>Pembimbing Akademik<br><br><br>(____________________)</div><div>Mengajukan,<br>Mahasiswa<br><br><br>${esc(k.ttdMahasiswa || '(____________________)')}</div></div></div>`;
  }
  A.khpCard = khpCard;

  // ---- KHP & Raport (admin)
  A.views['KHP & Raport'] = {
    action: () => ({ label: 'Cetak KHP', act: 'khpPrint' }),
    async load() { A.v.mh = (await A.api('table.list', { table: 'mahasiswa' })).rows; A.v.khp = null; A.v.prodi = ''; A.v.angk = ''; },
    selected() { return A.v.mh.filter(m => (!A.v.prodi || m.prodi === A.v.prodi) && (!A.v.angk || String(m.angkatan) === String(A.v.angk))); },
    html() {
      const L = A.s.refs.lists, n = this.selected().length;
      return `<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start"><div class="card" style="flex:1 1 280px;max-width:340px;padding:20px;display:flex;flex-direction:column;gap:14px">
<h2 style="font-size:16px">Pilih Mahasiswa</h2><label class="fld">Ketik / pilih NIM<input id="khpNim" list="dlNim" placeholder="NIM atau nama" autocomplete="off"><datalist id="dlNim">${A.v.mh.map(m => `<option value="${esc(m.nim)}">${esc(m.nama)}</option>`).join('')}</datalist></label>
<button class="btn" data-act="khpShow" style="min-height:44px;border-radius:12px;font-weight:600">Tampilkan KHP</button><div style="height:1px;background:#E8EEF9"></div>
<h2 style="font-size:16px">Filter Cetak Raport Massal</h2>
<label class="fld">Program Studi (kosong = semua)<select id="mProdi"><option value="">Semua program studi</option>${(L.prodi || []).map(p => `<option ${p === A.v.prodi ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></label>
<label class="fld">Angkatan (kosong = semua)<input id="mAngk" inputmode="numeric" placeholder="Semua angkatan" value="${esc(A.v.angk)}"></label>
<div id="mInfo" style="padding:12px 14px;border-radius:10px;background:#E9F0FD;color:#0F43A8;font-size:13px;font-weight:600">${n ? `Terpilih ${n} mahasiswa → cetak halaman 1 sampai ${n}` : 'Tidak ada mahasiswa yang cocok.'}</div>
<button class="btn-o" data-act="khpMass" ${n ? '' : 'disabled'}>Cetak Raport Massal</button></div>
<div id="khpOut" style="flex:2 1 560px;min-width:0">${A.v.khp ? khpCard(A.v.khp) : '<div class="card" style="padding:40px;text-align:center;color:#4A5B70">Pilih NIM lalu klik <b>Tampilkan KHP</b>. KHP dibentuk dari rumus di sheet KHP.</div>'}</div></div>`;
    },
    after() {
      const upd = () => { A.v.prodi = A.$('#mProdi').value; A.v.angk = A.$('#mAngk').value.trim(); const n = this.selected().length; A.$('#mInfo').textContent = n ? `Terpilih ${n} mahasiswa → cetak halaman 1 sampai ${n}` : 'Tidak ada mahasiswa yang cocok.'; const b = A.$('[data-act=khpMass]'); if (b) b.disabled = !n; };
      A.$('#mProdi').onchange = upd; A.$('#mAngk').oninput = upd;
      A.$('#khpNim').addEventListener('keydown', e => { if (e.key === 'Enter') A.ACT.khpShow(); });
    }
  };
  Object.assign(A.ACT, {
    khpShow: () => { const nim = A.$('#khpNim').value.trim(); if (!nim) { A.toast('Isi NIM dulu.', 'err'); return; }
      A.run(async () => { A.v.khp = await A.api('khp.get', { nim }); A.$('#khpOut').innerHTML = khpCard(A.v.khp); }, 'KHP gagal dimuat: '); },
    khpPrint: () => { if (!A.v.khp) { A.toast('Tampilkan KHP dulu (pilih NIM).', 'err'); return; } A.print(khpCard(A.v.khp)); },
    khpMass: () => A.run(async () => {
      const r = await A.api('raport.massal', { prodi: A.v.prodi, angkatan: A.v.angk });
      if (!r.kartu.length) { A.toast('Tidak ada mahasiswa yang cocok.', 'err'); return; }
      if (r.terpotong) A.toast('Hanya 400 kartu pertama yang dicetak (batas sheet Raport Massal). Persempit filter.', 'err');
      A.print(r.kartu.map(k => '<div class="pg">' + khpCard(k) + '</div>').join(''));
    }, 'Raport massal gagal: ')
  });

  // ---- KHP Saya (mahasiswa)
  A.views['KHP Saya'] = {
    action: () => ({ label: 'Cetak KHP', act: 'khpMine' }),
    async load() { A.v.khp = await A.api('khp.get', {}); },
    html: () => khpCard(A.v.khp)
  };
  A.ACT.khpMine = () => A.print(khpCard(A.v.khp));

  // ---- Generator Surat
  const GROUPS = [['PENGATURAN SURAT', [['inst', 'Nama Institusi (kop)'], ['unit', 'Unit / Lembaga Penerbit'], ['alamat', 'Alamat (kop)'], ['nomor', 'Nomor Surat'], ['lampiran', 'Lampiran'], ['kota', 'Kota Penerbitan'], ['tgl', 'Tanggal Surat'], ['tujuan', 'Tujuan Surat (Yth.)']]],
    ['DATA ISI SURAT', [['kegiatan', 'Nama Kegiatan'], ['hari', 'Tanggal Kegiatan'], ['waktu', 'Waktu Kegiatan'], ['tempat', 'Tempat Kegiatan'], ['ormawa', 'Organisasi / Ormawa'], ['jumlah', 'Jumlah Peserta'], ['nama', 'Nama Mahasiswa'], ['nim', 'NIM'], ['prodi', 'Program Studi'], ['capaian', 'Capaian / Prestasi']]],
    ['PENANDATANGAN', [['jabatan', 'Jabatan'], ['ttd', 'Nama'], ['nipttd', 'NIM / NIP']]]];
  const CODES = { NAMA: 'nama', NIM: 'nim', PRODI: 'prodi', ORMAWA: 'ormawa', KEGIATAN: 'kegiatan', HARI_TANGGAL: 'hari', WAKTU: 'waktu', TEMPAT: 'tempat', JUMLAH: 'jumlah', CAPAIAN: 'capaian' };
  function letterHtml() {
    const v = A.v, T = v.tpls[v.idx], val = k => v.sv[k] !== undefined ? v.sv[k] : v.def[k];
    const rep = s => String(s || '').replace(/\[([A-Z_]+)\]/g, (m, c) => CODES[c] ? esc(val(CODES[c])) : m);
    const det = T.det.map(d => `<span>${esc(d[0])}</span><span>:</span><span>${rep(d[1])}</span>`).join('');
    return `<div class="card letter"><div style="text-align:center;border-bottom:3px double #0F1B2D;padding-bottom:10px"><div style="font-weight:700;font-size:16px">${esc(String(val('inst')).toUpperCase())}</div><div style="font-weight:700">${esc(String(val('unit')).toUpperCase())}</div><div style="font-size:12px">${esc(val('alamat'))}</div></div>
<div style="display:grid;grid-template-columns:90px 12px 1fr"><span>Nomor</span><span>:</span><span>${esc(val('nomor'))}</span><span>Lampiran</span><span>:</span><span>${esc(val('lampiran'))}</span><span>Perihal</span><span>:</span><b>${esc(T.perihal)}</b></div>
${val('tujuan') && T.salam ? `<div>Yth. ${esc(val('tujuan'))}<br>di tempat</div>` : ''}${T.salam ? `<div>${esc(T.salam)}</div>` : ''}<div>${rep(T.open)}</div>
${det ? `<div style="display:grid;grid-template-columns:130px 12px 1fr;margin-left:24px">${det}</div>` : ''}${T.mid ? `<div>${rep(T.mid)}</div>` : ''}<div>${rep(T.close)}</div>
<div style="align-self:flex-end;min-width:220px;margin-top:8px">${esc(val('kota'))}${val('kota') && val('tgl') ? ', ' : ''}${esc(val('tgl'))}<br>${esc(val('jabatan'))}<br><br><br><b style="text-decoration:underline">${esc(val('ttd'))}</b><br>${val('nipttd') ? 'NIM/NIP. ' + esc(val('nipttd')) : ''}</div></div>`;
  }
  A.views['Generator Surat'] = {
    action: () => ({ label: 'Cetak Surat', act: 'suratPrint' }),
    async load() { const r = await A.api('surat.templates'); A.v.tpls = r.templates; A.v.def = r.defaults; A.v.sv = {}; A.v.idx = 0; },
    html() {
      const v = A.v, val = k => v.sv[k] !== undefined ? v.sv[k] : v.def[k];
      return `<div style="display:flex;gap:8px;flex-wrap:wrap">${v.tpls.map((t, i) => `<button class="chip ${i === v.idx ? 'on' : ''}" data-act="jenis" data-i="${i}">${esc(t.jenis)}</button>`).join('')}</div>
<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start"><div class="card" style="flex:1 1 320px;max-width:420px;padding:20px;display:flex;flex-direction:column;gap:14px">
${GROUPS.map(g => `<div style="font-size:11px;letter-spacing:.08em;font-weight:700;color:#1553C7;margin-top:6px">${g[0]}</div>${g[1].map(f => `<label class="fld" style="font-size:12px;gap:5px">${f[1]}<input data-sv="${f[0]}" value="${esc(val(f[0]))}" style="min-height:40px;background:#FFFBE8"></label>`).join('')}`).join('')}</div>
<div style="flex:2 1 520px;min-width:0;display:flex;flex-direction:column;gap:12px"><div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap"><button class="btn-o" data-act="suratPrint">Simpan PDF</button><button class="btn" data-act="suratPrint" style="min-height:44px;padding:0 20px;border-radius:12px;font-weight:600">Cetak Surat</button></div><div id="letter">${letterHtml()}</div>
<div style="font-size:12px;color:#4A5B70">“Simpan PDF”: pada jendela cetak pilih tujuan <i>Save as PDF</i>. Redaksi tiap jenis surat diambil dari sheet Isi Template.</div></div></div>`;
    },
    after() { A.$$('[data-sv]').forEach(i => i.addEventListener('input', () => { A.v.sv[i.dataset.sv] = i.value; A.$('#letter').innerHTML = letterHtml(); })); }
  };
  Object.assign(A.ACT, { jenis: el => { A.v.idx = +el.dataset.i; A.renderContent(); }, suratPrint: () => A.print(letterHtml()) });
})();
