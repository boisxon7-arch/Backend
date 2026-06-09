// API base URL - production da Render URL, dev da localhost
const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:5000/api'
  : '/api';

let cart = JSON.parse(localStorage.getItem('luxe_cart') || '[]');
let activeCategory = 'All';
let products = [];

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  loadCategories();
  loadProducts();
  renderCart();
  updateCartCount();
});

// ===== PRODUCTS =====
async function loadProducts() {
  const search = document.getElementById('searchInput').value;
  const sort = document.getElementById('sortSelect').value;

  const params = new URLSearchParams();
  if (activeCategory !== 'All') params.append('category', activeCategory);
  if (search) params.append('search', search);
  if (sort) params.append('sort', sort);

  const grid = document.getElementById('productsGrid');
  grid.innerHTML = `<div class="loading"><div class="spinner"></div><p>Loading collection...</p></div>`;

  try {
    const res = await fetch(`${API_BASE}/products?${params}`);
    products = await res.json();

    if (!products.length) {
      grid.innerHTML = `<div class="no-products">No items found in this collection.</div>`;
      return;
    }

    grid.innerHTML = products.map(p => productCard(p)).join('');
  } catch (err) {
    grid.innerHTML = `<div class="no-products">Unable to load products. Please try again.</div>`;
    console.error(err);
  }
}

function productCard(p) {
  const stars = '★'.repeat(Math.round(p.rating)) + '☆'.repeat(5 - Math.round(p.rating));
  return `
    <div class="product-card" onclick="openModal('${p._id}')">
      <div class="product-img-wrap">
        <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500'" />
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
        <div class="product-quick-add" onclick="event.stopPropagation(); addToCart('${p._id}')">Add to Cart</div>
      </div>
      <div class="product-info">
        <p class="product-category">${p.category}</p>
        <h3 class="product-name">${p.name}</h3>
        <div class="product-rating">
          <span class="stars">${stars}</span>
          <span class="review-count">(${p.reviews})</span>
        </div>
        <div class="product-price-row">
          <span class="product-price">$${p.price.toLocaleString()}</span>
          ${p.oldPrice ? `<span class="product-old-price">$${p.oldPrice.toLocaleString()}</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

// ===== CATEGORIES =====
async function loadCategories() {
  try {
    const res = await fetch(`${API_BASE}/categories`);
    const categories = await res.json();
    const container = document.getElementById('categoryFilters');
    container.innerHTML = categories.map(cat => `
      <button class="cat-btn ${cat === activeCategory ? 'active' : ''}" onclick="setCategory('${cat}')">${cat}</button>
    `).join('');
  } catch (err) {
    console.error('Failed to load categories', err);
  }
}

function setCategory(cat) {
  activeCategory = cat;
  document.querySelectorAll('.cat-btn').forEach(b => {
    b.classList.toggle('active', b.textContent === cat);
  });
  loadProducts();
}

// ===== MODAL =====
async function openModal(id) {
  const product = products.find(p => p._id === id);
  if (!product) return;

  const stars = '★'.repeat(Math.round(product.rating)) + '☆'.repeat(5 - Math.round(product.rating));

  document.getElementById('modalContent').innerHTML = `
    <img class="modal-img" src="${product.image}" alt="${product.name}" onerror="this.src='https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500'" />
    <div class="modal-info">
      <p class="modal-category">${product.category}</p>
      <h2 class="modal-name">${product.name}</h2>
      <p class="modal-desc">${product.description}</p>
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:20px;">
        <span style="color:var(--gold);font-size:16px;">${stars}</span>
        <span style="color:var(--text-muted);font-size:13px;">${product.reviews} reviews</span>
      </div>
      <div class="modal-price-row">
        <span class="modal-price">$${product.price.toLocaleString()}</span>
        ${product.oldPrice ? `<span class="modal-old-price">$${product.oldPrice.toLocaleString()}</span>` : ''}
      </div>
      <button class="modal-add-btn" onclick="addToCart('${product._id}'); closeModal()">Add to Cart</button>
    </div>
  `;

  document.getElementById('modalOverlay').classList.add('open');
  document.getElementById('productModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.getElementById('productModal').classList.remove('open');
  document.body.style.overflow = '';
}

// ===== CART =====
function addToCart(id) {
  const product = products.find(p => p._id === id);
  if (!product) return;

  const existing = cart.find(item => item._id === id);
  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  renderCart();
  updateCartCount();
  showToast(`${product.name} added to cart`);
}

function removeFromCart(id) {
  cart = cart.filter(item => item._id !== id);
  saveCart();
  renderCart();
  updateCartCount();
}

function renderCart() {
  const itemsEl = document.getElementById('cartItems');
  const footerEl = document.getElementById('cartFooter');

  if (!cart.length) {
    itemsEl.innerHTML = `<div class="cart-empty"><p>Your cart is empty</p><br><span style="font-size:13px;color:var(--text-muted)">Start adding luxury items</span></div>`;
    footerEl.innerHTML = '';
    return;
  }

  itemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200'" />
      <div class="cart-item-info">
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-price">$${item.price.toLocaleString()} × ${item.qty}</p>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart('${item._id}')">✕</button>
    </div>
  `).join('');

  const total = cart.reduce((sum, item) => sum + item.price * (item.qty || 1), 0);

  footerEl.innerHTML = `
    <div class="cart-total">
      <span>Total</span>
      <span>$${total.toLocaleString()}</span>
    </div>
    <button class="checkout-btn" onclick="checkout()">Proceed to Checkout</button>
  `;
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  document.getElementById('cartCount').textContent = count;
}

function saveCart() {
  localStorage.setItem('luxe_cart', JSON.stringify(cart));
}

function toggleCart() {
  document.getElementById('cartSidebar').classList.toggle('open');
  document.getElementById('cartOverlay').classList.toggle('open');
  document.body.style.overflow = document.getElementById('cartSidebar').classList.contains('open') ? 'hidden' : '';
}

document.getElementById('cartBtn').addEventListener('click', toggleCart);

function checkout() {
  showToast('Checkout feature coming soon!');
}

// ===== TOAST =====
let toastTimer;
function showToast(msg) {
  let toast = document.getElementById('luxe-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'luxe-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ===== KEYBOARD ESC =====
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal();
    if (document.getElementById('cartSidebar').classList.contains('open')) toggleCart();
  }
});
