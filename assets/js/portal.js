(function () {
  'use strict';
  var S = window.Sadaya, el = S.el;
  var $ = function (id) { return document.getElementById(id); };

  var data = null;
  var favorit = S.bacaLokal('sadaya_favorit', []);
  var terakhir = S.bacaLokal('sadaya_terakhir', []);
  var kategoriAktif = '';
  var modeFavorit = false;

  var BINTANG = 'M12 3l2.800 5.800 6.200.900-4.500 4.400 1.100 6.300L12 17.400 6.400 20.400l1.100-6.300L3 9.700l6.200-.900z';

  function ubahFavorit(id) {
    var i = favorit.indexOf(id);
    if (i < 0) favorit.push(id); else favorit.splice(i, 1);
    S.simpanLokal('sadaya_favorit', favorit);
    gambar();
    S.toast(i < 0 ? 'Ditambahkan ke Favorit' : 'Dihapus dari Favorit');
  }

  function catatDibuka(id) {
    terakhir = [id].concat(terakhir.filter(function (x) { return x !== id; })).slice(0, 8);
    S.simpanLokal('sadaya_terakhir', terakhir);
  }

  function ikonAplikasi(app) {
    var adaUrl = S.urlValid(app.url);
    var fav = favorit.indexOf(app.id) >= 0;
    var tahan, sudahTahan = false;
    var baru = data.pengaturan.tab_baru !== 'tidak';
    var link = el('a', {
      class: 'app' + (adaUrl ? '' : ' kosong'),
      href: adaUrl ? app.url : '#',
      target: adaUrl && baru ? '_blank' : null,
      rel: 'noopener noreferrer',
      title: app.deskripsi || app.nama,
      'data-id': app.id
    }, [S.ubinIkon(app), el('span', { class: 'nama', text: app.nama })]);

    link.addEventListener('click', function (e) {
      if (sudahTahan) { e.preventDefault(); sudahTahan = false; return; }
      if (modeFavorit) { e.preventDefault(); ubahFavorit(app.id); return; }
      if (!adaUrl) { e.preventDefault(); S.toast('Alamat "' + app.nama + '" belum diatur oleh admin.', true); return; }
      catatDibuka(app.id);
      if (baru) setTimeout(gambar, 300);
    });
    link.addEventListener('auxclick', function (e) { if (e.button === 1 && adaUrl) catatDibuka(app.id); });
    // Tekan lama (HP) atau klik kanan = tandai favorit.
    link.addEventListener('pointerdown', function (e) {
      sudahTahan = false;
      if (e.pointerType === 'mouse') return;
      tahan = setTimeout(function () { sudahTahan = true; ubahFavorit(app.id); }, 600);
    });
    ['pointerup', 'pointercancel', 'pointerleave', 'pointermove'].forEach(function (n) {
      link.addEventListener(n, function (e) {
        if (n === 'pointermove' && Math.abs(e.movementX) + Math.abs(e.movementY) < 4) return;
        clearTimeout(tahan);
      });
    });
    link.addEventListener('contextmenu', function (e) {
      e.preventDefault();
      if (!sudahTahan) { clearTimeout(tahan); if (e.pointerType !== 'touch') ubahFavorit(app.id); }
    });

    var wadah = el('div', { class: 'sel' }, link);
    if (modeFavorit) {
      wadah.append(el('button', {
        class: 'bintang' + (fav ? ' aktif' : ''), type: 'button', 'aria-pressed': String(fav),
        'aria-label': (fav ? 'Hapus dari favorit: ' : 'Jadikan favorit: ') + app.nama,
        onclick: function () { ubahFavorit(app.id); }
      }, S.svg(BINTANG)));
    }
    return wadah;
  }

  function bagian(judul, daftar, kunci) {
    return el('section', { class: 'panel', 'data-bagian': kunci }, [
      judul ? el('h2', { text: judul }) : null,
      el('div', { class: 'grid' }, daftar.map(ikonAplikasi))
    ]);
  }

  function gambar() {
    if (!data) return;
    var isi = $('isi');
    var q = $('cari').value.trim().toLowerCase();
    var peta = {};
    data.aplikasi.forEach(function (a) { peta[a.id] = a; });
    var dariId = function (ids) { return ids.map(function (i) { return peta[i]; }).filter(Boolean); };

    // Chip kategori (hanya kategori yang berisi aplikasi).
    var chip = $('chip');
    chip.textContent = '';
    var berisi = data.kategori.filter(function (k) {
      return data.aplikasi.some(function (a) { return a.kategori_id === k.id; });
    });
    if (kategoriAktif && !berisi.some(function (k) { return k.id === kategoriAktif; })) kategoriAktif = '';
    [{ id: '', nama: 'Semua' }].concat(berisi).forEach(function (k) {
      chip.append(el('button', {
        type: 'button', class: 'chip' + (k.id === kategoriAktif ? ' aktif' : ''), text: k.nama,
        'aria-pressed': String(k.id === kategoriAktif),
        onclick: function () { kategoriAktif = k.id; gambar(); }
      }));
    });

    var daftar = data.aplikasi.filter(function (a) {
      return (!kategoriAktif || a.kategori_id === kategoriAktif) && (!q || a.nama.toLowerCase().indexOf(q) >= 0);
    });

    isi.textContent = '';
    if (!q && !kategoriAktif) {
      var f = dariId(favorit), t = dariId(terakhir).slice(0, 4);
      if (f.length) isi.append(bagian('★ Favorit', f, 'favorit'));
      if (t.length) isi.append(bagian('Terakhir Dibuka', t, 'terakhir'));
    }
    if (!daftar.length) {
      isi.append(el('p', { class: 'panel hampa', text: q ? 'Aplikasi "' + $('cari').value.trim() + '" tidak ditemukan.' : 'Belum ada aplikasi.' }));
    } else if (data.pengaturan.kelompokkan === 'ya' && !q && !kategoriAktif) {
      var terpakai = {};
      data.kategori.forEach(function (k) {
        var grup = daftar.filter(function (a) { return a.kategori_id === k.id; });
        grup.forEach(function (a) { terpakai[a.id] = true; });
        if (grup.length) isi.append(bagian(k.nama, grup, 'kategori'));
      });
      var lain = daftar.filter(function (a) { return !terpakai[a.id]; });
      if (lain.length) isi.append(bagian('Lainnya', lain, 'kategori'));
    } else {
      var nama = data.kategori.filter(function (k) { return k.id === kategoriAktif; })[0];
      isi.append(bagian(q ? 'Hasil Pencarian' : (nama ? nama.nama : 'Semua Aplikasi'), daftar, 'semua'));
    }
  }

  function identitas() {
    var p = data.pengaturan;
    S.terapkanTema(p);
    $('nama-aplikasi').textContent = p.nama_aplikasi;
    $('kepanjangan').textContent = p.kepanjangan;
    $('nama-sekolah').textContent = p.nama_sekolah;
    $('slogan').textContent = '“' + p.slogan + '”';
    $('logo').src = S.gambarAman(p.logo) ? p.logo : S.LOGO_BAWAAN;
    $('logo').alt = 'Logo ' + p.nama_sekolah;
    $('kaki').textContent = 'Sistem Portal Aplikasi Digital Sekolah · ' + p.nama_sekolah + ' · Tahun Ajaran ' + S.tahunAjaran(p) + ' · © ' + new Date().getFullYear();
    document.title = p.nama_aplikasi + ' – ' + p.nama_sekolah;
  }

  function pasang(d) { data = d; identitas(); gambar(); }

  function pemberitahuan(pesan) {
    var b = $('info');
    b.textContent = pesan || '';
    b.hidden = !pesan;
  }

  function muat() {
    if (!S.apiUrl()) {
      pasang({
        pengaturan: { nama_aplikasi: 'SADAYA', kepanjangan: 'SATU AKSES UNTUK SEMUA LAYANAN',
          nama_sekolah: 'SMP NEGERI 2 DEMAK', slogan: 'Satu Portal, Semua Aplikasi Sekolah' },
        kategori: [], aplikasi: []
      });
      pemberitahuan('Portal belum terhubung ke database. Isi API_URL di assets/js/config.js (lihat PANDUAN).');
      return;
    }
    // Tampilkan salinan terakhir dulu agar cepat, lalu perbarui dari Google Sheets.
    var kunci = 'sadaya_data:' + S.apiUrl();
    var salinan = S.bacaLokal(kunci, null);
    if (salinan) pasang(salinan);
    S.panggil().then(function (d) {
      S.simpanLokal(kunci, d);
      pemberitahuan('');
      pasang(d);
    }).catch(function (e) {
      pemberitahuan(salinan ? 'Menampilkan data tersimpan. ' + e.message : e.message);
      if (!salinan) $('isi').textContent = '';
    });
  }

  $('cari').addEventListener('input', gambar);
  $('tombol-favorit').addEventListener('click', function () {
    modeFavorit = !modeFavorit;
    this.setAttribute('aria-pressed', String(modeFavorit));
    this.textContent = modeFavorit ? '✓ Selesai' : '☆ Atur Favorit';
    gambar();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && S.apiUrl()) muat();
  });

  var promptPasang;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    promptPasang = e;
    $('tombol-pasang').hidden = false;
  });
  $('tombol-pasang').addEventListener('click', function () {
    if (promptPasang) promptPasang.prompt();
    this.hidden = true;
  });

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
  muat();
})();
