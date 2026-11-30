// ===== GLOBAL UTILITIES =====

// Toast notification
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 50);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3200);
}

// Modal open/close
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('open');
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('open');
}
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});

// Tab switcher
function switchTab(tabGroup, tabId) {
  document.querySelectorAll(`[data-tab-group="${tabGroup}"] .tab-btn`).forEach(b => b.classList.remove('active'));
  document.querySelectorAll(`[data-tab-group="${tabGroup}"] .tab-panel`).forEach(p => p.classList.remove('active'));
  document.querySelector(`[data-tab-group="${tabGroup}"] [data-tab="${tabId}"]`).classList.add('active');
  document.getElementById(tabId).classList.add('active');
}

// LocalStorage helpers
const storage = {
  get: (key, def = null) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch { return def; } },
  set: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} },
  remove: (key) => { try { localStorage.removeItem(key); } catch {} }
};

// ===== API CLIENT (AUTO-SYNC WITH BACKEND DB) =====
const api = {
  isOnline: () => typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http'),
  getToken: () => storage.get('siaplulus_token'),
  setToken: (t) => storage.set('siaplulus_token', t),
  clearToken: () => storage.remove('siaplulus_token'),
  async request(method, path, body = null) {
    const headers = { 'Content-Type': 'application/json' };
    const token = api.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const opts = { method, headers };
    if (body !== null) opts.body = JSON.stringify(body);
    const res = await fetch(path, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return data;
  },
  get: (path) => api.request('GET', path),
  post: (path, body) => api.request('POST', path, body),
  put: (path, body) => api.request('PUT', path, body),
  del: (path) => api.request('DELETE', path)
};

// Auth simulation + Backend sync
const auth = {
  getUser: () => {
    const u = storage.get('siaplulus_user') || storage.get('current_user');
    if (!u) return null;
    if (!api.isOnline()) {
      const users = storage.get('siaplulus_users');
      if (Array.isArray(users)) {
        const fresh = users.find(x => x.id === u.id || (x.email && u.email && x.email.toLowerCase() === u.email.toLowerCase()));
        if (fresh) {
          if (!fresh.active) return null;
          if (fresh.plan !== u.plan || fresh.expiry !== u.expiry || fresh.name !== u.name) {
            storage.set('siaplulus_user', fresh);
            storage.set('current_user', fresh);
          }
          return fresh;
        }
      }
    }
    return u;
  },
  syncFromServer: async () => {
    if (!api.isOnline() || !api.getToken()) return null;
    try {
      const data = await api.get('/api/auth/me');
      if (data && data.user) {
        auth.setUser(data.user);
        return data.user;
      }
    } catch (e) {
      if (e.status === 401 || e.status === 403) {
        storage.remove('siaplulus_user');
        storage.remove('current_user');
        api.clearToken();
      }
    }
    return null;
  },
  setUser: (u) => { storage.set('siaplulus_user', u); storage.set('current_user', u); },
  logout: () => {
    storage.remove('siaplulus_user');
    storage.remove('current_user');
    api.clearToken();
    const path = window.location.pathname.replace(/\\/g, '/');
    if (path.includes('/pages/admin/')) {
      window.location.href = 'login.html';
    } else if (path.includes('/pages/')) {
      window.location.href = '../index.html';
    } else {
      window.location.href = 'index.html';
    }
  },
  isAdmin: () => { const u = auth.getUser(); return u && (u.role === 'admin' || (u.email && u.email.toLowerCase() === 'awal06@gmail.com')); },
  isLoggedIn: () => !!auth.getUser(),
  requireAuth: () => {
    if (!auth.isLoggedIn()) {
      const path = window.location.pathname.replace(/\\/g, '/');
      if (path.includes('/pages/admin/')) {
        window.location.href = '../login.html';
      } else if (path.includes('/pages/')) {
        window.location.href = 'login.html';
      } else {
        window.location.href = 'pages/login.html';
      }
      return false;
    }
    return true;
  },
  requireAdmin: () => {
    if (!auth.isAdmin()) {
      const path = window.location.pathname.replace(/\\/g, '/');
      if (path.includes('/pages/admin/')) {
        window.location.href = 'login.html';
      } else if (path.includes('/pages/')) {
        window.location.href = 'admin/login.html';
      } else {
        window.location.href = 'pages/admin/login.html';
      }
      return false;
    }
    return true;
  }
};

// Format number
function formatNum(n) { return n.toLocaleString('id-ID'); }

// Format time (seconds → MM:SS)
function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

// Sidebar mobile toggle
function initSidebarToggle() {
  const toggle = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (!toggle || !sidebar) return;
  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.style.display = sidebar.classList.contains('open') ? 'block' : 'none';
  });
  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.style.display = 'none';
    });
  }
}

document.addEventListener('DOMContentLoaded', initSidebarToggle);

// ===== SAMPLE DATA =====
const SAMPLE_USERS = [
  { id: 1, name: 'Admin Awal', email: 'awal06@gmail.com', password: 'Awalweb123', role: 'admin', plan: 'premium', active: true, joinDate: '2024-01-01' },
  { id: 2, name: 'Budi Santoso', email: 'budi@email.com', password: 'user123', role: 'user', plan: 'pro', active: true, joinDate: '2024-03-15', expiry: '2025-03-15' },
  { id: 3, name: 'Siti Rahma', email: 'siti@email.com', password: 'user123', role: 'user', plan: 'free', active: true, joinDate: '2024-04-01' },
];

// Init & sync admin credentials in storage
const existingUsers = storage.get('siaplulus_users');
if (!existingUsers) {
  storage.set('siaplulus_users', SAMPLE_USERS);
} else {
  let updated = false;
  const synced = existingUsers.map(u => {
    if (u.id === 1 || u.role === 'admin') {
      if (u.email !== 'awal06@gmail.com' || u.password !== 'Awalweb123') {
        updated = true;
        return { ...u, email: 'awal06@gmail.com', password: 'Awalweb123', role: 'admin', active: true };
      }
    }
    return u;
  });
  if (updated) storage.set('siaplulus_users', synced);
}

function getUsers() { return storage.get('siaplulus_users', SAMPLE_USERS); }
function saveUsers(users) { storage.set('siaplulus_users', users); }

// Try out data structure
const TRY_OUT_CATEGORIES = {
  tiu: {
    label: 'TIU – Tes Intelegensia Umum',
    color: '#2563EB',
    passing: 80,
    subtypes: [
      { id: 'tiu_deret', label: 'Deret Angka & Huruf', soal: 10, waktu: 10 },
      { id: 'tiu_suku', label: 'Suku ke-n', soal: 10, waktu: 10 },
      { id: 'tiu_analogi_kotak', label: 'Analogi Angka Kotak', soal: 10, waktu: 10 },
      { id: 'tiu_analogi_angka', label: 'Analogi Angka', soal: 10, waktu: 8 },
      { id: 'tiu_hitung_cepat', label: 'Hitung Cepat', soal: 10, waktu: 8 },
      { id: 'tiu_numerik', label: 'Hitungan Numerik', soal: 10, waktu: 10 },
      { id: 'tiu_pecahan', label: 'Pecahan & Desimal', soal: 10, waktu: 8 },
      { id: 'tiu_cerita', label: 'Soal Cerita Matematika', soal: 10, waktu: 12 },
      { id: 'tiu_xy', label: 'Hubungan X dan Y', soal: 10, waktu: 10 },
      { id: 'tiu_bangun', label: 'Bangun Ruang & Datar', soal: 10, waktu: 10 },
      { id: 'tiu_peluang', label: 'Peluang & Statistik', soal: 10, waktu: 10 },
      { id: 'tiu_perbandingan', label: 'Perbandingan', soal: 10, waktu: 8 },
      { id: 'tiu_kecukupan', label: 'Kecukupan Data', soal: 10, waktu: 12 },
      { id: 'tiu_argumen', label: 'Argumen', soal: 10, waktu: 10 },
      { id: 'tiu_silogisme', label: 'Silogisme', soal: 10, waktu: 10 },
      { id: 'tiu_analisis', label: 'Analisis Pernyataan', soal: 10, waktu: 10 },
      { id: 'tiu_penalaran', label: 'Penalaran Analitis', soal: 10, waktu: 12 },
      { id: 'tiu_optimasi', label: 'Optimasi Biaya & Laba', soal: 10, waktu: 10 },
      { id: 'tiu_analogi_verbal', label: 'Analogi Verbal', soal: 10, waktu: 8 },
      { id: 'tiu_figural', label: 'Figural', soal: 10, waktu: 10 },
    ]
  },
  twk: {
    label: 'TWK – Tes Wawasan Kebangsaan',
    color: '#10B981',
    passing: 65,
    subtypes: [
      { id: 'twk_nasionalisme', label: 'Nasionalisme', soal: 15, waktu: 15 },
      { id: 'twk_integritas', label: 'Integritas', soal: 10, waktu: 10 },
      { id: 'twk_bela_negara', label: 'Bela Negara', soal: 10, waktu: 10 },
      { id: 'twk_pilar', label: 'Pilar Kebangsaan', soal: 15, waktu: 15 },
      { id: 'twk_pancasila', label: 'Pancasila', soal: 15, waktu: 15 },
      { id: 'twk_uud', label: 'UUD 1945', soal: 15, waktu: 15 },
      { id: 'twk_bahasa', label: 'Bahasa Indonesia', soal: 10, waktu: 10 },
      { id: 'twk_sejarah', label: 'Sejarah Indonesia', soal: 10, waktu: 10 },
    ]
  },
  tkp: {
    label: 'TKP – Tes Karakteristik Pribadi',
    color: '#F59E0B',
    passing: 166,
    subtypes: [
      { id: 'tkp_pelayanan', label: 'Pelayanan Publik', soal: 15, waktu: 20 },
      { id: 'tkp_sosial', label: 'Sosial Budaya', soal: 10, waktu: 15 },
      { id: 'tkp_teknologi', label: 'Teknologi Informasi', soal: 10, waktu: 12 },
      { id: 'tkp_profesional', label: 'Profesionalisme', soal: 15, waktu: 20 },
      { id: 'tkp_anti_radikalisme', label: 'Anti-Radikalisme', soal: 10, waktu: 12 },
      { id: 'tkp_jejaring', label: 'Jejaring Kerja', soal: 10, waktu: 12 },
    ]
  }
};

window.TRY_OUT_CATEGORIES = TRY_OUT_CATEGORIES;
window.api = api;
window.storage = storage;
window.auth = auth;
window.showToast = showToast;
window.openModal = openModal;
window.closeModal = closeModal;
window.getUsers = getUsers;
window.saveUsers = saveUsers;
window.formatNum = formatNum;
window.formatTime = formatTime;
window.switchTab = switchTab;
