(function () {
  'use strict';
  var S = window.Sadaya, el = S.el;
  var $ = function (id) { return document.getElementById(id); };

  var token = '';
  try { token = sessionStorage.getItem('sadaya_token') || ''; } catch (e) {}
  var data = null;
  var form = $('form-app');
  var edit = { id: '', ikon: 'aplikasi', gambar: '' };
  var logoBaru = null; // null = tidak berubah
  var sibuk = false;

  function setToken(t) {
    token = t;
    try { t ? sessionStorage.setItem('sadaya_token', t) : sessionStorage.removeItem('sadaya_token'); } catch (e) {}
  }

  function tampilLogin(pesan) {
    setToken('');
    document.querySelectorAll('dialog[open]').forEach(function (d) { d.close(); });
    $('dasbor').hidden = true;
    $('layar-login').hidden = false;
    $('pesan-login').textContent = pesan || '';
  }

  // Semua perubahan lewat sini: kirim ke server, gambar ulang dari data terbaru.
  function kirim(body, pesanSukses, elPesan) {
    if (sibuk) return Promise.resolve(false);
    sibuk = true;
    document.body.classList.add('menunggu');
    if (elPesan) elPesan.textContent = '';
    body.token = token;
    return S.panggil(body).then(function (d) {
      data = d;
      gambarSemua();
      if (pesanSukses) S.toast(pesanSukses);
      return true;
    }).catch(function (e) {
      if (e.kode === 'SESI') tampilLogin(e.message);
      else if (elPesan) elPesan.textContent = e.message;
      else S.toast(e.message, true);
      if (data) gambarSemua();
      return false;
    }).then(function (hasil) {
      sibuk = false;
      document.body.classList.remove('menunggu');
      return hasil;
    });
  }

  function konfirmasi(teks) {
    var d = $('dialog-konfirmasi');
    $('teks-konfirmasi').textContent = teks;
    d.showModal();
    return new Promise(function (selesai) {
      var jawab = false;
      $('ya').onclick = function () { jawab = true; d.close(); };
      $('tidak').onclick = function () { d.close(); };
      d.addEventListener('close', function () { selesai(jawab); }, { once: true });
    });
  }

  /* ---------- Daftar aplikasi + urutan ---------- */

  function namaKategori(id) {
    var k = data.kategori.filter(function (x) { return x.id === id; })[0];
    return k ? k.nama : '—';
  }

  function simpanUrutan(ids) {
    kirim({ action: 'urutkanAplikasi', ids: ids }, 'Urutan disimpan');
  }

  function geser(i, arah) {
    var ids = data.aplikasi.map(function (a) { return a.id; });
    var j = i + arah;
    if (j < 0 || j >= ids.length) return;
    var t = ids[i]; ids[i] = ids[j]; ids[j] = t;
    simpanUrutan(ids);
  }

  // Drag and drop dengan Pointer Events: berfungsi untuk mouse maupun layar sentuh.
  function mulaiSeret(e) {
    if (sibuk || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    var li = e.currentTarget.closest('li');
    var grid = $('grid-admin');
    var awal = ids();
    li.classList.add('diseret');

    function ids() { return Array.prototype.map.call(grid.children, function (x) { return x.dataset.id; }); }
    function gerak(ev) {
      var bawah = document.elementFromPoint(ev.clientX, ev.clientY);
      var target = bawah && bawah.closest('#grid-admin > li');
      if (target && target !== li) {
        var semua = Array.prototype.slice.call(grid.children);
        grid.insertBefore(li, semua.indexOf(li) < semua.indexOf(target) ? target.nextSibling : target);
      }
      if (ev.clientY < 70) window.scrollBy(0, -12);
      if (ev.clientY > window.innerHeight - 70) window.scrollBy(0, 12);
    }
    function selesai(ev) {
      window.removeEventListener('pointermove', gerak);
      window.removeEventListener('pointerup', selesai);
      window.removeEventListener('pointercancel', selesai);
      li.classList.remove('diseret');
      if (ev.type === 'pointercancel') return gambarAplikasi();
      var baru = ids();
      if (baru.join() !== awal.join()) simpanUrutan(baru);
    }
    window.addEventListener('pointermove', gerak);
    window.addEventListener('pointerup', selesai);
    window.addEventListener('pointercancel', selesai);
  }

  function gambarAplikasi() {
    var grid = $('grid-admin');
    var q = $('cari-admin').value.trim().toLowerCase();
    grid.textContent = '';
    data.aplikasi.forEach(function (a, i) {
      if (q && a.nama.toLowerCase().indexOf(q) < 0) return;
      grid.append(el('li', { 'data-id': a.id, class: a.aktif === 'ya' ? '' : 'nonaktif' }, [
        q ? null : el('span', { class: 'pegangan', title: 'Seret untuk memindahkan', onpointerdown: mulaiSeret, text: '⠿' }),
        el('button', { type: 'button', class: 'app', 'aria-label': 'Edit ' + a.nama, onclick: function () { bukaForm(a); } },
          [S.ubinIkon(a), el('span', { class: 'nama', text: a.nama })]),
        el('small', { text: namaKategori(a.kategori_id) }),
        a.aktif !== 'ya' ? el('small', { class: 'tanda', text: 'Nonaktif' }) : null,
        !a.url ? el('small', { class: 'tanda', text: 'URL belum diisi' }) : null,
        q ? null : el('div', { class: 'panah' }, [
          el('button', { type: 'button', text: '▲', disabled: i === 0, 'aria-label': 'Majukan ' + a.nama, onclick: function () { geser(i, -1); } }),
          el('button', { type: 'button', text: '▼', disabled: i === data.aplikasi.length - 1, 'aria-label': 'Mundurkan ' + a.nama, onclick: function () { geser(i, 1); } })
        ])
      ]));
    });
  }

  /* ---------- Formulir aplikasi ---------- */

  function pratinjau() {
    var p = $('pratinjau-ikon');
    p.textContent = '';
    p.append(S.ubinIkon({ ikon: edit.ikon, warna: form.warna.value, gambar: edit.gambar }));
    $('hapus-gambar').hidden = !edit.gambar;
    document.querySelectorAll('#pilihan-ikon button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(!edit.gambar && b.dataset.ikon === edit.ikon));
    });
  }

  Object.keys(S.IKON).forEach(function (kunci) {
    $('pilihan-ikon').append(el('button', {
      type: 'button', 'data-ikon': kunci, title: S.IKON[kunci][0], 'aria-label': S.IKON[kunci][0],
      onclick: function () { edit.ikon = kunci; edit.gambar = ''; $('berkas-ikon').value = ''; pratinjau(); }
    }, S.svg(S.IKON[kunci][1])));
  });

  function bukaForm(a) {
    form.reset();
    edit = { id: a ? a.id : '', ikon: a ? a.ikon : 'aplikasi', gambar: a ? a.gambar : '' };
    $('judul-dialog').textContent = a ? 'Edit Aplikasi' : 'Tambah Aplikasi';
    $('pesan-app').textContent = '';
    var pilih = form.kategori_id;
    pilih.textContent = '';
    data.kategori.forEach(function (k) { pilih.append(el('option', { value: k.id, text: k.nama })); });
    form.nama.value = a ? a.nama : '';
    form.url.value = a ? a.url : '';
    if (a) pilih.value = a.kategori_id;
    form.warna.value = a && a.warna ? a.warna : '#ea580c';
    form.deskripsi.value = a ? a.deskripsi : '';
    form.urutan.value = a ? a.urutan : data.aplikasi.length + 1;
    form.aktif.checked = a ? a.aktif === 'ya' : true;
    $('hapus-app').hidden = !a;
    $('dialog-app').showModal();
    $('dialog-app').scrollTop = 0;
  }

  // Perkecil gambar di browser agar muat di satu sel Google Sheets.
  function kecilkan(file, sisi) {
    return new Promise(function (ok, gagal) {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return gagal(new Error('Gunakan gambar PNG, JPG, atau WEBP.'));
      if (file.size > 8 * 1024 * 1024) return gagal(new Error('Ukuran berkas maksimal 8 MB.'));
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        for (var s = sisi; s >= 64; s = Math.floor(s * 0.8)) {
          var c = document.createElement('canvas');
          c.width = c.height = s;
          var skala = Math.min(s / img.width, s / img.height);
          var w = img.width * skala, h = img.height * skala;
          c.getContext('2d').drawImage(img, (s - w) / 2, (s - h) / 2, w, h);
          var hasil = c.toDataURL('image/png');
          if (hasil.length > 45000) hasil = c.toDataURL('image/webp', 0.85);
          if (hasil.length <= 45000) return ok(hasil);
        }
        gagal(new Error('Gambar terlalu rumit. Gunakan gambar yang lebih sederhana.'));
      };
      img.onerror = function () { URL.revokeObjectURL(url); gagal(new Error('Berkas gambar rusak.')); };
      img.src = url;
    });
  }

  $('berkas-ikon').addEventListener('change', function () {
    var f = this.files[0];
    if (!f) return;
    kecilkan(f, 192).then(function (g) { edit.gambar = g; $('pesan-app').textContent = ''; pratinjau(); })
      .catch(function (e) { $('pesan-app').textContent = e.message; });
  });
  $('hapus-gambar').addEventListener('click', function () { edit.gambar = ''; $('berkas-ikon').value = ''; pratinjau(); });
  form.warna.addEventListener('input', pratinjau);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var pesan = $('pesan-app');
    var nama = form.nama.value.trim();
    var url = form.url.value.trim();
    if (url && !/^[a-z][a-z0-9+.\-]*:/i.test(url)) url = form.url.value = 'https://' + url;
    var lama = data.aplikasi.filter(function (a) { return a.id === edit.id; })[0];
    if (!nama) { pesan.textContent = 'Nama aplikasi wajib diisi.'; return; }
    // Aplikasi contoh tanpa URL boleh diedit dulu tanpa mengisi alamat.
    if (!url && (!lama || lama.url)) { pesan.textContent = 'Alamat URL wajib diisi.'; return; }
    if (url && !S.urlValid(url)) { pesan.textContent = 'Alamat URL tidak valid. Contoh: https://contoh.sch.id'; return; }
    kirim({
      action: 'simpanAplikasi',
      aplikasi: {
        id: edit.id, nama: nama, url: url, kategori_id: form.kategori_id.value, ikon: edit.ikon,
        warna: form.warna.value, gambar: edit.gambar, deskripsi: form.deskripsi.value.trim(),
        urutan: form.urutan.value, aktif: form.aktif.checked ? 'ya' : 'tidak'
      }
    }, edit.id ? 'Aplikasi "' + nama + '" berhasil diperbarui' : 'Aplikasi "' + nama + '" berhasil ditambahkan', pesan)
      .then(function (ok) { if (ok) $('dialog-app').close(); });
  });

  $('hapus-app').addEventListener('click', function () {
    var id = edit.id;
    var a = data.aplikasi.filter(function (x) { return x.id === id; })[0];
    konfirmasi('Hapus aplikasi "' + a.nama + '"? Tindakan ini tidak dapat dibatalkan.').then(function (ya) {
      if (!ya) return;
      kirim({ action: 'hapusAplikasi', id: id }, 'Aplikasi "' + a.nama + '" berhasil dihapus', $('pesan-app'))
        .then(function (ok) { if (ok) $('dialog-app').close(); });
    });
  });

  $('tambah').addEventListener('click', function () { bukaForm(null); });
  $('batal').addEventListener('click', function () { $('dialog-app').close(); });
  $('cari-admin').addEventListener('input', gambarAplikasi);

  /* ---------- Kategori ---------- */

  function gambarKategori() {
    var ul = $('daftar-kategori');
    ul.textContent = '';
    var ids = data.kategori.map(function (k) { return k.id; });
    var tukar = function (i, j) {
      var baru = ids.slice();
      baru[i] = ids[j]; baru[j] = ids[i];
      kirim({ action: 'urutkanKategori', ids: baru }, 'Urutan kategori disimpan');
    };
    data.kategori.forEach(function (k, i) {
      var input = el('input', { value: k.nama, maxlength: 50, 'aria-label': 'Nama kategori ' + k.nama });
      var jumlah = data.aplikasi.filter(function (a) { return a.kategori_id === k.id; }).length;
      ul.append(el('li', {}, [
        input,
        el('small', { text: jumlah + ' aplikasi' }),
        el('button', { type: 'button', class: 'btn', text: '▲', disabled: i === 0, 'aria-label': 'Naikkan ' + k.nama, onclick: function () { tukar(i, i - 1); } }),
        el('button', { type: 'button', class: 'btn', text: '▼', disabled: i === ids.length - 1, 'aria-label': 'Turunkan ' + k.nama, onclick: function () { tukar(i, i + 1); } }),
        el('button', { type: 'button', class: 'btn', text: 'Simpan', onclick: function () {
          kirim({ action: 'simpanKategori', id: k.id, nama: input.value }, 'Kategori diperbarui');
        } }),
        el('button', { type: 'button', class: 'btn bahaya', text: 'Hapus', onclick: function () {
          konfirmasi('Hapus kategori "' + k.nama + '"? Aplikasi di dalamnya dipindahkan ke kategori Umum (atau kategori pertama).').then(function (ya) {
            if (ya) kirim({ action: 'hapusKategori', id: k.id }, 'Kategori dihapus');
          });
        } })
      ]));
    });
  }

  $('form-kategori').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = this;
    kirim({ action: 'simpanKategori', nama: f.nama.value }, 'Kategori berhasil ditambahkan')
      .then(function (ok) { if (ok) f.reset(); });
  });

  /* ---------- Tampilan ---------- */

  var ft = $('form-tampilan');
  var KUNCI_TEKS = ['nama_aplikasi', 'kepanjangan', 'nama_sekolah', 'slogan', 'tahun_ajaran', 'warna_utama', 'warna_kedua'];

  function isiTampilan() {
    var p = data.pengaturan;
    KUNCI_TEKS.forEach(function (k) { ft.elements[k].value = p[k]; });
    ft.elements.kelompokkan.checked = p.kelompokkan === 'ya';
    ft.elements.tab_baru.checked = p.tab_baru === 'ya';
    logoBaru = null;
    $('berkas-logo').value = '';
    $('pratinjau-logo').src = S.gambarAman(p.logo) ? p.logo : S.LOGO_BAWAAN;
  }

  $('berkas-logo').addEventListener('change', function () {
    var f = this.files[0];
    if (!f) return;
    kecilkan(f, 256).then(function (g) {
      logoBaru = g;
      $('pratinjau-logo').src = g;
      S.toast('Klik "Simpan Tampilan" untuk memakai logo ini');
    }).catch(function (e) { S.toast(e.message, true); });
  });
  $('hapus-logo').addEventListener('click', function () {
    logoBaru = '';
    $('berkas-logo').value = '';
    $('pratinjau-logo').src = S.LOGO_BAWAAN;
  });
  $('warna-bawaan').addEventListener('click', function () {
    ft.elements.warna_utama.value = '#f97316';
    ft.elements.warna_kedua.value = '#dc2626';
    S.toast('Klik "Simpan Tampilan" untuk menerapkan');
  });
  ft.addEventListener('submit', function (e) {
    e.preventDefault();
    var p = {};
    KUNCI_TEKS.forEach(function (k) { p[k] = ft.elements[k].value; });
    p.kelompokkan = ft.elements.kelompokkan.checked ? 'ya' : 'tidak';
    p.tab_baru = ft.elements.tab_baru.checked ? 'ya' : 'tidak';
    if (logoBaru !== null) p.logo = logoBaru;
    kirim({ action: 'simpanPengaturan', pengaturan: p }, 'Tampilan berhasil disimpan')
      .then(function (ok) { if (ok) isiTampilan(); });
  });

  /* ---------- Akun, tab, login ---------- */

  $('form-password').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = this;
    if (f.baru.value !== f.ulang.value) return S.toast('Ulangan password tidak sama.', true);
    kirim({ action: 'gantiPassword', lama: f.lama.value, baru: f.baru.value }, 'Password berhasil diganti')
      .then(function (ok) { if (ok) f.reset(); });
  });

  document.querySelectorAll('.tab button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.tab button').forEach(function (x) {
        x.setAttribute('aria-selected', String(x === b));
        $('tab-' + x.dataset.tab).hidden = x !== b;
      });
      if (b.dataset.tab === 'tampilan') isiTampilan();
    });
  });

  // Formulir tampilan tidak diisi ulang di sini agar ketikan yang belum disimpan tidak hilang.
  function gambarSemua() {
    S.terapkanTema(data.pengaturan);
    $('siapa').textContent = data.username;
    gambarAplikasi();
    gambarKategori();
  }

  function masuk() {
    return kirim({ action: 'dataAdmin' }, '', $('pesan-login')).then(function (ok) {
      if (!ok) return;
      $('layar-login').hidden = true;
      $('dasbor').hidden = false;
      isiTampilan();
    });
  }

  $('form-login').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = this;
    var tombol = f.querySelector('button');
    var pesan = $('pesan-login');
    if (!S.apiUrl()) { pesan.textContent = 'API_URL belum diisi di assets/js/config.js (lihat PANDUAN).'; return; }
    pesan.textContent = '';
    tombol.disabled = true;
    tombol.textContent = 'Memeriksa…';
    S.panggil({ action: 'login', username: f.username.value, password: f.password.value })
      .then(function (d) { setToken(d.token); f.reset(); return masuk(); })
      .catch(function (err) { pesan.textContent = err.message; })
      .then(function () { tombol.disabled = false; tombol.textContent = 'Masuk'; });
  });

  $('keluar').addEventListener('click', function () {
    S.panggil({ action: 'logout', token: token }).catch(function () {});
    data = null;
    tampilLogin('Anda sudah keluar.');
  });

  if (token && S.apiUrl()) masuk();
})();
