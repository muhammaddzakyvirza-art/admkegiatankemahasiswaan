/* Inti aplikasi: utilitas, klien API, sesi, toast, cetak */
(function () {
  const A = window.A = { s: { role: null, token: null, nim: null, nama: null, view: null, refs: null, cache: {} }, views: {}, v: {} };
  const CFG = window.APP_CONFIG;
  A.demo = !CFG.API_URL;

  A.esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.$ = (s, el) => (el || document).querySelector(s);
  A.$$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  A.isoId = v => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : (v || ''); };
  A.nf = (v, d) => Number(v).toLocaleString('id-ID', { maximumFractionDigits: d === undefined ? 2 : d });
  A.fmt = (v, c) => {
    if (v === '' || v === null || v === undefined) return '—';
    if (c.t === 'date') return A.isoId(v);
    if (c.t === 'pct') return A.nf(v * 100, 1) + '%';
    if (c.t === 'dec') return typeof v === 'number' ? A.nf(v, 2) : v;
    return String(v);
  };
  A.initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();

  // ---- progress bar & toast
  let busy = 0;
  A.busy = on => { const b = A.$('#bar'); if (!b) return; busy += on ? 1 : -1; if (busy < 0) busy = 0; b.className = busy ? 'on' : ''; if (!busy) { b.style.width = '0'; } };
  A.toast = (msg, kind) => {
    const box = A.$('#toast'), t = document.createElement('div');
    t.className = 'toast ' + (kind || ''); t.textContent = msg; t.setAttribute('role', kind === 'err' ? 'alert' : 'status'); box.appendChild(t);
    setTimeout(() => t.remove(), kind === 'err' ? 6500 : 3500);
  };

  // ---- API
  A.api = async (action, params) => {
    const body = Object.assign({ action, token: A.s.token }, params || {});
    A.busy(true);
    try {
      if (A.demo) return await window.DemoBackend.handle(body).catch(e => { throw e; });
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 90000);
      let res;
      try {
        res = await fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ctl.signal });
      } catch (e) {
        const er = new Error(e.name === 'AbortError' ? 'Server terlalu lama menjawab. Coba lagi.' : 'Tidak bisa terhubung ke server. Periksa koneksi internet atau alamat API di js/config.js.');
        er.code = 'NET'; throw er;
      } finally { clearTimeout(to); }
      let j; try { j = await res.json(); } catch (e) { const er = new Error('Jawaban server tidak dikenali. Pastikan API_URL berakhiran /exec dan akses Web App diatur "Siapa saja".'); er.code = 'NET'; throw er; }
      if (!j.ok) { const er = new Error(j.error || 'Terjadi kesalahan.'); er.code = j.code; throw er; }
      return j.data;
    } finally { A.busy(false); }
  };
  // jalankan aksi dengan penanganan error standar
  A.run = async (fn, errPrefix) => {
    try { return await fn(); }
    catch (e) {
      if (e.code === 'AUTH') { A.toast(e.message, 'err'); A.logout(true); return; }
      A.toast((errPrefix || '') + e.message, 'err');
    }
  };

  // ---- sesi
  A.saveSess = () => sessionStorage.setItem('sess', JSON.stringify({ role: A.s.role, token: A.s.token, nim: A.s.nim, nama: A.s.nama, view: A.s.view }));
  A.logout = async silent => {
    if (!silent && A.s.token) { try { await A.api('logout'); } catch (e) {} }
    sessionStorage.removeItem('sess'); A.loginErr = '';
    A.s = { role: null, token: null, nim: null, nama: null, view: null, refs: null, cache: {} };
    document.body.classList.remove('menu'); A.render();
  };

  // ---- cetak: isi #printRoot lalu print
  A.print = html => { A.$('#printRoot').innerHTML = html; setTimeout(() => window.print(), 80); };

  // ---- modal sederhana
  A.modal = html => { const m = document.createElement('div'); m.className = 'modal-bg'; m.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + html + '</div>';
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) m.remove(); }); document.body.appendChild(m); return m; };
  A.confirmBox = (msg) => window.confirm(msg);

  A.fileToB64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(new Error('Gagal membaca file.')); r.readAsDataURL(f); });
  A.tanggalPanjang = d => d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
})();
