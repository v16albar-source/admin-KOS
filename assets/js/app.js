/**
 * KOSKU ADMIN – app.js
 * Sistem Informasi Pembayaran Kos
 * Versi: 2.0 – Siap Hosting
 */

'use strict';

/* ============================================================
   DATA – kosongkan sesuai kebutuhan Anda
   ============================================================ */

/** Data penghuni aktif */
let DATA_PENGHUNI = [
  // Contoh format (hapus baris ini dan isi data asli):
  // { id: 1, nama: 'Nama Penghuni', hp: '08xxxxxxxxxx', kamar: 'A1',
  //   masuk: '01/01/2025', status: 'Aktif', nik: '3201...' }
];

/** Data kamar */
let DATA_KAMAR = [
  // Contoh format:
  // { id: 1, nomor: 'A1', tipe: 'Standar', harga: 500000, status: 'Kosong', fasilitas: 'AC, WiFi' }
];

/** Data rekening / metode pembayaran */
let DATA_REKENING = [
  // Contoh format:
  // { id: 1, metode: 'BCA', akun: 'Nama Pemilik', nomor: '1234567890', warna: '#003087', status: 'Aktif' }
];

/** Peraturan kos */
let DATA_PERATURAN = [
  'Pembayaran kos dilakukan pada tanggal 1 setiap bulan.',
  'Keterlambatan pembayaran dikenakan denda Rp 10.000 per hari.',
  'Tamu menginap wajib melapor kepada pemilik kos.',
  'Dilarang membuat keributan setelah pukul 22.00 WIB.',
  'Menjaga kebersihan kamar dan area bersama.',
  'Dilarang membawa barang terlarang ke dalam kos.',
  'Kerusakan akibat kelalaian penghuni menjadi tanggung jawab penghuni.',
  'Penghuni wajib menjaga keamanan dan kenyamanan bersama.',
];

/** Data transaksi pembayaran */
let DATA_TRANSAKSI = [
  // { id: 1, penghuniId: 1, bulan: 'Januari 2025', jumlah: 500000,
  //   metode: 'Cash', tgl: '01/01/2025', status: 'Lunas', bukti: '' }
];

/** Data transfer menunggu verifikasi */
let DATA_TRANSFER = [
  // { id: 1, penghuniId: 1, nama: '...', kamar: 'A1', bulan: 'Januari 2025',
  //   jumlah: 500000, tgl: '01/01/2025', status: 'Menunggu', bukti: '' }
];

/** Data penghuni keluar (historis) */
let DATA_KELUAR = [
  // { id: 1, nama: '...', kamar: 'A1', masuk: '01/01/2024', keluar: '31/12/2024',
  //   alasan: 'Pindah Kerja', kondisi: 'Baik', catatan: '' }
];

/** Profil pemilik kos – ubah sesuai data asli */
let PROFIL = {
  nama:     'Nama Pemilik Kos',
  username: 'admin',
  email:    'email@email.com',
  hp:       '08xxxxxxxxxx',
  namaKos:  'Nama Kos Anda',
  alamat:   'Alamat Kos Anda',
};

/** Pengaturan */
let PENGATURAN = {
  dendaPerHari:       10000,
  toleransiHari:      0,
  dendaMaksimal:      300000,
  notifPembayaran:    true,
  notifTunggakan:     true,
  notifPenghuniKos:   false,
  tarifStandar:       500000,
  tarifVIP:           700000,
  tarifEkonomi:       350000,
};

/** Counter ID */
let _idPenghuni   = 1;
let _idKamar      = 1;
let _idRekening   = 1;
let _idTransaksi  = 1;
let _idTransfer   = 1;
let _idKeluar     = 1;

/* ============================================================
   NAVIGASI & PAGE CONFIG
   ============================================================ */
const PAGES = {
  dashboard:  { title: 'Dashboard',               section: '' },
  penghuni:   { title: 'Data Penghuni',            section: 'Pengelolaan' },
  kamar:      { title: 'Data Kamar',               section: 'Pengelolaan' },
  cash:       { title: 'Input Pembayaran Cash',    section: 'Pembayaran' },
  transfer:   { title: 'Verifikasi Transfer',      section: 'Pembayaran' },
  laporan:    { title: 'Laporan Pembayaran',       section: 'Pembayaran' },
  tunggakan:  { title: 'Laporan Tunggakan',        section: 'Pembayaran' },
  keluar:     { title: 'Data Penghuni Keluar',     section: 'Penghuni' },
  pindah:     { title: 'Proses Keluar / Pindah',   section: 'Penghuni' },
  notif:      { title: 'Notifikasi',               section: 'Sistem' },
  profil:     { title: 'Profil Pemilik',           section: 'Sistem' },
  pengaturan: { title: 'Pengaturan',               section: 'Sistem' },
  infobayar:  { title: 'Informasi Pembayaran',     section: 'Sistem' },
  peraturan:  { title: 'Peraturan Kos',            section: 'Sistem' },
};

let currentPage = '';

/* ============================================================
   HELPERS
   ============================================================ */
const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

const fmtDate = (d) => {
  if (!d) return '-';
  const dt = new Date(d);
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const today = () => new Date().toISOString().split('T')[0];

const initials = (nama) => {
  if (!nama) return '?';
  return nama.trim().split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
};

const AVATAR_COLORS = [
  '#4F46E5','#059669','#D97706','#DC2626','#7C3AED',
  '#2563EB','#0891B2','#DB2777','#65A30D','#EA580C',
];
const avatarColor = (i) => AVATAR_COLORS[i % AVATAR_COLORS.length];

const statusBadge = (s) => {
  const map = {
    'Aktif': 'green', 'Lunas': 'green', 'Terisi': 'blue', 'Terverifikasi': 'green',
    'Tunggakan': 'red', 'Ditolak': 'red', 'Perbaikan': 'red',
    'Menunggu': 'yellow', 'Kosong': 'yellow', 'Belum': 'red',
    'Nonaktif': 'gray',
  };
  return `<span class="badge badge-${map[s] || 'gray'}">${s}</span>`;
};

const el = (id) => document.getElementById(id);
const qs = (sel, ctx = document) => ctx.querySelector(sel);

/* ============================================================
   TOAST NOTIFICATIONS
   ============================================================ */
function toast(msg, type = 'success') {
  const icons = {
    success: 'ti-circle-check',
    error:   'ti-circle-x',
    warning: 'ti-alert-triangle',
    info:    'ti-info-circle',
  };
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.innerHTML = `<i class="ti ${icons[type] || 'ti-info-circle'}"></i><span>${msg}</span>`;
  el('toast-container').appendChild(t);
  setTimeout(() => {
    t.classList.add('out');
    setTimeout(() => t.remove(), 320);
  }, 3200);
}

/* ============================================================
   MODAL
   ============================================================ */
function openModal(title, html, wide = false) {
  el('modal-title').textContent = title;
  el('modal-body').innerHTML = html;
  el('modal-box').className = 'modal' + (wide ? ' modal-wide' : '');
  el('modal-overlay').classList.add('open');
}

function closeModal() {
  el('modal-overlay').classList.remove('open');
}

function confirmModal(title, msg, icon, iconColor, onConfirm) {
  openModal(title, `
    <div class="confirm-box">
      <i class="ti ${icon} confirm-icon" style="color:${iconColor}"></i>
      <h4>${title}</h4>
      <p>${msg}</p>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
        <button class="btn btn-danger" onclick="(${onConfirm.toString()})();closeModal()">Ya, Lanjutkan</button>
      </div>
    </div>`);
}

/* ============================================================
   SIDEBAR (Mobile)
   ============================================================ */
function openSidebar() {
  el('sidebar').classList.add('open');
  el('sidebar-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  el('sidebar').classList.remove('open');
  el('sidebar-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

/* ============================================================
   NAVIGATION
   ============================================================ */
function goPage(id) {
  if (!PAGES[id] && id !== 'login') return;

  // Update active page
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const pg = el('page-' + id);
  if (pg) pg.classList.add('active');

  // Update sidebar active state
  document.querySelectorAll('.sidebar-item[data-page]').forEach(i => i.classList.remove('active'));
  const si = qs(`.sidebar-item[data-page="${id}"]`);
  if (si) si.classList.add('active');

  // Update topbar
  if (PAGES[id]) {
    el('topbar-title').textContent = PAGES[id].title;
  }

  currentPage = id;
  closeSidebar();
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Refresh dynamic content
  const renders = {
    penghuni:   renderPenghuni,
    kamar:      renderKamar,
    transfer:   renderTransfer,
    laporan:    renderLaporan,
    tunggakan:  renderTunggakan,
    keluar:     renderKeluar,
    notif:      renderNotif,
    infobayar:  renderInfobayar,
    peraturan:  renderPeraturan,
    dashboard:  renderDashboard,
  };
  if (renders[id]) renders[id]();
}

/* ============================================================
   AUTH
   ============================================================ */
function doLogin() {
  const user = el('login-user').value.trim();
  const pass = el('login-pass').value.trim();
  if (!user || !pass) { toast('Isi username dan password terlebih dahulu.', 'error'); return; }
  if (user !== PROFIL.username || pass !== 'admin123') {
    // Untuk produksi, ganti logika autentikasi ini
    // Sementara: username harus 'admin' dan password 'admin123'
    toast('Username atau password salah.', 'error');
    return;
  }
  el('page-login').classList.remove('active');
  el('shell').style.display = 'flex';
  el('mobile-bar').style.display = 'flex';
  goPage('dashboard');
  toast(`Selamat datang, ${PROFIL.nama}!`, 'success');
}

function doLogout() {
  confirmModal('Konfirmasi Logout', 'Yakin ingin logout dari sistem?',
    'ti-logout', '#DC2626', () => {
      el('shell').style.display = 'none';
      el('mobile-bar').style.display = 'none';
      el('page-login').classList.add('active');
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      toast('Anda telah logout.', 'info');
    });
}

/* ============================================================
   DASHBOARD
   ============================================================ */
function renderDashboard() {
  const totalPenghuni  = DATA_PENGHUNI.length;
  const totalKamar     = DATA_KAMAR.length;
  const kamarTerisi    = DATA_KAMAR.filter(k => k.status === 'Terisi').length;
  const kamarKosong    = DATA_KAMAR.filter(k => k.status === 'Kosong').length;
  const bulanIni       = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const lunas          = DATA_TRANSAKSI.filter(t => t.status === 'Lunas').length;
  const totalTagihan   = DATA_PENGHUNI.length; // setiap penghuni punya 1 tagihan/bulan
  const pct            = totalTagihan ? Math.round((lunas / totalTagihan) * 100) : 0;
  const totalTunggakan = DATA_PENGHUNI.filter(p => p.status === 'Tunggakan').length;
  const transferPending = DATA_TRANSFER.filter(t => t.status === 'Menunggu').length;

  el('dash-stat-penghuni').textContent  = totalPenghuni;
  el('dash-stat-kamar').textContent     = kamarTerisi;
  el('dash-stat-kosong').textContent    = kamarKosong;
  el('dash-stat-tunggakan').textContent = totalTunggakan;
  el('dash-bulan').textContent          = bulanIni;
  el('dash-pct').textContent            = pct + '%';

  // Transfer pending table
  const tbody = el('tbody-dash-transfer');
  if (!DATA_TRANSFER.filter(t => t.status === 'Menunggu').length) {
    tbody.innerHTML = `<tr><td colspan="5" class="tbl-empty"><i class="ti ti-circle-check"></i><p>Tidak ada transfer yang menunggu verifikasi.</p></td></tr>`;
  } else {
    tbody.innerHTML = DATA_TRANSFER.filter(t => t.status === 'Menunggu').slice(0, 5).map(t => `
      <tr>
        <td>${t.nama}</td>
        <td>${t.kamar}</td>
        <td>${rp(t.jumlah)}</td>
        <td>${t.tgl}</td>
        <td>
          <div class="row-actions">
            <button class="btn btn-sm btn-success" onclick="verifikasiTransferId(${t.id})"><i class="ti ti-check"></i></button>
            <button class="btn btn-sm btn-danger"  onclick="tolakTransferId(${t.id})"><i class="ti ti-x"></i></button>
          </div>
        </td>
      </tr>`).join('');
  }
}

/* ============================================================
   PENGHUNI
   ============================================================ */
let _filterPenghuni = '';

function renderPenghuni() {
  const data = DATA_PENGHUNI.filter(p =>
    !_filterPenghuni || p.nama.toLowerCase().includes(_filterPenghuni.toLowerCase()) ||
    p.kamar.toLowerCase().includes(_filterPenghuni.toLowerCase()) ||
    p.hp.includes(_filterPenghuni)
  );
  const tbody = el('tbody-penghuni');
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="tbl-empty"><i class="ti ti-users"></i><p>Belum ada data penghuni.${_filterPenghuni ? ' Coba kata kunci lain.' : ' Tambahkan penghuni baru.'}</p></td></tr>`;
    return;
  }
  tbody.innerHTML = data.map((p, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>
        <div class="flex-center">
          <div class="avatar" style="background:${avatarColor(p.id)}">${initials(p.nama)}</div>
          <div>
            <div style="font-weight:600">${p.nama}</div>
            <div style="font-size:11px;color:var(--text-muted)">${p.nik || '-'}</div>
          </div>
        </div>
      </td>
      <td>${p.hp || '-'}</td>
      <td><strong>${p.kamar}</strong></td>
      <td>${fmtDate(p.masuk)}</td>
      <td>${statusBadge(p.status)}</td>
      <td>
        <div class="row-actions">
          <button class="btn btn-sm btn-icon-view" onclick="detailPenghuni(${p.id})" title="Detail"><i class="ti ti-eye"></i></button>
          <button class="btn btn-sm btn-icon-edit" onclick="editPenghuni(${p.id})" title="Edit"><i class="ti ti-edit"></i></button>
          <button class="btn btn-sm btn-icon-del"  onclick="hapusPenghuni(${p.id},'${p.nama}')" title="Hapus"><i class="ti ti-trash"></i></button>
        </div>
      </td>
    </tr>`).join('');
}

function filterPenghuni(v) { _filterPenghuni = v; renderPenghuni(); }

function modalFormPenghuni(p = null) {
  const kamarKosong = DATA_KAMAR.filter(k => k.status === 'Kosong' || (p && k.nomor === p.kamar));
  const isEdit = !!p;
  openModal(isEdit ? 'Edit Data Penghuni' : 'Tambah Penghuni Baru', `
    <div class="form-group">
      <label class="form-label">Nama Lengkap <span class="form-required">*</span></label>
      <input class="form-control" id="fp-nama" placeholder="Nama lengkap penghuni" value="${p ? p.nama : ''}">
    </div>
    <div class="form-group">
      <label class="form-label">No. HP / WhatsApp <span class="form-required">*</span></label>
      <input class="form-control" id="fp-hp" placeholder="08xxxxxxxxxx" value="${p ? p.hp : ''}">
    </div>
    <div class="form-group">
      <label class="form-label">NIK / No. Identitas</label>
      <input class="form-control" id="fp-nik" placeholder="Nomor KTP / identitas" value="${p ? (p.nik || '') : ''}">
    </div>
    <div class="g2">
      <div class="form-group">
        <label class="form-label">Kamar <span class="form-required">*</span></label>
        <select class="form-control" id="fp-kamar">
          <option value="">-- Pilih Kamar --</option>
          ${kamarKosong.map(k => `<option value="${k.nomor}" ${p && p.kamar === k.nomor ? 'selected' : ''}>${k.nomor} – ${k.tipe} (${rp(k.harga)}/bln)</option>`).join('')}
          ${!kamarKosong.length ? '<option disabled>Tidak ada kamar kosong</option>' : ''}
        </select>
        <div class="form-hint">Hanya kamar berstatus Kosong yang ditampilkan</div>
      </div>
      <div class="form-group">
        <label class="form-label">Tanggal Masuk <span class="form-required">*</span></label>
        <input class="form-control" id="fp-masuk" type="date" value="${p ? (p.masuk || today()) : today()}">
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Status</label>
      <select class="form-control" id="fp-status">
        <option value="Aktif"     ${!p || p.status === 'Aktif'     ? 'selected' : ''}>Aktif</option>
        <option value="Tunggakan" ${p && p.status === 'Tunggakan'  ? 'selected' : ''}>Tunggakan</option>
        <option value="Menunggu"  ${p && p.status === 'Menunggu'   ? 'selected' : ''}>Menunggu Verifikasi</option>
      </select>
    </div>
    <div class="form-group">
      <label class="form-label">Catatan</label>
      <textarea class="form-control" id="fp-catatan" placeholder="Catatan tambahan (opsional)" rows="2">${p ? (p.catatan || '') : ''}</textarea>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
      <button class="btn btn-primary" onclick="${isEdit ? `savePenghuni(${p.id})` : 'savePenghuni()'}">
        <i class="ti ti-check"></i> ${isEdit ? 'Perbarui' : 'Simpan'}
      </button>
    </div>`);
}

function tambahPenghuni() {
  if (!DATA_KAMAR.filter(k => k.status === 'Kosong').length) {
    toast('Tidak ada kamar kosong. Tambahkan kamar baru terlebih dahulu.', 'warning');
  }
  modalFormPenghuni();
}

function editPenghuni(id) {
  const p = DATA_PENGHUNI.find(x => x.id === id);
  if (!p) return;
  modalFormPenghuni(p);
}

function savePenghuni(id = null) {
  const nama    = el('fp-nama').value.trim();
  const hp      = el('fp-hp').value.trim();
  const nik     = el('fp-nik').value.trim();
  const kamar   = el('fp-kamar').value;
  const masuk   = el('fp-masuk').value;
  const status  = el('fp-status').value;
  const catatan = el('fp-catatan').value.trim();

  if (!nama)  { toast('Nama lengkap wajib diisi.', 'error'); return; }
  if (!hp)    { toast('No. HP wajib diisi.', 'error'); return; }
  if (!kamar) { toast('Pilih kamar terlebih dahulu.', 'error'); return; }
  if (!masuk) { toast('Tanggal masuk wajib diisi.', 'error'); return; }

  if (id) {
    // Edit
    const p = DATA_PENGHUNI.find(x => x.id === id);
    if (!p) return;
    const kamarLama = p.kamar;
    Object.assign(p, { nama, hp, nik, kamar, masuk, status, catatan });
    // Update status kamar
    if (kamarLama !== kamar) {
      const kl = DATA_KAMAR.find(k => k.nomor === kamarLama);
      if (kl) { kl.status = 'Kosong'; kl.penghuniId = null; }
    }
    const kb = DATA_KAMAR.find(k => k.nomor === kamar);
    if (kb) { kb.status = 'Terisi'; kb.penghuniId = id; }
    toast(`Data ${nama} berhasil diperbarui.`, 'success');
  } else {
    // Tambah baru
    const newId = _idPenghuni++;
    DATA_PENGHUNI.push({ id: newId, nama, hp, nik, kamar, masuk, status, catatan });
    const kb = DATA_KAMAR.find(k => k.nomor === kamar);
    if (kb) { kb.status = 'Terisi'; kb.penghuniId = newId; }
    toast(`Penghuni ${nama} berhasil ditambahkan.`, 'success');
  }
  closeModal();
  renderPenghuni();
}

function hapusPenghuni(id, nama) {
  confirmModal('Hapus Penghuni', `Data penghuni <strong>${nama}</strong> akan dihapus permanen.`,
    'ti-user-minus', '#DC2626', () => {
      const p = DATA_PENGHUNI.find(x => x.id === id);
      if (p) {
        const k = DATA_KAMAR.find(kk => kk.nomor === p.kamar);
        if (k) { k.status = 'Kosong'; k.penghuniId = null; }
      }
      DATA_PENGHUNI = DATA_PENGHUNI.filter(x => x.id !== id);
      renderPenghuni();
      toast(`Data ${nama} dihapus.`, 'warning');
    });
}

function detailPenghuni(id) {
  const p = DATA_PENGHUNI.find(x => x.id === id);
  if (!p) return;
  const transaksi = DATA_TRANSAKSI.filter(t => t.penghuniId === id);
  openModal('Detail Penghuni – ' + p.nama, `
    <div style="text-align:center;margin-bottom:20px">
      <div class="avatar avatar-lg" style="background:${avatarColor(p.id)};margin:0 auto 10px">${initials(p.nama)}</div>
      <div style="font-size:16px;font-weight:700">${p.nama}</div>
      <div>${statusBadge(p.status)}</div>
    </div>
    <div class="info-table">
      <div class="info-row"><span class="info-key">No. HP</span><span class="info-val">${p.hp || '-'}</span></div>
      <div class="info-row"><span class="info-key">NIK</span><span class="info-val">${p.nik || '-'}</span></div>
      <div class="info-row"><span class="info-key">Kamar</span><span class="info-val"><strong>${p.kamar}</strong></span></div>
      <div class="info-row"><span class="info-key">Tanggal Masuk</span><span class="info-val">${fmtDate(p.masuk)}</span></div>
      <div class="info-row"><span class="info-key">Total Transaksi</span><span class="info-val">${transaksi.length} transaksi</span></div>
      <div class="info-row"><span class="info-key">Catatan</span><span class="info-val">${p.catatan || '-'}</span></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Tutup</button>
      <button class="btn btn-primary" onclick="closeModal();editPenghuni(${id})"><i class="ti ti-edit"></i> Edit</button>
    </div>`);
}

/* ============================================================
   KAMAR
   ============================================================ */
let _filterKamar = '';

function renderKamar() {
  const data = DATA_KAMAR.filter(k =>
    !_filterKamar || k.status === _filterKamar || k.nomor.toLowerCase().includes(_filterKamar.toLowerCase())
  );
  const tbody = el('tbody-kamar');
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="tbl-empty"><i class="ti ti-door"></i><p>Belum ada data kamar.${_filterKamar ? '' : ' Tambahkan kamar baru.'}</p></td></tr>`;
    return;
  }
  tbody.innerHTML = data.map((k, i) => {
    const penghuni = DATA_PENGHUNI.find(p => p.kamar === k.nomor);
    return `<tr>
      <td>${i + 1}</td>
      <td><strong style="font-size:14px">${k.nomor}</strong></td>
      <td>${k.tipe}</td>
      <td>${rp(k.harga)}<span style="font-size:10.5px;color:var(--text-muted)">/bln</span></td>
      <td>${penghuni ? `<div class="flex-center"><div class="avatar" style="width:26px;height:26px;font-size:10px;background:${avatarColor(penghuni.id)}">${initials(penghuni.nama)}</div>${penghuni.nama}</div>` : '<span style="color:var(--text-muted)">–</span>'}</td>
      <td>${k.fasilitas ? `<span style="font-size:11.5px;color:var(--text-muted)">${k.fasilitas}</span>` : '<span style="color:var(--text-muted)">–</span>'}</td>
      <td>${statusBadge(k.status)}</td>
      <td>
        <div class="row-actions">
          <button class="btn btn-sm btn-icon-edit" onclick="editKamar(${k.id})" title="Edit"><i class="ti ti-edit"></i></button>
          <button class="btn btn-sm btn-icon-del"  onclick="hapusKamar(${k.id},'${k.nomor}')" title="Hapus"><i class="ti ti-trash"></i></button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function filterKamarStatus(v) { _filterKamar = v; renderKamar(); }

function modalFormKamar(k = null) {
  const isEdit = !!k;
  openModal(isEdit ? 'Edit Kamar' : 'Tambah Kamar Baru', `
    <div class="g2">
      <div class="form-group">
        <label class="form-label">Nomor Kamar <span class="form-required">*</span></label>
        <input class="form-control" id="fk-nomor" placeholder="Contoh: A1, B2, C3" value="${k ? k.nomor : ''}" ${isEdit ? 'readonly' : ''}>
      </div>
      <div class="form-group">
        <label class="form-label">Tipe Kamar <span class="form-required">*</span></label>
        <select class="form-control" id="fk-tipe">
          <option value="Standar"  ${k && k.tipe === 'Standar'  ? 'selected' : ''}>Standar</option>
          <option value="VIP"      ${k && k.tipe === 'VIP'      ? 'selected' : ''}>VIP</option>
          <option value="Ekonomi"  ${k && k.tipe === 'Ekonomi'  ? 'selected' : ''}>Ekonomi</option>
          <option value="Premium"  ${k && k.tipe === 'Premium'  ? 'selected' : ''}>Premium</option>
        </select>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Harga / Bulan (Rp) <span class="form-required">*</span></label>
      <input class="form-control" id="fk-harga" type="number" placeholder="500000" value="${k ? k.harga : ''}">
    </div>
    <div class="form-group">
      <label class="form-label">Fasilitas</label>
      <input class="form-control" id="fk-fas" placeholder="AC, Kamar Mandi Dalam, WiFi, ..." value="${k ? (k.fasilitas || '') : ''}">
    </div>
    ${isEdit ? `
    <div class="form-group">
      <label class="form-label">Status</label>
      <select class="form-control" id="fk-status">
        <option value="Kosong"    ${k.status === 'Kosong'    ? 'selected' : ''}>Kosong</option>
        <option value="Perbaikan" ${k.status === 'Perbaikan' ? 'selected' : ''}>Perbaikan</option>
        <option value="Terisi"    ${k.status === 'Terisi'    ? 'selected' : ''} ${k.status === 'Terisi' ? '' : 'disabled'}>Terisi (dikelola otomatis)</option>
      </select>
    </div>` : ''}
    <div class="form-group">
      <label class="form-label">Catatan</label>
      <textarea class="form-control" id="fk-catatan" rows="2" placeholder="Catatan tambahan">${k ? (k.catatan || '') : ''}</textarea>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
      <button class="btn btn-primary" onclick="${isEdit ? `saveKamar(${k.id})` : 'saveKamar()'}">
        <i class="ti ti-check"></i> ${isEdit ? 'Perbarui' : 'Simpan'}
      </button>
    </div>`);
}

function tambahKamar() { modalFormKamar(); }
function editKamar(id) { const k = DATA_KAMAR.find(x => x.id === id); if (k) modalFormKamar(k); }

function saveKamar(id = null) {
  const nomor    = el('fk-nomor').value.trim().toUpperCase();
  const tipe     = el('fk-tipe').value;
  const harga    = parseInt(el('fk-harga').value);
  const fasilitas = el('fk-fas').value.trim();
  const catatan  = el('fk-catatan').value.trim();

  if (!nomor)       { toast('Nomor kamar wajib diisi.', 'error'); return; }
  if (!harga || harga <= 0) { toast('Harga kamar wajib diisi.', 'error'); return; }

  if (id) {
    const k = DATA_KAMAR.find(x => x.id === id);
    if (!k) return;
    const statusEl = el('fk-status');
    Object.assign(k, { tipe, harga, fasilitas, catatan });
    if (statusEl && k.status !== 'Terisi') k.status = statusEl.value;
    toast(`Kamar ${k.nomor} berhasil diperbarui.`, 'success');
  } else {
    if (DATA_KAMAR.find(k => k.nomor === nomor)) {
      toast('Nomor kamar sudah ada.', 'error'); return;
    }
    DATA_KAMAR.push({ id: _idKamar++, nomor, tipe, harga, fasilitas, catatan, status: 'Kosong', penghuniId: null });
    toast(`Kamar ${nomor} berhasil ditambahkan.`, 'success');
  }
  closeModal();
  renderKamar();
}

function hapusKamar(id, nomor) {
  const k = DATA_KAMAR.find(x => x.id === id);
  if (k && k.status === 'Terisi') {
    toast('Kamar masih terisi penghuni. Proses penghuni keluar terlebih dahulu.', 'error');
    return;
  }
  confirmModal('Hapus Kamar', `Kamar <strong>${nomor}</strong> akan dihapus permanen.`,
    'ti-door', '#DC2626', () => {
      DATA_KAMAR = DATA_KAMAR.filter(x => x.id !== id);
      renderKamar();
      toast(`Kamar ${nomor} dihapus.`, 'warning');
    });
}

/* ============================================================
   INPUT PEMBAYARAN CASH
   ============================================================ */
function populateCashPenghuni() {
  const sel = el('cash-penghuni');
  sel.innerHTML = '<option value="">-- Pilih Penghuni --</option>' +
    DATA_PENGHUNI.map(p => `<option value="${p.id}">${p.nama} – Kamar ${p.kamar}</option>`).join('');
}

function onCashPenghuniChange() {
  const id = parseInt(el('cash-penghuni').value);
  const p  = DATA_PENGHUNI.find(x => x.id === id);
  const k  = p ? DATA_KAMAR.find(kk => kk.nomor === p.kamar) : null;
  el('cash-kamar').value   = p ? p.kamar : '';
  el('cash-tagihan').value = k ? rp(k.harga) : '';
  el('cash-bayar').value   = k ? k.harga : '';
}

function resetCashForm() {
  el('cash-penghuni').value = '';
  el('cash-kamar').value    = '';
  el('cash-tagihan').value  = '';
  el('cash-bayar').value    = '';
  el('cash-ket').value      = '';
  el('cash-tgl').value      = today();
}

function saveCash() {
  const penghuniId = parseInt(el('cash-penghuni').value);
  const bayar      = parseInt(el('cash-bayar').value);
  const bulan      = el('cash-bulan').value;
  const tgl        = el('cash-tgl').value;
  const ket        = el('cash-ket').value.trim();

  if (!penghuniId) { toast('Pilih penghuni terlebih dahulu.', 'error'); return; }
  if (!bayar || bayar <= 0) { toast('Masukkan jumlah pembayaran.', 'error'); return; }
  if (!tgl)   { toast('Pilih tanggal bayar.', 'error'); return; }

  const p = DATA_PENGHUNI.find(x => x.id === penghuniId);
  DATA_TRANSAKSI.push({
    id: _idTransaksi++,
    penghuniId,
    nama: p?.nama,
    kamar: p?.kamar,
    bulan,
    jumlah: bayar,
    metode: 'Cash',
    tgl: fmtDate(tgl),
    status: 'Lunas',
    keterangan: ket,
  });
  if (p) p.status = 'Aktif';
  toast(`Pembayaran ${p?.nama} – ${bulan} berhasil disimpan.`, 'success');
  resetCashForm();
  renderDashboard();
}

/* ============================================================
   TRANSFER / VERIFIKASI
   ============================================================ */
function renderTransfer() {
  const data = DATA_TRANSFER;
  const waiting    = data.filter(t => t.status === 'Menunggu').length;
  const verified   = data.filter(t => t.status === 'Terverifikasi').length;
  const rejected   = data.filter(t => t.status === 'Ditolak').length;

  el('tf-waiting').textContent  = waiting;
  el('tf-verified').textContent = verified;
  el('tf-rejected').textContent = rejected;

  const tbody = el('tbody-transfer');
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="9" class="tbl-empty"><i class="ti ti-transfer"></i><p>Belum ada data transfer.</p></td></tr>`;
    return;
  }
  tbody.innerHTML = data.map((t, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${t.nama}</td>
      <td><strong>${t.kamar}</strong></td>
      <td>${t.bulan}</td>
      <td>${rp(t.jumlah)}</td>
      <td>${t.tgl}</td>
      <td>
        ${t.bukti
          ? `<button class="btn btn-sm btn-icon-view" onclick="viewBukti(${t.id})"><i class="ti ti-photo"></i> Lihat</button>`
          : '<span style="color:var(--text-muted);font-size:11.5px">–</span>'}
      </td>
      <td>${statusBadge(t.status)}</td>
      <td>
        ${t.status === 'Menunggu' ? `
          <div class="row-actions">
            <button class="btn btn-sm btn-success" onclick="verifikasiTransferId(${t.id})"><i class="ti ti-check"></i></button>
            <button class="btn btn-sm btn-danger"  onclick="tolakTransferId(${t.id})"><i class="ti ti-x"></i></button>
          </div>` : '–'}
      </td>
    </tr>`).join('');
}

function tambahTransfer() {
  const opts = DATA_PENGHUNI.map(p => `<option value="${p.id}">${p.nama} – Kamar ${p.kamar}</option>`).join('');
  openModal('Input Transfer Penghuni', `
    <div class="alert alert-info mb2"><i class="ti ti-info-circle"></i>Gunakan form ini saat penghuni melaporkan transfer manual.</div>
    <div class="form-group">
      <label class="form-label">Penghuni <span class="form-required">*</span></label>
      <select class="form-control" id="ntf-penghuni">
        <option value="">-- Pilih Penghuni --</option>${opts}
      </select>
    </div>
    <div class="g2">
      <div class="form-group">
        <label class="form-label">Bulan Pembayaran</label>
        <input class="form-control" id="ntf-bulan" placeholder="Januari 2025">
      </div>
      <div class="form-group">
        <label class="form-label">Jumlah Transfer (Rp) <span class="form-required">*</span></label>
        <input class="form-control" id="ntf-jumlah" type="number" placeholder="500000">
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Tanggal Transfer</label>
      <input class="form-control" id="ntf-tgl" type="date" value="${today()}">
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
      <button class="btn btn-primary" onclick="saveTransfer()"><i class="ti ti-check"></i> Simpan</button>
    </div>`);
}

function saveTransfer() {
  const penghuniId = parseInt(el('ntf-penghuni').value);
  const bulan      = el('ntf-bulan').value.trim();
  const jumlah     = parseInt(el('ntf-jumlah').value);
  const tgl        = el('ntf-tgl').value;

  if (!penghuniId) { toast('Pilih penghuni.', 'error'); return; }
  if (!jumlah || jumlah <= 0) { toast('Masukkan jumlah transfer.', 'error'); return; }

  const p = DATA_PENGHUNI.find(x => x.id === penghuniId);
  DATA_TRANSFER.push({
    id: _idTransfer++, penghuniId,
    nama: p?.nama, kamar: p?.kamar, bulan,
    jumlah, tgl: fmtDate(tgl), status: 'Menunggu', bukti: '',
  });
  closeModal();
  renderTransfer();
  renderDashboard();
  toast('Data transfer berhasil ditambahkan.', 'success');
}

function verifikasiTransferId(id) {
  const t = DATA_TRANSFER.find(x => x.id === id);
  if (!t) return;
  t.status = 'Terverifikasi';
  // Tambah ke transaksi
  DATA_TRANSAKSI.push({
    id: _idTransaksi++, penghuniId: t.penghuniId, nama: t.nama, kamar: t.kamar,
    bulan: t.bulan, jumlah: t.jumlah, metode: 'Transfer', tgl: t.tgl, status: 'Lunas',
  });
  const p = DATA_PENGHUNI.find(x => x.id === t.penghuniId);
  if (p) p.status = 'Aktif';
  renderTransfer();
  renderDashboard();
  toast(`Transfer ${t.nama} berhasil diverifikasi.`, 'success');
}

function tolakTransferId(id) {
  const t = DATA_TRANSFER.find(x => x.id === id);
  if (!t) return;
  confirmModal('Tolak Transfer', `Tolak transfer dari <strong>${t.nama}</strong>?`,
    'ti-x', '#DC2626', () => {
      t.status = 'Ditolak';
      renderTransfer();
      renderDashboard();
      toast(`Transfer ${t.nama} ditolak.`, 'warning');
    });
}

function viewBukti(id) {
  const t = DATA_TRANSFER.find(x => x.id === id);
  openModal('Bukti Transfer – ' + (t?.nama || ''), `
    <div style="text-align:center">
      <div style="background:var(--surface-1);border-radius:var(--radius-md);padding:48px 20px;margin-bottom:16px">
        <i class="ti ti-photo" style="font-size:56px;color:var(--primary);display:block;margin-bottom:10px"></i>
        <p style="font-size:13px;color:var(--text-muted)">Bukti transfer dari ${t?.nama}</p>
        <p style="font-size:12px;color:var(--text-muted)">${t?.bulan} • ${rp(t?.jumlah)}</p>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Tutup</button>
        <button class="btn btn-success" onclick="verifikasiTransferId(${id});closeModal()"><i class="ti ti-check"></i> Verifikasi</button>
        <button class="btn btn-danger"  onclick="tolakTransferId(${id});closeModal()"><i class="ti ti-x"></i> Tolak</button>
      </div>
    </div>`);
}

/* ============================================================
   LAPORAN
   ============================================================ */
function renderLaporan() {
  const tbody = el('tbody-laporan');
  if (!DATA_TRANSAKSI.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="tbl-empty"><i class="ti ti-report"></i><p>Belum ada data transaksi.</p></td></tr>`;
    el('lap-total').textContent = rp(0);
    el('lap-count').textContent = '0';
    return;
  }
  const total = DATA_TRANSAKSI.reduce((s, t) => s + (t.jumlah || 0), 0);
  el('lap-total').textContent = rp(total);
  el('lap-count').textContent = DATA_TRANSAKSI.length;

  tbody.innerHTML = DATA_TRANSAKSI.map((t, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${t.nama || '-'}</td>
      <td><strong>${t.kamar || '-'}</strong></td>
      <td>${t.bulan || '-'}</td>
      <td>${rp(t.jumlah)}</td>
      <td>${t.metode || '-'}</td>
      <td>${t.tgl || '-'}</td>
      <td>${statusBadge(t.status)}</td>
    </tr>`).join('');
}

/* ============================================================
   TUNGGAKAN
   ============================================================ */
function renderTunggakan() {
  const tunggakan = DATA_PENGHUNI.filter(p => p.status === 'Tunggakan');
  const tbody = el('tbody-tunggakan');
  if (!tunggakan.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="tbl-empty"><i class="ti ti-circle-check"></i><p>Tidak ada penghuni yang menunggak. 🎉</p></td></tr>`;
    el('tgg-total').textContent = rp(0);
    el('tgg-count').textContent = '0';
    return;
  }
  const totalTunggakan = tunggakan.reduce((s, p) => {
    const k = DATA_KAMAR.find(kk => kk.nomor === p.kamar);
    return s + (k ? k.harga : 0);
  }, 0);
  el('tgg-total').textContent = rp(totalTunggakan);
  el('tgg-count').textContent = tunggakan.length + ' penghuni';

  tbody.innerHTML = tunggakan.map((p, i) => {
    const k = DATA_KAMAR.find(kk => kk.nomor === p.kamar);
    const harga = k ? k.harga : 0;
    const denda = PENGATURAN.dendaPerHari * 5; // estimasi 5 hari
    return `<tr>
      <td>${i + 1}</td>
      <td>
        <div class="flex-center">
          <div class="avatar" style="background:${avatarColor(p.id)}">${initials(p.nama)}</div>
          ${p.nama}
        </div>
      </td>
      <td><strong>${p.kamar}</strong></td>
      <td>${rp(harga)}</td>
      <td>${rp(denda)}</td>
      <td>
        <div class="row-actions">
          <button class="btn btn-sm btn-primary" onclick="toast('Pengingat dikirim ke ${p.nama}.','success')" title="Kirim Pengingat">
            <i class="ti ti-send"></i>
          </button>
          <button class="btn btn-sm btn-success" onclick="lunaskanTunggakan(${p.id},'${p.nama}')" title="Tandai Lunas">
            <i class="ti ti-check"></i>
          </button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function lunaskanTunggakan(id, nama) {
  const p = DATA_PENGHUNI.find(x => x.id === id);
  if (!p) return;
  p.status = 'Aktif';
  renderTunggakan();
  renderDashboard();
  toast(`${nama} ditandai lunas.`, 'success');
}

/* ============================================================
   PENGHUNI KELUAR
   ============================================================ */
function renderKeluar() {
  const tbody = el('tbody-keluar');
  if (!DATA_KELUAR.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="tbl-empty"><i class="ti ti-door-exit"></i><p>Belum ada data penghuni yang keluar.</p></td></tr>`;
    return;
  }
  tbody.innerHTML = DATA_KELUAR.map((k, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${k.nama}</td>
      <td>${k.kamar}</td>
      <td>${fmtDate(k.masuk)}</td>
      <td>${fmtDate(k.keluar)}</td>
      <td>${k.alasan || '-'}</td>
      <td>${statusBadge(k.kondisi === 'Baik' ? 'Aktif' : 'Tunggakan')}</td>
      <td>
        <button class="btn btn-sm btn-icon-view" onclick="detailKeluar(${k.id})"><i class="ti ti-eye"></i></button>
      </td>
    </tr>`).join('');
}

function detailKeluar(id) {
  const k = DATA_KELUAR.find(x => x.id === id);
  if (!k) return;
  openModal('Detail Penghuni Keluar – ' + k.nama, `
    <div class="info-table">
      <div class="info-row"><span class="info-key">Nama</span><span class="info-val">${k.nama}</span></div>
      <div class="info-row"><span class="info-key">Kamar</span><span class="info-val">${k.kamar}</span></div>
      <div class="info-row"><span class="info-key">Tanggal Masuk</span><span class="info-val">${fmtDate(k.masuk)}</span></div>
      <div class="info-row"><span class="info-key">Tanggal Keluar</span><span class="info-val">${fmtDate(k.keluar)}</span></div>
      <div class="info-row"><span class="info-key">Alasan</span><span class="info-val">${k.alasan || '-'}</span></div>
      <div class="info-row"><span class="info-key">Kondisi Kamar</span><span class="info-val">${k.kondisi || '-'}</span></div>
      <div class="info-row"><span class="info-key">Catatan</span><span class="info-val">${k.catatan || '-'}</span></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary btn-blk" onclick="closeModal()">Tutup</button>
    </div>`);
}

/* ============================================================
   PINDAH / KELUAR
   ============================================================ */
function populatePindahPenghuni() {
  const sel = el('pindah-penghuni');
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Pilih Penghuni --</option>' +
    DATA_PENGHUNI.map(p => `<option value="${p.id}">${p.nama} – Kamar ${p.kamar}</option>`).join('');
}

function onPindahChange() {
  const id = parseInt(el('pindah-penghuni').value);
  const p  = DATA_PENGHUNI.find(x => x.id === id);
  const statusDiv = el('pindah-status');
  if (!p) {
    el('pindah-kamar').value    = '';
    el('pindah-masuk').value    = '';
    statusDiv.innerHTML = '<div class="empty-state"><i class="ti ti-user-question"></i><p>Pilih penghuni terlebih dahulu.</p></div>';
    return;
  }
  el('pindah-kamar').value = p.kamar;
  el('pindah-masuk').value = fmtDate(p.masuk);
  const hasTunggakan = p.status === 'Tunggakan';
  statusDiv.innerHTML = hasTunggakan
    ? `<div class="alert alert-danger"><i class="ti ti-alert-triangle"></i><div><strong>Ada tunggakan!</strong> Penghuni ini memiliki tunggakan yang belum diselesaikan. Selesaikan terlebih dahulu sebelum memproses keluar.</div></div>`
    : `<div class="alert alert-success"><i class="ti ti-circle-check"></i><div>Tidak ada tunggakan. Penghuni siap diproses keluar.</div></div>`;
}

function savePindah() {
  const id      = parseInt(el('pindah-penghuni').value);
  const keluar  = el('pindah-keluar').value;
  const alasan  = el('pindah-alasan').value;
  const kondisi = el('pindah-kondisi').value;
  const catatan = el('pindah-catatan').value.trim();

  if (!id)     { toast('Pilih penghuni terlebih dahulu.', 'error'); return; }
  if (!keluar) { toast('Isi tanggal keluar.', 'error'); return; }

  const p = DATA_PENGHUNI.find(x => x.id === id);
  if (!p) return;

  if (p.status === 'Tunggakan') {
    toast('Selesaikan tunggakan penghuni terlebih dahulu.', 'error');
    return;
  }

  confirmModal('Konfirmasi Keluar', `Proses pengeluaran <strong>${p.nama}</strong>? Tindakan ini tidak bisa dibatalkan.`,
    'ti-door-exit', '#D97706', () => {
      // Tambah ke data keluar
      DATA_KELUAR.push({
        id: _idKeluar++, nama: p.nama, kamar: p.kamar,
        masuk: p.masuk, keluar, alasan, kondisi, catatan,
      });
      // Bebaskan kamar
      const k = DATA_KAMAR.find(kk => kk.nomor === p.kamar);
      if (k) { k.status = 'Kosong'; k.penghuniId = null; }
      // Hapus dari penghuni aktif
      DATA_PENGHUNI = DATA_PENGHUNI.filter(x => x.id !== id);
      // Reset form
      el('pindah-penghuni').value = '';
      el('pindah-kamar').value    = '';
      el('pindah-masuk').value    = '';
      el('pindah-status').innerHTML = '<div class="empty-state"><i class="ti ti-user-question"></i><p>Pilih penghuni terlebih dahulu.</p></div>';
      populatePindahPenghuni();
      renderDashboard();
      toast(`${p.nama} berhasil dikeluarkan dari kos.`, 'success');
      setTimeout(() => goPage('keluar'), 800);
    });
}

/* ============================================================
   NOTIFIKASI
   ============================================================ */
let DATA_NOTIF = [
  // Notifikasi diisi otomatis saat ada kejadian
];

function renderNotif() {
  const list = el('notif-list');
  if (!DATA_NOTIF.length) {
    list.innerHTML = '<div class="empty-state"><i class="ti ti-bell-off"></i><h4>Tidak ada notifikasi</h4><p>Semua notifikasi akan muncul di sini.</p></div>';
    return;
  }
  list.innerHTML = DATA_NOTIF.map(n => `
    <div class="notif-item">
      <div class="notif-dot" style="background:${n.warna || '#4F46E5'}"></div>
      <div class="notif-body">
        <div class="notif-text">${n.teks}</div>
        <div class="notif-time">${n.waktu}</div>
      </div>
      <span class="badge badge-${n.tipe === 'baru' ? 'green' : 'gray'}">${n.tipe === 'baru' ? 'Baru' : 'Dibaca'}</span>
    </div>`).join('');
}

function pushNotif(teks, warna = '#4F46E5') {
  DATA_NOTIF.unshift({
    id: Date.now(), teks, warna,
    waktu: new Date().toLocaleString('id-ID'),
    tipe: 'baru',
  });
}

function markAllRead() {
  DATA_NOTIF.forEach(n => n.tipe = 'dibaca');
  renderNotif();
  toast('Semua notifikasi ditandai dibaca.', 'success');
}

/* ============================================================
   PROFIL
   ============================================================ */
function renderProfil() {
  el('profil-nama').textContent     = PROFIL.nama;
  el('profil-username').textContent = PROFIL.username;
  el('profil-email').textContent    = PROFIL.email;
  el('profil-hp').textContent       = PROFIL.hp;
  el('profil-namakos').textContent  = PROFIL.namaKos;
  el('profil-alamat').textContent   = PROFIL.alamat;
  el('profil-avatar').textContent   = initials(PROFIL.nama);
  el('topbar-user-name').textContent = PROFIL.nama;
}

function openEditProfil() {
  openModal('Edit Profil', `
    <div class="form-group"><label class="form-label">Nama Lengkap</label><input class="form-control" id="ep-nama" value="${PROFIL.nama}"></div>
    <div class="form-group"><label class="form-label">Username</label><input class="form-control" id="ep-username" value="${PROFIL.username}"></div>
    <div class="g2">
      <div class="form-group"><label class="form-label">Email</label><input class="form-control" id="ep-email" value="${PROFIL.email}"></div>
      <div class="form-group"><label class="form-label">No. HP</label><input class="form-control" id="ep-hp" value="${PROFIL.hp}"></div>
    </div>
    <div class="form-group"><label class="form-label">Nama Kos</label><input class="form-control" id="ep-namakos" value="${PROFIL.namaKos}"></div>
    <div class="form-group"><label class="form-label">Alamat Kos</label><textarea class="form-control" id="ep-alamat" rows="2">${PROFIL.alamat}</textarea></div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
      <button class="btn btn-primary" onclick="saveEditProfil()"><i class="ti ti-check"></i> Simpan</button>
    </div>`);
}

function saveEditProfil() {
  PROFIL.nama     = el('ep-nama').value.trim()     || PROFIL.nama;
  PROFIL.username = el('ep-username').value.trim() || PROFIL.username;
  PROFIL.email    = el('ep-email').value.trim()    || PROFIL.email;
  PROFIL.hp       = el('ep-hp').value.trim()       || PROFIL.hp;
  PROFIL.namaKos  = el('ep-namakos').value.trim()  || PROFIL.namaKos;
  PROFIL.alamat   = el('ep-alamat').value.trim()   || PROFIL.alamat;
  closeModal();
  renderProfil();
  toast('Profil berhasil diperbarui.', 'success');
}

function openUbahPassword() {
  openModal('Ubah Password', `
    <div class="form-group"><label class="form-label">Password Saat Ini</label><input class="form-control" id="pw-lama" type="password" placeholder="Password saat ini"></div>
    <div class="form-group"><label class="form-label">Password Baru <span class="form-required">*</span></label><input class="form-control" id="pw-baru" type="password" placeholder="Min. 8 karakter"></div>
    <div class="form-group"><label class="form-label">Konfirmasi Password Baru <span class="form-required">*</span></label><input class="form-control" id="pw-konfirm" type="password" placeholder="Ulangi password baru"></div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
      <button class="btn btn-primary" onclick="savePassword()"><i class="ti ti-lock-check"></i> Ubah Password</button>
    </div>`);
}

function savePassword() {
  const baru    = el('pw-baru').value;
  const konfirm = el('pw-konfirm').value;
  if (!baru || baru.length < 8) { toast('Password minimal 8 karakter.', 'error'); return; }
  if (baru !== konfirm)         { toast('Konfirmasi password tidak cocok.', 'error'); return; }
  closeModal();
  toast('Password berhasil diubah.', 'success');
}

/* ============================================================
   PENGATURAN
   ============================================================ */
function renderPengaturan() {
  el('set-denda').textContent   = rp(PENGATURAN.dendaPerHari);
  el('set-toleransi').textContent = PENGATURAN.toleransiHari + ' hari';
  el('set-standar').textContent = rp(PENGATURAN.tarifStandar);
  el('set-vip').textContent     = rp(PENGATURAN.tarifVIP);
  el('set-ekonomi').textContent = rp(PENGATURAN.tarifEkonomi);

  const t1 = el('toggle-notif-bayar');
  const t2 = el('toggle-notif-tgg');
  const t3 = el('toggle-notif-baru');
  if (t1) t1.className = 'toggle' + (PENGATURAN.notifPembayaran  ? ' on' : '');
  if (t2) t2.className = 'toggle' + (PENGATURAN.notifTunggakan   ? ' on' : '');
  if (t3) t3.className = 'toggle' + (PENGATURAN.notifPenghuniKos ? ' on' : '');
}

function toggleNotif(key, el_id) {
  PENGATURAN[key] = !PENGATURAN[key];
  const t = el(el_id);
  if (t) t.className = 'toggle' + (PENGATURAN[key] ? ' on' : '');
  toast(PENGATURAN[key] ? 'Notifikasi diaktifkan.' : 'Notifikasi dinonaktifkan.', 'info');
}

function openSetDenda() {
  openModal('Pengaturan Denda', `
    <div class="form-group"><label class="form-label">Denda per Hari (Rp)</label><input class="form-control" id="sd-denda" type="number" value="${PENGATURAN.dendaPerHari}"></div>
    <div class="form-group"><label class="form-label">Toleransi (Hari)</label><input class="form-control" id="sd-toleransi" type="number" value="${PENGATURAN.toleransiHari}" min="0" max="30"></div>
    <div class="form-group"><label class="form-label">Denda Maksimal (Rp)</label><input class="form-control" id="sd-maks" type="number" value="${PENGATURAN.dendaMaksimal}"></div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
      <button class="btn btn-primary" onclick="saveSetDenda()">Simpan</button>
    </div>`);
}

function saveSetDenda() {
  PENGATURAN.dendaPerHari  = parseInt(el('sd-denda').value)     || PENGATURAN.dendaPerHari;
  PENGATURAN.toleransiHari = parseInt(el('sd-toleransi').value) || 0;
  PENGATURAN.dendaMaksimal = parseInt(el('sd-maks').value)      || PENGATURAN.dendaMaksimal;
  closeModal(); renderPengaturan();
  toast('Pengaturan denda disimpan.', 'success');
}

function openSetTarif() {
  openModal('Pengaturan Tarif Kamar', `
    <div class="form-group"><label class="form-label">Tarif Standar / Bulan (Rp)</label><input class="form-control" id="st-standar" type="number" value="${PENGATURAN.tarifStandar}"></div>
    <div class="form-group"><label class="form-label">Tarif VIP / Bulan (Rp)</label><input class="form-control" id="st-vip" type="number" value="${PENGATURAN.tarifVIP}"></div>
    <div class="form-group"><label class="form-label">Tarif Ekonomi / Bulan (Rp)</label><input class="form-control" id="st-ekonomi" type="number" value="${PENGATURAN.tarifEkonomi}"></div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
      <button class="btn btn-primary" onclick="saveSetTarif()">Simpan</button>
    </div>`);
}

function saveSetTarif() {
  PENGATURAN.tarifStandar = parseInt(el('st-standar').value) || PENGATURAN.tarifStandar;
  PENGATURAN.tarifVIP     = parseInt(el('st-vip').value)     || PENGATURAN.tarifVIP;
  PENGATURAN.tarifEkonomi = parseInt(el('st-ekonomi').value) || PENGATURAN.tarifEkonomi;
  closeModal(); renderPengaturan();
  toast('Tarif kamar disimpan.', 'success');
}

/* ============================================================
   INFO BAYAR (REKENING)
   ============================================================ */
function renderInfobayar() {
  const tbody = el('tbody-infobayar');
  if (!DATA_REKENING.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="tbl-empty"><i class="ti ti-credit-card"></i><p>Belum ada rekening. Tambahkan rekening pembayaran.</p></td></tr>`;
    return;
  }
  tbody.innerHTML = DATA_REKENING.map((r, i) => `
    <tr>
      <td>
        <div class="flex-center">
          <div style="width:30px;height:30px;background:${r.warna || '#64748B'};border-radius:6px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:8px;font-weight:700;flex-shrink:0">${r.metode.slice(0, 3).toUpperCase()}</div>
          <strong>${r.metode}</strong>
        </div>
      </td>
      <td>${r.akun}</td>
      <td><code style="background:var(--surface-1);padding:3px 8px;border-radius:4px;font-size:12px">${r.nomor}</code></td>
      <td>${statusBadge(r.status)}</td>
      <td>
        <div class="row-actions">
          <button class="btn btn-sm btn-icon-edit" onclick="editRekening(${r.id})"><i class="ti ti-edit"></i></button>
          <button class="btn btn-sm btn-icon-del"  onclick="hapusRekening(${r.id},'${r.metode}')"><i class="ti ti-trash"></i></button>
        </div>
      </td>
    </tr>`).join('');
}

function tambahRekening() {
  openModal('Tambah Rekening / E-Wallet', `
    <div class="form-group">
      <label class="form-label">Nama Bank / E-Wallet <span class="form-required">*</span></label>
      <input class="form-control" id="nr-metode" placeholder="BCA, BRI, Mandiri, GoPay, OVO, DANA, ...">
    </div>
    <div class="form-group">
      <label class="form-label">Atas Nama <span class="form-required">*</span></label>
      <input class="form-control" id="nr-akun" placeholder="Nama pemilik rekening" value="${PROFIL.nama}">
    </div>
    <div class="form-group">
      <label class="form-label">Nomor Rekening / No. HP <span class="form-required">*</span></label>
      <input class="form-control" id="nr-nomor" placeholder="Nomor rekening atau nomor HP">
    </div>
    <div class="form-group">
      <label class="form-label">Warna Brand (hex)</label>
      <input class="form-control" id="nr-warna" placeholder="#003087" value="#4F46E5">
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
      <button class="btn btn-primary" onclick="saveRekening()"><i class="ti ti-check"></i> Simpan</button>
    </div>`);
}

function saveRekening() {
  const metode = el('nr-metode').value.trim();
  const akun   = el('nr-akun').value.trim();
  const nomor  = el('nr-nomor').value.trim();
  const warna  = el('nr-warna').value.trim() || '#64748B';
  if (!metode || !nomor) { toast('Lengkapi data rekening.', 'error'); return; }
  DATA_REKENING.push({ id: _idRekening++, metode, akun, nomor, warna, status: 'Aktif' });
  closeModal(); renderInfobayar();
  toast('Rekening berhasil ditambahkan.', 'success');
}

function editRekening(id) {
  const r = DATA_REKENING.find(x => x.id === id);
  if (!r) return;
  openModal('Edit Rekening', `
    <div class="form-group"><label class="form-label">Nama Bank / E-Wallet</label><input class="form-control" id="er-metode" value="${r.metode}"></div>
    <div class="form-group"><label class="form-label">Atas Nama</label><input class="form-control" id="er-akun" value="${r.akun}"></div>
    <div class="form-group"><label class="form-label">Nomor Rekening / No. HP</label><input class="form-control" id="er-nomor" value="${r.nomor}"></div>
    <div class="form-group"><label class="form-label">Warna Brand</label><input class="form-control" id="er-warna" value="${r.warna}"></div>
    <div class="form-group"><label class="form-label">Status</label>
      <select class="form-control" id="er-status">
        <option ${r.status === 'Aktif'    ? 'selected' : ''}>Aktif</option>
        <option ${r.status === 'Nonaktif' ? 'selected' : ''}>Nonaktif</option>
      </select>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
      <button class="btn btn-primary" onclick="updateRekening(${id})"><i class="ti ti-check"></i> Simpan</button>
    </div>`);
}

function updateRekening(id) {
  const r = DATA_REKENING.find(x => x.id === id);
  if (!r) return;
  r.metode = el('er-metode').value.trim() || r.metode;
  r.akun   = el('er-akun').value.trim()   || r.akun;
  r.nomor  = el('er-nomor').value.trim()  || r.nomor;
  r.warna  = el('er-warna').value.trim()  || r.warna;
  r.status = el('er-status').value;
  closeModal(); renderInfobayar();
  toast('Rekening diperbarui.', 'success');
}

function hapusRekening(id, nama) {
  confirmModal('Hapus Rekening', `Hapus rekening <strong>${nama}</strong>?`,
    'ti-credit-card', '#DC2626', () => {
      DATA_REKENING = DATA_REKENING.filter(x => x.id !== id);
      renderInfobayar();
      toast('Rekening dihapus.', 'warning');
    });
}

/* ============================================================
   PERATURAN
   ============================================================ */
function renderPeraturan() {
  const list = el('peraturan-list');
  if (!DATA_PERATURAN.length) {
    list.innerHTML = '<div class="empty-state"><i class="ti ti-clipboard-list"></i><p>Belum ada peraturan. Tambahkan peraturan kos.</p></div>';
    return;
  }
  list.innerHTML = DATA_PERATURAN.map((r, i) => `
    <div class="flex-between" style="padding:13px 0;border-bottom:1px solid var(--border)${i === DATA_PERATURAN.length - 1 ? ';border:none' : ''}">
      <div class="flex-center" style="gap:14px;flex:1">
        <div style="min-width:30px;height:30px;background:var(--purple-bg);color:var(--purple);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;flex-shrink:0">${i + 1}</div>
        <span style="font-size:13.5px;line-height:1.6;color:var(--text-primary)">${r}</span>
      </div>
      <div class="row-actions" style="flex-shrink:0;margin-left:12px">
        <button class="btn btn-sm btn-icon-edit" onclick="editPeraturan(${i})"><i class="ti ti-edit"></i></button>
        <button class="btn btn-sm btn-icon-del"  onclick="hapusPeraturan(${i})"><i class="ti ti-trash"></i></button>
      </div>
    </div>`).join('');
}

function tambahPeraturan() {
  openModal('Tambah Peraturan Baru', `
    <div class="form-group">
      <label class="form-label">Teks Peraturan <span class="form-required">*</span></label>
      <textarea class="form-control" id="np-teks" rows="3" placeholder="Tulis peraturan baru..."></textarea>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
      <button class="btn btn-primary" onclick="savePeraturan()"><i class="ti ti-check"></i> Simpan</button>
    </div>`);
}

function savePeraturan() {
  const teks = el('np-teks').value.trim();
  if (!teks) { toast('Teks peraturan tidak boleh kosong.', 'error'); return; }
  DATA_PERATURAN.push(teks);
  closeModal(); renderPeraturan();
  toast('Peraturan baru ditambahkan.', 'success');
}

function editPeraturan(idx) {
  openModal('Edit Peraturan', `
    <div class="form-group">
      <label class="form-label">Teks Peraturan</label>
      <textarea class="form-control" id="ep-teks" rows="3">${DATA_PERATURAN[idx]}</textarea>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Batal</button>
      <button class="btn btn-primary" onclick="updatePeraturan(${idx})"><i class="ti ti-check"></i> Simpan</button>
    </div>`);
}

function updatePeraturan(idx) {
  const teks = el('ep-teks').value.trim();
  if (!teks) { toast('Peraturan tidak boleh kosong.', 'error'); return; }
  DATA_PERATURAN[idx] = teks;
  closeModal(); renderPeraturan();
  toast('Peraturan diperbarui.', 'success');
}

function hapusPeraturan(idx) {
  confirmModal('Hapus Peraturan', 'Peraturan ini akan dihapus permanen.',
    'ti-clipboard-list', '#DC2626', () => {
      DATA_PERATURAN.splice(idx, 1);
      renderPeraturan();
      toast('Peraturan dihapus.', 'warning');
    });
}

/* ============================================================
   POPULATE SELECTS
   ============================================================ */
function populateBulanSelect(elId) {
  const bulan = ['Januari','Februari','Maret','April','Mei','Juni',
                 'Juli','Agustus','September','Oktober','November','Desember'];
  const tahun = new Date().getFullYear();
  const cur   = new Date().getMonth();
  const opts  = bulan.map((b, i) => `<option value="${b} ${tahun}" ${i === cur ? 'selected' : ''}>${b} ${tahun}</option>`).join('');
  const s = el(elId);
  if (s) s.innerHTML = opts;
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Init: hide shell, show login
  el('shell').style.display    = 'none';
  el('mobile-bar').style.display = 'none';

  // Populate bulan selects
  populateBulanSelect('cash-bulan');

  // Login form: Enter key
  el('login-pass')?.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  el('login-user')?.addEventListener('keydown', e => { if (e.key === 'Enter') el('login-pass').focus(); });

  // Modal overlay click to close
  el('modal-overlay')?.addEventListener('click', e => {
    if (e.target === el('modal-overlay')) closeModal();
  });

  // Sidebar overlay
  el('sidebar-overlay')?.addEventListener('click', closeSidebar);

  // Populate forms
  populatePindahPenghuni();
  populateCashPenghuni();

  // Render static data
  renderProfil();
  renderPengaturan();

  console.log('%cKOSKU Admin v2.0 – Siap Digunakan', 'color:#4F46E5;font-weight:bold;font-size:14px');
});
