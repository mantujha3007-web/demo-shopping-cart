/* =========================================================
   NEXURA — Main Application Logic
   Serverless E-Commerce | All data in localStorage
   ========================================================= */

'use strict';

/* ── Product Catalog ─────────────────────────────────────── */
const PRODUCTS = [
  {
    id: 1,
    name: 'QuantumBoost X1',
    category: 'Sneakers',
    price: 5999,
    oldPrice: 8999,
    rating: 4.8,
    reviews: 324,
    tags: ['footwear','sports','trending','new'],
    image: 'assets/product_sneakers.png',
    colors: ['#ffffff','#00d4ff','#7c3aed'],
    sizes: ['6','7','8','9','10','11'],
    description: 'Futuristic running shoes with quantum foam sole technology. Ultra-light carbon fibre upper for maximum performance and style.',
    inStock: true
  },
  {
    id: 2,
    name: 'AuraWatch Pro',
    category: 'Watches',
    price: 15999,
    oldPrice: 22999,
    rating: 4.9,
    reviews: 512,
    tags: ['accessories','electronics','premium','trending'],
    image: 'assets/product_watch.png',
    colors: ['#c0c0c0','#1a1a2e','#d4af37'],
    sizes: ['S','M','L'],
    description: 'Smart luxury watch combining precision movement with an AMOLED health display. 14-day battery life, 5ATM water resistance.',
    inStock: true
  },
  {
    id: 3,
    name: 'NovaBass Ultra',
    category: 'Audio',
    price: 8499,
    oldPrice: 11999,
    rating: 4.7,
    reviews: 891,
    tags: ['audio','electronics','bestseller'],
    image: 'assets/product_headphones.png',
    colors: ['#1a1a1a','#7c3aed','#ef4444'],
    sizes: ['One Size'],
    description: '50mm neodymium drivers with 40-hour ANC playtime. Three-layered adaptive noise cancellation for pure, immersive audio.',
    inStock: true
  },
  {
    id: 4,
    name: 'Phantom Slim 360',
    category: 'Laptops',
    price: 89999,
    oldPrice: 109999,
    rating: 4.9,
    reviews: 203,
    tags: ['electronics','laptops','premium','trending'],
    image: 'assets/product_laptop.png',
    colors: ['#1a1a2e','#c0c0c0'],
    sizes: ['13"','15"'],
    description: 'Next-gen AI-accelerated laptop with an edge-to-edge OLED display, 4nm chip, and 24-hour active battery. Weighs only 890g.',
    inStock: true
  },
  {
    id: 5,
    name: 'Elysian Noir EDP',
    category: 'Fragrance',
    price: 3499,
    oldPrice: 5499,
    rating: 4.6,
    reviews: 647,
    tags: ['lifestyle','fragrance','premium'],
    image: 'assets/product_perfume.png',
    colors: ['#d4af37'],
    sizes: ['30ml','50ml','100ml'],
    description: 'A dark, seductive blend of black oud, smoked vetiver, and midnight jasmine. A signature scent for the modern elite.',
    inStock: true
  },
  {
    id: 6,
    name: 'QuantumBoost X2',
    category: 'Sneakers',
    price: 6999,
    oldPrice: 9999,
    rating: 4.7,
    reviews: 215,
    tags: ['footwear','sports','new'],
    image: 'assets/product_sneakers.png',
    colors: ['#ef4444','#1a1a1a'],
    sizes: ['6','7','8','9','10'],
    description: 'The upgraded X2 model with boost lace technology and reactive foam cushioning. Performance meets streetwear.',
    inStock: true
  },
  {
    id: 7,
    name: 'HaloSense Buds',
    category: 'Audio',
    price: 3999,
    oldPrice: 5500,
    rating: 4.5,
    reviews: 1203,
    tags: ['audio','electronics','bestseller','new'],
    image: 'assets/product_headphones.png',
    colors: ['#ffffff','#1a1a1a','#7c3aed'],
    sizes: ['One Size'],
    description: 'True wireless earbuds with 36hr total playback, spatial audio, and touch controls. IP55 dust & water resistant.',
    inStock: true
  },
  {
    id: 8,
    name: 'Velvet Aura EDP',
    category: 'Fragrance',
    price: 2799,
    oldPrice: 4200,
    rating: 4.4,
    reviews: 389,
    tags: ['lifestyle','fragrance'],
    image: 'assets/product_perfume.png',
    colors: ['#9c27b0'],
    sizes: ['30ml','50ml'],
    description: 'An enchanting velvet rose and raspberry blossom fragrance with a warm musk base. An everyday luxury.',
    inStock: true
  }
];

const PROMO_CODES = {
  NEXURA10: { discount: 10, type: 'percent', label: '10% Off' },
  SAVE20:   { discount: 20, type: 'percent', label: '20% Off' },
  FLAT500:  { discount: 500, type: 'flat',   label: '₹500 Off' },
  STUDENT:  { discount: 15, type: 'percent', label: '15% Student Discount' }
};

/* ── Cart State ──────────────────────────────────────────── */
const Cart = {
  get items() { return JSON.parse(localStorage.getItem('nexura_cart') || '[]'); },
  save(items) { localStorage.setItem('nexura_cart', JSON.stringify(items)); },

  add(productId, size, color) {
    const items = this.items;
    const existing = items.find(i => i.id === productId && i.size === size);
    if (existing) {
      existing.qty++;
    } else {
      const p = PRODUCTS.find(p => p.id === productId);
      if (!p) return;
      items.push({ id: p.id, name: p.name, price: p.price, image: p.image, size: size || p.sizes[0], color: color || p.colors[0], qty: 1 });
    }
    this.save(items);
    this.updateBadge();
    showToast(`${PRODUCTS.find(p=>p.id===productId)?.name} added to cart! 🛒`, 'success');
  },

  remove(productId, size) {
    const items = this.items.filter(i => !(i.id === productId && i.size === size));
    this.save(items);
    this.updateBadge();
  },

  updateQty(productId, size, delta) {
    const items = this.items;
    const item = items.find(i => i.id === productId && i.size === size);
    if (item) {
      item.qty = Math.max(1, item.qty + delta);
      this.save(items);
    }
  },

  get total() { return this.items.reduce((s, i) => s + i.price * i.qty, 0); },
  get count()  { return this.items.reduce((s, i) => s + i.qty, 0); },

  updateBadge() {
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = this.count;
      el.style.display = this.count > 0 ? 'flex' : 'none';
    });
  }
};

/* ── Wishlist State ──────────────────────────────────────── */
const Wishlist = {
  get items() { return JSON.parse(localStorage.getItem('nexura_wishlist') || '[]'); },
  toggle(id) {
    const w = this.items;
    const idx = w.indexOf(id);
    if (idx > -1) w.splice(idx, 1);
    else w.push(id);
    localStorage.setItem('nexura_wishlist', JSON.stringify(w));
    return idx === -1;
  },
  has(id) { return this.items.includes(id); }
};

/* ── Theme ───────────────────────────────────────────────── */
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('nexura_theme', t);
  document.querySelectorAll('.theme-dot').forEach(d => {
    d.classList.toggle('active', d.dataset.theme === t);
  });
}
function loadTheme() { applyTheme(localStorage.getItem('nexura_theme') || 'purple'); }

/* ── Toast Notifications ─────────────────────────────────── */
function showToast(msg, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span class="toast-msg">${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100%)'; toast.style.transition = 'all .3s'; setTimeout(() => toast.remove(), 350); }, 3200);
}

/* ── Navbar Scroll Effect ───────────────────────────────── */
function initNavbar() {
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 50));
}

/* ── Voice Search ────────────────────────────────────────── */
function initVoiceSearch() {
  const voiceBtn = document.querySelector('.voice-btn');
  const searchInput = document.querySelector('.search-input');
  if (!voiceBtn || !searchInput) return;

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    voiceBtn.style.display = 'none';
    return;
  }
  const recognition = new SpeechRec();
  recognition.continuous = false;
  recognition.lang = 'en-IN';
  recognition.interimResults = false;

  voiceBtn.addEventListener('click', () => {
    if (voiceBtn.classList.contains('listening')) {
      recognition.stop();
      voiceBtn.classList.remove('listening');
      voiceBtn.innerHTML = '🎤';
    } else {
      recognition.start();
      voiceBtn.classList.add('listening');
      voiceBtn.innerHTML = '⏹️';
      showToast('Listening… speak your search 🎤', 'info');
    }
  });

  recognition.onresult = (e) => {
    const transcript = e.results[0][0].transcript;
    searchInput.value = transcript;
    searchInput.dispatchEvent(new Event('input'));
    showToast(`Searched: "${transcript}"`, 'success');
  };
  recognition.onend = () => {
    voiceBtn.classList.remove('listening');
    voiceBtn.innerHTML = '🎤';
  };
  recognition.onerror = () => {
    voiceBtn.classList.remove('listening');
    voiceBtn.innerHTML = '🎤';
    showToast('Voice search error. Try again.', 'error');
  };
}

/* ── AI Recommendations ──────────────────────────────────── */
function getRecommendations(productId, count = 4) {
  const source = PRODUCTS.find(p => p.id === productId);
  if (!source) return PRODUCTS.slice(0, count);
  const scored = PRODUCTS
    .filter(p => p.id !== productId)
    .map(p => {
      const shared = p.tags.filter(t => source.tags.includes(t)).length;
      const sameCategory = p.category === source.category ? 3 : 0;
      return { ...p, score: shared + sameCategory };
    })
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, count);
}

/* ── Product Card Builder ─────────────────────────────────── */
function buildProductCard(p) {
  const liked = Wishlist.has(p.id);
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return `
  <div class="product-card tilt" data-id="${p.id}" onclick="goProduct(${p.id})">
    <div class="product-img-wrap">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      ${discount ? `<div class="product-tag"><span class="badge badge-danger">-${discount}%</span></div>` : ''}
      <div class="product-actions">
        <button class="product-action-btn wishlist-btn ${liked ? 'liked' : ''}" onclick="event.stopPropagation();toggleWishlist(${p.id},this)" title="Wishlist">
          ${liked ? '❤️' : '🤍'}
        </button>
        <button class="product-action-btn" onclick="event.stopPropagation();openAR(${p.id})" title="AR Try-On">🔮</button>
      </div>
    </div>
    <div class="product-info">
      <div class="product-category">${p.category}</div>
      <div class="product-name">${p.name}</div>
      <div class="product-rating">
        <span class="stars">${'★'.repeat(Math.floor(p.rating))}${'☆'.repeat(5-Math.floor(p.rating))}</span>
        ${p.rating} <span>(${p.reviews.toLocaleString()})</span>
      </div>
      <div class="product-footer">
        <div>
          <span class="product-price">₹${p.price.toLocaleString()}</span>
          ${p.oldPrice ? `<span class="product-old-price">₹${p.oldPrice.toLocaleString()}</span>` : ''}
        </div>
        <button class="add-cart-btn" onclick="event.stopPropagation();addToCart(${p.id},null,null,this)">
          🛒 Add
        </button>
      </div>
    </div>
  </div>`;
}

/* ── Actions ─────────────────────────────────────────────── */
function addToCart(id, size, color, btn) {
  Cart.add(id, size, color);
  if (btn) {
    btn.classList.add('added');
    btn.textContent = '✓ Added!';
    setTimeout(() => { btn.classList.remove('added'); btn.innerHTML = '🛒 Add'; }, 1800);
  }
}

function toggleWishlist(id, btn) {
  const added = Wishlist.toggle(id);
  btn.classList.toggle('liked', added);
  btn.textContent = added ? '❤️' : '🤍';
  showToast(added ? 'Added to Wishlist ❤️' : 'Removed from Wishlist', added ? 'success' : 'info');
}

function goProduct(id) {
  window.location.href = `product-detail.html?id=${id}`;
}

/* ── 3D Tilt Effect ──────────────────────────────────────── */
function initTilt() {
  document.querySelectorAll('.tilt').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - .5;
      const y = (e.clientY - r.top)  / r.height - .5;
      card.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-8px) scale(1.01)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ── Intersection Observer for Fade-Up ───────────────────── */
function initScrollAnims() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.style.opacity = '1'; e.target.style.transform = 'translateY(0)'; } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.fade-up').forEach(el => {
    el.style.opacity = '0'; el.style.transform = 'translateY(24px)'; el.style.transition = 'opacity .6s ease, transform .6s ease';
    obs.observe(el);
  });
}

/* ── AR Try-On Simulator ─────────────────────────────────── */
function openAR(productId) {
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return;
  let overlay = document.getElementById('ar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'ar-overlay';
    overlay.className = 'ar-overlay';
    overlay.innerHTML = `
      <div class="ar-box">
        <button class="ar-close" onclick="closeAR()">✕</button>
        <h3 style="margin-bottom:8px">🔮 AR Try-On</h3>
        <p style="color:var(--text-muted);font-size:.85rem;margin-bottom:12px">See how <strong id="ar-product-name"></strong> looks on you</p>
        <div class="ar-canvas-wrap">
          <canvas id="ar-canvas" width="380" height="280"></canvas>
        </div>
        <p style="font-size:.78rem;color:var(--text-muted);margin-top:8px">✨ Simulated AR preview — actual AR requires camera access on supported devices</p>
        <button class="btn btn-primary" style="margin-top:16px;width:100%" onclick="goProduct(${productId})">View Full Details</button>
      </div>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', e => { if (e.target === overlay) closeAR(); });
  }
  document.getElementById('ar-product-name').textContent = p.name;
  drawARCanvas(p);
  overlay.classList.add('open');
}

function closeAR() {
  const o = document.getElementById('ar-overlay');
  if (o) o.classList.remove('open');
}

function drawARCanvas(p) {
  const canvas = document.getElementById('ar-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  // Background gradient
  const grad = ctx.createLinearGradient(0,0,W,H);
  grad.addColorStop(0, '#0d0f1e');
  grad.addColorStop(1, '#1a0a2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,W,H);

  // Grid lines
  ctx.strokeStyle = 'rgba(124,58,237,0.15)';
  ctx.lineWidth = 1;
  for (let x=0; x<W; x+=30) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
  for (let y=0; y<H; y+=30) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

  // Silhouette figure
  ctx.fillStyle = 'rgba(160,140,200,0.25)';
  ctx.beginPath(); ctx.arc(190,60,35,0,Math.PI*2); ctx.fill(); // head
  ctx.fillRect(155,100,70,110); // torso
  ctx.fillRect(148,210,40,90); // left leg
  ctx.fillRect(202,210,40,90); // right leg
  ctx.fillRect(110,103,45,70); // left arm
  ctx.fillRect(225,103,45,70); // right arm

  // Product overlay glow
  const cx = p.category === 'Sneakers' ? 190 : p.category === 'Watches' ? 155 : 190;
  const cy = p.category === 'Sneakers' ? 300 : p.category === 'Watches' ? 175 : 135;
  const glowColor = p.colors[0] || '#7c3aed';
  const radGrad = ctx.createRadialGradient(cx, cy, 5, cx, cy, 80);
  radGrad.addColorStop(0, glowColor + 'cc');
  radGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = radGrad;
  ctx.beginPath(); ctx.arc(cx, cy, 80, 0, Math.PI*2); ctx.fill();

  // Product image overlay
  const img = new Image();
  img.onload = () => {
    const px = p.category === 'Sneakers' ? 130 : p.category === 'Watches' ? 110 : 120;
    const py = p.category === 'Sneakers' ? 250 : p.category === 'Watches' ? 145 : 90;
    const pw = p.category === 'Sneakers' ? 130 : 80;
    const ph = p.category === 'Sneakers' ? 70  : 80;
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.drawImage(img, px, py, pw, ph);
    ctx.restore();
    // Label
    ctx.fillStyle = glowColor;
    ctx.font = 'bold 13px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('← ' + p.name + ' →', W/2, H-12);
  };
  img.src = p.image;
}

/* ── Confetti ────────────────────────────────────────────── */
function launchConfetti() {
  let canvas = document.getElementById('confetti-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'confetti-canvas';
    document.body.appendChild(canvas);
  }
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const particles = Array.from({length: 200}, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    r: Math.random() * 6 + 4,
    color: ['#7c3aed','#a855f7','#06b6d4','#22c55e','#f59e0b','#ef4444','#fff'][Math.floor(Math.random()*7)],
    tilt: Math.random() * 10 - 5,
    speed: Math.random() * 3 + 2
  }));
  let raf;
  function draw() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p => {
      p.y += p.speed; p.tilt += .1;
      ctx.beginPath(); ctx.fillStyle = p.color; ctx.globalAlpha = .85;
      ctx.ellipse(p.x + Math.sin(p.tilt)*6, p.y, p.r, p.r*0.4, p.tilt, 0, Math.PI*2);
      ctx.fill();
      if (p.y > canvas.height) { p.y = -10; p.x = Math.random()*canvas.width; }
    });
    raf = requestAnimationFrame(draw);
  }
  draw();
  setTimeout(() => { cancelAnimationFrame(raf); canvas.remove(); }, 5000);
}

/* ── Animated Number Counter ─────────────────────────────── */
function animateCounter(el, target, duration = 1500) {
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start += step;
    if (start >= target) { el.textContent = target.toLocaleString(); clearInterval(timer); return; }
    el.textContent = Math.floor(start).toLocaleString();
  }, 16);
}

/* ── Global Init ─────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  loadTheme();
  Cart.updateBadge();
  initNavbar();
  initVoiceSearch();
  initScrollAnims();
  setTimeout(initTilt, 100);

  // Theme switcher
  document.querySelectorAll('.theme-dot').forEach(dot => {
    dot.addEventListener('click', () => applyTheme(dot.dataset.theme));
  });

  // Mobile nav toggle
  const toggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      const open = navLinks.style.display === 'flex';
      navLinks.style.display = open ? '' : 'flex';
      navLinks.style.flexDirection = 'column';
      navLinks.style.position = 'absolute';
      navLinks.style.top = '70px';
      navLinks.style.left = '0';
      navLinks.style.right = '0';
      navLinks.style.background = 'rgba(8,11,20,.97)';
      navLinks.style.padding = '16px 24px 24px';
      navLinks.style.backdropFilter = 'blur(20px)';
      if (open) navLinks.removeAttribute('style');
    });
  }
});
