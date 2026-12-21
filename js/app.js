/* Kerangka: login, sidebar, topbar, navigasi, dashboard, portal mahasiswa */
(function () {
  const A = window.A, esc = A.esc, CFG = window.APP_CONFIG;
  const SUBS = {
    'Beranda': 'STAI As-Sunnah · Biro Pengembangan Minat dan Bakat · ' + CFG.SEMESTER_LABEL,
    'Mahasiswa': 'Data induk mahasiswa. NIM menjadi kunci penghubung ke Absensi, Pelanggaran, dan Prestasi.',
    'Kegiatan Wajib': 'Daftarkan kegiatan di baris kosong; kolomnya otomatis muncul di Absensi dan dropdown modul lain.',
    'Kegiatan Pilihan': 'Kegiatan tidak wajib, diikuti sesuai minat, dengan jenis SKPP untuk poin otomatis.',
    'Kegiatan HMJ': 'Kegiatan HIMA / HMPS dengan rekap kehadiran otomatis dari Absensi.',
    'Absensi': 'Matriks cepat: mahasiswa di baris, kegiatan di kolom, cukup klik sel untuk memilih H / I / S / A.',
    'Verifikasi Pengajuan': 'Periksa data yang diajukan mahasiswa, beri status, lalu setujui agar masuk KHP dan Raport.',
    'Pelanggaran': 'Catat pelanggaran beserta kategori; poin terhitung otomatis dari bobot.',
    'Prestasi': 'Satu daftar untuk prestasi dalam dan luar kampus, otomatis masuk KHP dan Raport.',
    'Arsip Dokumen': 'Registri proposal, LPJ, SK, notulen, dan sertifikat dengan kode arsip otomatis.',
    'Penampilan Wajib': 'Catatan penampilan kegiatan wajib (ilqo\' kalimat, qiro\'ah, dll.) yang ikut menghitung SKPP.',
    'Poin Pilihan': 'Kegiatan pilihan tanpa daftar hadir (panitia, pemateri, pengurus) beserta poin SKPP-nya.',
    'Rekap SKPP': 'Rekap semester berjalan dihitung otomatis oleh spreadsheet: wajib maks. 14, pilihan min. 6, target total 20.',
    'KHP & Raport': 'Kartu Hasil Partisipasi per mahasiswa dan cetak raport massal.',
    'Generator Surat': 'Isi data sekali, surat terbentuk otomatis dari template.',
    'Beranda Saya': 'Ringkasan capaian SKPP dan kegiatan Anda semester ini.',
    'Ajukan Data': 'Isi data kegiatan pilihan, prestasi, atau organisasi beserta bukti. Admin akan memeriksanya.',
    'Riwayat Pengajuan': 'Pantau status data yang sudah Anda kirim.',
    'KHP Saya': 'Kartu Hasil Partisipasi Anda semester ini. Bisa dicetak atau disimpan sebagai PDF.'
  };
  const NAV_ADMIN = [
    ['UTAMA', ['Beranda']],
    ['DATA', ['Mahasiswa', 'Kegiatan Wajib', 'Kegiatan Pilihan', 'Kegiatan HMJ']],
    ['OPERASIONAL', ['Absensi', 'Verifikasi Pengajuan', 'Pelanggaran', 'Prestasi', 'Arsip Dokumen', 'Penampilan Wajib', 'Poin Pilihan']],
    ['PENILAIAN & CETAK', ['Rekap SKPP', 'KHP & Raport', 'Generator Surat']]
  ];
  const NAV_MHS = [['PORTAL MAHASISWA', ['Beranda Saya', 'Ajukan Data', 'Riwayat Pengajuan', 'KHP Saya']]];
  A.SUBS = SUBS;

  // ---------------- LOGIN ----------------
  A.loginMode = 'mhs'; A.loginErr = '';
  function loginHtml() {
    const adm = A.loginMode === 'admin';
    const seg = on => 'min-height:48px;border:0;border-radius:12px;font-size:15px;font-weight:700;' + (on ? 'background:#fff;color:#0F43A8;box-shadow:0 2px 8px rgba(15,67,168,.15)' : 'background:transparent;color:#4A5B70');
    return `<div style="display:flex;flex-wrap:wrap;min-height:100vh;background:#fff">
<div class="login" id="loginL" style="flex:1.15 1 560px;min-width:0;padding:48px 56px;color:#fff;display:flex;flex-direction:column;gap:40px;position:relative;overflow:hidden">
<div class="orb" style="position:absolute;right:-140px;top:-140px;width:420px;height:420px;border-radius:50%;background:radial-gradient(circle,rgba(141,180,255,.35),rgba(141,180,255,0) 70%)"></div>
<div id="glow" style="position:absolute;width:520px;height:520px;border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);background:radial-gradient(circle,rgba(141,180,255,.30),rgba(141,180,255,0) 68%);transition:left .35s ease-out,top .35s ease-out;left:75%;top:25%"></div>
<div class="r1" style="display:flex;align-items:center;gap:14px;position:relative"><div style="width:56px;height:56px;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center"><img src="assets/logo.png" alt="Logo STAI As-Sunnah" style="width:46px;height:46px;object-fit:contain"></div><div><div style="font:800 17px 'Plus Jakarta Sans',Inter,system-ui,sans-serif">STAI As-Sunnah</div><div style="font-size:13px;color:#D5E1F8">Deli Serdang · Biro Pengembangan Minat dan Bakat</div></div></div>
<div class="r2" style="margin-top:auto;position:relative;max-width:560px;display:flex;flex-direction:column;gap:20px"><h1 style="font-size:clamp(30px,4vw,44px);line-height:1.2;font-weight:700;letter-spacing:-.01em;text-wrap:balance">Ahlan wa sahlan! Semua jejak kerenmu di kampus, rapi di satu tempat.</h1><div style="font-size:18px;color:#EAF0FC;line-height:1.65">Absen, prestasi, organisasi, sampai SKPP, semuanya kecatat. Kamu tinggal setor bukti, sisanya biar kami yang urus.</div></div>
<div class="r3" style="position:relative;max-width:480px;border-top:1px solid rgba(255,255,255,.28);padding-top:18px;font-size:16px;line-height:1.6;color:#D5E1F8">Belajar, berorganisasi, berprestasi. Semoga setiap langkahmu berkah. Barakallahu fiikum!</div></div>
<div style="flex:1 1 440px;min-width:0;background:linear-gradient(180deg,#FFFFFF,#F3F7FF);display:flex;align-items:center;justify-content:center;padding:48px 32px"><div style="width:100%;max-width:420px;display:flex;flex-direction:column;gap:22px">
<div class="r2"><h2 style="font-size:30px;font-weight:800;letter-spacing:-.01em">Ahlan wa sahlan!</h2><div style="font-size:15px;color:#4A5B70;margin-top:6px">Siap setor jejak kerenmu? Pilih dulu kamu masuk sebagai siapa.</div></div>
<div class="r3" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:6px;border-radius:16px;background:#E6EDFA"><button data-act="loginMode" data-arg="mhs" style="${seg(!adm)}">Mahasiswa</button><button data-act="loginMode" data-arg="admin" style="${seg(adm)}">Admin</button></div>
<form id="loginForm" class="r4" style="display:flex;flex-direction:column;gap:16px" autocomplete="off">
${adm ? `<div style="font-size:14px;color:#4A5B70;line-height:1.55">Area khusus pengelola. Pantau dashboard, cek kiriman mahasiswa, rekap SKPP, sampai cetak KHP dan surat.</div>
<label class="fld" style="font-weight:600">Kata sandi admin<input id="lgPw" type="password" placeholder="Masukkan kata sandi" autocomplete="current-password" style="min-height:52px;padding:0 16px;border-radius:14px;font-size:16px;background:#fff"></label>
<button class="btn" id="lgBtn" style="min-height:54px;border-radius:14px;font-weight:700;font-size:16px">Masuk ke Dashboard Admin</button>`
: `<div style="font-size:14px;color:#4A5B70;line-height:1.55">Tanpa sandi, tinggal ketik NIM. Setor kegiatan pilihan, prestasi, dan organisasimu plus buktinya, nanti admin yang ngecek.</div>
<label class="fld" style="font-weight:600">NIM<input id="lgNim" inputmode="numeric" placeholder="Ketik NIM-mu${A.demo ? ', contoh: 25400001' : ''}" style="min-height:52px;padding:0 16px;border-radius:14px;font-size:16px;background:#fff"></label>
<button class="btn" id="lgBtn" style="min-height:54px;border-radius:14px;font-weight:700;font-size:16px">Yuk, masuk sebagai Mahasiswa</button>`}
${A.demo ? `<div style="font-size:12px;color:#8A5A00;background:#FFF1D6;border-radius:10px;padding:10px 12px">MODE DEMO: data contoh fiktif, tidak terhubung ke spreadsheet. Admin: sandi <b>demo</b>.</div>` : ''}
</form>
${A.loginErr ? `<div role="alert" style="padding:12px 16px;border-radius:12px;background:#FDECEA;color:#B3261E;font-size:14px;font-weight:600">${esc(A.loginErr)}</div>` : ''}
<div style="font-size:12px;color:#4A5B70;text-align:center;border-top:1px solid #DDE5F3;padding-top:16px">Sistem Kemahasiswaan STAI As-Sunnah Deli Serdang</div></div></div></div>`;
  }

  async function doLogin(e) {
    e.preventDefault();
    const adm = A.loginMode === 'admin', btn = A.$('#lgBtn');
    const val = adm ? A.$('#lgPw').value : A.$('#lgNim').value.trim();
    if (!val) { A.loginErr = adm ? 'Kata sandinya belum diisi.' : 'NIM-nya belum diisi nih. Ketik dulu ya.'; A.render(); return; }
    btn.disabled = true; btn.textContent = 'Memeriksa…';
    try {
      const r = await A.api(adm ? 'login.admin' : 'login.mhs', adm ? { password: val } : { nim: val });
      A.s.role = r.role; A.s.token = r.token; A.s.nim = r.nim || null; A.s.nama = r.nama || null;
      A.loginErr = ''; A.s.view = adm ? 'Beranda' : 'Beranda Saya'; A.v = { loading: true };
      A.s.refs = await A.api('refs'); A.saveSess(); A.render(); A.load();
    } catch (er) { A.loginErr = er.message; A.render(); }
  }

  // ---------------- KERANGKA ----------------
  function shellHtml() {
    const adm = A.s.role === 'admin', nav = adm ? NAV_ADMIN : NAV_MHS, v = A.s.view, V = A.views[v] || {};
    const act = V.action ? V.action() : null;
    const side = nav.map(g => `<div style="font-size:11px;letter-spacing:.08em;font-weight:600;color:#94ABDB;padding:14px 12px 4px">${g[0]}</div>` +
      g[1].map(n => `<button class="nav ${n === v ? 'on' : ''}" data-act="go" data-arg="${esc(n)}"><i></i>${esc(n)}</button>`).join('')).join('');
    return `<div class="appin" style="display:flex;min-height:100vh">
<aside class="side" style="flex:0 0 248px;color:#fff;padding:20px 14px;display:flex;flex-direction:column;gap:6px">
<div style="display:flex;align-items:center;gap:12px;padding:4px 8px 18px"><div style="width:48px;height:48px;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;flex:none"><img src="assets/logo.png" alt="Logo STAI As-Sunnah" style="width:42px;height:42px;object-fit:contain"></div><div><div style="font:700 15px 'Plus Jakarta Sans',Inter,system-ui,sans-serif">Kemahasiswaan</div><div style="font-size:12px;color:#B7C9EE">STAI As-Sunnah</div></div></div>
${side}
<div style="margin-top:auto;padding:14px 12px;border-radius:12px;background:rgba(255,255,255,.07);font-size:12px;color:#D5E1F8"><b style="color:#fff;font-size:13px">${adm ? 'Admin · Biro Minat dan Bakat' : 'Mahasiswa · NIM ' + esc(A.s.nim)}</b><br>${esc(CFG.SEMESTER_LABEL)}</div>
<button class="nav" data-act="logout" style="justify-content:center;border:1px solid rgba(255,255,255,.25)">Keluar</button></aside>
<main style="flex:999 1 640px;min-width:0;padding:24px 32px 40px;display:flex;flex-direction:column;gap:24px">
<header class="topbar" style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between">
<div style="display:flex;gap:12px;align-items:center"><button class="menu-btn" data-act="menu" aria-label="Buka menu">☰</button><div><h1 style="font-size:clamp(22px,3vw,28px);font-weight:800">${esc(v === 'Beranda' ? 'Dashboard Kegiatan Kemahasiswaan' : v)}</h1><div style="font-size:14px;color:#E4ECFB;margin-top:6px;max-width:620px">${esc(SUBS[v] || '')}</div></div></div>
<div id="tools" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">${toolsHtml(V, act)}</div></header>
<div id="content" style="display:flex;flex-direction:column;gap:24px">${A.v.loading ? '<div class="card" style="padding:40px;text-align:center;color:#4A5B70">Memuat data dari spreadsheet…</div>' : (A.v.error ? '' : (V.html ? V.html() : ''))}</div>
</main></div>`;
  }
  function toolsHtml(V, act) {
    let h = '';
    if (V.search) h += `<label style="display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;background:#fff;border:1px solid #D5DCE4;border-radius:12px;color:#4A5B70;font-size:14px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4A5B70" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="q" value="${esc(A.v.q || '')}" placeholder="Cari nama / NIM" aria-label="Cari nama atau NIM" style="border:0;outline:0;font:inherit;width:170px;background:transparent"></label>`;
    if (act) h += `<button class="btn" data-act="${act.act}" ${act.disabled ? 'disabled' : ''} style="min-height:44px;padding:0 18px;border-radius:12px;font-weight:600;font-size:14px">${esc(act.label)}</button>`;
    return h;
  }

  A.render = () => {
    const root = A.$('#app');
    if (!A.s.role) { root.innerHTML = loginHtml(); const f = A.$('#loginForm'); f.addEventListener('submit', doLogin); (A.$('#lgNim') || A.$('#lgPw')).focus(); return; }
    root.innerHTML = shellHtml();
    const V = A.views[A.s.view]; if (V && V.after && !A.v.loading && !A.v.error) V.after();
  };
  A.renderContent = () => { const V = A.views[A.s.view]; A.$('#content').innerHTML = V.html(); const act = V.action ? V.action() : null; A.$('#tools').innerHTML = toolsHtml(V, act); if (V.after) V.after(); };

  A.go = async view => {
    A.s.view = view; document.body.classList.remove('menu'); A.saveSess(); window.scrollTo(0, 0); await A.load();
  };
  A.navTk = 0;
  A.load = async () => {
    const V = A.views[A.s.view], tk = ++A.navTk; A.v = { loading: true }; A.render();
    let err = null;
    try { A.v = {}; if (V.load) await V.load(); } catch (e) { err = e; }
    if (tk !== A.navTk) return;                       // pengguna sudah pindah halaman
    if (err) { A.v = { error: err.message }; if (err.code === 'AUTH') { A.toast(err.message, 'err'); return A.logout(true); } A.toast(err.message, 'err'); }
    A.render();
    if (A.v.error) A.$('#content').innerHTML = `<div class="card" style="padding:28px"><b>Gagal memuat data.</b><div class="muted" style="margin-top:6px">${esc(A.v.error)}</div><button class="btn-o" data-act="reload" style="margin-top:14px">Coba lagi</button></div>`;
  };

  // ---------------- AKSI KLIK (delegasi) ----------------
  A.ACT = {
    go: el => A.go(el.dataset.arg),
    logout: () => A.logout(false),
    menu: () => document.body.classList.toggle('menu'),
    reload: () => A.load(),
    loginMode: el => { A.loginMode = el.dataset.arg; A.loginErr = ''; A.render(); }
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const f = A.ACT[el.dataset.act]; if (f) { if (el.type !== 'checkbox') e.preventDefault(); f(el, e); }
  });
  document.addEventListener('input', e => { if (e.target.id === 'q' && A.views[A.s.view] && A.views[A.s.view].onSearch) A.views[A.s.view].onSearch(e.target.value); });
  document.addEventListener('mousemove', e => {
    const g = A.$('#glow'), l = A.$('#loginL'); if (!g || !l || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = l.getBoundingClientRect(); g.style.left = (e.clientX - r.left) + 'px'; g.style.top = (e.clientY - r.top) + 'px';
  });

  // ---------------- DASHBOARD ----------------
  A.views['Beranda'] = {
    action: () => ({ label: 'Unduh Laporan', act: 'printDash' }),
    async load() { A.v.d = await A.api('dashboard'); },
    html() {
      const d = A.v.d, k = d.kpi, nf = A.nf, rk = d.rekap, tot = rk[rk.length - 1];
      const kp = (l, v, n, c) => `<div class="card" style="padding:18px 20px"><div style="font-size:13px;color:#4A5B70;font-weight:500">${l}</div><div style="font:800 30px 'Plus Jakarta Sans',Inter,system-ui,sans-serif;margin-top:6px;color:${c || '#0F1B2D'}">${v}</div><div style="font-size:12px;color:#4A5B70;margin-top:2px">${n}</div></div>`;
      const pel = d.pelanggaran, sumAtt = d.kehadiran.reduce((s, x) => s + x.n, 0) || 1;
      const colors = ['#1553C7', '#86AEF2', '#C9962B', '#C0392B'];
      const bid = d.bidang.filter(b => b.n > 0);
      const rows = rk.map(r => `<tr><td class="td" style="font-weight:600">${esc(r.label)}</td><td class="td">${nf(r.jumlah, 0)}</td><td class="td">${nf(r.hadir, 0)}</td><td class="td">${nf(r.izin, 0)}</td><td class="td">${nf(r.sakit, 0)}</td><td class="td">${nf(r.alpa, 0)}</td><td class="td"><b style="color:#0F43A8">${nf(r.pct * 100, 1)}%</b></td></tr>`).join('');
      return `<section class="hero" style="padding:28px 32px;display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between">
<div><div style="font-size:13px;font-weight:600;color:#D5E1F8">Kehadiran semester ini</div><div style="font:800 52px 'Plus Jakarta Sans',Inter,system-ui,sans-serif;margin-top:4px">${nf(k.pctHadir * 100, 1)}%</div><div style="font-size:14px;color:#E4ECFB;margin-top:2px">${nf(tot.hadir, 0)} hadir dari ${nf(k.absensi, 0)} catatan absensi · ${nf(k.kegiatan, 0)} kegiatan</div></div>
<div style="display:flex;gap:12px;flex-wrap:wrap"><div style="padding:14px 20px;border-radius:14px;background:rgba(255,255,255,.14)"><div style="font:800 24px 'Plus Jakarta Sans',Inter,system-ui,sans-serif">${nf(k.mahasiswa, 0)}</div><div style="font-size:12px;color:#D5E1F8">Mahasiswa</div></div><div style="padding:14px 20px;border-radius:14px;background:rgba(255,255,255,.14)"><div style="font:800 24px 'Plus Jakarta Sans',Inter,system-ui,sans-serif">${nf(d.params.target || 20, 0)}</div><div style="font-size:12px;color:#D5E1F8">Target SKPP</div></div></div></section>
<section class="grid kpi4" style="grid-template-columns:repeat(4,minmax(0,1fr))">
${kp('Mahasiswa', nf(k.mahasiswa, 0), 'Terdata', '#1553C7')}${kp('Total Kegiatan', nf(k.kegiatan, 0), 'Wajib ' + rk[0].jumlah + ' · Pilihan ' + rk[1].jumlah + ' · HMJ ' + rk[2].jumlah)}
${kp('Catatan Absensi', nf(k.absensi, 0), 'Seluruh kegiatan')}${kp('% Kehadiran', nf(k.pctHadir * 100, 1) + '%', 'Rata-rata semester ini', '#0F43A8')}
${kp('Pelanggaran', nf(k.pelanggaran, 0), 'Ringan ' + pel[0].n + ' · Sedang ' + pel[1].n + ' · Berat ' + pel[2].n, '#9A3412')}${kp('Prestasi Dalam Kampus', nf(k.prestasiDalam, 0), k.prestasiDalam ? 'Tingkat kampus' : 'Belum tercatat')}
${kp('Prestasi Luar Kampus', nf(k.prestasiLuar, 0), 'Kabupaten sampai internasional', '#8A5A00')}${kp('Dokumen Terarsip', nf(k.arsip, 0), 'Registri arsip')}</section>
<section style="display:flex;flex-wrap:wrap;gap:16px"><div class="card" style="flex:2 1 520px;min-width:0;padding:22px"><h2 style="font-size:17px">Komposisi Kehadiran</h2><div style="font-size:13px;color:#4A5B70;margin:4px 0 16px">${nf(sumAtt, 0)} catatan absensi semester ini</div>
<div style="display:flex;height:22px;border-radius:11px;overflow:hidden;background:#E8EEF9" role="img" aria-label="Komposisi kehadiran">${d.kehadiran.map((a, i) => `<div style="width:${a.n / sumAtt * 100}%;background:${colors[i]}"></div>`).join('')}</div>
<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:18px">${d.kehadiran.map((a, i) => `<div><div style="display:flex;align-items:center;gap:8px;font-size:13px;color:#33465C"><span style="width:10px;height:10px;border-radius:3px;background:${colors[i]}"></span>${esc(a.label)}</div><div style="font:700 20px 'Plus Jakarta Sans',Inter,system-ui,sans-serif;margin-top:4px">${nf(a.n, 0)}</div><div style="font-size:12px;color:#4A5B70">${nf(a.n / sumAtt * 100, 1)}%</div></div>`).join('')}</div></div>
<div class="card" style="flex:1 1 280px;min-width:0;padding:22px"><h2 style="font-size:17px">Pelanggaran &amp; Prestasi</h2><div style="display:flex;flex-direction:column;gap:12px;margin-top:16px">
${pel.map(p => `<div style="display:flex;justify-content:space-between;align-items:center;min-height:36px;font-size:14px;border-bottom:1px solid #E8EEF9"><span>Pelanggaran ${esc(p.label.toLowerCase())}</span><b style="color:${p.n ? '#9A3412' : '#4A5B70'}">${p.n}</b></div>`).join('')}
${(bid.length ? bid : [{ label: 'Belum ada prestasi', n: 0 }]).map(b => `<div style="display:flex;justify-content:space-between;align-items:center;min-height:36px;font-size:14px;border-bottom:1px solid #E8EEF9"><span>Prestasi bidang ${esc(b.label.toLowerCase())}</span><b style="color:#0F43A8">${b.n}</b></div>`).join('')}</div></div></section>
<section class="card" style="padding:22px"><h2 style="font-size:17px;margin-bottom:14px">Ringkasan Kegiatan: Wajib · Pilihan · HMJ</h2><div class="mx"><table><thead><tr><th class="th">Jenis Kegiatan</th><th class="th">Jumlah</th><th class="th">Hadir</th><th class="th">Izin</th><th class="th">Sakit</th><th class="th">Alpa</th><th class="th">% Hadir</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
    }
  };
  A.ACT.printDash = () => A.print('<div style="padding:8px">' + A.$('#content').innerHTML + '</div>');

  // ---------------- PORTAL MAHASISWA ----------------
  const bar = (v, max) => `<div style="height:8px;border-radius:4px;background:#DDE5F3;margin-top:10px"><div style="width:${Math.min(100, max ? v / max * 100 : 0)}%;height:8px;border-radius:4px;background:linear-gradient(90deg,#1553C7,#3D7BEA)"></div></div>`;
  A.views['Beranda Saya'] = {
    async load() { A.v.d = await A.api('mhs.me'); },
    html() {
      const d = A.v.d, p = d.profil, k = d.skpp, par = d.params, nf = A.nf;
      const card = (l, v, sub, note, warn) => `<div class="card" style="padding:18px 20px"><div style="font-size:13px;color:#4A5B70">${l}</div><div style="font:800 30px 'Plus Jakarta Sans',Inter,system-ui,sans-serif;margin-top:6px;${warn ? '' : ''}">${v} <span style="font-size:15px;color:#4A5B70;font-weight:600">${sub}</span></div>${note}</div>`;
      const kurangP = k ? Math.max(0, (par.pilihanMin || 6) - k.pilihan) : 0, kurangT = k ? Math.max(0, (k.target || 20) - k.total) : 0;
      return `<section class="card" style="padding:22px;display:flex;flex-wrap:wrap;gap:18px;align-items:center"><div style="width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#1553C7,#3D7BEA);color:#fff;display:flex;align-items:center;justify-content:center;font:800 22px 'Plus Jakarta Sans',Inter,system-ui,sans-serif">${esc(A.initials(p.nama))}</div>
<div style="flex:1 1 260px"><h2 style="font-size:20px">${esc(p.nama)}</h2><div style="font-size:14px;color:#4A5B70;margin-top:4px">NIM ${esc(p.nim)} · Semester ${esc(p.semester)} · ${esc(p.prodi)}${p.org ? ' · ' + esc(p.org) : ''}</div></div><span class="badge">${esc(p.status || 'Aktif')}</span></section>
${k ? `<section class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
${card('Total SKPP semester ini', `<span style="color:#0F43A8">${nf(k.total)}</span>`, '/ ' + k.target, bar(k.total, k.target) + `<div style="font-size:12px;color:${k.status === 'Target tercapai' ? '#14693A' : '#9A3412'};margin-top:8px;font-weight:600">${esc(k.status)}${kurangT ? ' · kurang ' + nf(kurangT) + ' SKPP' : ''}</div>`)}
${card('SKPP Wajib', nf(k.wajib), 'maks. ' + par.wajibMax, '<div style="font-size:12px;color:#4A5B70;margin-top:8px">Dari kehadiran kegiatan wajib</div>')}
${card('SKPP Pilihan', nf(k.pilihan), 'min. ' + par.pilihanMin, `<div style="font-size:12px;color:${kurangP ? '#9A3412' : '#4A5B70'};margin-top:8px;${kurangP ? 'font-weight:600' : ''}">${kurangP ? 'Kurang ' + nf(kurangP) + ' SKPP, ajukan kegiatan pilihan' : 'Syarat minimal terpenuhi'}</div>`)}
${card('Kehadiran', d.kehadiran.hadir, 'hadir · ' + d.kehadiran.alpa + ' alpa', `<div style="font-size:12px;color:#4A5B70;margin-top:8px">Pelanggaran: ${d.poinPelanggaran} poin${d.pengajuanMenunggu ? ' · ' + d.pengajuanMenunggu + ' pengajuan menunggu' : ''}</div>`)}</section>` : '<div class="card" style="padding:22px">Rekap SKPP belum tersedia untuk NIM ini.</div>'}
<section class="card" style="padding:22px"><h2 style="font-size:17px">Ajukan data baru</h2><div style="font-size:13px;color:#4A5B70;margin:4px 0 16px">Pilih jenis data yang ingin Anda laporkan. Admin akan memeriksa sebelum masuk KHP dan Raport.</div><div style="display:flex;gap:12px;flex-wrap:wrap">
${[['Kegiatan Pilihan', 'Dalam atau luar kampus, panitia, pemateri, pelatihan'], ['Prestasi', 'Lomba dan penghargaan beserta sertifikat'], ['Organisasi', 'Jabatan, periode, dan SK pengurus']].map(q => `<button data-act="quick" data-arg="${q[0]}" style="flex:1 1 220px;min-height:64px;padding:12px 18px;border:1px solid #C5D2E8;border-radius:14px;background:#F7FAFF;text-align:left;color:#0F1B2D"><b style="display:block;font-size:15px;color:#0F43A8">+ ${q[0]}</b><span style="font-size:12px;color:#4A5B70">${q[1]}</span></button>`).join('')}</div></section>`;
    }
  };
  A.ACT.quick = el => { A.pendingTab = el.dataset.arg; A.go('Ajukan Data'); };

  // --- Ajukan data
  const JAB = ['Sekertaris/Bendahara', 'Wakil Ketua', 'Ketua Divisi', 'Ketua', 'Anggota'];
  function orgMap() {
    const m = {}; (A.s.refs.lists.org_combo || []).forEach(c => { const j = JAB.find(x => c.endsWith('/' + x)); const o = j ? c.slice(0, -j.length - 1) : c; (m[o] = m[o] || []).push(j || ''); }); return m;
  }
  A.fieldHtml = (f, val, prefix) => {
    const id = (prefix || 'f_') + f.k, L = A.s.refs.lists, req = f.req ? ' <span class="req" aria-hidden="true">*</span>' : '';
    const lab = esc(f.l) + req;
    val = val === undefined || val === null ? '' : val;
    const optsOf = list => ['<option value=""></option>'].concat(list.map(o => `<option ${String(o) === String(val) ? 'selected' : ''}>${esc(o)}</option>`)).join('');
    if (f.t === 'select') { const list = (L[f.ref] || []).slice(); if (val && !list.includes(val)) list.unshift(val); return `<label class="fld">${lab}<select id="${id}">${optsOf(list)}</select></label>`; }
    if (f.t === 'static') return `<label class="fld">${lab}<select id="${id}">${optsOf(String(f.ref).split('|'))}</select></label>`;
    if (f.t === 'orgsel') return `<label class="fld">${lab}<select id="${id}" data-orgsel>${optsOf(Object.keys(orgMap()))}</select></label>`;
    if (f.t === 'jabsel') return `<label class="fld">${lab}<select id="${id}"><option value="">Pilih organisasi dulu</option></select></label>`;
    if (f.t === 'suggest') return `<label class="fld">${lab}<input id="${id}" list="dl_${f.k}" value="${esc(val)}"><datalist id="dl_${f.k}">${(L[f.ref] || []).map(o => `<option value="${esc(o)}">`).join('')}</datalist></label>`;
    if (f.t === 'area') return `<label class="fld">${lab}<textarea id="${id}" rows="3">${esc(val)}</textarea></label>`;
    const type = f.t === 'date' ? 'date' : (f.t === 'int' || f.t === 'num' || f.t === 'dec') ? 'number' : 'text';
    return `<label class="fld">${lab}<input id="${id}" type="${type}" ${type === 'number' ? 'step="any"' : ''} value="${esc(val)}" ${f.ph ? `placeholder="${esc(f.ph)}"` : ''} ${f.k === 'nim' ? 'inputmode="numeric"' : ''}></label>`;
  };
  A.bindOrgSel = (prefix) => {
    const o = A.$('#' + (prefix || 'f_') + 'org'), j = A.$('#' + (prefix || 'f_') + 'jabatan'); if (!o || !j) return;
    o.addEventListener('change', () => { const l = orgMap()[o.value] || []; j.innerHTML = '<option value=""></option>' + l.map(x => `<option>${esc(x)}</option>`).join(''); });
  };
  A.views['Ajukan Data'] = {
    load() { A.v.tab = A.pendingTab || 'Kegiatan Pilihan'; A.pendingTab = null; },
    html() {
      const forms = A.s.refs.forms, f = forms[A.v.tab];
      return `<div style="display:flex;gap:8px;flex-wrap:wrap">${Object.keys(forms).map(n => `<button class="chip ${n === A.v.tab ? 'on' : ''}" data-act="tab" data-arg="${esc(n)}">${esc(n)}</button>`).join('')}</div>
<section class="card" style="padding:24px"><h2 style="font-size:18px">Formulir ${esc(A.v.tab)}</h2><div style="font-size:13px;color:#4A5B70;margin:4px 0 18px">${esc(f.note)}</div>
<form id="pgForm" novalidate><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px">${f.fields.map(x => A.fieldHtml(x, '')).join('')}</div>
<div style="margin-top:18px;padding:22px;border:2px dashed #9DB9EE;border-radius:14px;background:#F4F8FF"><b style="font-size:14px">Unggah bukti</b><div style="font-size:13px;color:#4A5B70;margin:2px 0 12px">Foto atau PDF sertifikat, SK, surat tugas. Maks. 5 MB. Bila tidak ada file, isi kolom Link Bukti di atas.</div><input type="file" id="pgFile" accept="application/pdf,image/jpeg,image/png,image/webp" aria-label="Pilih file bukti"></div>
<div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap;align-items:center"><button class="btn" id="pgBtn" style="min-height:48px;padding:0 24px;border-radius:12px;font-weight:700">Kirim untuk Diverifikasi</button><span style="font-size:13px;color:#4A5B70">Status awal: Menunggu verifikasi admin.</span></div></form></section>`;
    },
    after() { A.bindOrgSel(); const f = A.$('#pgForm'); if (f) f.addEventListener('submit', e => { e.preventDefault(); submitPg(); }); const b = A.$('#pgBtn'); if (b) b.onclick = e => { e.preventDefault(); submitPg(); }; }
  };
  A.ACT.tab = el => { A.v.tab = el.dataset.arg; A.renderContent(); };
  async function submitPg() {
    const form = A.s.refs.forms[A.v.tab], data = {};
    form.fields.forEach(f => { data[f.k] = (A.$('#f_' + f.k).value || '').trim(); });
    const miss = form.fields.find(f => f.req && !data[f.k]); if (miss) { A.toast('"' + miss.l + '" wajib diisi.', 'err'); A.$('#f_' + miss.k).focus(); return; }
    const file = A.$('#pgFile').files[0]; let fileObj = null;
    if (file) { if (file.size > 5 * 1024 * 1024) { A.toast('Ukuran file maksimal 5 MB.', 'err'); return; } fileObj = { name: file.name, mime: file.type, base64: await A.fileToB64(file) }; }
    if (!fileObj && !data.link) { A.toast('Lampirkan bukti: unggah file atau isi link bukti.', 'err'); return; }
    const btn = A.$('#pgBtn'); btn.disabled = true; btn.textContent = 'Mengirim…';
    await A.run(async () => { const r = await A.api('mhs.submit', { jenis: A.v.tab, data, file: fileObj }); A.toast('Terkirim (' + r.id + '). Menunggu verifikasi admin.', 'ok'); A.go('Riwayat Pengajuan'); }, 'Gagal mengirim: ');
    btn.disabled = false; btn.textContent = 'Kirim untuk Diverifikasi';
  }
  const stBadge = s => `<span class="badge ${s === 'Disetujui' ? 'ok' : s === 'Perlu revisi' ? 'rev' : 'wait'}">${esc(s)}</span>`;
  A.stBadge = stBadge;
  A.views['Riwayat Pengajuan'] = {
    async load() { A.v.d = await A.api('mhs.riwayat'); },
    html() {
      const rows = A.v.d.rows;
      return `<section class="card" style="overflow:hidden"><div class="mx"><table><thead><tr>${['Tanggal Kirim', 'Jenis', 'Nama', 'Tingkat / Peran', 'Bukti', 'Status', 'Catatan Admin'].map(c => `<th class="th">${c}</th>`).join('')}</tr></thead><tbody>
${rows.length ? rows.map(r => `<tr><td class="td">${A.isoId(r.tanggal)}</td><td class="td">${esc(r.jenis)}</td><td class="td wrap">${esc(r.judul)}</td><td class="td">${esc(r.tingkat)}</td><td class="td">${/^https?:/.test(r.bukti) ? `<a href="${esc(r.bukti)}" target="_blank" rel="noopener">Buka</a>` : esc(r.bukti || '—')}</td><td class="td">${stBadge(r.status)}</td><td class="td wrap">${esc(r.catatan || '—')}</td></tr>`).join('') : '<tr><td class="td" colspan="7" style="text-align:center;color:#4A5B70;padding:28px">Belum ada pengajuan. Mulai dari menu Ajukan Data.</td></tr>'}
</tbody></table></div><div style="padding:12px 16px;border-top:1px solid #E8EEF9;font-size:13px;color:#4A5B70">Status: Menunggu verifikasi · Disetujui · Perlu revisi. Catatan admin muncul di sini bila ada revisi.</div></section>`;
    }
  };

  // ---------------- MULAI ----------------
  document.addEventListener('DOMContentLoaded', () => {
    if (A.demo) document.body.insertAdjacentHTML('afterbegin', '<div class="demo-banner">MODE DEMO · data contoh fiktif · belum terhubung ke Google Sheet (isi API_URL di js/config.js)</div>');
    try {
      const sv = JSON.parse(sessionStorage.getItem('sess') || 'null');
      if (sv && sv.token) {
        Object.assign(A.s, sv); A.api('refs').then(r => { A.s.refs = r; if (!A.views[A.s.view]) A.s.view = A.s.role === 'admin' ? 'Beranda' : 'Beranda Saya'; A.load(); }).catch(() => { sessionStorage.removeItem('sess'); A.s = { cache: {} }; A.render(); });
        return;
      }
    } catch (e) {}
    A.render();
  });
})();
