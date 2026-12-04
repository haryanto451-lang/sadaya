/* Fungsi bersama halaman utama dan admin. */
(function () {
  'use strict';

  // Simbol ikon buatan sendiri (viewBox 24x24, garis).
  var IKON = {
    aplikasi: ['Aplikasi', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],
    presensi: ['Presensi', 'M8 4H5v17h14V4h-3M8 3h8v4H8zM8.5 14l2.5 2.5 4.5-5'],
    guru: ['Guru', 'M3 4h18v11H12M7 8h9M12 11h4M7 13.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 21c0-6 8-6 8 0'],
    grafik: ['Grafik', 'M4 4v16h16M8 17v-5M12.5 17V8M17 17v-7'],
    komputer: ['Komputer / Ujian', 'M3 4h18v12H3zM8 21h8M12 16v5M8.5 10l2.5 2.5 4.5-5'],
    monitor: ['Pantauan', 'M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
    jurnal: ['Jurnal', 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3M13 20h7'],
    kelas: ['Kelas', 'M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6M12 9v.5'],
    konseling: ['Konseling', 'M12 20S3.5 15 3.5 9A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20.5 9c0 6-8.5 11-8.5 11z'],
    sebaya: ['Teman Sebaya', 'M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16.5 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM3 20c0-7 11-7 11 0M15 14.500c3.500-.500 6 1.500 6 5'],
    rapor: ['Rapor', 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7M9 8h3'],
    buku: ['Buku', 'M12 6.500C10 4.500 6 4 3 5v14c3-1 7-.500 9 1.500 2-2 6-2.500 9-1.500V5c-3-1-7-.500-9 1.500zM12 6.500v14'],
    arsip: ['Arsip', 'M3 4h18v5H3zM5 9v11h14V9M9 13h6'],
    folder: ['Folder', 'M3 6h7l2 3h9v11H3z'],
    formulir: ['Formulir', 'M5 3h14v18H5zM8.500 8h.100M12 8h4M8.500 12h.100M12 12h4M8.500 16h.100M12 16h4'],
    toga: ['Toga', 'M2 9l10-5 10 5-10 5zM6 11.500V17c3 3 9 3 12 0v-5.500M22 9v6'],
    kalender: ['Kalender', 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h.100M12 14h.100M16 14h.100M8 17h.100M12 17h.100'],
    pesan: ['Pesan', 'M4 4h16v13H9l-5 4zM8 9h8M8 13h5'],
    pengumuman: ['Pengumuman', 'M3 10v4h4l10 5V5L7 10zM7 14l1.500 6h3L10 15M20 9.500v5'],
    uang: ['Keuangan', 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v.100M18 15v.100'],
    video: ['Video', 'M3 6h13v12H3zM16 10.500l5-3v9l-5-3'],
    globe: ['Situs Web', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18'],
    awan: ['Awan', 'M7 19a5 5 0 0 1-.500-10 6 6 0 0 1 11.500 1.500 4.300 4.300 0 0 1-1 8.500z'],
    lampu: ['E-Learning', 'M9 18h6M10 21h4M8.500 15C3 11 6 3 12 3s9 8 3.500 12v1h-7z'],
    piala: ['Prestasi', 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H3c0 4 2 5 4.500 5M17 6h4c0 4-2 5-4.500 5M12 14v4M8 21h8M9 18h6'],
    perisai: ['Keamanan', 'M12 3l8 3v5c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10V6zM8.500 12l2.500 2.500 4.500-5']
  };

  var NS = 'http://www.w3.org/2000/svg';

  function svg(d, kelas) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    if (kelas) s.setAttribute('class', kelas);
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    s.appendChild(p);
    return s;
  }

  // Pembuat elemen. Data selalu dimasukkan sebagai teks (aman dari XSS).
  function el(tag, attr, anak) {
    var e = document.createElement(tag);
    Object.keys(attr || {}).forEach(function (k) {
      var v = attr[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    });
    [].concat(anak || []).forEach(function (c) { if (c) e.append(c); });
    return e;
  }

  function gambarAman(g) { return /^data:image\/(png|jpeg|webp);base64,/.test(g || ''); }

  function ubinIkon(app) {
    var t = el('span', { class: 'ubin' });
    if (gambarAman(app.gambar)) {
      t.classList.add('bergambar');
      t.append(el('img', { src: app.gambar, alt: '' }));
    } else {
      if (/^#[0-9a-f]{6}$/i.test(app.warna)) t.style.setProperty('--w', app.warna);
      t.append(svg((IKON[app.ikon] || IKON.aplikasi)[1]));
    }
    return t;
  }

  function urlValid(u) {
    if (!/^https?:\/\/[^\s]+$/i.test(u) || u.length > 2000) return false;
    try {
      var x = new URL(u);
      return !x.username && !x.password && (x.hostname === 'localhost' || /^[^.\-][^.]*(\.[^.]+)+$/.test(x.hostname));
    } catch (e) { return false; }
  }

  function apiUrl() { return ((window.SADAYA_CONFIG || {}).API_URL || '').trim(); }

  // POST dikirim sebagai text/plain agar tidak memicu preflight CORS di Apps Script.
  function panggil(body) {
    var opsi = body
      ? { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }
      : { method: 'GET' };
    opsi.redirect = 'follow';
    return fetch(apiUrl(), opsi).then(function (r) { return r.json(); }, function () {
      throw new Error('Tidak dapat menghubungi server. Periksa koneksi internet.');
    }).catch(function (e) {
      if (e instanceof SyntaxError) throw new Error('Jawaban server tidak dikenali. Periksa API_URL dan izin akses deployment ("Siapa saja").');
      throw e;
    }).then(function (j) {
      if (!j.ok) {
        var err = new Error(j.pesan || 'Permintaan gagal.');
        err.kode = j.kode;
        throw err;
      }
      return j.data;
    });
  }

  function simpanLokal(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function bacaLokal(k, bawaan) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? bawaan : v; } catch (e) { return bawaan; }
  }

  function terapkanTema(p) {
    var root = document.documentElement.style;
    [['--c1', p.warna_utama], ['--c2', p.warna_kedua]].forEach(function (x) {
      if (/^#[0-9a-f]{6}$/i.test(x[1])) root.setProperty(x[0], x[1]);
    });
    var terang = function (h) {
      var n = parseInt(String(h).slice(1), 16);
      return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) > 175;
    };
    // Bila warna latar terlalu terang, tulisan di atasnya dibuat gelap.
    root.setProperty('--di-latar', terang(p.warna_utama) && terang(p.warna_kedua) ? '#1f2937' : '#ffffff');
    var m = document.querySelector('meta[name="theme-color"]');
    if (m && p.warna_utama) m.setAttribute('content', p.warna_utama);
  }

  function tahunAjaran(p) {
    if (p.tahun_ajaran) return p.tahun_ajaran;
    var d = new Date();
    var awal = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;
    return awal + '/' + (awal + 1);
  }

  var timerToast;
  function toast(pesan, galat) {
    var t = document.getElementById('toast');
    t.textContent = pesan;
    t.className = 'tampil' + (galat ? ' galat' : '');
    clearTimeout(timerToast);
    timerToast = setTimeout(function () { t.className = ''; }, 3500);
  }

  window.Sadaya = {
    IKON: IKON, svg: svg, el: el, ubinIkon: ubinIkon, gambarAman: gambarAman, urlValid: urlValid,
    apiUrl: apiUrl, panggil: panggil, simpanLokal: simpanLokal, bacaLokal: bacaLokal,
    terapkanTema: terapkanTema, tahunAjaran: tahunAjaran, toast: toast,
    LOGO_BAWAAN: 'assets/icons/logo-smpn2demak.png'
  };
})();
