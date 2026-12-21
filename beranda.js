/* Tampilan awal sebelum login. Ubah bagian FOTO di bawah sesuai foto Anda. */
(function () {
  var FOTO = [
    { file: "foto/1.jpg", judul: "Muhadharah Usbu’iyyah" },
    { file: "foto/2.jpg", judul: "Halaqah Hafalan Mutun" },
    { file: "foto/3.jpg", judul: "Kegiatan HMJ" },
    { file: "foto/4.jpg", judul: "Organisasi Mahasiswa" },
    { file: "foto/5.jpg", judul: "Prestasi Mahasiswa" },
    { file: "foto/6.jpg", judul: "Dokumentasi Kampus" }
  ];

  var css = `
  #bw{position:fixed;inset:0;z-index:99999;overflow:auto;background:#eef4fc;color:#0b2a55;font-family:'Plus Jakarta Sans',system-ui,sans-serif}
  #bw *{box-sizing:border-box;margin:0;padding:0}
  #bw header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 5%;background:#fff}
  #bw header b{font-size:15px}
  #bw button{font:inherit;font-weight:700;border:0;border-radius:8px;padding:11px 22px;background:#1d5fbf;color:#fff;cursor:pointer}
  #bw button:focus-visible{outline:3px solid #0b2a55;outline-offset:2px}
  #bw .hero{position:relative;height:min(68vh,540px);background:#0b2a55;overflow:hidden}
  #bw .slide{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1s}
  #bw .slide.on{opacity:1}
  #bw .teks{position:absolute;inset:auto 0 0 0;padding:80px 5% 28px;color:#fff;background:linear-gradient(transparent,rgba(11,42,85,.92))}
  #bw h1{font-size:clamp(24px,4.5vw,44px);line-height:1.2;max-width:18em;margin-bottom:8px}
  #bw .teks p{margin-bottom:16px}
  #bw h2{padding:32px 5% 14px;font-size:22px}
  #bw .galeri{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;padding:0 5% 40px}
  #bw figure{background:#fff;border-radius:10px;overflow:hidden}
  #bw figure img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:#c5d9f4}
  #bw figcaption{padding:11px 14px;font-weight:600;font-size:14px}
  @media (prefers-reduced-motion:reduce){#bw .slide{transition:none}}`;

  function mulai() {
    if (sessionStorage.getItem("sess")) return; // sudah login, jangan tampilkan lagi
    var font = document.createElement("link");
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap";
    var style = document.createElement("style");
    style.textContent = css;
    document.head.append(font, style);

    var el = document.createElement("div");
    el.id = "bw";
    el.innerHTML =
      '<header><b>Kemahasiswaan STAI As-Sunnah</b><button class="masuk">Masuk</button></header>' +
      '<section class="hero">' +
      FOTO.map(function (f, i) {
        return '<img class="slide' + (i ? "" : " on") + '" src="' + f.file + '" alt="' + f.judul + '">';
      }).join("") +
      '<div class="teks"><h1>Kegiatan dan prestasi mahasiswa dalam satu tempat</h1>' +
      '<p>Absensi, prestasi, KHP, dan raport kemahasiswaan.</p><button class="masuk">Masuk ke sistem</button></div></section>' +
      '<h2>Dokumentasi kegiatan</h2><div class="galeri">' +
      FOTO.map(function (f) {
        return '<figure><img src="' + f.file + '" alt="' + f.judul + '" loading="lazy"><figcaption>' + f.judul + "</figcaption></figure>";
      }).join("") +
      "</div>";
    el.querySelectorAll("img").forEach(function (img) {
      img.onerror = function () { img.onerror = null; img.src = "assets/kampus.jpg"; };
    });
    document.body.appendChild(el);

    var slides = el.querySelectorAll(".slide"), n = 0;
    var timer = setInterval(function () {
      slides[n].classList.remove("on");
      n = (n + 1) % slides.length;
      slides[n].classList.add("on");
    }, 4500);

    el.querySelectorAll(".masuk").forEach(function (b) {
      b.onclick = function () {
        clearInterval(timer);
        el.remove(); // halaman login Anda muncul di belakangnya
      };
    });
  }

  if (document.body) mulai();
  else document.addEventListener("DOMContentLoaded", mulai);
})();
