// CoreFlow ERP — Stateful Client Engine (GitHub Pages Ready)

const KEYS = {
  inventory: 'cf_inventory_v1',
  orders: 'cf_orders_v1',
  employees: 'cf_employees_v1',
  invoices: 'cf_invoices_v1',
  theme: 'cf_theme_v1'
};

const DEFAULT_INVENTORY = [
  { sku: 'CF-101', name: 'ProBook 14" Business Laptop', category: 'Hardware', price: 890, stock: 18 },
  { sku: 'CF-102', name: 'Ergonomic Mesh Office Chair', category: 'Office', price: 245, stock: 6 },
  { sku: 'CF-103', name: 'USB-C 10-in-1 Docking Station', category: 'Accessories', price: 79, stock: 42 },
  { sku: 'CF-104', name: 'Enterprise Wi-Fi 6 Router', category: 'Networking', price: 165, stock: 4 },
  { sku: 'CF-105', name: '27" 4K IPS Monitor', category: 'Hardware', price: 380, stock: 14 },
  { sku: 'CF-106', name: 'Wireless Mechanical Keyboard', category: 'Accessories', price: 110, stock: 0 }
];

const DEFAULT_ORDERS = [
  { id: 'ORD-301', customer: 'Dhaka Cloud Systems', sku: 'CF-101', product: 'ProBook 14" Business Laptop', qty: 4, total: 3560, date: '2026-12-18', status: 'Delivered' },
  { id: 'ORD-302', customer: 'Apex Logistics BD', sku: 'CF-103', product: 'USB-C 10-in-1 Docking Station', qty: 10, total: 790, date: '2026-12-19', status: 'Shipped' },
  { id: 'ORD-303', customer: 'Metro FinTech Ltd.', sku: 'CF-105', product: '27" 4K IPS Monitor', qty: 3, total: 1140, date: '2026-12-20', status: 'Processing' }
];

const DEFAULT_EMPLOYEES = [
  { id: 'EMP-01', name: 'Shaptak Saha', role: 'Lead Backend Engineer', dept: 'Engineering', salary: 2400, status: 'Active' },
  { id: 'EMP-02', name: 'Nadia Rahman', role: 'Operations Manager', dept: 'Operations', salary: 2100, status: 'Active' },
  { id: 'EMP-03', name: 'Tariqul Islam', role: 'Account Executive', dept: 'Sales', salary: 1750, status: 'Active' },
  { id: 'EMP-04', name: 'Farhana Karim', role: 'Financial Analyst', dept: 'Finance', salary: 1950, status: 'On Leave' }
];

const DEFAULT_INVOICES = [
  { id: 'INV-901', orderId: 'ORD-301', client: 'Dhaka Cloud Systems', amount: 3560, status: 'Paid' },
  { id: 'INV-902', orderId: 'ORD-302', client: 'Apex Logistics BD', amount: 790, status: 'Paid' },
  { id: 'INV-903', orderId: 'ORD-303', client: 'Metro FinTech Ltd.', amount: 1140, status: 'Unpaid' }
];

const load = (k, fb) => {
  try { return JSON.parse(localStorage.getItem(k)) || structuredClone(fb); }
  catch { return structuredClone(fb); }
};
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let inventory = load(KEYS.inventory, DEFAULT_INVENTORY);
let orders = load(KEYS.orders, DEFAULT_ORDERS);
let employees = load(KEYS.employees, DEFAULT_EMPLOYEES);
let invoices = load(KEYS.invoices, DEFAULT_INVOICES);
let currentView = 'dashboard';

const VIEW_TITLES = {
  dashboard: 'Executive Dashboard',
  inventory: 'Inventory & Warehouse',
  orders: 'Sales & Order Management',
  hr: 'HR & Team Directory',
  finance: 'Finance & Invoices'
};

// Navigation
window.switchView = (view) => {
  currentView = view;
  document.getElementById('pageTitle').textContent = VIEW_TITLES[view];
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.view === view));
  document.querySelectorAll('.view').forEach(sec => sec.classList.toggle('hidden', sec.id !== `view-${view}`));
  document.getElementById('sidebar').classList.remove('open');
  renderAll();
};

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

document.getElementById('menuBtn').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

// Theme Toggle
const themeBtn = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem(KEYS.theme) || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
themeBtn.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

themeBtn.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(KEYS.theme, next);
  themeBtn.textContent = next === 'dark' ? '☀️' : '🌙';
});

// Modals
window.openModal = (id) => {
  if (id === 'modalAddOrder') populateOrderProducts();
  document.getElementById(id).classList.remove('hidden');
};
window.closeModal = (id) => document.getElementById(id).classList.add('hidden');

function fmtMoney(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function stockBadge(stock) {
  if (stock === 0) return '<span class="badge badge-danger">Out of Stock</span>';
  if (stock <= 8) return '<span class="badge badge-warning">Low Stock</span>';
  return '<span class="badge badge-success">In Stock</span>';
}

function orderBadge(status) {
  const map = { Delivered: 'badge-success', Shipped: 'badge-info', Processing: 'badge-warning', Pending: 'badge-danger' };
  return `<span class="badge ${map[status] || 'badge-info'}">${status}</span>`;
}

// Render Dashboard
function renderDashboard() {
  const totalRevenue = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.amount, 0);
  const lowStockItems = inventory.filter(i => i.stock <= 8);
  const activeOrders = orders.filter(o => o.status !== 'Delivered').length;
  const monthlyPayroll = employees.reduce((s, e) => s + e.salary, 0);

  document.getElementById('lowStockBadge').textContent = lowStockItems.length;

  document.getElementById('kpiGrid').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Collected Revenue</div>
      <div class="kpi-value">${fmtMoney(totalRevenue)}</div>
      <div class="kpi-sub">From ${invoices.filter(i => i.status === 'Paid').length} paid invoices</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Active Orders</div>
      <div class="kpi-value">${activeOrders}</div>
      <div class="kpi-sub">${orders.length} total orders recorded</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Low / Out of Stock</div>
      <div class="kpi-value">${lowStockItems.length}</div>
      <div class="kpi-sub">Across ${inventory.length} tracked SKUs</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Monthly Payroll</div>
      <div class="kpi-value">${fmtMoney(monthlyPayroll)}</div>
      <div class="kpi-sub">${employees.length} team members</div>
    </div>
  `;

  document.getElementById('dashRecentOrders').innerHTML = orders.slice(0, 5).map(o => `
    <tr>
      <td class="mono">${o.id}</td>
      <td>${o.customer}</td>
      <td><strong>${fmtMoney(o.total)}</strong></td>
      <td>${orderBadge(o.status)}</td>
    </tr>
  `).join('');

  const lowStockEl = document.getElementById('dashLowStock');
  lowStockEl.innerHTML = lowStockItems.length
    ? lowStockItems.map(item => `
        <div class="alert-row">
          <div>
            <strong>${item.name}</strong>
            <div class="kpi-sub mono">${item.sku} · ${item.stock} units left</div>
          </div>
          <button class="btn-sm" onclick="adjustStock('${item.sku}', 10)">+10 Restock</button>
        </div>
      `).join('')
    : '<p class="kpi-sub">All inventory levels are healthy.</p>';
}

// Render Inventory
function renderInventory() {
  const q = document.getElementById('globalSearch').value.trim().toLowerCase();
  const cat = document.getElementById('invCategoryFilter').value;

  const list = inventory.filter(i => {
    const matchCat = cat === 'all' || i.category === cat;
    const matchQ = !q || i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  document.getElementById('inventoryTableBody').innerHTML = list.map(i => `
    <tr>
      <td class="mono">${i.sku}</td>
      <td><strong>${i.name}</strong></td>
      <td>${i.category}</td>
      <td>${fmtMoney(i.price)}</td>
      <td class="mono"><strong>${i.stock}</strong></td>
      <td>${stockBadge(i.stock)}</td>
      <td>
        <button class="btn-sm" onclick="adjustStock('${i.sku}', -1)">−1</button>
        <button class="btn-sm" onclick="adjustStock('${i.sku}', 5)">+5</button>
      </td>
    </tr>
  `).join('');
}

window.adjustStock = (sku, delta) => {
  const item = inventory.find(i => i.sku === sku);
  if (!item) return;
  item.stock = Math.max(0, item.stock + delta);
  save(KEYS.inventory, inventory);
  renderAll();
};

// Render Orders
function renderOrders() {
  const q = document.getElementById('globalSearch').value.trim().toLowerCase();
  const status = document.getElementById('orderStatusFilter').value;

  const list = orders.filter(o => {
    const matchStatus = status === 'all' || o.status === status;
    const matchQ = !q || o.customer.toLowerCase().includes(q) || o.id.toLowerCase().includes(q) || o.product.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  document.getElementById('ordersTableBody').innerHTML = list.map(o => `
    <tr>
      <td class="mono">${o.id}</td>
      <td><strong>${o.customer}</strong></td>
      <td>${o.product}</td>
      <td class="mono">${o.qty}</td>
      <td><strong>${fmtMoney(o.total)}</strong></td>
      <td class="mono">${o.date}</td>
      <td>
        <select class="select-input" style="padding:0.25rem 0.5rem;font-size:0.8rem;" onchange="updateOrderStatus('${o.id}', this.value)">
          ${['Pending', 'Processing', 'Shipped', 'Delivered'].map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </td>
    </tr>
  `).join('');
}

window.updateOrderStatus = (id, nextStatus) => {
  const order = orders.find(o => o.id === id);
  if (order) {
    order.status = nextStatus;
    save(KEYS.orders, orders);
    renderAll();
  }
};

// Render HR
function renderHR() {
  const q = document.getElementById('globalSearch').value.trim().toLowerCase();
  const dept = document.getElementById('hrDeptFilter').value;

  const list = employees.filter(e => {
    const matchDept = dept === 'all' || e.dept === dept;
    const matchQ = !q || e.name.toLowerCase().includes(q) || e.role.toLowerCase().includes(q);
    return matchDept && matchQ;
  });

  document.getElementById('hrTableBody').innerHTML = list.map(e => `
    <tr>
      <td class="mono">${e.id}</td>
      <td><strong>${e.name}</strong></td>
      <td>${e.role}</td>
      <td>${e.dept}</td>
      <td class="mono">${fmtMoney(e.salary)}</td>
      <td><span class="badge ${e.status === 'Active' ? 'badge-success' : 'badge-warning'}">${e.status}</span></td>
    </tr>
  `).join('');
}

// Render Finance
function renderFinance() {
  const paid = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.amount, 0);
  const unpaid = invoices.filter(i => i.status !== 'Paid').reduce((s, i) => s + i.amount, 0);
  const payroll = employees.reduce((s, e) => s + e.salary, 0);

  document.getElementById('financeKpiGrid').innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Total Invoiced</div><div class="kpi-value">${fmtMoney(paid + unpaid)}</div></div>
    <div class="kpi-card"><div class="kpi-label">Paid Receivables</div><div class="kpi-value" style="color:var(--success)">${fmtMoney(paid)}</div></div>
    <div class="kpi-card"><div class="kpi-label">Pending Receivables</div><div class="kpi-value" style="color:var(--warning)">${fmtMoney(unpaid)}</div></div>
    <div class="kpi-card"><div class="kpi-label">Monthly Payroll</div><div class="kpi-value">${fmtMoney(payroll)}</div></div>
  `;

  document.getElementById('financeTableBody').innerHTML = invoices.map(inv => `
    <tr>
      <td class="mono">${inv.id}</td>
      <td class="mono">${inv.orderId}</td>
      <td><strong>${inv.client}</strong></td>
      <td><strong>${fmtMoney(inv.amount)}</strong></td>
      <td><span class="badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-warning'}">${inv.status}</span></td>
      <td>
        ${inv.status === 'Paid'
          ? '<span class="kpi-sub">Settled</span>'
          : `<button class="btn-sm" onclick="markInvoicePaid('${inv.id}')">Mark Paid ✓</button>`}
      </td>
    </tr>
  `).join('');
}

window.markInvoicePaid = (id) => {
  const inv = invoices.find(i => i.id === id);
  if (inv) {
    inv.status = 'Paid';
    save(KEYS.invoices, invoices);
    renderAll();
  }
};

// Forms
document.getElementById('formAddProduct').addEventListener('submit', (e) => {
  e.preventDefault();
  inventory.unshift({
    sku: document.getElementById('prodSku').value.trim().toUpperCase(),
    name: document.getElementById('prodName').value.trim(),
    category: document.getElementById('prodCategory').value,
    price: parseFloat(document.getElementById('prodPrice').value),
    stock: parseInt(document.getElementById('prodStock').value, 10)
  });
  save(KEYS.inventory, inventory);
  e.target.reset();
  closeModal('modalAddProduct');
  renderAll();
});

function populateOrderProducts() {
  const sel = document.getElementById('orderProductSelect');
  sel.innerHTML = inventory
    .filter(i => i.stock > 0)
    .map(i => `<option value="${i.sku}">${i.name} (${i.stock} in stock · ${fmtMoney(i.price)})</option>`)
    .join('');
}

document.getElementById('formAddOrder').addEventListener('submit', (e) => {
  e.preventDefault();
  const sku = document.getElementById('orderProductSelect').value;
  const qty = parseInt(document.getElementById('orderQty').value, 10);
  const item = inventory.find(i => i.sku === sku);
  if (!item || item.stock < qty) {
    alert(`Only ${item ? item.stock : 0} unit(s) available in stock.`);
    return;
  }

  item.stock -= qty;
  const orderId = 'ORD-' + Math.floor(304 + Math.random() * 690);
  const customer = document.getElementById('orderCustomer').value.trim();
  const total = item.price * qty;

  orders.unshift({
    id: orderId,
    customer,
    sku: item.sku,
    product: item.name,
    qty,
    total,
    date: new Date().toISOString().slice(0, 10),
    status: 'Pending'
  });

  invoices.unshift({
    id: 'INV-' + Math.floor(904 + Math.random() * 90),
    orderId,
    client: customer,
    amount: total,
    status: 'Unpaid'
  });

  save(KEYS.inventory, inventory);
  save(KEYS.orders, orders);
  save(KEYS.invoices, invoices);
  e.target.reset();
  closeModal('modalAddOrder');
  renderAll();
});

document.getElementById('formAddEmployee').addEventListener('submit', (e) => {
  e.preventDefault();
  employees.push({
    id: 'EMP-' + String(employees.length + 1).padStart(2, '0'),
    name: document.getElementById('empName').value.trim(),
    role: document.getElementById('empRole').value.trim(),
    dept: document.getElementById('empDept').value,
    salary: parseFloat(document.getElementById('empSalary').value),
    status: 'Active'
  });
  save(KEYS.employees, employees);
  e.target.reset();
  closeModal('modalAddEmployee');
  renderAll();
});

// CSV Export & Reset
document.getElementById('exportCsvBtn').addEventListener('click', () => {
  const header = 'Order ID,Customer,Product,Qty,Total,Date,Status
';
  const rows = orders.map(o => `${o.id},"${o.customer}","${o.product}",${o.qty},${o.total},${o.date},${o.status}`).join('
');
  const blob = new Blob([header + rows], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'coreflow_erp_orders.csv';
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('resetDemoBtn').addEventListener('click', () => {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k));
  location.reload();
});

// Live Filters
['globalSearch', 'invCategoryFilter', 'orderStatusFilter', 'hrDeptFilter'].forEach(id => {
  document.getElementById(id).addEventListener('input', renderAll);
  document.getElementById(id).addEventListener('change', renderAll);
});

function renderAll() {
  renderDashboard();
  renderInventory();
  renderOrders();
  renderHR();
  renderFinance();
}

renderAll();
