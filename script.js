'use strict';

// ════════════════════════════════════════
// 1. DEFAULT MENU DATA
// ════════════════════════════════════════

const DEFAULT_MENU = [
  { id: 'item-1',  name: 'Bruschetta al Pomodoro', category: 'starters', price: 9.50,  emoji: '🍅', desc: 'Toasted bread with fresh tomatoes, garlic, basil, and extra-virgin olive oil.' },
  { id: 'item-2',  name: 'Burrata & Prosciutto',   category: 'starters', price: 14.00, emoji: '🧀', desc: 'Creamy burrata paired with aged prosciutto di Parma and arugula.' },
  { id: 'item-3',  name: 'Carpaccio di Manzo',     category: 'starters', price: 16.00, emoji: '🥩', desc: 'Thin-sliced beef tenderloin with capers, lemon dressing, and Parmigiano.' },
  { id: 'item-4',  name: 'Ribollita',              category: 'starters', price: 11.00, emoji: '🍲', desc: 'Hearty Tuscan vegetable and bread soup, slow-cooked to perfection.' },
  { id: 'item-5',  name: 'Osso Buco Milanese',     category: 'main',     price: 34.00, emoji: '🍖', desc: 'Braised veal shank with gremolata, saffron risotto, and rich jus.' },
  { id: 'item-6',  name: 'Grilled Branzino',       category: 'main',     price: 28.00, emoji: '🐟', desc: 'Whole Mediterranean sea bass grilled with lemon, capers, and fresh herbs.' },
  { id: 'item-7',  name: 'Tagliatelle al Tartufo', category: 'main',     price: 26.00, emoji: '🍝', desc: 'Fresh egg tagliatelle in a butter sauce with black Périgord truffle.' },
  { id: 'item-8',  name: 'Risotto ai Porcini',     category: 'main',     price: 22.00, emoji: '🍄', desc: 'Creamy Arborio risotto with wild porcini mushrooms and aged Parmigiano.' },
  { id: 'item-9',  name: 'Panna Cotta',            category: 'desserts', price: 9.00,  emoji: '🍮', desc: 'Classic vanilla panna cotta with a seasonal berry coulis.' },
  { id: 'item-10', name: 'Tiramisù Classico',      category: 'desserts', price: 10.00, emoji: '☕', desc: 'The authentic recipe: mascarpone, espresso-soaked ladyfingers, cocoa.' },
  { id: 'item-11', name: 'Torta al Cioccolato',    category: 'desserts', price: 11.00, emoji: '🍫', desc: 'Warm dark-chocolate fondant with vanilla gelato and salted caramel.' },
  { id: 'item-12', name: 'Gelato Artigianale',     category: 'desserts', price: 8.00,  emoji: '🍨', desc: 'Three scoops of house-made gelato: pistachio, stracciatella, raspberry.' },
  { id: 'item-13', name: 'Negroni Sbagliato',      category: 'drinks',   price: 12.00, emoji: '🍹', desc: 'Campari, sweet vermouth, Prosecco — a lighter, bubbly twist on a classic.' },
  { id: 'item-14', name: 'Barolo 2019',            category: 'drinks',   price: 18.00, emoji: '🍷', desc: 'Glass of Barolo from Piedmont. Bold, complex, with notes of cherry and tobacco.' },
  { id: 'item-15', name: 'San Pellegrino',         category: 'drinks',   price: 5.00,  emoji: '💧', desc: 'Sparkling mineral water, served chilled with a slice of lemon.' },
  { id: 'item-16', name: 'Espresso Martini',       category: 'drinks',   price: 14.00, emoji: '🍸', desc: 'Vodka, Kahlúa, and freshly pulled double espresso shaken to perfection.' },
];

// ════════════════════════════════════════
// 2. LOCALSTORAGE HELPERS
// ════════════════════════════════════════

const LS_KEYS = {
  menu: 'lm_menu', cart: 'lm_cart',
  orders: 'lm_orders', reservations: 'lm_reservations', theme: 'lm_theme',
};

const lsGet = (key, fallback = null) => {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
};

const lsSet = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch (e) { console.error('LocalStorage write error:', e); }
};

// ════════════════════════════════════════
// 3. STATE
// ════════════════════════════════════════

const State = {
  menu:           lsGet(LS_KEYS.menu, DEFAULT_MENU),
  cart:           lsGet(LS_KEYS.cart, []),
  orders:         lsGet(LS_KEYS.orders, []),
  reservations:   lsGet(LS_KEYS.reservations, []),
  theme:          lsGet(LS_KEYS.theme, 'dark'),
  activeSection:  'menu',
  activeCategory: 'all',
  searchQuery:    '',
};

const persistState = () => {
  lsSet(LS_KEYS.menu,         State.menu);
  lsSet(LS_KEYS.cart,         State.cart);
  lsSet(LS_KEYS.orders,       State.orders);
  lsSet(LS_KEYS.reservations, State.reservations);
};

const genId = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const toCurrency = (n) => `$${Number(n).toFixed(2)}`;

const escHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const catLabel = (cat) => ({
  starters: 'Starters', main: 'Main Course',
  desserts: 'Desserts', drinks: 'Drinks'
}[cat] || cat);

// ════════════════════════════════════════
// 4. THEME TOGGLE
// ════════════════════════════════════════

const $html        = document.documentElement;
const $themeToggle = document.getElementById('theme-toggle');
const $themeIcon   = $themeToggle.querySelector('.theme-icon');

const applyTheme = (theme) => {
  $html.setAttribute('data-theme', theme);
  $themeIcon.textContent = theme === 'dark' ? '☀' : '☾';
  State.theme = theme;
  lsSet(LS_KEYS.theme, theme);
};

applyTheme(State.theme);
$themeToggle.addEventListener('click', () =>
  applyTheme(State.theme === 'dark' ? 'light' : 'dark')
);

// ════════════════════════════════════════
// 5. NAVIGATION
// ════════════════════════════════════════

const $navLinks  = document.querySelectorAll('.nav-link');
const $hamburger = document.getElementById('hamburger');
const $navMenu   = document.getElementById('nav-links');

const showSection = (sectionKey) => {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  const $target = document.getElementById(`section-${sectionKey}`);
  if ($target) $target.classList.add('active');

  $navLinks.forEach(link =>
    link.classList.toggle('active', link.dataset.section === sectionKey)
  );
  State.activeSection = sectionKey;

  if (sectionKey === 'orders')       renderOrders();
  if (sectionKey === 'dashboard')    renderDashboard();
  if (sectionKey === 'reservations') renderReservationsList();
  if (sectionKey === 'admin')        renderAdminTable();

  $navMenu.classList.remove('open');
  $hamburger.classList.remove('open');
};

$navLinks.forEach(link =>
  link.addEventListener('click', (e) => { e.preventDefault(); showSection(link.dataset.section); })
);

$hamburger.addEventListener('click', () => {
  $hamburger.classList.toggle('open');
  $navMenu.classList.toggle('open');
});

// ════════════════════════════════════════
// 6. TOAST NOTIFICATIONS
// ════════════════════════════════════════

const $toastContainer = document.getElementById('toast-container');

const showToast = (message, type = 'info', duration = 3000) => {
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  const $toast = document.createElement('div');
  $toast.className = `toast toast-${type}`;
  $toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span>${message}</span>`;
  $toastContainer.appendChild($toast);
  setTimeout(() => {
    $toast.classList.add('removing');
    $toast.addEventListener('animationend', () => $toast.remove());
  }, duration);
};

// ════════════════════════════════════════
// 7. MENU RENDERING & FILTERING
// ════════════════════════════════════════

const $menuGrid   = document.getElementById('menu-grid');
const $menuSearch = document.getElementById('menu-search');
const $catTabs    = document.getElementById('category-tabs');

const renderMenu = () => {
  const query = State.searchQuery.toLowerCase().trim();
  const cat   = State.activeCategory;

  const visible = State.menu.filter(item => {
    const matchCat    = cat === 'all' || item.category === cat;
    const matchSearch = !query ||
      item.name.toLowerCase().includes(query) ||
      item.desc.toLowerCase().includes(query);
    return matchCat && matchSearch;
  });

  if (visible.length === 0) {
    $menuGrid.innerHTML = `<div class="menu-empty">No dishes found. Try a different search or category.</div>`;
    return;
  }

  $menuGrid.innerHTML = visible.map((item, i) => `
    <article class="menu-card" style="animation-delay:${i * 0.04}s">
      <div class="menu-card-emoji">${item.emoji || '🍽️'}</div>
      <span class="menu-card-cat">${catLabel(item.category)}</span>
      <h3 class="menu-card-name">${escHtml(item.name)}</h3>
      <p class="menu-card-desc">${escHtml(item.desc)}</p>
      <div class="menu-card-footer">
        <span class="menu-card-price">${toCurrency(item.price)}</span>
        <button class="add-to-cart-btn" data-id="${item.id}">+ Add</button>
      </div>
    </article>
  `).join('');

  $menuGrid.querySelectorAll('.add-to-cart-btn').forEach(btn =>
    btn.addEventListener('click', () => addToCart(btn.dataset.id))
  );
};

$catTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('.tab-btn');
  if (!btn) return;
  $catTabs.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  State.activeCategory = btn.dataset.cat;
  renderMenu();
});

$menuSearch.addEventListener('input', (e) => {
  State.searchQuery = e.target.value;
  renderMenu();
});

// ════════════════════════════════════════
// 8. CART MANAGEMENT
// ════════════════════════════════════════

const $cartSidebar  = document.getElementById('cart-sidebar');
const $cartOverlay  = document.getElementById('cart-overlay');
const $cartBody     = document.getElementById('cart-body');
const $cartFooter   = document.getElementById('cart-footer');
const $cartCount    = document.getElementById('cart-count');
const $cartSubtotal = document.getElementById('cart-subtotal');
const $cartTax      = document.getElementById('cart-tax');
const $cartTotal    = document.getElementById('cart-total');

const openCart  = () => { $cartSidebar.classList.add('open'); $cartOverlay.classList.add('visible'); };
const closeCart = () => { $cartSidebar.classList.remove('open'); $cartOverlay.classList.remove('visible'); };

document.getElementById('cart-toggle-btn').addEventListener('click', openCart);
document.getElementById('cart-close-btn').addEventListener('click', closeCart);
$cartOverlay.addEventListener('click', closeCart);

const addToCart = (itemId) => {
  const item = State.menu.find(m => m.id === itemId);
  if (!item) return;
  const existing = State.cart.find(c => c.id === itemId);
  if (existing) {
    existing.qty += 1;
  } else {
    State.cart.push({ id: item.id, name: item.name, price: item.price, emoji: item.emoji || '🍽️', qty: 1 });
  }
  persistState();
  renderCart();
  showToast(`${item.name} added to cart!`, 'success');
  $cartCount.classList.remove('visible');
  requestAnimationFrame(() => $cartCount.classList.add('visible'));
};

const updateCartQty = (itemId, delta) => {
  const item = State.cart.find(c => c.id === itemId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(itemId, true);
  else { persistState(); renderCart(); }
};

const removeFromCart = (itemId, silent = false) => {
  const item = State.cart.find(c => c.id === itemId);
  State.cart = State.cart.filter(c => c.id !== itemId);
  persistState();
  renderCart();
  if (!silent && item) showToast(`${item.name} removed.`, 'error');
};

const clearCart = () => {
  State.cart = [];
  persistState();
  renderCart();
  showToast('Cart cleared.', 'info');
};

const renderCart = () => {
  const totalItems = State.cart.reduce((sum, c) => sum + c.qty, 0);
  $cartCount.textContent = totalItems;
  totalItems > 0 ? $cartCount.classList.add('visible') : $cartCount.classList.remove('visible');

  if (State.cart.length === 0) {
    $cartBody.innerHTML = `
      <div class="cart-empty">
        <span class="cart-empty-icon">🛒</span>
        Your cart is empty.<br>Add some dishes!
      </div>`;
    $cartFooter.style.display = 'none';
    return;
  }

  $cartBody.innerHTML = State.cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <span class="cart-item-emoji">${item.emoji}</span>
      <div class="cart-item-info">
        <div class="cart-item-name">${escHtml(item.name)}</div>
        <div class="cart-item-price">${toCurrency(item.price)} each</div>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
        <span class="qty-value">${item.qty}</span>
        <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
      </div>
      <button class="remove-item-btn" data-id="${item.id}" title="Remove">✕</button>
    </div>
  `).join('');

  $cartBody.querySelectorAll('.qty-btn').forEach(btn =>
    btn.addEventListener('click', () =>
      updateCartQty(btn.dataset.id, btn.dataset.action === 'inc' ? 1 : -1)
    )
  );
  $cartBody.querySelectorAll('.remove-item-btn').forEach(btn =>
    btn.addEventListener('click', () => removeFromCart(btn.dataset.id))
  );

  const subtotal = State.cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  const tax      = subtotal * 0.08;
  const total    = subtotal + tax;
  $cartSubtotal.textContent = toCurrency(subtotal);
  $cartTax.textContent      = toCurrency(tax);
  $cartTotal.textContent    = toCurrency(total);
  $cartFooter.style.display = 'flex';
};

document.getElementById('place-order-btn').addEventListener('click', placeOrder);
document.getElementById('clear-cart-btn').addEventListener('click', clearCart);

// ════════════════════════════════════════
// 9. ORDER CONFIRMATION MODAL
// ════════════════════════════════════════

const $modalOverlay = document.getElementById('modal-overlay');
const $modalBody    = document.getElementById('modal-body');
const $modalOrderId = document.getElementById('modal-order-id');

const showModal = (orderId, total) => {
  $modalBody.textContent    = `Your delicious order totalling ${toCurrency(total)} is on its way!`;
  $modalOrderId.textContent = `Order #${orderId}`;
  $modalOverlay.classList.add('visible');
};

document.getElementById('modal-close-btn').addEventListener('click', () => {
  $modalOverlay.classList.remove('visible');
  closeCart();
  showSection('orders');
});

function placeOrder() {
  if (State.cart.length === 0) { showToast('Your cart is empty!', 'error'); return; }
  const subtotal = State.cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  const tax      = subtotal * 0.08;
  const total    = subtotal + tax;
  const order    = {
    id:       genId('ORD').toUpperCase(),
    items:    [...State.cart],
    subtotal, tax, total,
    date:     new Date().toISOString(),
  };
  State.orders.unshift(order);
  State.cart = [];
  persistState();
  renderCart();
  showModal(order.id, order.total);
}

// ════════════════════════════════════════
// 10. TABLE RESERVATIONS
// ════════════════════════════════════════

const $resForm = document.getElementById('reservation-form');

const initDatePicker = () => {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('res-date').setAttribute('min', today);
};
initDatePicker();

const setError   = (fieldId, msg) => { document.getElementById(fieldId).textContent = msg; };
const clearErrors = () => ['err-name','err-email','err-date','err-time'].forEach(id => setError(id, ''));

const validateReservation = () => {
  clearErrors();
  const name    = document.getElementById('res-name').value.trim();
  const email   = document.getElementById('res-email').value.trim();
  const date    = document.getElementById('res-date').value;
  const time    = document.getElementById('res-time').value;
  const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let valid = true;
  if (!name || name.length < 2)       { setError('err-name',  'Please enter a valid name.'); valid = false; }
  if (!email || !emailRx.test(email)) { setError('err-email', 'Please enter a valid email.'); valid = false; }
  if (!date)                          { setError('err-date',  'Please select a date.'); valid = false; }
  if (!time)                          { setError('err-time',  'Please select a time.'); valid = false; }
  return valid;
};

$resForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validateReservation()) return;
  const reservation = {
    id:       genId('RES').toUpperCase(),
    name:     document.getElementById('res-name').value.trim(),
    email:    document.getElementById('res-email').value.trim(),
    date:     document.getElementById('res-date').value,
    time:     document.getElementById('res-time').value,
    guests:   document.getElementById('res-guests').value,
    occasion: document.getElementById('res-occasion').value,
    notes:    document.getElementById('res-notes').value.trim(),
    createdAt: new Date().toISOString(),
  };
  State.reservations.unshift(reservation);
  persistState();
  $resForm.reset();
  renderReservationsList();
  showToast(`Reservation confirmed for ${reservation.name}!`, 'success');
});

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[parseInt(m,10)-1]} ${parseInt(d,10)}, ${y}`;
};

const renderReservationsList = () => {
  const $container = document.getElementById('reservations-list-container');
  if (State.reservations.length === 0) {
    $container.innerHTML = `<div class="no-data">No reservations yet.</div>`;
    return;
  }
  $container.innerHTML = State.reservations.map(r => `
    <div class="reservation-card">
      <div class="reservation-card-info">
        <div class="reservation-card-name">${escHtml(r.name)} — ${r.guests} guest${r.guests > 1 ? 's' : ''}</div>
        <div class="reservation-card-detail">
          📅 ${formatDate(r.date)} &nbsp;·&nbsp; 🕐 ${r.time}
          ${r.occasion ? `&nbsp;·&nbsp; 🎉 ${escHtml(r.occasion)}` : ''}
        </div>
        ${r.notes ? `<div class="reservation-card-detail" style="margin-top:0.3rem">📝 ${escHtml(r.notes)}</div>` : ''}
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.4rem">
        <span class="reservation-badge">${r.id}</span>
        <button class="btn btn-danger btn-sm" data-res-id="${r.id}">Cancel</button>
      </div>
    </div>
  `).join('');
  $container.querySelectorAll('[data-res-id]').forEach(btn =>
    btn.addEventListener('click', () => cancelReservation(btn.dataset.resId))
  );
};

const cancelReservation = (resId) => {
  State.reservations = State.reservations.filter(r => r.id !== resId);
  persistState();
  renderReservationsList();
  showToast('Reservation cancelled.', 'error');
};

// ════════════════════════════════════════
// 11. ORDERS HISTORY
// ════════════════════════════════════════

const $ordersList = document.getElementById('orders-list');

const renderOrders = () => {
  if (State.orders.length === 0) {
    $ordersList.innerHTML = `<div class="no-data" style="text-align:center;padding:4rem;color:var(--text-3)">No orders placed yet. Start by adding items to your cart!</div>`;
    return;
  }
  $ordersList.innerHTML = State.orders.map(order => `
    <div class="order-card">
      <div class="order-card-header">
        <div><span class="order-id">Order</span><span style="font-weight:700;margin-left:0.3rem">#${order.id}</span></div>
        <span class="order-date">${new Date(order.date).toLocaleString()}</span>
        <span class="order-total">${toCurrency(order.total)}</span>
      </div>
      <div class="order-items-list">
        ${order.items.map(item => `
          <div class="order-item-row">
            <span>${item.emoji} ${escHtml(item.name)} × ${item.qty}</span>
            <span>${toCurrency(item.price * item.qty)}</span>
          </div>
        `).join('')}
        <div class="order-item-row" style="color:var(--text-3)">
          <span>Tax (8%)</span><span>${toCurrency(order.tax)}</span>
        </div>
      </div>
    </div>
  `).join('');
};

// ════════════════════════════════════════
// 12. DASHBOARD
// ════════════════════════════════════════

const renderDashboard = () => {
  document.getElementById('stat-orders').textContent       = State.orders.length;
  document.getElementById('stat-revenue').textContent      = toCurrency(State.orders.reduce((s, o) => s + o.total, 0));
  document.getElementById('stat-reservations').textContent = State.reservations.length;
  document.getElementById('stat-menu-items').textContent   = State.menu.length;

  const $recent = document.getElementById('dashboard-recent-orders');
  const recent  = State.orders.slice(0, 5);
  if (recent.length === 0) { $recent.innerHTML = `<div class="no-data">No orders yet.</div>`; return; }

  $recent.innerHTML = recent.map(o => `
    <div class="reservation-card">
      <div class="reservation-card-info">
        <div class="reservation-card-name">
          ${o.items.map(i => i.name).join(', ').substring(0, 60)}${o.items.map(i => i.name).join(', ').length > 60 ? '…' : ''}
        </div>
        <div class="reservation-card-detail">${new Date(o.date).toLocaleString()}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.4rem">
        <span class="reservation-badge">${o.id}</span>
        <strong style="color:var(--accent)">${toCurrency(o.total)}</strong>
      </div>
    </div>
  `).join('');
};

// ════════════════════════════════════════
// 13. ADMIN — MENU CRUD
// ════════════════════════════════════════

const $adminForm      = document.getElementById('admin-form');
const $adminFormTitle = document.getElementById('admin-form-title');
const $adminSubmitBtn = document.getElementById('admin-submit-btn');
const $adminCancelBtn = document.getElementById('admin-cancel-btn');
const $adminTableBody = document.getElementById('admin-table-body');

let editingId = null;

const renderAdminTable = () => {
  if (State.menu.length === 0) {
    $adminTableBody.innerHTML = `<tr><td colspan="4" class="no-data">No items in the menu. Add one!</td></tr>`;
    return;
  }
  $adminTableBody.innerHTML = State.menu.map(item => `
    <tr>
      <td><span class="table-item-emoji">${item.emoji || '🍽️'}</span><span class="table-item-name">${escHtml(item.name)}</span></td>
      <td><span class="cat-badge cat-${item.category}">${catLabel(item.category)}</span></td>
      <td>${toCurrency(item.price)}</td>
      <td>
        <div class="table-actions">
          <button class="btn btn-ghost btn-sm" data-edit="${item.id}">Edit</button>
          <button class="btn btn-danger btn-sm" data-delete="${item.id}">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
  $adminTableBody.querySelectorAll('[data-edit]').forEach(btn =>
    btn.addEventListener('click', () => startEditItem(btn.dataset.edit))
  );
  $adminTableBody.querySelectorAll('[data-delete]').forEach(btn =>
    btn.addEventListener('click', () => deleteMenuItem(btn.dataset.delete))
  );
};

const startEditItem = (itemId) => {
  const item = State.menu.find(m => m.id === itemId);
  if (!item) return;
  document.getElementById('edit-id').value       = item.id;
  document.getElementById('item-name').value     = item.name;
  document.getElementById('item-category').value = item.category;
  document.getElementById('item-price').value    = item.price;
  document.getElementById('item-emoji').value    = item.emoji || '';
  document.getElementById('item-desc').value     = item.desc || '';
  $adminFormTitle.textContent    = 'Edit Item';
  $adminSubmitBtn.textContent    = 'Save Changes';
  $adminCancelBtn.style.display  = 'inline-flex';
  editingId = itemId;
  $adminForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const resetAdminForm = () => {
  $adminForm.reset();
  document.getElementById('edit-id').value = '';
  $adminFormTitle.textContent   = 'Add New Item';
  $adminSubmitBtn.textContent   = 'Add Item';
  $adminCancelBtn.style.display = 'none';
  editingId = null;
};

$adminCancelBtn.addEventListener('click', resetAdminForm);

$adminForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name     = document.getElementById('item-name').value.trim();
  const category = document.getElementById('item-category').value;
  const price    = parseFloat(document.getElementById('item-price').value);
  const emoji    = document.getElementById('item-emoji').value.trim() || '🍽️';
  const desc     = document.getElementById('item-desc').value.trim();

  if (!name || isNaN(price) || price < 0) {
    showToast('Please fill in all required fields.', 'error');
    return;
  }

  if (editingId) {
    const idx = State.menu.findIndex(m => m.id === editingId);
    if (idx !== -1) State.menu[idx] = { ...State.menu[idx], name, category, price, emoji, desc };
    showToast(`"${name}" updated!`, 'success');
  } else {
    State.menu.push({ id: genId('item'), name, category, price, emoji, desc });
    showToast(`"${name}" added to the menu!`, 'success');
  }

  persistState();
  resetAdminForm();
  renderAdminTable();
  renderMenu();
});

const deleteMenuItem = (itemId) => {
  const item = State.menu.find(m => m.id === itemId);
  if (!item) return;
  if (!confirm(`Remove "${item.name}" from the menu?`)) return;
  State.menu = State.menu.filter(m => m.id !== itemId);
  State.cart = State.cart.filter(c => c.id !== itemId);
  persistState();
  renderAdminTable();
  renderMenu();
  renderCart();
  showToast(`"${item.name}" removed from menu.`, 'error');
};

// ════════════════════════════════════════
// 14. INIT
// ════════════════════════════════════════

const init = () => {
  if (!lsGet(LS_KEYS.menu)) {
    lsSet(LS_KEYS.menu, DEFAULT_MENU);
    State.menu = DEFAULT_MENU;
  }
  renderMenu();
  renderCart();
  renderReservationsList();
  renderAdminTable();
  showSection('menu');
  console.log('%cLa Maison RMS loaded ✦', 'color:#e8a534;font-size:14px;font-weight:bold;');
};

document.addEventListener('DOMContentLoaded', init);