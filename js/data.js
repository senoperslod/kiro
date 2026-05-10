// ========== KATEGORI ==========
const CATEGORIES = {
  expense: [
    { id: 'makanan',    label: 'Makanan & Minuman', icon: 'fa-utensils',         cls: 'cat-makanan' },
    { id: 'transport',  label: 'Transportasi',       icon: 'fa-car',              cls: 'cat-transport' },
    { id: 'kesehatan',  label: 'Kesehatan',           icon: 'fa-heartbeat',        cls: 'cat-kesehatan' },
    { id: 'hiburan',    label: 'Hiburan',             icon: 'fa-gamepad',          cls: 'cat-hiburan' },
    { id: 'belanja',    label: 'Belanja',             icon: 'fa-shopping-bag',     cls: 'cat-belanja' },
    { id: 'tagihan',    label: 'Tagihan & Utilitas',  icon: 'fa-file-invoice',     cls: 'cat-tagihan' },
    { id: 'pendidikan', label: 'Pendidikan',          icon: 'fa-graduation-cap',   cls: 'cat-pendidikan' },
    { id: 'lainnya',    label: 'Lainnya',             icon: 'fa-ellipsis-h',       cls: 'cat-lainnya' },
  ],
  income: [
    { id: 'gaji',       label: 'Gaji',               icon: 'fa-money-bill-wave',  cls: 'cat-gaji' },
    { id: 'bisnis',     label: 'Bisnis / Freelance',  icon: 'fa-briefcase',        cls: 'cat-bisnis' },
    { id: 'investasi',  label: 'Investasi',           icon: 'fa-chart-line',       cls: 'cat-investasi' },
    { id: 'lainnya',    label: 'Lainnya',             icon: 'fa-ellipsis-h',       cls: 'cat-lainnya' },
  ]
};

// ========== STORAGE HELPERS ==========
const Storage = {
  get(key, def = []) {
    try { return JSON.parse(localStorage.getItem(key)) ?? def; }
    catch { return def; }
  },
  set(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
};

// ========== DATA ACCESS ==========
const DB = {
  // Transactions
  getTransactions() { return Storage.get('fk_transactions'); },
  saveTransactions(data) { Storage.set('fk_transactions', data); },

  addTransaction(tx) {
    const list = this.getTransactions();
    tx.id = Date.now().toString();
    list.unshift(tx);
    this.saveTransactions(list);
    return tx;
  },

  updateTransaction(id, updated) {
    const list = this.getTransactions().map(t => t.id === id ? { ...t, ...updated } : t);
    this.saveTransactions(list);
  },

  deleteTransaction(id) {
    this.saveTransactions(this.getTransactions().filter(t => t.id !== id));
  },

  // Budgets
  getBudgets() { return Storage.get('fk_budgets'); },
  saveBudgets(data) { Storage.set('fk_budgets', data); },

  addBudget(b) {
    const list = this.getBudgets();
    const exists = list.find(x => x.category === b.category && x.month === b.month);
    if (exists) { exists.amount = b.amount; this.saveBudgets(list); return exists; }
    b.id = Date.now().toString();
    list.push(b);
    this.saveBudgets(list);
    return b;
  },

  deleteBudget(id) {
    this.saveBudgets(this.getBudgets().filter(b => b.id !== id));
  }
};

// ========== FORMATTERS ==========
const fmt = {
  currency(n) {
    return 'Rp ' + Math.abs(n).toLocaleString('id-ID');
  },
  date(str) {
    const d = new Date(str + 'T00:00:00');
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  },
  month(str) { // "2024-01" -> "Januari 2024"
    const [y, m] = str.split('-');
    const months = ['','Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    return `${months[+m]} ${y}`;
  }
};

// ========== CATEGORY HELPER ==========
function getCategoryInfo(type, id) {
  const list = CATEGORIES[type] || [...CATEGORIES.expense, ...CATEGORIES.income];
  return list.find(c => c.id === id) || { id, label: id, icon: 'fa-tag', cls: 'cat-lainnya' };
}

function getAllCategoryInfo(id) {
  const all = [...CATEGORIES.expense, ...CATEGORIES.income];
  return all.find(c => c.id === id) || { id, label: id, icon: 'fa-tag', cls: 'cat-lainnya' };
}

// ========== SEED DEMO DATA ==========
function seedDemoData() {
  if (DB.getTransactions().length > 0) return;

  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const pad = n => String(n).padStart(2, '0');

  const txs = [
    { type: 'income',  amount: 8000000, category: 'gaji',       date: `${y}-${pad(m)}-01`, desc: 'Gaji bulanan' },
    { type: 'income',  amount: 1500000, category: 'bisnis',      date: `${y}-${pad(m)}-05`, desc: 'Freelance desain' },
    { type: 'expense', amount: 650000,  category: 'makanan',     date: `${y}-${pad(m)}-06`, desc: 'Belanja mingguan' },
    { type: 'expense', amount: 350000,  category: 'transport',   date: `${y}-${pad(m)}-07`, desc: 'Bensin & parkir' },
    { type: 'expense', amount: 200000,  category: 'hiburan',     date: `${y}-${pad(m)}-08`, desc: 'Netflix & Spotify' },
    { type: 'expense', amount: 450000,  category: 'tagihan',     date: `${y}-${pad(m)}-10`, desc: 'Listrik & internet' },
    { type: 'expense', amount: 180000,  category: 'kesehatan',   date: `${y}-${pad(m)}-12`, desc: 'Vitamin & obat' },
    { type: 'expense', amount: 500000,  category: 'belanja',     date: `${y}-${pad(m)}-14`, desc: 'Pakaian' },
    { type: 'income',  amount: 500000,  category: 'investasi',   date: `${y}-${pad(m)}-15`, desc: 'Dividen saham' },
    { type: 'expense', amount: 300000,  category: 'pendidikan',  date: `${y}-${pad(m)}-16`, desc: 'Kursus online' },
    { type: 'expense', amount: 420000,  category: 'makanan',     date: `${y}-${pad(m)}-18`, desc: 'Makan siang kantor' },
    { type: 'expense', amount: 150000,  category: 'transport',   date: `${y}-${pad(m)}-20`, desc: 'Grab & GoJek' },
  ];

  txs.forEach(t => DB.addTransaction(t));

  // Budget
  const budgets = [
    { category: 'makanan',   amount: 1200000, month: `${y}-${pad(m)}` },
    { category: 'transport', amount: 600000,  month: `${y}-${pad(m)}` },
    { category: 'hiburan',   amount: 300000,  month: `${y}-${pad(m)}` },
    { category: 'tagihan',   amount: 500000,  month: `${y}-${pad(m)}` },
  ];

  budgets.forEach(b => DB.addBudget(b));
}
