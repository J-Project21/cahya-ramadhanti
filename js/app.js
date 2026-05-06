/* ============================================================
   DAPUR NOESANTARA — Main App (SPA)
   ============================================================ */

// ===== STATE =====
const state = {
  isLoggedIn: false,
  currentUser: demoUser,
  cart: [],
  currentMenuId: null,
  lastPaidAmount: 0,
  navHistory: [],
  activeCategory: 'Semua',
  promoApplied: false,
  selectedPayment: null,
  selectedPaymentName: null,
  selectedPaymentColor: null,
};

// ===== LOCALSTORAGE PERSISTENCE =====
const LS_KEY = 'dapurNoesantara_v1';

function saveState() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify({
      isLoggedIn:           state.isLoggedIn,
      currentUser:          { ...state.currentUser },
      cart:                 state.cart,
      selectedPayment:      state.selectedPayment,
      selectedPaymentName:  state.selectedPaymentName,
      selectedPaymentColor: state.selectedPaymentColor,
      promoApplied:         state.promoApplied,
      activeCategory:       state.activeCategory,
      currentMenuId:        state.currentMenuId,
      lastPaidAmount:       state.lastPaidAmount,
      currentRoute:         window._currentRoute || 'login',
    }));
  } catch (_) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);

    state.isLoggedIn           = !!d.isLoggedIn;
    state.cart                 = Array.isArray(d.cart) ? d.cart : [];
    state.selectedPayment      = d.selectedPayment      ?? null;
    state.selectedPaymentName  = d.selectedPaymentName  ?? null;
    state.selectedPaymentColor = d.selectedPaymentColor ?? null;
    state.promoApplied         = !!d.promoApplied;
    state.activeCategory       = d.activeCategory       || 'Semua';
    state.currentMenuId        = d.currentMenuId        ?? null;
    state.lastPaidAmount       = d.lastPaidAmount       || 0;

    if (d.currentUser) {
      state.currentUser.name    = d.currentUser.name    || state.currentUser.name;
      state.currentUser.email   = d.currentUser.email   || state.currentUser.email;
      state.currentUser.plan    = d.currentUser.plan    || state.currentUser.plan;
      state.currentUser.address = d.currentUser.address || state.currentUser.address;
    }

    // Jangan restore ke halaman success atau login setelah refresh
    const bad = ['success', 'login'];
    return (d.currentRoute && !bad.includes(d.currentRoute)) ? d.currentRoute : null;
  } catch (_) {
    return null;
  }
}

function clearState() {
  state.isLoggedIn           = false;
  state.cart                 = [];
  state.selectedPayment      = null;
  state.selectedPaymentName  = null;
  state.selectedPaymentColor = null;
  state.promoApplied         = false;
  state.activeCategory       = 'Semua';
  state.navHistory           = [];
  state.currentMenuId        = null;
  state.lastPaidAmount       = 0;
  try { localStorage.removeItem(LS_KEY); } catch (_) {}
}

// ===== PAYMENT METHODS DATA =====
const PAYMENT_METHODS = [
  { id: 'gopay',    name: 'GoPay',        color: '#00AE9D', bg: '#E6F7F5', icon: 'fa-wallet' },
  { id: 'dana',     name: 'Dana',         color: '#108EE9', bg: '#E6F4FE', icon: 'fa-credit-card' },
  { id: 'ovo',      name: 'OVO',          color: '#4C3F91', bg: '#EEEAFB', icon: 'fa-mobile-screen' },
  { id: 'qris',     name: 'QRIS',         color: '#E6195B', bg: '#FDE6EE', icon: 'fa-qrcode' },
  { id: 'transfer', name: 'Transfer Bank',color: '#4A4A4A', bg: '#F0F0F0', icon: 'fa-building-columns' },
];

function getPaymentIcon(id) {
  const m = PAYMENT_METHODS.find(p => p.id === id);
  return m ? m.icon : 'fa-credit-card';
}

// ===== FEES =====
const FEES = {
  handling: 6000,
  delivery: 14000,
  takeaway: 5000,
  parking: 2000,
};

// ===== UTILS =====
function formatRp(amount) {
  return 'Rp' + amount.toLocaleString('id-ID');
}

function formatK(amount) {
  return (amount / 1000) + ' k';
}

function cartCount() {
  return state.cart.reduce((sum, i) => sum + i.qty, 0);
}

function cartSubtotal() {
  return state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
}

function cartTotal() {
  const sub = cartSubtotal();
  const otherFees = FEES.takeaway + FEES.parking;
  const discount = state.promoApplied ? 10000 : 0;
  return sub + FEES.handling + FEES.delivery + otherFees - discount;
}

function showToast(msg, type = 'default', duration = 2500) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ';
  toast.innerHTML = `<span>${icon}</span><span>${msg}</span>`;
  toast.className = 'toast ' + type + ' show';
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.className = 'toast';
  }, duration);
}

// ===== ROUTER =====
function navigate(route, params = {}, direction = 'forward') {
  if (route !== 'login' && !state.isLoggedIn) {
    route = 'login';
  }
  state.navHistory.push({ route: getCurrentRoute(), menuId: state.currentMenuId });
  if (params.menuId !== undefined) state.currentMenuId = params.menuId;
  render(route, direction);
}

function goBack() {
  const prev = state.navHistory.pop();
  if (prev) {
    if (prev.menuId !== undefined) state.currentMenuId = prev.menuId;
    render(prev.route, 'back');
  } else {
    render('home', 'back');
  }
}

function getCurrentRoute() {
  return window._currentRoute || 'login';
}

function render(route, direction = 'forward') {
  window._currentRoute = route;
  saveState();
  const app = document.getElementById('app');

  const renderers = {
    login:    renderLogin,
    home:     renderHome,
    detail:   renderDetail,
    cart:     renderCart,
    checkout: renderCheckout,
    success:  renderSuccess,
    profile:  renderProfile,
    orders:   renderOrders,
  };

  const fn = renderers[route];
  if (!fn) return;

  const animClass = direction === 'back' ? 'page-slide-back' : direction === 'none' ? 'page-fade' : 'page-slide';

  app.innerHTML = fn();

  // Terapkan class animasi ke .page
  const page = app.querySelector('.page');
  if (page) {
    page.classList.add(animClass);
    void page.offsetWidth; // reflow
  }

  // Bind events setelah render
  setTimeout(() => bindEvents(route), 10);
}

function bindEvents(route) {
  switch (route) {
    case 'login':   bindLoginEvents();   break;
    case 'home':    bindHomeEvents();    break;
    case 'detail':  bindDetailEvents();  break;
    case 'cart':    bindCartEvents();    break;
    case 'checkout': bindCheckoutEvents(); break;
    case 'success': bindSuccessEvents(); break;
    case 'profile': bindProfileEvents(); break;
    case 'orders':  bindOrderEvents();   break;
  }
  bindNavEvents(route);
}

// ===== BOTTOM NAV BINDER =====
function bindNavEvents(activeRoute) {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.route;
      if (target && target !== getCurrentRoute()) {
        navigate(target, {}, 'none');
      }
    });
  });
}

// ===== NAV HTML =====
function navHtml(active) {
  const count = cartCount();
  return `
  <nav class="bottom-nav">
    <button class="nav-item ${active==='home'?'active':''}" data-route="home">
      <i class="fa-solid fa-house"></i>
      <span>Home</span>
    </button>
    <button class="nav-item ${active==='cart'||active==='orders'?'active':''}" data-route="${count>0?'cart':'orders'}">
      <span class="nav-cart-badge">
        <i class="fa-solid fa-bag-shopping"></i>
        ${count>0 ? `<span class="badge">${count}</span>` : ''}
      </span>
      <span>MyOrder</span>
    </button>
    <button class="nav-item ${active==='profile'?'active':''}" data-route="profile">
      <i class="fa-solid fa-user"></i>
      <span>Profile</span>
    </button>
  </nav>`;
}

// ============================================================
// PAGE: LOGIN
// ============================================================
function renderLogin() {
  return `
  <div class="page login-page">
    <div class="login-logo-wrap">
      <img
        src="images/logo.png"
        alt="Dapur Noesantara"
        class="login-logo"
        onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
      >
      <div class="login-logo-fallback" style="display:none">
        <div class="login-logo-text">Dapur<br>Noesantara</div>
        <div class="login-logo-sub">Kuliner Nusantara</div>
      </div>
    </div>
    <h1 class="login-title">LOGIN</h1>
    <p class="login-subtitle">TO EAT</p>
    <form class="login-form" id="loginForm" autocomplete="off">
      <div class="input-wrap">
        <input
          type="text"
          id="loginUser"
          class="login-input"
          placeholder="Cahya ramadhanti"
          value="Cahya ramadhanti"
          autocomplete="username"
        >
      </div>
      <div class="input-wrap">
        <input
          type="password"
          id="loginPass"
          class="login-input"
          placeholder="••••••••"
          value="password123"
          autocomplete="current-password"
        >
        <span class="input-icon" id="togglePass">
          <i class="fa-solid fa-eye-slash" id="passEye"></i>
        </span>
      </div>
      <p class="login-error" id="loginError">Username atau password salah!</p>
      <button type="submit" class="login-btn ripple" id="loginBtn">LOGIN</button>
    </form>
  </div>`;
}

function bindLoginEvents() {
  const form = document.getElementById('loginForm');
  const toggleBtn = document.getElementById('togglePass');
  const passInput = document.getElementById('loginPass');
  const passEye = document.getElementById('passEye');
  const errorEl = document.getElementById('loginError');

  toggleBtn?.addEventListener('click', () => {
    if (passInput.type === 'password') {
      passInput.type = 'text';
      passEye.className = 'fa-solid fa-eye';
    } else {
      passInput.type = 'password';
      passEye.className = 'fa-solid fa-eye-slash';
    }
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('loginUser').value.trim();
    const pass = document.getElementById('loginPass').value.trim();
    const btn = document.getElementById('loginBtn');

    if (!user || pass.length < 6) {
      errorEl.classList.add('show');
      return;
    }

    errorEl.classList.remove('show');
    btn.innerHTML = '<span class="spinner"></span> Masuk...';
    btn.classList.add('loading');

    setTimeout(() => {
      state.isLoggedIn = true;
      state.currentUser.name = user;
      navigate('home', {}, 'forward');
    }, 900);
  });
}

// ============================================================
// PAGE: HOME
// ============================================================
function renderHome() {
  const featured = menuItems.filter(m => m.featured);
  const categories = ['Semua', ...new Set(menuItems.map(m => m.category))];
  const filtered = state.activeCategory === 'Semua'
    ? menuItems
    : menuItems.filter(m => m.category === state.activeCategory);

  const featuredCards = featured.map(item => `
    <div class="food-card" data-id="${item.id}">
      <div class="food-card-img-wrap">
        <img src="${item.image}" alt="${item.name}" loading="lazy"
          onerror="this.src='images/makanan.jpg'">
        <div class="food-card-rating">
          <i class="fa-solid fa-star" style="font-size:10px"></i>
          ${item.rating}
        </div>
      </div>
      <div class="food-card-body">
        <div class="food-card-name">${item.name}</div>
        <div class="food-card-desc">${item.description}</div>
        <div class="food-card-meta">
          <span class="meta-chip">
            <i class="fa-solid fa-location-dot"></i> ${item.distance}
          </span>
          <span class="meta-chip">
            <i class="fa-solid fa-tag"></i> ${formatK(item.price)}
          </span>
        </div>
      </div>
    </div>`).join('');

  const catTabs = categories.map(cat => `
    <div class="cat-tab ${state.activeCategory===cat?'active':''}" data-cat="${cat}">${cat}</div>
  `).join('');

  const menuGrid = filtered.map(item => `
    <div class="menu-card" data-id="${item.id}">
      <img src="${item.image}" alt="${item.name}" class="menu-card-img" loading="lazy"
        onerror="this.src='images/makanan.jpg'">
      <div class="menu-card-body">
        <div class="menu-card-name">${item.name}</div>
        <div class="menu-card-row">
          <span class="menu-card-rating">
            <i class="fa-solid fa-star"></i> ${item.rating}
          </span>
          <span class="menu-card-price">${formatK(item.price)}</span>
        </div>
      </div>
    </div>`).join('');

  return `
  <div class="page home-page">
    <div class="home-header">
      <div class="search-bar">
        <i class="fa-solid fa-magnifying-glass search-icon"></i>
        <input type="text" id="searchInput" placeholder="Search..." autocomplete="off">
        <i class="fa-solid fa-microphone mic-icon" id="micBtn"></i>
      </div>
    </div>

    <div id="section-header">
      <div class="home-banner">
        <img src="images/makanan.jpg" alt="Banner" onerror="this.src='images/wallpaper.jpg'">
        <div class="banner-overlay"></div>
        <div class="banner-label">Kuliner Nusantara</div>
      </div>

      <div class="section-header">
        <span class="section-title">Our trusted picks</span>
        <span class="view-all-link" id="viewAllBtn">View All</span>
      </div>

      <div class="cards-scroll" id="featuredScroll">
        ${featuredCards}
      </div>

      <div class="divider"></div>
    </div>

    <div class="section-header" style="padding-top:14px">
      <span class="section-title">Semua Menu</span>
    </div>

    <div class="category-tabs" id="catTabs">
      ${catTabs}
    </div>

    <div class="menu-grid" id="menuGrid">
      ${menuGrid}
    </div>

    ${navHtml('home')}
  </div>`;
}

function bindHomeEvents() {
  // Klik menu card featured
  document.querySelectorAll('#featuredScroll .food-card').forEach(card => {
    card.addEventListener('click', () => {
      navigate('detail', { menuId: parseInt(card.dataset.id) });
    });
  });

  // Klik menu card grid
  document.querySelectorAll('#menuGrid .menu-card').forEach(card => {
    card.addEventListener('click', () => {
      navigate('detail', { menuId: parseInt(card.dataset.id) });
    });
  });

  // Kategori tabs
  document.querySelectorAll('#catTabs .cat-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      state.activeCategory = tab.dataset.cat;
      render('home', 'none');
    });
  });

  // Search
  const searchInput = document.getElementById('searchInput');
  searchInput?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    if (q) {
      document.getElementById('section-header').style.display = 'none';
    } else {
      document.getElementById('section-header').style.display = '';
    }

    document.querySelectorAll('#menuGrid .menu-card').forEach(card => {
      const id = parseInt(card.dataset.id);
      const item = menuItems.find(m => m.id === id);
      const visible = !q || item.name.toLowerCase().includes(q);
      card.style.display = visible ? '' : 'none';
    });
  });

  // Mic button (animasi saja)
  document.getElementById('micBtn')?.addEventListener('click', () => {
    showToast('Fitur pencarian suara segera hadir!', 'default');
  });

  // View All
  document.getElementById('viewAllBtn')?.addEventListener('click', () => {
    state.activeCategory = 'Semua';
    const menuGrid = document.getElementById('menuGrid');
    if (menuGrid) {
      menuGrid.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

// ============================================================
// PAGE: MENU DETAIL
// ============================================================
function renderDetail() {
  const item = menuItems.find(m => m.id === state.currentMenuId);
  if (!item) { render('home'); return ''; }

  const cartItem = state.cart.find(c => c.id === item.id);
  const qty = cartItem ? cartItem.qty : 1;
  const total = item.price * qty;

  return `
  <div class="page detail-page">
    <div class="detail-header">
      <img src="${item.image}" alt="${item.name}" class="detail-hero-img"
        onerror="this.src='images/makanan.jpg'">
      <div class="banner-overlay"></div>
      <button class="detail-back-btn" id="detailBack">
        <i class="fa-solid fa-arrow-left"></i>
      </button>
      <div class="detail-img-circle">
        <img src="${item.image}" alt="${item.name}"
          onerror="this.src='images/makanan.jpg'">
      </div>
    </div>

    <div class="detail-content">
      <div class="detail-name-row">
        <h2 class="detail-name">${item.name}</h2>
        <div class="detail-qty-wrap">
          <button class="qty-btn" id="qtyMinus">
            <i class="fa-solid fa-minus" style="font-size:11px"></i>
          </button>
          <span class="qty-num" id="qtyNum">${qty}</span>
          <button class="qty-btn" id="qtyPlus">
            <i class="fa-solid fa-plus" style="font-size:11px"></i>
          </button>
        </div>
      </div>

      <div class="detail-address">
        <i class="fa-solid fa-location-dot"></i>
        ${item.address}
      </div>

      <div class="detail-badges">
        <span class="badge-pill badge-rating">
          <i class="fa-solid fa-star" style="font-size:11px"></i>
          ${item.rating}
        </span>
        <span class="badge-pill badge-distance">
          <i class="fa-solid fa-location-dot" style="font-size:11px"></i>
          ${item.distance}
        </span>
      </div>

      <div class="detail-divider"></div>

      <div class="detail-desc-title">Deskripsi</div>
      <p class="detail-desc">${item.description}</p>
    </div>

    <div class="detail-footer">
      <div>
        <div class="detail-total-label">Total amount</div>
        <div class="detail-total-price" id="detailTotalPrice">
          <i class="fa-solid fa-tag" style="font-size:13px;margin-right:4px;opacity:0.6"></i>
          ${formatK(total)}
        </div>
      </div>
      <button class="add-to-cart-btn ripple" id="addToCartBtn">
        <i class="fa-solid fa-bag-shopping"></i>
        Add to Cart
      </button>
    </div>
  </div>`;
}

function bindDetailEvents() {
  const item = menuItems.find(m => m.id === state.currentMenuId);
  if (!item) return;

  let qty = 1;
  const cartItem = state.cart.find(c => c.id === item.id);
  if (cartItem) qty = cartItem.qty;

  function updatePrice() {
    const el = document.getElementById('detailTotalPrice');
    if (el) el.innerHTML = `<i class="fa-solid fa-tag" style="font-size:13px;margin-right:4px;opacity:0.6"></i>${formatK(item.price * qty)}`;
    const qtyEl = document.getElementById('qtyNum');
    if (qtyEl) qtyEl.textContent = qty;
  }

  document.getElementById('detailBack')?.addEventListener('click', goBack);

  document.getElementById('qtyMinus')?.addEventListener('click', () => {
    if (qty > 1) { qty--; updatePrice(); }
  });

  document.getElementById('qtyPlus')?.addEventListener('click', () => {
    if (qty < 20) { qty++; updatePrice(); }
  });

  document.getElementById('addToCartBtn')?.addEventListener('click', () => {
    const existing = state.cart.find(c => c.id === item.id);
    if (existing) {
      existing.qty = qty;
    } else {
      state.cart.push({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        qty: qty,
        notes: '',
      });
    }

    const btn = document.getElementById('addToCartBtn');
    if (btn) {
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Ditambahkan!';
      btn.style.background = 'var(--green)';
      setTimeout(() => {
        navigate('cart');
      }, 600);
    }

    showToast(`${item.name} ditambahkan ke keranjang!`, 'success');
  });
}

// ============================================================
// PAGE: CART
// ============================================================
function renderCart() {
  const sub = cartSubtotal();
  const otherFees = FEES.takeaway + FEES.parking;
  const handlingDelivery = FEES.handling + FEES.delivery;
  const discount = state.promoApplied ? 10000 : 0;
  const total = sub + otherFees + handlingDelivery - discount;

  const cartItems = state.cart.map((item, idx) => `
    <div class="cart-item" data-idx="${idx}">
      <img src="${item.image}" alt="${item.name}" class="cart-item-img"
        onerror="this.src='images/makanan.jpg'">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatRp(item.price * item.qty)}</div>
        ${item.notes ? `<div class="cart-item-notes"><i class="fa-solid fa-note-sticky"></i> ${item.notes}</div>` : ''}
      </div>
      <div class="cart-item-qty">
        <button class="qty-btn-sm cart-qty-minus" data-idx="${idx}">
          <i class="fa-solid fa-minus" style="font-size:10px"></i>
        </button>
        <span class="qty-num-sm">${item.qty}</span>
        <button class="qty-btn-sm cart-qty-plus" data-idx="${idx}">
          <i class="fa-solid fa-plus" style="font-size:10px"></i>
        </button>
      </div>
    </div>`).join('');

  const emptyCartMsg = state.cart.length === 0 ? `
    <div style="padding:24px;text-align:center;color:var(--text-light)">
      <i class="fa-solid fa-bag-shopping" style="font-size:32px;margin-bottom:8px;display:block"></i>
      Keranjang kamu kosong
    </div>` : '';

  return `
  <div class="page cart-page">
    <div class="cart-header">
      <div class="cart-header-info">
        <h3><i class="fa-solid fa-truck" style="margin-right:6px"></i>Delivery</h3>
        <p>Estimasi tiba dalam 60 menit</p>
      </div>
      <button class="edit-map-btn" id="editMapBtn">Edit Map</button>
    </div>

    <!-- Map Placeholder -->
    <div class="map-container">
      <iframe 
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15955.123456789012!2d104.7454321!3d-2.9765432!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e3b8c1234567890%3A0xabcdef1234567890!2sPalembang%2C%20Sumatera%20Selatan%2C%20Indonesia!5e0!3m2!1sen!2sus!4v1700000000000" 
        height="100%"
        width="100%"
        style="border:0;" 
        allowfullscreen="" 
        loading="lazy">
    </iframe>
    </div>

    <!-- Address Form -->
    <div class="cart-form">
      <div class="cart-input-wrap">
        <div class="cart-input-label">Detail Alamat</div>
        <input type="text" class="cart-input" id="cartAddress"
          placeholder="Masukkan alamat lengkap..." value="Palembang, Sumatera Selatan">
      </div>
      <div class="cart-input-wrap">
        <div class="cart-input-label">Detail Lokasi (Opsional)</div>
        <input type="tel" class="cart-input" id="cartPhone"
          placeholder="Nomor telepon / patokan...">
      </div>
      <div class="cart-input-wrap">
        <div class="cart-input-label">Catatan Pengiriman</div>
        <textarea class="cart-input" id="cartNotes" rows="2"
          placeholder="Contoh: Tolong tinggalkan di depan pintu..."></textarea>
      </div>
    </div>

    <!-- Selected Items -->
    <div class="section-card">
      <div class="section-card-header">
        <span class="section-card-title">Item yang Dipesan</span>
        <span class="add-more-link" id="addMoreBtn">
          <i class="fa-solid fa-plus"></i> tambah lagi
        </span>
      </div>
      ${emptyCartMsg}
      ${cartItems}
    </div>

    <!-- Order Summary -->
    <div class="order-summary">
      <div class="section-card-header">
        <span class="section-card-title">Ringkasan Pesanan</span>
      </div>
      <div class="summary-row">
        <div class="summary-label">Harga</div>
        <div class="summary-value">${formatRp(sub)}</div>
      </div>
      <div class="summary-row">
        <div>
          <div class="summary-label">Penanganan & Ongkir</div>
          <div class="summary-sub">Termasuk biaya layanan</div>
        </div>
        <div class="summary-value">${formatRp(handlingDelivery)}</div>
      </div>
      <div class="summary-row">
        <div class="summary-label">Biaya Lain</div>
        <div class="summary-value">${formatRp(otherFees)}</div>
      </div>
      ${discount > 0 ? `
      <div class="summary-row" style="color:var(--green)">
        <div class="summary-label" style="color:var(--green)">Diskon Promo</div>
        <div class="summary-value" style="color:var(--green)">-${formatRp(discount)}</div>
      </div>` : ''}
      <div class="summary-row summary-total">
        <div class="summary-label">Total Pembayaran</div>
        <div class="summary-value">${formatRp(total)}</div>
      </div>
      <div class="view-detail-row">
        <button class="view-detail-btn" id="viewDetailBtn">
          Lihat Detail <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>
    </div>

    <!-- Checkout Button -->
    <div class="cart-checkout-wrap" style="display:none">
      <button class="checkout-btn ripple" id="cartCheckoutBtn"
        ${state.cart.length === 0 ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>
        Lanjut ke Pembayaran
      </button>
    </div>

    ${navHtml('cart')}
  </div>`;
}

function bindCartEvents() {
  // Tombol plus/minus qty per item
  document.querySelectorAll('.cart-qty-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      if (state.cart[idx].qty > 1) {
        state.cart[idx].qty--;
      } else {
        state.cart.splice(idx, 1);
        showToast('Item dihapus dari keranjang', 'default');
      }
      render('cart', 'none');
    });
  });

  document.querySelectorAll('.cart-qty-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      if (state.cart[idx].qty < 20) state.cart[idx].qty++;
      render('cart', 'none');
    });
  });

  // Tambah lagi
  document.getElementById('addMoreBtn')?.addEventListener('click', () => {
    navigate('home', {}, 'back');
  });

  // Edit Map
  document.getElementById('editMapBtn')?.addEventListener('click', () => {
    showToast('Fitur edit peta akan segera tersedia!', 'default');
  });

  // View Detail
  document.getElementById('viewDetailBtn')?.addEventListener('click', () => {
    if (state.cart.length === 0) {
      showToast('Keranjang masih kosong!', 'error');
      return;
    }
    navigate('checkout');
  });

  // Checkout
  document.getElementById('cartCheckoutBtn')?.addEventListener('click', () => {
    if (state.cart.length === 0) {
      showToast('Keranjang masih kosong!', 'error');
      return;
    }
    navigate('checkout');
  });
}

// ============================================================
// PAGE: CHECKOUT
// ============================================================
function renderCheckout() {
  const sub = cartSubtotal();
  const otherFees = FEES.takeaway + FEES.parking;
  const handlingDelivery = FEES.handling + FEES.delivery;
  const discount = state.promoApplied ? 10000 : 0;
  const total = sub + otherFees + handlingDelivery - discount;

  return `
  <div class="page checkout-page">
    <div class="checkout-title-bar">
      <span>
        <i class="fa-solid fa-arrow-left" id="checkoutBack"
          style="cursor:pointer;margin-right:10px;color:var(--maroon)"></i>
        Detail Pembayaran
      </span>
    </div>

    <div class="payment-card">
      <div class="payment-card-title">Payment Details</div>

      <div class="payment-row">
        <div class="payment-label">Price</div>
        <div class="payment-value">${formatRp(sub)}</div>
      </div>

      <div class="payment-row">
        <div>
          <div class="payment-label">Other Fees</div>
          <div class="payment-sub">Restaurant takeaway changes</div>
          <div class="payment-sub">Parking fee</div>
        </div>
        <div>
          <div class="payment-value">${formatRp(otherFees)}</div>
          <div class="payment-value" style="font-size:11px;opacity:0.7">${formatRp(FEES.takeaway)}</div>
          <div class="payment-value" style="font-size:11px;opacity:0.7">${formatRp(FEES.parking)}</div>
        </div>
      </div>

      <div class="payment-row">
        <div class="payment-label">Handing and delivery fee</div>
        <div class="payment-value">${formatRp(handlingDelivery)}</div>
      </div>

      ${discount > 0 ? `
      <div class="payment-row">
        <div class="payment-label" style="color:rgba(100,220,100,0.9)">Diskon Promo</div>
        <div class="payment-value" style="color:rgba(100,220,100,0.9)">-${formatRp(discount)}</div>
      </div>` : ''}

      <div class="payment-divider"></div>

      <div class="payment-total-row">
        <div class="payment-total-label">Total Payment</div>
        <div class="payment-total-value">${formatRp(total)}</div>
      </div>
    </div>

    <div class="payment-method-section">
      <div class="payment-method-title">
        <i class="fa-solid fa-credit-card" style="margin-right:8px;color:var(--maroon)"></i>
        Pilih Metode Pembayaran
      </div>
      <div class="promo-row">
        <div class="promo-text">
          <p>Mau bayar dimuka?</p>
          <span>Dapatkan diskon Rp10.000</span>
        </div>
        <button class="promo-btn" id="promoBtn">
          ${state.promoApplied ? '✓ Dipakai' : 'Ya, mau'}
        </button>
      </div>
      <div class="other-payment-link" id="otherPaymentLink">
        Cek metode bayar lain
        <i class="fa-solid fa-arrow-right"></i>
      </div>
      ${state.selectedPayment ? (() => {
        const m = PAYMENT_METHODS.find(p => p.id === state.selectedPayment);
        return `<div class="selected-payment-row" id="selectedPaymentRow">
          <div class="selected-pay-icon" style="background:${m.bg};color:${m.color}">
            <i class="fa-solid ${m.icon}"></i>
          </div>
          <span>Pembayaran menggunakan <strong>${m.name}</strong></span>
          <i class="fa-solid fa-check" style="color:var(--green);margin-left:auto;font-size:14px"></i>
        </div>`;
      })() : `<div class="selected-payment-row" id="selectedPaymentRow" style="display:none"></div>`}
    </div>

    <div class="checkout-cta-wrap">
      <button class="pay-now-btn ripple" id="payNowBtn">
        <i class="fa-solid fa-lock"></i>
        Bayar Sekarang — ${formatRp(total)}
      </button>
    </div>

    ${navHtml('checkout')}
  </div>`;
}

function bindCheckoutEvents() {
  document.getElementById('checkoutBack')?.addEventListener('click', goBack);

  document.getElementById('promoBtn')?.addEventListener('click', () => {
    state.promoApplied = !state.promoApplied;
    showToast(
      state.promoApplied ? 'Promo diskon Rp10.000 diterapkan!' : 'Promo dibatalkan',
      state.promoApplied ? 'success' : 'default'
    );
    render('checkout', 'none');
  });

  document.getElementById('otherPaymentLink')?.addEventListener('click', () => {
    openPaymentModal();
  });

  document.getElementById('payNowBtn')?.addEventListener('click', () => {
    const btn = document.getElementById('payNowBtn');
    if (btn) {
      btn.innerHTML = '<span class="spinner"></span> Memproses...';
      btn.style.pointerEvents = 'none';
    }
    setTimeout(() => {
      const sub = cartSubtotal();
      const otherFees = FEES.takeaway + FEES.parking;
      const handlingDelivery = FEES.handling + FEES.delivery;
      const discount = state.promoApplied ? 10000 : 0;
      state.lastPaidAmount = sub + otherFees + handlingDelivery - discount;

      // Simpan ke riwayat
      demoOrders.unshift({
        id: 'ORD-' + String(demoOrders.length + 1).padStart(3, '0'),
        date: new Date().toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' }),
        items: state.cart.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
        total: state.lastPaidAmount,
        status: 'Selesai',
      });

      // Reset cart & history
      state.cart = [];
      state.promoApplied = false;
      state.navHistory = [];

      navigate('success', {}, 'forward');
    }, 1200);
  });
}

// ============================================================
// PAYMENT METHOD MODAL
// ============================================================
function openPaymentModal() {
  if (document.getElementById('payModalContainer')) return;

  const optionsHtml = PAYMENT_METHODS.map(m => `
    <div class="payment-option-item ${state.selectedPayment === m.id ? 'selected' : ''}"
         data-id="${m.id}" data-name="${m.name}" data-color="${m.color}">
      <div class="payment-option-icon" style="background:${m.bg};color:${m.color}">
        <i class="fa-solid ${m.icon}"></i>
      </div>
      <span class="payment-option-name">${m.name}</span>
      ${state.selectedPayment === m.id
        ? '<i class="fa-solid fa-check payment-option-check"></i>'
        : ''}
    </div>`).join('');

  const div = document.createElement('div');
  div.id = 'payModalContainer';
  div.innerHTML = `
    <div class="payment-modal-overlay" id="payModalOverlay">
      <div class="payment-modal-sheet" id="payModalSheet">
        <div class="payment-modal-handle"></div>
        <div class="payment-modal-header">
          <span class="payment-modal-title">Pilih Metode Pembayaran</span>
          <button class="payment-modal-close" id="payModalClose">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="payment-modal-list">
          ${optionsHtml}
        </div>
      </div>
    </div>`;

  document.querySelector('.phone-wrapper').appendChild(div);

  // Trigger slide-up animation
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.getElementById('payModalSheet')?.classList.add('open');
  }));

  // Events
  document.getElementById('payModalClose')
    ?.addEventListener('click', closePaymentModal);

  document.getElementById('payModalOverlay')
    ?.addEventListener('click', (e) => {
      if (e.target.id === 'payModalOverlay') closePaymentModal();
    });

  document.querySelectorAll('.payment-option-item').forEach(item => {
    item.addEventListener('click', () => {
      const id   = item.dataset.id;
      const m    = PAYMENT_METHODS.find(p => p.id === id);
      state.selectedPayment      = m.id;
      state.selectedPaymentName  = m.name;
      state.selectedPaymentColor = m.color;
      closePaymentModal();
      updateSelectedPaymentDisplay(m);
      showToast(`${m.name} dipilih sebagai metode pembayaran`, 'success');
    });
  });
}

function closePaymentModal() {
  const sheet = document.getElementById('payModalSheet');
  if (!sheet) return;
  sheet.classList.remove('open');
  setTimeout(() => document.getElementById('payModalContainer')?.remove(), 320);
}

function updateSelectedPaymentDisplay(m) {
  const row = document.getElementById('selectedPaymentRow');
  if (!row) return;
  row.style.display = '';
  row.innerHTML = `
    <div class="selected-pay-icon" style="background:${m.bg};color:${m.color}">
      <i class="fa-solid ${m.icon}"></i>
    </div>
    <span>Pembayaran menggunakan <strong>${m.name}</strong></span>
    <i class="fa-solid fa-check" style="color:var(--green);margin-left:auto;font-size:14px"></i>`;
}

// ============================================================
// PAGE: SUCCESS
// ============================================================
function renderSuccess() {
  return `
  <div class="page success-page">
    <div class="success-check-wrap">
      <div class="success-check-circle">
        <i class="fa-solid fa-check"></i>
      </div>
    </div>
    <h2 class="success-title">Payment Successful</h2>
    <p class="success-subtitle">
      Hooray! Pembayaran kamu telah berhasil.<br>
      Pesanan sedang diproses.
    </p>
    <div class="success-amount-wrap">
      <div class="success-amount-label">amount paid</div>
      <div class="success-amount">${formatRp(state.lastPaidAmount)}</div>
    </div>
    <button class="success-back-btn ripple" id="successHomeBtn">
      Kembali ke Beranda
    </button>
    <br/><br/>
  </div>`;
}

function bindSuccessEvents() {
  document.getElementById('successHomeBtn')?.addEventListener('click', () => {
    navigate('home', {}, 'back');
  });
}

// ============================================================
// PAGE: PROFILE
// ============================================================
function renderProfile() {
  const totalTrips = demoOrders.length;
  const totalSpend = demoOrders.reduce((s, o) => s + o.total, 0);

  const weekStart = '20 Jan 2025';
  const weekEnd   = '27 Jan 2025';

  return `
  <div class="page profile-page">
    <div class="profile-title-bar">
      <button class="back-btn" id="profileBack">
        <i class="fa-solid fa-arrow-left"></i>
      </button>
      <h2 class="page-title">Metode Pembayaran</h2>
    </div>

    <div class="profile-card">
      <div class="profile-email-row">
        <span class="profile-email">${state.currentUser.email}</span>
        <button class="edit-btn" id="editProfileBtn">Edit</button>
      </div>
      <div class="profile-plan-row">
        <i class="fa-solid fa-calendar-days"></i>
        <span>${state.currentUser.plan}</span>
      </div>
    </div>

    <div class="divider"></div>

    <div class="summary-card">
      <div class="summary-card-title">Rangkuman Pembelian</div>
      <div class="summary-date-row">
        <i class="fa-solid fa-calendar-days"></i>
        <span>${weekStart} - ${weekEnd} (Mingguan)</span>
      </div>
      <div class="summary-stats">
        <div class="stat-block">
          <div class="stat-number">${totalTrips}</div>
          <div class="stat-label">Total Trip</div>
        </div>
        <div class="stat-block">
          <div class="stat-number price">${formatRp(totalSpend)}</div>
          <div class="stat-label">Total Pengeluaran</div>
        </div>
      </div>
    </div>

    <div class="logout-wrap">
      <button class="logout-btn ripple" id="logoutBtn">
        <i class="fa-solid fa-right-from-bracket"></i>
        Keluar dari Akun
      </button>
    </div>

    ${navHtml('profile')}
  </div>`;
}

function bindProfileEvents() {
  document.getElementById('profileBack')?.addEventListener('click', goBack);

  document.getElementById('editProfileBtn')?.addEventListener('click', () => {
    showToast('Fitur edit profil segera hadir!', 'default');
  });

  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    showLogoutConfirm();
  });
}

function showLogoutConfirm() {
  if (document.getElementById('logoutConfirmContainer')) return;

  const div = document.createElement('div');
  div.id = 'logoutConfirmContainer';
  div.innerHTML = `
    <div class="logout-overlay" id="logoutOverlay">
      <div class="logout-confirm-sheet" id="logoutConfirmSheet">
        <div class="payment-modal-handle"></div>
        <div class="logout-confirm-body">
          <div class="logout-confirm-icon">
            <i class="fa-solid fa-right-from-bracket"></i>
          </div>
          <h3 class="logout-confirm-title">Keluar dari Akun?</h3>
          <p class="logout-confirm-sub">Keranjang dan sesi kamu akan dihapus.</p>
          <div class="logout-confirm-actions">
            <button class="logout-cancel-btn" id="logoutCancelBtn">Batal</button>
            <button class="logout-confirm-btn" id="logoutConfirmBtn">Ya, Keluar</button>
          </div>
        </div>
      </div>
    </div>`;

  document.querySelector('.phone-wrapper').appendChild(div);

  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.getElementById('logoutConfirmSheet')?.classList.add('open');
  }));

  function closeConfirm() {
    const sheet = document.getElementById('logoutConfirmSheet');
    if (!sheet) return;
    sheet.classList.remove('open');
    setTimeout(() => div.remove(), 320);
  }

  document.getElementById('logoutCancelBtn')
    ?.addEventListener('click', closeConfirm);

  document.getElementById('logoutOverlay')
    ?.addEventListener('click', (e) => {
      if (e.target.id === 'logoutOverlay') closeConfirm();
    });

  document.getElementById('logoutConfirmBtn')
    ?.addEventListener('click', () => {
      closeConfirm();
      setTimeout(() => {
        clearState();
        render('login', 'forward');
        showToast('Kamu telah keluar dari akun', 'default');
      }, 340);
    });
}

// ============================================================
// PAGE: MY ORDERS
// ============================================================
function renderOrders() {
  const orderCards = demoOrders.map(order => `
    <div class="order-card">
      <div class="order-card-header">
        <div>
          <div class="order-id">${order.id}</div>
          <div class="order-date">${order.date}</div>
        </div>
        <span class="order-status selesai">${order.status}</span>
      </div>
      <div class="order-card-body">
        ${order.items.map(item => `
          <div class="order-item-row">
            <span>${item.qty}x ${item.name}</span>
            <span>${formatRp(item.price * item.qty)}</span>
          </div>
        `).join('')}
      </div>
      <div class="order-card-footer">
        <span class="order-total-label">Total</span>
        <span class="order-total-value">${formatRp(order.total)}</span>
      </div>
    </div>`).join('');

  const content = demoOrders.length > 0 ? `
    <div class="order-cards" style="padding:0 0 0">
      ${orderCards}
    </div>` : `
    <div class="empty-orders">
      <div class="empty-icon"><i class="fa-solid fa-bag-shopping"></i></div>
      <h3 class="empty-title">Belum Ada Pesanan</h3>
      <p class="empty-subtitle">Kamu belum pernah memesan.<br>Yuk mulai pesan sekarang!</p>
      <button class="checkout-btn" style="width:auto;padding:0 32px" id="orderToHomeBtn">
        Pesan Sekarang
      </button>
    </div>`;

  return `
  <div class="page orders-page">
    <div class="profile-title-bar">
      <button class="back-btn" id="ordersBack">
        <i class="fa-solid fa-arrow-left"></i>
      </button>
      <h2 class="page-title">Riwayat Pesanan</h2>
    </div>

    <div class="orders-content">
      ${content}
    </div>

    ${navHtml('orders')}
  </div>`;
}

function bindOrderEvents() {
  document.getElementById('ordersBack')?.addEventListener('click', goBack);
  document.getElementById('orderToHomeBtn')?.addEventListener('click', () => {
    navigate('home', {}, 'back');
  });
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const savedRoute = loadState();
  const startRoute = state.isLoggedIn && savedRoute ? savedRoute : 'login';
  render(startRoute);
});
