// ========== INIT ==========
document.addEventListener('DOMContentLoaded', () => {
  seedDemoData();
  setGreeting();
  setCurrentDate();
  populateYearSelect();
  initNavigation();
  initSidebar();
  initModals();
  renderAll();
});

// ========== NAVIGATION ==========
function initNavigation() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      goToPage(item.dataset.page);
      // close sidebar on mobile
      if (window.innerWidth < 768) document.getElementById('sidebar').classList.remove('open');
    });
  });
}

function goToPage(pageId) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelector(`[data-page="${pageId}"]`)?.classList.add('active');
  document.getElementById(`page-${pageId}`)?.classList.add('active');

  if (pageId === 'reports') renderReports();
  if (pageId === 'budget') renderBudget();
  if (pageId === 'transactions') renderTransactions();
}

// ========== SIDEBAR ==========
function initSidebar() {
  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
  document.getElementById('closeSidebar').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
  });
}

// ========== GREETING ==========
function setGreeting() {
  const h = new Date().getHours();
  let g = h < 12 ? 'Selamat Pagi' : h < 15 ? 'Selamat Siang' : h < 18 ? 'Selamat Sore' : 'Selamat Malam';
  document.getElementById('greetingText').textContent = g + '! 👋';
}

function setCurrentDate() {
  const d = new Date();
  document.getElementById('currentDate').textContent =
    d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

// ========== RENDER ALL ==========
function renderAll() {
  renderDashboard();
  populateFilterCategory();
  setDefaultFilterMonth();
}

// ===================================================================
// ========================= DASHBOARD ===============================
// ===================================================================
let barChartInstance = null;
let donutChartInstance = null;

function renderDashboard() {
  const txs = DB.getTransactions();
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth() + 1;
  const monthStr = `${y}-${String(m).padStart(2,'0')}`;
  const monthTxs = txs.filter(t => t.date.startsWith(monthStr));

  const totalIncome = monthTxs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = monthTxs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const net = totalIncome - totalExpense;
  const rate = totalIncome > 0 ? Math.round((net / totalIncome) * 100) : 0;

  document.getElementById('totalIncome').textContent = fmt.currency(totalIncome);
  document.getElementById('totalExpense').textContent = fmt.currency(totalExpense);
  document.getElementById('netBalance').textContent = fmt.currency(net);
  document.getElementById('savingRate').textContent = rate + '%';

  renderBarChart();
  renderDonutChart(monthTxs);
  renderRecentTransactions(txs.slice(0, 5));
}

function renderBarChart() {
  const txs = DB.getTransactions();
  const now = new Date();
  const labels = [], incomes = [], expenses = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const ms = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    const monthTxs = txs.filter(t => t.date.startsWith(ms));
    labels.push(d.toLocaleDateString('id-ID', { month: 'short' }));
    incomes.push(monthTxs.filter(t => t.type === 'income').reduce((s,t) => s+t.amount, 0));
    expenses.push(monthTxs.filter(t => t.type === 'expense').reduce((s,t) => s+t.amount, 0));
  }

  if (barChartInstance) barChartInstance.destroy();
  barChartInstance = new Chart(document.getElementById('barChart'), {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Pemasukan', data: incomes, backgroundColor: '#22c55e', borderRadius: 6 },
        { label: 'Pengeluaran', data: expenses, backgroundColor: '#ef4444', borderRadius: 6 }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'top' }, tooltip: { callbacks: { label: ctx => ' ' + fmt.currency(ctx.raw) } } },
      scales: {
        y: { ticks: { callback: v => 'Rp ' + (v/1000000).toFixed(1) + 'jt' }, grid: { color: '#f1f5f9' } },
        x: { grid: { display: false } }
      }
    }
  });
}

function renderDonutChart(monthTxs) {
  const expenses = monthTxs.filter(t => t.type === 'expense');
  const bycat = {};
  expenses.forEach(t => { bycat[t.category] = (bycat[t.category] || 0) + t.amount; });

  const labels = [], data = [], colors = [];
  const palette = ['#6c63ff','#22c55e','#ef4444','#f59e0b','#3b82f6','#ec4899','#14b8a6','#a855f7'];

  Object.entries(bycat).forEach(([cat, amt], i) => {
    const info = getAllCategoryInfo(cat);
    labels.push(info.label);
    data.push(amt);
    colors.push(palette[i % palette.length]);
  });

  if (donutChartInstance) donutChartInstance.destroy();

  if (data.length === 0) {
    document.getElementById('donutLegend').innerHTML = '<p style="color:var(--text-secondary);font-size:.85rem;text-align:center">Belum ada pengeluaran bulan ini</p>';
    return;
  }

  donutChartInstance = new Chart(document.getElementById('donutChart'), {
    type: 'doughnut',
    data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 0, hoverOffset: 6 }] },
    options: {
      responsive: true,
      cutout: '65%',
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => ' ' + fmt.currency(ctx.raw) } }
      }
    }
  });

  const legend = document.getElementById('donutLegend');
  legend.innerHTML = labels.map((l, i) =>
    `<div class="legend-item"><div class="legend-dot" style="background:${colors[i]}"></div><span>${l}</span><span style="margin-left:auto;font-weight:600">${fmt.currency(data[i])}</span></div>`
  ).join('');
}

function renderRecentTransactions(txs) {
  const el = document.getElementById('recentTransactions');
  if (!txs.length) { el.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>Belum ada transaksi</p></div>'; return; }
  el.innerHTML = txs.map(t => txItemHTML(t, false)).join('');
}

// ===================================================================
// ======================== TRANSACTIONS =============================
// ===================================================================
let editTxId = null;

function renderTransactions() {
  let txs = DB.getTransactions();
  const type = document.getElementById('filterType').value;
  const cat = document.getElementById('filterCategory').value;
  const month = document.getElementById('filterMonth').value;

  if (type !== 'all') txs = txs.filter(t => t.type === type);
  if (cat !== 'all') txs = txs.filter(t => t.category === cat);
  if (month) txs = txs.filter(t => t.date.startsWith(month));

  const list = document.getElementById('transactionsList');
  const empty = document.getElementById('noTransactions');

  if (!txs.length) {
    list.innerHTML = '';
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    list.innerHTML = txs.map(t => txItemHTML(t, true)).join('');
    list.querySelectorAll('.btn-icon.edit').forEach(btn => {
      btn.addEventListener('click', () => openEditTx(btn.dataset.id));
    });
    list.querySelectorAll('.btn-icon.delete').forEach(btn => {
      btn.addEventListener('click', () => deleteTx(btn.dataset.id));
    });
  }
}

function txItemHTML(t, withActions) {
  const info = getCategoryInfo(t.type, t.category);
  return `
  <div class="tx-item tx-${t.type}">
    <div class="tx-icon"><i class="fas ${info.icon}"></i></div>
    <div class="tx-info">
      <strong>${info.label}</strong>
      <span>${t.desc || ''} &bull; ${fmt.date(t.date)}</span>
    </div>
    <div class="tx-amount">${fmt.currency(t.amount)}</div>
    ${withActions ? `
    <div class="tx-actions">
      <button class="btn-icon edit" data-id="${t.id}" title="Edit"><i class="fas fa-pen"></i></button>
      <button class="btn-icon delete" data-id="${t.id}" title="Hapus"><i class="fas fa-trash"></i></button>
    </div>` : ''}
  </div>`;
}

function populateFilterCategory() {
  const sel = document.getElementById('filterCategory');
  const all = [...CATEGORIES.expense, ...CATEGORIES.income];
  sel.innerHTML = '<option value="all">Semua</option>' +
    all.map(c => `<option value="${c.id}">${c.label}</option>`).join('');

  ['filterType', 'filterCategory', 'filterMonth'].forEach(id => {
    document.getElementById(id).addEventListener('change', renderTransactions);
  });

  document.getElementById('btnResetFilter').addEventListener('click', () => {
    document.getElementById('filterType').value = 'all';
    document.getElementById('filterCategory').value = 'all';
    setDefaultFilterMonth();
    renderTransactions();
  });
}

function setDefaultFilterMonth() {
  const now = new Date();
  document.getElementById('filterMonth').value =
    `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
}

function deleteTx(id) {
  if (!confirm('Hapus transaksi ini?')) return;
  DB.deleteTransaction(id);
  renderTransactions();
  renderDashboard();
  showToast('Transaksi dihapus');
}

function openEditTx(id) {
  const tx = DB.getTransactions().find(t => t.id === id);
  if (!tx) return;
  editTxId = id;
  openTransactionModal(tx);
}

// ===================================================================
// ========================== BUDGET =================================
// ===================================================================
let editBudgetId = null;

function renderBudget() {
  const now = new Date();
  const monthStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
  const budgets = DB.getBudgets().filter(b => b.month === monthStr);
  const txs = DB.getTransactions().filter(t => t.type === 'expense' && t.date.startsWith(monthStr));

  const grid = document.getElementById('budgetList');
  const empty = document.getElementById('noBudget');

  if (!budgets.length) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  grid.innerHTML = budgets.map(b => {
    const spent = txs.filter(t => t.category === b.category).reduce((s,t) => s+t.amount, 0);
    const pct = b.amount > 0 ? Math.min((spent / b.amount) * 100, 100) : 0;
    const over = spent > b.amount;
    const warn = !over && pct >= 80;
    const info = getAllCategoryInfo(b.category);

    let cls = over ? 'progress-over' : warn ? 'progress-warn' : 'progress-ok';
    let statusCls = over ? 'status-over' : warn ? 'status-warn' : 'status-ok';
    let statusText = over ? `Melebihi ${fmt.currency(spent - b.amount)}` : `Sisa ${fmt.currency(b.amount - spent)}`;

    return `
    <div class="budget-card">
      <div class="budget-card-header">
        <div class="budget-cat">
          <div class="cat-icon ${info.cls}"><i class="fas ${info.icon}"></i></div>
          <span>${info.label}</span>
        </div>
        <div class="budget-actions">
          <button class="btn-icon delete" data-id="${b.id}" title="Hapus anggaran"><i class="fas fa-trash"></i></button>
        </div>
      </div>
      <div class="budget-amounts">
        <span>Terpakai: <strong>${fmt.currency(spent)}</strong></span>
        <span>Anggaran: <strong>${fmt.currency(b.amount)}</strong></span>
      </div>
      <div class="progress-bar"><div class="progress-fill ${cls}" style="width:${pct}%"></div></div>
      <div class="budget-status ${statusCls}">${statusText}</div>
    </div>`;
  }).join('');

  grid.querySelectorAll('.btn-icon.delete').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('Hapus anggaran ini?')) return;
      DB.deleteBudget(btn.dataset.id);
      renderBudget();
      showToast('Anggaran dihapus');
    });
  });
}

// ===================================================================
// ========================== REPORTS ================================
// ===================================================================
let reportLineInstance = null;
let reportPieInstance = null;

function populateYearSelect() {
  const sel = document.getElementById('reportYear');
  const now = new Date().getFullYear();
  for (let y = now; y >= now - 4; y--) {
    const opt = document.createElement('option');
    opt.value = y; opt.textContent = y;
    sel.appendChild(opt);
  }
  ['reportYear','reportMonth'].forEach(id => {
    document.getElementById(id).addEventListener('change', renderReports);
  });
}

function renderReports() {
  const year = +document.getElementById('reportYear').value;
  const month = document.getElementById('reportMonth').value;
  let txs = DB.getTransactions().filter(t => t.date.startsWith(year));
  if (month !== 'all') txs = txs.filter(t => t.date.startsWith(`${year}-${String(month).padStart(2,'0')}`));

  const totalIncome = txs.filter(t => t.type === 'income').reduce((s,t) => s+t.amount, 0);
  const totalExpense = txs.filter(t => t.type === 'expense').reduce((s,t) => s+t.amount, 0);
  document.getElementById('rptIncome').textContent = fmt.currency(totalIncome);
  document.getElementById('rptExpense').textContent = fmt.currency(totalExpense);
  document.getElementById('rptBalance').textContent = fmt.currency(totalIncome - totalExpense);

  renderReportLineChart(year);
  renderReportPieChart(txs.filter(t => t.type === 'expense'));
  renderCategoryBreakdown(txs.filter(t => t.type === 'expense'));
}

function renderReportLineChart(year) {
  const txs = DB.getTransactions().filter(t => t.date.startsWith(year));
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];
  const incomes = Array(12).fill(0);
  const expenses = Array(12).fill(0);

  txs.forEach(t => {
    const m = new Date(t.date+'T00:00:00').getMonth();
    if (t.type === 'income') incomes[m] += t.amount;
    else expenses[m] += t.amount;
  });

  if (reportLineInstance) reportLineInstance.destroy();
  reportLineInstance = new Chart(document.getElementById('reportLineChart'), {
    type: 'line',
    data: {
      labels: months,
      datasets: [
        { label: 'Pemasukan', data: incomes, borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.1)', fill: true, tension: 0.4, pointRadius: 4 },
        { label: 'Pengeluaran', data: expenses, borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)', fill: true, tension: 0.4, pointRadius: 4 }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'top' }, tooltip: { callbacks: { label: ctx => ' ' + fmt.currency(ctx.raw) } } },
      scales: {
        y: { ticks: { callback: v => 'Rp ' + (v/1000000).toFixed(1) + 'jt' }, grid: { color: '#f1f5f9' } },
        x: { grid: { display: false } }
      }
    }
  });
}

function renderReportPieChart(expenses) {
  const bycat = {};
  expenses.forEach(t => { bycat[t.category] = (bycat[t.category] || 0) + t.amount; });
  const palette = ['#6c63ff','#22c55e','#ef4444','#f59e0b','#3b82f6','#ec4899','#14b8a6','#a855f7'];
  const labels = [], data = [], colors = [];
  Object.entries(bycat).forEach(([cat, amt], i) => {
    labels.push(getAllCategoryInfo(cat).label);
    data.push(amt);
    colors.push(palette[i % palette.length]);
  });

  if (reportPieInstance) reportPieInstance.destroy();
  if (!data.length) { document.getElementById('reportPieChart').getContext('2d').clearRect(0,0,999,999); return; }
  reportPieInstance = new Chart(document.getElementById('reportPieChart'), {
    type: 'pie',
    data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 0 }] },
    options: {
      responsive: true,
      plugins: { legend: { position: 'right', labels: { boxWidth: 12 } }, tooltip: { callbacks: { label: ctx => ' ' + fmt.currency(ctx.raw) } } }
    }
  });
}

function renderCategoryBreakdown(expenses) {
  const bycat = {};
  expenses.forEach(t => {
    if (!bycat[t.category]) bycat[t.category] = { total: 0, count: 0 };
    bycat[t.category].total += t.amount;
    bycat[t.category].count++;
  });

  const sorted = Object.entries(bycat).sort((a,b) => b[1].total - a[1].total);
  const el = document.getElementById('categoryBreakdown');
  if (!sorted.length) { el.innerHTML = '<p style="color:var(--text-secondary);padding:20px;text-align:center">Tidak ada data</p>'; return; }

  const palette = ['#6c63ff','#22c55e','#ef4444','#f59e0b','#3b82f6','#ec4899','#14b8a6','#a855f7'];
  el.innerHTML = sorted.map(([cat, val], i) => {
    const info = getAllCategoryInfo(cat);
    return `
    <div class="cat-row">
      <div class="legend-dot" style="background:${palette[i%palette.length]};width:12px;height:12px;border-radius:50%"></div>
      <span class="cat-name">${info.label}</span>
      <span class="cat-count">${val.count} transaksi</span>
      <span class="cat-amount" style="color:var(--expense)">${fmt.currency(val.total)}</span>
    </div>`;
  }).join('');
}

// ===================================================================
// ========================== MODALS =================================
// ===================================================================
function initModals() {
  // ---- Transaction Modal ----
  document.getElementById('btnAddTransaction').addEventListener('click', () => openTransactionModal());
  document.getElementById('closeModalTransaction').addEventListener('click', closeTransactionModal);
  document.getElementById('cancelTransaction').addEventListener('click', closeTransactionModal);
  document.getElementById('modalTransaction').addEventListener('click', e => { if (e.target === e.currentTarget) closeTransactionModal(); });

  document.querySelectorAll('.type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('txType').value = btn.dataset.type;
      populateCategorySelect('txCategory', btn.dataset.type);
    });
  });

  document.getElementById('transactionForm').addEventListener('submit', handleTransactionSubmit);

  // ---- Budget Modal ----
  document.getElementById('btnAddBudget').addEventListener('click', openBudgetModal);
  document.getElementById('closeModalBudget').addEventListener('click', closeBudgetModal);
  document.getElementById('cancelBudget').addEventListener('click', closeBudgetModal);
  document.getElementById('modalBudget').addEventListener('click', e => { if (e.target === e.currentTarget) closeBudgetModal(); });
  document.getElementById('budgetForm').addEventListener('submit', handleBudgetSubmit);
}

function openTransactionModal(tx = null) {
  editTxId = tx ? tx.id : null;
  document.getElementById('modalTransactionTitle').textContent = tx ? 'Edit Transaksi' : 'Tambah Transaksi';

  const type = tx ? tx.type : 'income';
  document.querySelectorAll('.type-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === type);
  });
  document.getElementById('txType').value = type;
  populateCategorySelect('txCategory', type);

  if (tx) {
    document.getElementById('txAmount').value = tx.amount;
    document.getElementById('txDate').value = tx.date;
    document.getElementById('txDesc').value = tx.desc || '';
    document.getElementById('txCategory').value = tx.category;
  } else {
    document.getElementById('transactionForm').reset();
    document.getElementById('txType').value = 'income';
    document.getElementById('txDate').value = new Date().toISOString().split('T')[0];
  }

  document.getElementById('modalTransaction').classList.add('active');
}

function closeTransactionModal() {
  document.getElementById('modalTransaction').classList.remove('active');
  editTxId = null;
}

function handleTransactionSubmit(e) {
  e.preventDefault();
  const tx = {
    type: document.getElementById('txType').value,
    amount: +document.getElementById('txAmount').value,
    date: document.getElementById('txDate').value,
    category: document.getElementById('txCategory').value,
    desc: document.getElementById('txDesc').value.trim()
  };

  if (!tx.amount || !tx.date || !tx.category) { showToast('Lengkapi semua field wajib', true); return; }

  if (editTxId) {
    DB.updateTransaction(editTxId, tx);
    showToast('Transaksi diperbarui ✓');
  } else {
    DB.addTransaction(tx);
    showToast('Transaksi ditambahkan ✓');
  }

  closeTransactionModal();
  renderDashboard();
  renderTransactions();
}

function populateCategorySelect(selId, type) {
  const sel = document.getElementById(selId);
  sel.innerHTML = CATEGORIES[type].map(c => `<option value="${c.id}">${c.label}</option>`).join('');
}

function openBudgetModal() {
  document.getElementById('budgetForm').reset();
  populateCategorySelect('bdCategory', 'expense');
  const now = new Date();
  document.getElementById('bdMonth').value = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
  document.getElementById('modalBudget').classList.add('active');
}

function closeBudgetModal() {
  document.getElementById('modalBudget').classList.remove('active');
}

function handleBudgetSubmit(e) {
  e.preventDefault();
  const b = {
    category: document.getElementById('bdCategory').value,
    amount: +document.getElementById('bdAmount').value,
    month: document.getElementById('bdMonth').value
  };
  if (!b.amount || !b.month) { showToast('Lengkapi semua field', true); return; }
  DB.addBudget(b);
  showToast('Anggaran disimpan ✓');
  closeBudgetModal();
  renderBudget();
}

// ===================================================================
// ========================== TOAST ==================================
// ===================================================================
let toastTimeout;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => t.classList.remove('show'), 2800);
}
