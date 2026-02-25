// ========== FOUWAD — Ecommerce logic (prices in Ghana Cedis) ==========

function formatCedis(amount) {
  return '₵' + Number(amount).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const products = [
  { id: '1', name: 'Nexus Pro Home', team: 'Elite', number: '7', price: 249, badge: 'New' },
  { id: '2', name: 'Velocity Away', team: 'Elite', number: '10', price: 269, badge: 'Bestseller' },
  { id: '3', name: 'Retro 90s Stripes', team: 'Retro', number: '9', price: 229, badge: null },
  { id: '4', name: 'National Pride', team: 'National', number: '11', price: 279, badge: null },
  { id: '5', name: 'Phantom Third', team: 'Elite', number: '22', price: 259, badge: null },
  { id: '6', name: 'Classic Marble', team: 'Retro', number: '8', price: 239, badge: null },
];

let cart = [];

// ---------- Loader ----------
function initLoader() {
  const loader = document.getElementById('loader');
  const mainSite = document.getElementById('main-site');

  // Simulate load (progress bar runs 2s in CSS; wait then switch)
  const minLoadTime = 2500;
  const start = performance.now();

  function finishLoad() {
    loader.classList.add('loaded');
    mainSite.classList.remove('hidden');
    document.body.style.overflow = '';
    window.dispatchEvent(new Event('fouwa-loaded'));
  }

  window.addEventListener('load', () => {
    const elapsed = performance.now() - start;
    const delay = Math.max(0, minLoadTime - elapsed);
    setTimeout(finishLoad, delay);
  });

  // Fallback if load event already fired
  if (document.readyState === 'complete') {
    const elapsed = performance.now() - start;
    setTimeout(finishLoad, Math.max(0, minLoadTime - elapsed));
  }
}

// ---------- Product grid + filter ----------
let currentFilter = 'All';

function getFilteredProducts() {
  if (currentFilter === 'All') return products;
  return products.filter((p) => p.team.toLowerCase() === currentFilter.toLowerCase());
}

function renderProducts() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  const list = getFilteredProducts();
  grid.innerHTML = list
    .map(
      (p) => `
    <article class="product-card" data-id="${p.id}" data-team="${p.team}">
      <div class="product-card-inner">
        <div class="product-card-image">
          <span class="product-card-shine" aria-hidden="true"></span>
          ${p.badge ? `<span class="product-badge product-badge--${p.badge.toLowerCase()}">${p.badge}</span>` : ''}
          <span class="jersey-number">${p.number}</span>
        </div>
        <div class="product-card-body">
          <h3 class="product-card-title">${p.name}</h3>
          <p class="product-card-meta">${p.team} · #${p.number}</p>
          <div class="product-card-footer">
            <span class="product-price">${formatCedis(p.price)}</span>
            <button type="button" class="btn btn-add" data-id="${p.id}">Shop now</button>
          </div>
        </div>
      </div>
    </article>
  `
    )
    .join('');

  if (list.length === 0) {
    grid.innerHTML = '<p class="product-grid-empty">No jerseys in this collection yet.</p>';
    return;
  }

  grid.querySelectorAll('.btn-add').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.dataset.id;
      addToCart(id);
      showToast('Added to cart');
    });
  });

  initCardTilt();
}

function initCollectionFilter() {
  const filterEl = document.getElementById('collectionFilter');
  if (!filterEl) return;
  filterEl.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterEl.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter || 'All';
      renderProducts();
    });
  });
}

// ---------- Toast ----------
function showToast(message) {
  const existing = document.getElementById('toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.id = 'toast';
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('toast--show'));
  setTimeout(() => {
    toast.classList.remove('toast--show');
    setTimeout(() => toast.remove(), 300);
  }, 2200);
}

// ---------- Cart ----------
function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((i) => i.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  updateCartUI();
  openCart();
}

function removeFromCart(productId) {
  cart = cart.filter((i) => i.id !== productId);
  updateCartUI();
}

function updateCartUI() {
  const countEl = document.getElementById('cartCount');
  const itemsEl = document.getElementById('cartItems');
  const emptyEl = document.getElementById('cartEmpty');
  const totalEl = document.getElementById('cartTotal');

  if (!countEl || !itemsEl) return;

  const totalQty = cart.reduce((acc, i) => acc + i.qty, 0);
  const totalPrice = cart.reduce((acc, i) => acc + i.price * i.qty, 0);

  countEl.textContent = totalQty;
  countEl.classList.remove('cart-count--pop');
  void countEl.offsetWidth; // reflow
  if (totalQty > 0) countEl.classList.add('cart-count--pop');
  if (totalEl) totalEl.textContent = formatCedis(totalPrice);

  if (cart.length === 0) {
    if (emptyEl) {
      emptyEl.style.display = 'block';
      emptyEl.innerHTML = 'Your cart is empty.<br><a href="#shop" class="cart-empty-cta">Continue shopping</a>';
      emptyEl.querySelector('.cart-empty-cta')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeCart();
        document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
      });
    }
    itemsEl.querySelectorAll('.cart-item').forEach((n) => n.remove());
    return;
  }

  if (emptyEl) {
    emptyEl.style.display = 'none';
    emptyEl.innerHTML = 'Your cart is empty.';
  }
  itemsEl.querySelectorAll('.cart-item').forEach((n) => n.remove());

  cart.forEach((item) => {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <div class="cart-item-image"><span>${item.number}</span></div>
      <div class="cart-item-details">
        <div class="cart-item-title">${item.name}</div>
        <div class="cart-item-price">${formatCedis(item.price)} × ${item.qty}</div>
      </div>
      <button type="button" class="cart-item-remove" data-id="${item.id}">Remove</button>
    `;
    div.querySelector('.cart-item-remove').addEventListener('click', () => {
      removeFromCart(item.id);
    });
    itemsEl.appendChild(div);
  });
}

function openCart() {
  document.getElementById('cartDrawer').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.body.style.overflow = '';
}

// ---------- Cart drawer events ----------
function initCartDrawer() {
  const trigger = document.getElementById('cartTrigger');
  const backdrop = document.getElementById('cartBackdrop');
  const closeBtn = document.getElementById('cartClose');
  const checkoutBtn = document.getElementById('checkoutBtn');

  if (trigger) trigger.addEventListener('click', openCart);
  if (backdrop) backdrop.addEventListener('click', closeCart);
  if (closeBtn) closeBtn.addEventListener('click', closeCart);
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) return;
      alert('Checkout is for demo only. Your cart: ' + cart.length + ' item(s).');
      closeCart();
    });
  }
}

// ---------- Init ----------
initLoader();
renderProducts();
updateCartUI();
initCartDrawer();

// ---------- Back to top ----------
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  const toggle = () => {
    btn.classList.toggle('back-to-top--visible', window.scrollY > 400);
  };
  window.addEventListener('scroll', toggle, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ---------- Newsletter (cosmetic submit) ----------
function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Thanks! We\'ll be in touch.');
    form.reset();
  });
}

// Optional: render products after load so layout is correct
window.addEventListener('fouwa-loaded', () => {
  renderProducts();
  initCollectionFilter();
  initScrollAnimations();
  initBackToTop();
  initNewsletter();
  initParallax();
  initMagneticBtn();
});

// Scroll-triggered animations
function initScrollAnimations() {
  const sections = document.querySelectorAll('.shop, .collections, .about');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );
  sections.forEach((el) => observer.observe(el));
}

// ---------- 3D tilt on product cards ----------
function initCardTilt() {
  document.querySelectorAll('.product-card').forEach((card) => {
    const inner = card.querySelector('.product-card-inner');
    if (!inner) return;

    card.addEventListener('mouseenter', () => {
      card.classList.add('product-card--hover');
    });
    card.addEventListener('mouseleave', () => {
      card.classList.remove('product-card--hover');
      inner.style.transform = '';
    });
    card.addEventListener('mousemove', (e) => {
      if (!card.matches('.product-card--hover')) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const tiltX = Math.max(-8, Math.min(8, y * -12));
      const tiltY = Math.max(-8, Math.min(8, x * 12));
      inner.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
    });
  });
}

// ---------- Hero parallax ----------
function initParallax() {
  const hero = document.getElementById('hero');
  const content = document.querySelector('.hero-content');
  const visual = document.querySelector('.hero-visual');
  if (!hero || !content || !visual) return;

  const onScroll = () => {
    const rect = hero.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    const viewportCenter = window.innerHeight / 2;
    const offset = (center - viewportCenter) * 0.08;
    content.style.transform = `translateY(${offset * 0.5}px)`;
    visual.style.transform = `translateY(${offset * -0.5}px)`;
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ---------- Magnetic CTA (hero button follows cursor slightly) ----------
function initMagneticBtn() {
  const btn = document.querySelector('.hero-content .btn-primary');
  if (!btn) return;

  const maxMove = 8;
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    btn.style.transform = `translate(${x * maxMove}px, ${y * maxMove}px) translateY(-2px) scale(1.02)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
}
