(function () {
  'use strict';

  const CATEGORIES = [
    { id: 'cpu', label: 'CPUs', name: 'Processors', icon: 'cpu', image: './images/products/cpu-ryzen7-7700x.jpg' },
    { id: 'gpu', label: 'GPUs', name: 'Graphics Cards', icon: 'gpu', image: './images/products/gpu-colorful-rtx4080.jpg' },
    { id: 'ram', label: 'Memory', name: 'Memory', icon: 'ram', image: './images/products/Corsair Vengeance LPX 16GB DDR4 3200.png' },
    { id: 'storage', label: 'Storage', name: 'Storage', icon: 'storage', image: './images/products/Samsung 980 PRO 1TB NVMe Gen4.png' },
    { id: 'motherboard', label: 'Motherboards', name: 'Motherboards', icon: 'motherboard', image: './images/products/MSI MAG B550 Tomahawk.png' },
    { id: 'psu', label: 'Power Supplies', name: 'Power Supplies', icon: 'psu', image: './images/products/Corsair RM750e 750W 80+ Gold.png' },
    { id: 'peripherals', label: 'Peripherals', name: 'Peripherals', icon: 'box', image: './images/products/Apex Pro Mini Gen 3.png' }
  ];

  const LOCKER_CATEGORIES = [
    { id: 'cpu', label: 'CPU', icon: 'cpu', product: 'cpu', group: 'Core PC' },
    { id: 'gpu', label: 'GPU', icon: 'gpu', product: 'gpu', group: 'Core PC' },
    { id: 'motherboard', label: 'Motherboard', icon: 'motherboard', product: 'motherboard', group: 'Core PC' },
    { id: 'ram', label: 'RAM', icon: 'ram', product: 'ram', group: 'Core PC' },
    { id: 'storage', label: 'Storage', icon: 'storage', product: 'storage', group: 'Core PC' },
    { id: 'psu', label: 'Power Supply', icon: 'psu', product: 'psu', group: 'Core PC' },
    { id: 'monitor', label: 'Monitor', icon: 'monitor', product: 'peripherals', group: 'Display' },
    { id: 'mouse', label: 'Mouse', icon: 'mouse', product: 'peripherals', group: 'Gaming accessories' },
    { id: 'keyboard', label: 'Keyboard', icon: 'keyboard', product: 'peripherals', group: 'Gaming accessories' },
    { id: 'headset', label: 'Headset', icon: 'headset', product: 'peripherals', group: 'Gaming accessories' },
    { id: 'other', label: 'Other', icon: 'box', product: 'peripherals', group: 'Other gear' }
  ];

  const LOCKER_CATEGORY_ALIASES = {
    processor: 'cpu', processors: 'cpu', ryzen: 'cpu', intel: 'cpu',
    'graphics card': 'gpu', graphics: 'gpu', videocard: 'gpu', 'video card': 'gpu',
    mobo: 'motherboard', mainboard: 'motherboard',
    memory: 'ram', ddr4: 'ram', ddr5: 'ram',
    ssd: 'storage', hdd: 'storage', nvme: 'storage', drive: 'storage',
    'power supply': 'psu', psu: 'psu', powersupply: 'psu',
    display: 'monitor', screen: 'monitor',
    mice: 'mouse', keyboard: 'keyboard', keys: 'keyboard',
    headphones: 'headset', headphone: 'headset', audio: 'headset',
    peripheral: 'other', accessories: 'other', accessory: 'other'
  };

  const FREE_SHIPPING = 50000;
  const STANDARD_SHIPPING = 350;
  const EXPRESS_SHIPPING = 450;

  const ICONS = {
    cpu: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9" y="9" width="6" height="6" rx=".5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    gpu: '<rect x="2" y="7" width="20" height="11" rx="2"/><circle cx="8" cy="12.5" r="2.2"/><circle cx="16" cy="12.5" r="2.2"/><path d="M6 18v3M18 18v3"/>',
    ram: '<rect x="2" y="8" width="20" height="8" rx="1.5"/><path d="M6 8v8M10 8v8M14 8v8M18 8v8M2 18h20"/>',
    storage: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v9M12 4v9M17 4v9"/><circle cx="7" cy="17" r=".8"/><circle cx="12" cy="17" r=".8"/><circle cx="17" cy="17" r=".8"/>',
    motherboard: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="6" height="6" rx=".5"/><path d="M16 7h2M16 10h2M7 16h11M7 19h5"/>',
    psu: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="9" cy="12" r="3"/><path d="M15 9h3M15 12h3M15 15h3"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.5-1.2L21 7H6"/>',
    user: '<circle cx="12" cy="8" r="3.4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    arrowRight: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13M10 11v5M14 11v5"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>',
    check: '<path d="M4 12.5 9 17.5 20 6.5"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.7 7.5 9 4.3-1.3 7.5-4.5 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
    truck: '<path d="M2 6h11v10H2zM13 9h4l3 3v4h-7"/><circle cx="6" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/>',
    lock: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
    wallet: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5.5A2.5 2.5 0 0 1 3 16.5z"/><path d="M3 8h18M16 13h2"/>',
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9v6M18 9v6"/>',
    chevronRight: '<path d="m9 5 7 7-7 7"/>',
    edit: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 6.5 3 3"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    box: '<path d="m12 3 9 4.5v9L12 21l-9-4.5v-9z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
    orders: '<path d="M6 3h9l5 5v13H6z"/><path d="M14 3v6h6M9 13h6M9 17h6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8-.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    external: '<path d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18M10.6 5.2A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a18.4 18.4 0 0 1-3.3 4.2M6.6 6.6A18.5 18.5 0 0 0 2 12s3.6 7 10 7a10.8 10.8 0 0 0 4.4-.9M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    alert: '<path d="M12 3 2.5 20h19z"/><path d="M12 9v5M12 17h.01"/>',
    chart: '<path d="M3 3v18h18M7 15v3M12 10v8M17 6v12"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8a1 1 0 0 1 1-1z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    x: '<path d="M4 4l16 16M20 4 4 20"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    mouse: '<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 7v4"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>',
    headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="13" width="4" height="6" rx="2"/><rect x="18" y="13" width="4" height="6" rx="2"/>',
    controller: '<path d="M6 12h4M8 10v4M16 11h.01M18 13h.01"/><path d="M7 7h10a5 5 0 0 1 4.9 6l-.7 3a3 3 0 0 1-5.1 1.4L15 16H9l-1.1 1.4A3 3 0 0 1 2.8 16l-.7-3A5 5 0 0 1 7 7z"/>',
    webcam: '<circle cx="12" cy="11" r="5"/><path d="M12 16v4M8 20h8M19 6l1-1"/>',
    sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/>'
  };

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.prototype.slice.call((root || document).querySelectorAll(selector));

  function icon(name, cls) {
    const body = ICONS[name] || '';
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  function hydrateIcons(root) {
    $$('[data-icon]', root).forEach(function (el) {
      if (el.dataset.hydrated) return;
      el.innerHTML = icon(el.dataset.icon);
      el.dataset.hydrated = '1';
    });
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function money(value) {
    return '\u20B1' + Math.round(Number(value) || 0).toLocaleString('en-PH');
  }

  function slugify(value) {
    return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function discountPercent(product) {
    if (!product || !product.oldPrice || product.oldPrice <= product.price) return 0;
    return Math.round((1 - product.price / product.oldPrice) * 100);
  }

  function toast(message) {
    let container = $('#toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<span class="toast__icon">' + icon('check') + '</span><strong>' + esc(message) + '</strong>';
    container.appendChild(el);
    window.setTimeout(function () {
      el.classList.add('is-out');
      window.setTimeout(function () { el.remove(); }, 320);
    }, 2800);
  }

  function productImage(product) {
    return product && product.image ? product.image : './images/products/placeholder.jpg';
  }

  function categoryFor(id) {
    return CATEGORIES.find(function (c) { return c.id === id; }) || { id: id, label: id, name: id, icon: 'box' };
  }

  function getProduct(id, products) {
    return (products || []).find(function (p) { return p.id === id; });
  }

  function stars(rating) {
    const count = Math.round(Number(rating) || 0);
    let html = '';
    for (let i = 0; i < 5; i++) {
      html += '<span style="opacity:' + (i < count ? '1' : '.22') + '">' + icon('star') + '</span>';
    }
    return html;
  }

  function productCard(product, reason) {
    const category = categoryFor(product.category);
    const discount = discountPercent(product);
    const stock = Number(product.stock) || 0;
    const detailUrl = 'product-detail.html?id=' + encodeURIComponent(product.id);
    const badge = product.badge
      ? '<span class="product-badge">' + esc(product.badge) + '</span>'
      : (discount > 0 ? '<span class="product-badge">-' + discount + '%</span>' : '');
    const reasonHtml = reason
      ? '<span class="product-reason">' + icon('sparkle') + '<span>' + esc(reason) + '</span></span>'
      : '';
    return '<article class="product-card' + (reason ? ' product-card--rec' : '') + '">' +
      '<a class="product-media" href="' + detailUrl + '">' +
        badge +
        reasonHtml +
        '<img src="' + esc(productImage(product)) + '" alt="' + esc(product.name) + '" loading="lazy" onerror="this.onerror=null;this.src=\'./images/products/placeholder.jpg\'">' +
      '</a>' +
      '<div class="product-body">' +
        '<span class="product-cat">' + esc(category.name) + '</span>' +
        '<h3 class="product-name"><a href="' + detailUrl + '">' + esc(product.name) + '</a></h3>' +
        '<div class="product-rating">' + icon('star') + esc(product.rating || '4.5') + ' <span>(' + esc(product.reviews || 0) + ')</span></div>' +
        '<div class="product-foot">' +
          '<div class="product-price">' +
            '<strong>' + money(product.price) + '</strong>' +
            (product.oldPrice && product.oldPrice > product.price ? '<del>' + money(product.oldPrice) + '</del>' : '') +
          '</div>' +
          '<button class="add-btn" type="button" data-add="' + esc(product.id) + '" aria-label="Add ' + esc(product.name) + ' to cart"' + (stock === 0 ? ' disabled' : '') + '>' + icon(stock === 0 ? 'alert' : 'plus') + '</button>' +
          (stock > 0 ? '<button class="btn btn--outline btn--buy-now" type="button" data-buy-now="' + esc(product.id) + '" aria-label="Buy now ' + esc(product.name) + '">Buy now</button>' : '') +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function categoryTile(category, count) {
    const bg = category && category.image ? esc(category.image) : './images/products/placeholder.jpg';
    const label = esc(category.name);
    return '<a class="cat-tile" href="catalog.html?category=' + encodeURIComponent(category.id) + '" style="background-image:linear-gradient(180deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.78) 100%), url(\'' + bg + '\')" aria-label="' + label + ' category">' +
      '<span class="cat-tile__name">' + label + '</span>' +
      '<span class="cat-tile__meta">' +
        '<span class="cat-tile__count">' + count + ' product' + (count === 1 ? '' : 's') + '</span>' +
        '<span class="cat-tile__arrow">' + icon('arrowRight') + '</span>' +
      '</span>' +
    '</a>';
  }

  // ============================================================
  // Supabase data layer
  // ============================================================

  function db() {
    return window.supabaseClient || null;
  }

  async function loadProducts() {
    const client = db();
    if (!client) return [];
    const { data, error } = await client
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      console.error('[GameGear] Load products failed:', error);
      return [];
    }
    return (data || []).map(function (p) {
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        brand: p.brand || '',
        price: Number(p.price) || 0,
        oldPrice: Number(p.old_price) || 0,
        stock: Number(p.stock) || 0,
        rating: Number(p.rating) || 0,
        reviews: Number(p.reviews) || 0,
        badge: p.badge || '',
        featured: Boolean(p.featured),
        image: p.image || './images/products/placeholder.jpg',
        description: p.description || '',
        specs: p.specs || {}
      };
    });
  }

  async function getCurrentUser() {
    const client = db();
    if (!client) return null;
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) return null;
    return data.user;
  }

  async function getCart() {
    const user = await getCurrentUser();
    if (!user) return [];
    const client = db();
    const { data, error } = await client
      .from('cart_items')
      .select('product_id, quantity')
      .eq('user_id', user.id);
    if (error) {
      console.error('[GameGear] Load cart failed:', error);
      return [];
    }
    return (data || []).map(function (item) {
      return { id: item.product_id, qty: item.quantity };
    });
  }

  async function getCartDetailed() {
    const user = await getCurrentUser();
    if (!user) return { items: [], count: 0, subtotal: 0 };
    const client = db();
    const { data, error } = await client
      .from('cart_items')
      .select('product_id, quantity, products(id, name, category, brand, price, old_price, stock, rating, reviews, badge, featured, image, description, specs)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });
    if (error) {
      console.error('Cart Fetch Error:', error);
      return { items: [], count: 0, subtotal: 0 };
    }
    const rows = data || [];
    // If Supabase join didn't resolve products (schema cache), fall back to separate product fetch
    const needFallback = rows.some(function (row) { return !row.products; });
    let productsById = {};
    if (needFallback) {
      const productIds = rows.map(function (row) { return row.product_id; }).filter(Boolean);
      if (productIds.length) {
        const { data: prodData } = await client
          .from('products')
          .select('id, name, category, brand, price, old_price, stock, rating, reviews, badge, featured, image, description, specs')
          .in('id', productIds);
        (prodData || []).forEach(function (p) { productsById[p.id] = p; });
      }
    }
    const items = rows.map(function (row) {
      const p = row.products || productsById[row.product_id];
      if (!p) return null;
      const product = {
        id: p.id,
        name: p.name,
        category: p.category,
        brand: p.brand || '',
        price: Number(p.price) || 0,
        oldPrice: Number(p.old_price) || 0,
        stock: Number(p.stock) || 0,
        rating: Number(p.rating) || 0,
        reviews: Number(p.reviews) || 0,
        badge: p.badge || '',
        featured: Boolean(p.featured),
        image: p.image || './images/products/placeholder.jpg',
        description: p.description || '',
        specs: p.specs || {}
      };
      return {
        id: product.id,
        qty: row.quantity,
        product: product,
        lineTotal: product.price * row.quantity
      };
    }).filter(Boolean);
    const count = items.reduce(function (sum, item) { return sum + item.qty; }, 0);
    const subtotal = items.reduce(function (sum, item) { return sum + item.lineTotal; }, 0);
    return { items: items, count: count, subtotal: subtotal };
  }

  async function updateCartBadge(pop) {
    const data = await getCartDetailed();
    const count = data.count;
    $$('[data-cart-badge]').forEach(function (badge) {
      badge.textContent = count;
      badge.hidden = count === 0;
      badge.classList.toggle('hidden', count === 0);
      if (pop) {
        badge.classList.remove('pop');
        void badge.offsetWidth;
        badge.classList.add('pop');
      }
    });
    $$('[data-cart-count]').forEach(function (el) {
      el.textContent = count;
    });
  }

  async function addToCart(id, qty) {
    const user = await getCurrentUser();
    if (!user) {
      window.location.href = 'auth.html';
      return false;
    }
    const client = db();
    const { data: productData, error: prodError } = await client
      .from('products')
      .select('stock, name')
      .eq('id', id)
      .single();
    if (prodError || !productData) {
      toast('This product is no longer available');
      return false;
    }
    const stock = Math.max(0, Number(productData.stock) || 0);
    if (stock === 0) {
      toast('This product is out of stock');
      return false;
    }
    const amount = Math.max(1, parseInt(qty, 10) || 1);
    const { data: existing } = await client
      .from('cart_items')
      .select('quantity')
      .eq('user_id', user.id)
      .eq('product_id', id)
      .maybeSingle();
    const current = existing ? existing.quantity : 0;
    if (current >= stock) {
      toast('Only ' + stock + ' unit' + (stock === 1 ? '' : 's') + ' in stock');
      return false;
    }
    const next = Math.min(current + amount, stock);
    if (existing) {
      await client
        .from('cart_items')
        .update({ quantity: next })
        .eq('user_id', user.id)
        .eq('product_id', id);
    } else {
      await client
        .from('cart_items')
        .insert({ user_id: user.id, product_id: id, quantity: next });
    }
    await updateCartBadge(true);
    toast('Added to cart: ' + productData.name);
    document.dispatchEvent(new Event('pchub:cart'));
    return true;
  }

  async function changeCartQty(id, delta) {
    const user = await getCurrentUser();
    if (!user) return;
    const client = db();
    const { data: existing } = await client
      .from('cart_items')
      .select('quantity, products(stock)')
      .eq('user_id', user.id)
      .eq('product_id', id)
      .maybeSingle();
    if (!existing) return;
    const stock = existing.products ? Math.max(0, Number(existing.products.stock) || 0) : 99;
    const next = existing.quantity + delta;
    if (next <= 0) {
      await removeFromCart(id);
      return;
    }
    if (next > stock) {
      toast('Only ' + stock + ' unit' + (stock === 1 ? '' : 's') + ' available');
      return;
    }
    await client
      .from('cart_items')
      .update({ quantity: next })
      .eq('user_id', user.id)
      .eq('product_id', id);
    await updateCartBadge(false);
    document.dispatchEvent(new Event('pchub:cart'));
  }

  async function setCartQty(id, value) {
    const user = await getCurrentUser();
    if (!user) return;
    const client = db();
    const { data: productData } = await client
      .from('products')
      .select('stock')
      .eq('id', id)
      .single();
    const stock = productData ? Math.max(1, Number(productData.stock) || 1) : 99;
    const next = Math.max(1, Math.min(parseInt(value, 10) || 1, stock));
    await client
      .from('cart_items')
      .update({ quantity: next })
      .eq('user_id', user.id)
      .eq('product_id', id);
    await updateCartBadge(false);
    document.dispatchEvent(new Event('pchub:cart'));
  }

  async function removeFromCart(id, silent) {
    const user = await getCurrentUser();
    if (!user) return;
    const client = db();
    await client
      .from('cart_items')
      .delete()
      .eq('user_id', user.id)
      .eq('product_id', id);
    await updateCartBadge(!silent);
    document.dispatchEvent(new Event('pchub:cart'));
    if (!silent) toast('Item removed from cart');
  }

  function shippingFor(subtotal, method) {
    if (method === 'express') return EXPRESS_SHIPPING;
    return subtotal >= FREE_SHIPPING ? 0 : STANDARD_SHIPPING;
  }

  // ============================================================
  // Auth UI
  // ============================================================

  const Auth = window.GameGearAuth || null;
  let authState = { user: null, profile: null, configured: Boolean(Auth && Auth.configured) };
  let dashboardRole = 'customer';
  let myOrders = [];
  let checkoutSource = 'cart';
  let checkoutItems = [];

  function authClient() {
    return Auth && Auth.client ? Auth.client : null;
  }

  function currentRole() {
    return Auth ? Auth.roleOf(authState) : 'customer';
  }

  function roleTitle(role) {
    if (role === 'admin') return 'Admin';
    if (role === 'employee') return 'Employee';
    return 'Customer';
  }

  function isStaffRole(role) {
    return role === 'admin' || role === 'employee';
  }

  function currentUserName() {
    return Auth ? Auth.displayName(authState) : '';
  }

  function ensureAuthUI() {
    const actions = $('.header-actions');
    if (actions && !$('[data-account-widget]', actions)) {
      const widget = document.createElement('div');
      widget.className = 'header-user';
      widget.setAttribute('data-account-widget', '');
      widget.hidden = true;
      actions.insertBefore(widget, $('#menuToggle', actions) || null);
    }

    $$('.mobile-menu-actions').forEach(function (container) {
      if ($('[data-mobile-account]', container)) return;
      const block = document.createElement('div');
      block.className = 'mobile-account';
      block.setAttribute('data-mobile-account', '');
      block.hidden = true;
      container.insertBefore(block, container.firstChild);
    });

    ensureLockerLinks();
  }

  function ensureLockerLinks() {
    $$('.main-nav').forEach(function (nav) {
      if ($('[data-locker-link]', nav)) return;
      const link = document.createElement('a');
      link.href = 'profile.html';
      link.setAttribute('data-locker-link', '');
      link.textContent = 'My Locker';
      link.hidden = true;
      const adminLink = $('[data-role-link="admin"]', nav);
      nav.insertBefore(link, adminLink || null);
    });
    $$('.mobile-menu nav').forEach(function (nav) {
      if ($('[data-locker-link]', nav)) return;
      const link = document.createElement('a');
      link.href = 'profile.html';
      link.setAttribute('data-locker-link', '');
      link.innerHTML = 'My Locker <span>05</span>';
      link.hidden = true;
      const adminLink = $('[data-role-link="admin"]', nav);
      nav.insertBefore(link, adminLink || null);
    });
  }

  function bindLogoutButtons() {
    $$('[data-logout]').forEach(function (button) {
      if (button.dataset.boundLogout) return;
      button.dataset.boundLogout = '1';
      button.addEventListener('click', handleLogout);
    });
  }

  function handleLogout(event) {
    event.preventDefault();
    if (!Auth || !Auth.client) {
      window.location.href = 'index.html';
      return;
    }
    const buttons = $$('[data-logout]');
    buttons.forEach(function (button) { button.disabled = true; });
    Auth.signOut()
      .then(function () {
        renderAuthUI({ user: null, profile: null, configured: true });
        toast('Signed out');
        window.setTimeout(function () { window.location.href = 'index.html'; }, 150);
      })
      .catch(function (error) {
        buttons.forEach(function (button) { button.disabled = false; });
        toast('Could not sign out. Please try again.');
        try { console.error('[GameGear] Sign out failed:', error); } catch (e) {}
      });
  }

  function renderAuthUI(state) {
    authState = state || { user: null, profile: null };
    const loggedIn = Boolean(authState.user);
    const role = currentRole();
    const name = currentUserName();
    const roleLabel = roleTitle(role);
    const dashboardHref = isStaffRole(role) ? 'dashboard.html' : (loggedIn ? 'profile.html' : 'auth.html');
    const email = (authState.user && authState.user.email) || (authState.profile && authState.profile.email) || '';
    const initials = Auth ? Auth.initials(name || email) : '';

    $$('[data-role-link="admin"]').forEach(function (el) {
      el.hidden = role !== 'admin';
      el.style.display = role === 'admin' ? '' : 'none';
    });
    $$('[data-role-link="customer"]').forEach(function (el) {
      const show = !loggedIn;
      el.hidden = !show;
      el.style.display = show ? '' : 'none';
    });
    $$('[data-logout]').forEach(function (el) {
      el.removeAttribute('data-role-link');
      el.hidden = !loggedIn;
      el.style.display = loggedIn ? '' : 'none';
    });
    $$('[data-my-orders]').forEach(function (el) {
      el.hidden = !loggedIn;
      el.style.display = loggedIn ? '' : 'none';
    });
    $$('[data-locker-link]').forEach(function (el) {
      el.hidden = !loggedIn;
      el.style.display = loggedIn ? '' : 'none';
    });

    $$('[data-account-widget]').forEach(function (widget) {
      if (!loggedIn) {
        widget.hidden = true;
        widget.innerHTML = '';
        return;
      }
      widget.hidden = false;
      widget.innerHTML =
        '<a class="header-user__chip" href="' + dashboardHref + '" title="' + esc(name + (email ? ' \u00b7 ' + email : '')) + '">' +
          '<span class="header-user__avatar">' + esc(initials) + '</span>' +
          '<span class="header-user__text"><strong>' + esc(name) + '</strong><span>' + esc(roleLabel) + '</span></span>' +
        '</a>' +
        '<button class="icon-btn header-user__logout" type="button" data-logout aria-label="Log out" title="Log out">' + icon('logout') + '</button>';
    });

    $$('[data-mobile-account]').forEach(function (block) {
      if (!loggedIn) {
        block.hidden = true;
        block.innerHTML = '';
        return;
      }
      block.hidden = false;
      block.innerHTML =
        '<span class="mobile-account__avatar">' + esc(initials) + '</span>' +
        '<span class="mobile-account__text"><strong>' + esc(name) + '</strong><span>' + esc(email) + '</span></span>' +
        '<span class="role-badge">' + esc(roleLabel) + '</span>';
    });

    $$('.site-header .icon-btn[data-icon="user"]').forEach(function (link) {
      link.setAttribute('aria-label', loggedIn ? 'Account: ' + name + ' (' + roleLabel + ')' : 'Sign in to your account');
      link.setAttribute('href', loggedIn ? dashboardHref : 'auth.html');
    });

    bindLogoutButtons();
  }

  function initHeader() {
    const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

    ensureAuthUI();
    renderAuthUI(authState);

    $$('.main-nav a, .mobile-menu nav a').forEach(function (link) {
      const href = link.getAttribute('href') || '';
      if (href.indexOf('#') > -1 || link.hidden) return;
      const file = href.split('?')[0].split('/').pop().toLowerCase();
      link.classList.toggle('active', file === current);
    });

    const header = $('#siteHeader');
    if (header) {
      const onScroll = function () {
        header.classList.toggle('is-scrolled', window.scrollY > 6);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    const toggle = $('#menuToggle');
    const menu = $('#mobileMenu');
    if (toggle && menu) {
      const setMenu = function (open) {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menu.classList.toggle('is-open', open);
        document.body.classList.toggle('no-scroll', open);
      };

      toggle.addEventListener('click', function () {
        setMenu(!menu.classList.contains('is-open'));
      });
      $$('a, button', menu).forEach(function (el) {
        el.addEventListener('click', function () { if (!el.closest('[data-logout]')) setMenu(false); });
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false);
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth > 1024) setMenu(false);
      });
    }

    if (Auth && Auth.client) {
      Auth.resolve().then(renderAuthUI).catch(function () {
        renderAuthUI({ user: null, profile: null, configured: true });
      });

      if (!initHeader.authSubscribed) {
        initHeader.authSubscribed = true;
        Auth.client.auth.onAuthStateChange(function (event) {
          if (event === 'SIGNED_OUT') {
            renderAuthUI({ user: null, profile: null, configured: true });
            myOrders = [];
            lockerState = { items: [], error: null, loaded: false, userId: null };
            paintRecommendationGrids([], false, false);
          } else if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
            Auth.refresh().then(function () {
              renderAuthUI(authState);
              updateCartBadge(false);
              loadMyOrders();
              refreshRecommendations();
            });
          }
        });
      }
    }

    updateCartBadge(false);
  }

  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { observer.observe(el); });
  }

  function initNewsletter() {
    $$('[data-newsletter]').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const input = $('input[type="email"]', form);
        if (!input) return;
        const value = input.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          toast('Enter a valid email address');
          input.focus();
          return;
        }
        toast('You are on the list. Watch your inbox.');
        form.reset();
      });
    });
  }

  function initGlobalEvents() {
    document.addEventListener('click', function (event) {
      const addButton = event.target.closest('[data-add]');
      if (addButton) {
        event.preventDefault();
        const id = addButton.getAttribute('data-add');
        addToCart(id, 1);
        const previous = addButton.innerHTML;
        addButton.classList.add('is-added');
        addButton.innerHTML = icon('check');
        window.setTimeout(function () {
          addButton.classList.remove('is-added');
          addButton.innerHTML = previous;
        }, 1100);
        return;
      }

      const buyNow = event.target.closest('[data-buy-now]');
      if (buyNow) {
        event.preventDefault();
        const id = buyNow.getAttribute('data-buy-now');
        openBuyNowCheckout(id);
        return;
      }
    });

    window.addEventListener('storage', function (event) {
      updateCartBadge(true);
      document.dispatchEvent(new Event('pchub:cart'));
      if (event && event.key === LOCKER_STORAGE_KEY) refreshRecommendations();
    });

    if (!initGlobalEvents.lockerBound) {
      initGlobalEvents.lockerBound = true;
      document.addEventListener('pchub:locker', function () {
        refreshRecommendations();
      });
    }
  }

  // ============================================================
  // Hardware Locker + personalized recommendation engine
  // ============================================================

  const LOCKER_STORAGE_KEY = 'pchub:locker_rev';
  const lockerCategories = {};
  LOCKER_CATEGORIES.forEach(function (category) { lockerCategories[category.id] = category; });

  let lockerProductsCache = null;
  let lockerState = { items: [], error: null, loaded: false, userId: null };

  function lockerCategoryMeta(value) {
    const raw = String(value == null ? '' : value).trim().toLowerCase();
    if (!raw) return lockerCategories.other;
    if (lockerCategories[raw]) return lockerCategories[raw];
    for (let i = 0; i < LOCKER_CATEGORIES.length; i++) {
      const category = LOCKER_CATEGORIES[i];
      if (category.label.toLowerCase() === raw || raw.indexOf(category.id) > -1) return category;
    }
    const alias = LOCKER_CATEGORY_ALIASES[raw];
    if (alias && lockerCategories[alias]) return lockerCategories[alias];
    return lockerCategories.other;
  }

  function lockerCategoryKey(value) {
    return lockerCategoryMeta(value).id;
  }

  function lockTags(value) {
    if (Array.isArray(value)) {
      return value.map(function (tag) { return String(tag).trim(); }).filter(Boolean);
    }
    if (value && typeof value === 'object') {
      return Object.keys(value).map(function (key) {
        const entry = value[key];
        return typeof entry === 'string' || typeof entry === 'number' ? key + ': ' + entry : key;
      });
    }
    return String(value == null ? '' : value)
      .split(/[,\n;]+/)
      .map(function (tag) { return tag.trim(); })
      .filter(Boolean);
  }

  function productSpecText(product) {
    if (!product || !product.specs) return '';
    if (typeof product.specs === 'string') return product.specs;
    try {
      return Object.keys(product.specs).map(function (key) { return key + ' ' + product.specs[key]; }).join(' ');
    } catch (error) {
      return '';
    }
  }

  function lockerProductText(product) {
    return [product && product.name, product && product.brand, product && product.description, productSpecText(product)]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
  }

  function lockerProductType(product) {
    const text = lockerProductText(product);
    if (/keyboard|keycaps|hyper ?magnetic|actuation/.test(text)) return 'keyboard';
    if (/headset|headphone|ear ?pads?|earcup|graphene|neodymium|hi-res|boom mic|detachable blue/.test(text)) return 'headset';
    if (/mouse|dpi|cpi|smartwheel/.test(text)) return 'mouse';
    if (/monitor|display.*hz|1440p|2160p/.test(text)) return 'monitor';
    if (/webcam|brio|field of view/.test(text)) return 'other';
    if (/controller|gamepad|stratus/.test(text)) return 'other';
    return 'other';
  }

  function lockerPushTag(tags, tag) {
    const clean = String(tag == null ? '' : tag).trim();
    if (!clean) return;
    const exists = tags.some(function (existing) { return existing.toLowerCase() === clean.toLowerCase(); });
    if (!exists) tags.push(clean);
  }

  function lockerSpecValue(product, names) {
    const specs = product && product.specs;
    if (!specs || typeof specs !== 'object') return '';
    const wanted = names.map(function (name) { return name.toLowerCase(); });
    const keys = Object.keys(specs);
    for (let i = 0; i < keys.length; i++) {
      if (wanted.indexOf(keys[i].toLowerCase()) > -1) return String(specs[keys[i]] || '');
    }
    return '';
  }

  function lockerTagsFromProduct(product) {
    const text = lockerProductText(product);
    const tags = [];
    const type = lockerProductType(product);
    const category = product && product.category ? String(product.category).toLowerCase() : '';

    if (category === 'peripherals') {
      let peripheralLabel = lockerCategoryMeta(type).label;
      if (type === 'other') {
        if (/webcam|brio/.test(text)) peripheralLabel = 'Webcam';
        else if (/controller|gamepad|stratus/.test(text)) peripheralLabel = 'Controller';
      }
      lockerPushTag(tags, peripheralLabel);
    } else {
      lockerPushTag(tags, lockerCategoryMeta(category).label);
    }

    if (/am4/.test(text)) lockerPushTag(tags, 'AM4');
    if (/am5/.test(text)) lockerPushTag(tags, 'AM5');
    if (/lga\s?1700/.test(text)) lockerPushTag(tags, 'LGA1700');
    if (/lga\s?1851/.test(text)) lockerPushTag(tags, 'LGA1851');
    if (/ddr4/.test(text)) lockerPushTag(tags, 'DDR4');
    if (/ddr5/.test(text)) lockerPushTag(tags, 'DDR5');
    if (/wireless|bluetooth|2\.4\s?ghz|lightspeed|logi bolt/.test(text)) lockerPushTag(tags, 'Wireless');
    if (/\bwired\b|usb-c wired/.test(text)) lockerPushTag(tags, 'Wired');
    if (/4k|2160p/.test(text)) lockerPushTag(tags, '4K');
    else if (/1440p/.test(text)) lockerPushTag(tags, '1440p');
    else if (/1080p/.test(text)) lockerPushTag(tags, '1080p');
    if (/mechanical|hyper ?magnetic|omnipoint/.test(text)) lockerPushTag(tags, 'Mechanical');
    if (type === 'mouse') lockerPushTag(tags, 'Gaming Mouse');
    if (type === 'keyboard') lockerPushTag(tags, 'Keyboard');
    if (type === 'headset') lockerPushTag(tags, 'Gaming Headset');
    if (/webcam|brio/.test(text)) lockerPushTag(tags, 'Webcam');
    if (/controller|stratus/.test(text)) lockerPushTag(tags, 'Controller');
    if (/premium|flagship|4080|4090|5080|5090|7950|7900/.test(text)) lockerPushTag(tags, 'Premium');
    else if (/mid|3070|4070|5070|7700|7800/.test(text)) lockerPushTag(tags, 'Mid tier');
    else if (/entry|budget|value|5600|5060|7600/.test(text)) lockerPushTag(tags, 'Entry');

    if (category === 'storage') {
      if (/nvme/.test(text)) lockerPushTag(tags, 'NVMe');
      if (/pcie\s?5|gen\s?5/.test(text)) lockerPushTag(tags, 'PCIe 5.0');
      else if (/pcie\s?4|gen\s?4/.test(text)) lockerPushTag(tags, 'PCIe 4.0');
      if (/sata/.test(text)) lockerPushTag(tags, 'SATA');
      if (/m\.2/.test(text)) lockerPushTag(tags, 'M.2');
      const storageCapacity = (lockerSpecValue(product, ['capacity']) || text).match(/(\d+(?:\.\d+)?)\s*(tb|gb)\b/i);
      if (storageCapacity) lockerPushTag(tags, storageCapacity[1] + storageCapacity[2].toUpperCase());
    } else if (category === 'psu') {
      const wattage = lockerSpecValue(product, ['wattage']).match(/(\d{3,4})\s?w/i);
      if (wattage) lockerPushTag(tags, wattage[1] + 'W');
      const efficiency = (lockerSpecValue(product, ['efficiency']) || text).match(/80\s*plus\s*(gold|platinum|titanium|silver|bronze)/i);
      if (efficiency) lockerPushTag(tags, '80+ ' + efficiency[1].charAt(0).toUpperCase() + efficiency[1].slice(1).toLowerCase());
      if (/fully modular/.test(text)) lockerPushTag(tags, 'Fully Modular');
      if (/atx\s?3\.0/.test(text)) lockerPushTag(tags, 'ATX 3.0');
    } else if (category === 'gpu') {
      const memorySpec = lockerSpecValue(product, ['memory']);
      const vram = memorySpec.match(/(\d+)\s*gb/i);
      if (vram) lockerPushTag(tags, vram[1] + 'GB VRAM');
      const memoryType = memorySpec.match(/gddr\s?(\d+x?)/i);
      if (memoryType) lockerPushTag(tags, 'GDDR' + memoryType[1].toUpperCase());
      if (/dlss/.test(text)) lockerPushTag(tags, 'DLSS');
      if (/ray tracing/.test(text)) lockerPushTag(tags, 'Ray Tracing');
    } else if (category === 'cpu') {
      const cores = lockerSpecValue(product, ['cores / threads', 'cores', 'core count']).match(/(\d+)/);
      if (cores) lockerPushTag(tags, cores[1] + '-Core');
      if (/integrated/.test(text)) lockerPushTag(tags, 'Integrated Graphics');
    } else if (category === 'motherboard') {
      const chipset = lockerSpecValue(product, ['chipset']).match(/([a-z]?\d{3,4}[a-z]?)/i);
      if (chipset) lockerPushTag(tags, chipset[1].toUpperCase());
      const formFactor = lockerSpecValue(product, ['form factor']);
      if (/atx/i.test(formFactor)) lockerPushTag(tags, 'ATX');
      if (/wifi/i.test(text)) lockerPushTag(tags, 'WiFi');
    } else if (category === 'ram') {
      const speed = lockerSpecValue(product, ['speed']).match(/(\d{4})\s?mhz/i);
      if (speed) lockerPushTag(tags, speed[1] + 'MHz');
      const capacity = lockerSpecValue(product, ['capacity']).match(/(\d+)\s*gb/i);
      if (capacity) lockerPushTag(tags, capacity[1] + 'GB');
    } else if (category === 'peripherals') {
      if (/60% compact|60%/.test(text)) lockerPushTag(tags, '60%');
      if (/polling rate/.test(text)) lockerPushTag(tags, '1000Hz Polling');
      if (/rgb/.test(text)) lockerPushTag(tags, 'RGB');
    }

    if (!tags.length) lockerPushTag(tags, 'Standard');
    return tags;
  }

  function lockerProductByName(name) {
    const key = String(name == null ? '' : name).trim().toLowerCase();
    if (!key) return null;
    const list = Array.isArray(lockerProductsCache) ? lockerProductsCache : [];
    for (let i = 0; i < list.length; i++) {
      const product = list[i];
      if (product && String(product.name || '').trim().toLowerCase() === key) return product;
    }
    return null;
  }

  function lockerHydrateItem(item) {
    if (!item) return item;
    if (lockTags(item.specs_or_tags).length) return item;
    const product = lockerProductByName(item.device_name);
    const tags = product ? lockerTagsFromProduct(product) : [];
    if (tags.length) {
      item.specs_or_tags = tags;
    } else {
      item.specs_or_tags = [lockerCategoryMeta(item.category).label];
    }
    return item;
  }

  function lockerHydrateItems(items) {
    return (Array.isArray(items) ? items : []).map(lockerHydrateItem);
  }

  function lockerCompatibility(text) {
    const value = String(text || '').toLowerCase();
    const socketMatch = value.match(/\b(am4|am5|lga\s?1700|lga\s?1851)\b/);
    const memoryMatch = value.match(/\b(ddr[45])\b/);
    return {
      socket: socketMatch ? socketMatch[1].replace(/\s+/g, '') : '',
      memory: memoryMatch ? memoryMatch[1].toUpperCase() : '',
      wireless: /wireless|bluetooth|2\.4\s?ghz|lightspeed|logi bolt/.test(value)
    };
  }

  function lockerPriceTier(product) {
    const price = Number(product && product.price) || 0;
    if (price >= 15000) return 'premium';
    if (price >= 6000) return 'mid';
    return 'entry';
  }

  function lockerTierFrom(tags, items) {
    const text = tags.join(' ') + ' ' + items.map(function (item) { return item.device_name || ''; }).join(' ');
    const value = text.toLowerCase();
    if (/4k|premium|flagship|enthusiast|4080|4090|5080|5090|7950|7900/.test(value)) return 'premium';
    if (/1440p|\bmid\b|3070|4070|5070|7700|7800/.test(value)) return 'mid';
    if (/1080p|entry|budget|value|5600|5060|7600/.test(value)) return 'entry';
    return '';
  }

  function buildRecommendations(products, locker, limit) {
    const items = Array.isArray(locker) ? locker : [];
    if (!items.length) return [];

    const ownedKeys = {};
    const ownedNames = {};
    const ownedTags = [];
    items.forEach(function (item) {
      ownedKeys[lockerCategoryKey(item.category)] = true;
      const nameKey = String(item.device_name || '').trim().toLowerCase();
      if (nameKey) ownedNames[nameKey] = true;
      lockTags(item.specs_or_tags).forEach(function (tag) { ownedTags.push(tag); });
    });

    const has = function (key) { return Boolean(ownedKeys[key]); };
    const coreKeys = ['cpu', 'gpu', 'motherboard', 'ram', 'storage', 'psu'];
    const coreOwned = coreKeys.some(has);
    const hasDisplay = has('monitor');
    const pcOnDesk = coreOwned || hasDisplay;
    const peripheralKeys = ['monitor', 'mouse', 'keyboard', 'headset', 'other'].filter(has);
    const wirelessPref = ownedTags.some(function (tag) { return /wireless|bluetooth/i.test(tag); });
    const resolutionTag = ownedTags.map(function (tag) { return String(tag).trim().toLowerCase(); })
      .filter(function (tag) { return tag === '4k' || tag === '1440p' || tag === '1080p'; })[0] || '';
    const tier = lockerTierFrom(ownedTags, items);
    const socketTags = ownedTags.map(function (tag) { return String(tag).replace(/\s+/g, '').toLowerCase(); })
      .filter(function (tag) { return /^(am4|am5|lga1700|lga1851)$/.test(tag); });
    const memoryTags = ownedTags.map(function (tag) { return String(tag).toUpperCase(); })
      .filter(function (tag) { return /^(DDR4|DDR5)$/.test(tag); });
    const results = [];

    (products || []).forEach(function (product) {
      if (!product) return;
      const nameKey = String(product.name || '').trim().toLowerCase();
      if (ownedNames[nameKey]) return;

      const type = lockerProductType(product);
      const meta = lockerCompatibility(lockerProductText(product));
      let score = 0;
      let reason = '';

      if (product.category === 'peripherals') {
        if (has(type)) return;
        if (pcOnDesk) {
          if (type !== 'other') {
            score += 62;
            reason = hasDisplay ? 'Complements your saved Monitor' : 'Completes your Gaming Rig';
          } else {
            score += 22;
            reason = 'Adds to your gaming setup';
          }
        } else if (peripheralKeys.length) {
          score += 30;
          reason = peripheralKeys[0] === 'other'
            ? 'Pairs with your saved gear'
            : 'Pairs with your saved ' + lockerCategoryMeta(peripheralKeys[0]).label;
        } else {
          return;
        }
        if (wirelessPref && meta.wireless) {
          score += 20;
          if (!/Complements|Completes/.test(reason)) reason = 'Matches your wireless setup';
        }
        if (resolutionTag) {
          score += 8;
          if (reason === 'Completes your Gaming Rig') reason = 'Pairs with your ' + resolutionTag.toUpperCase() + ' setup';
        }
        const priceTier = lockerPriceTier(product);
        if (tier) score += priceTier === tier ? 14 : -5;
      } else {
        if (!pcOnDesk) return;
        if (has(product.category)) return;
        if (socketTags.length && meta.socket && socketTags.indexOf(meta.socket) === -1) return;
        if (memoryTags.length && meta.memory && memoryTags.indexOf(meta.memory) === -1) return;
        if (socketTags.length && meta.socket && socketTags.indexOf(meta.socket) > -1) {
          score += 44;
          reason = 'Matches your ' + meta.socket.toUpperCase() + ' platform';
        } else if (memoryTags.length && meta.memory && memoryTags.indexOf(meta.memory) > -1) {
          score += 34;
          reason = 'Matches your ' + meta.memory + ' memory';
        } else {
          score += 16;
          reason = 'Completes your Gaming Rig';
        }
        const priceTier = lockerPriceTier(product);
        if (tier) score += priceTier === tier ? 10 : -4;
      }

      score += (Number(product.rating) || 0) * 2;
      if (product.featured) score += 3;
      results.push({ product: product, score: score, reason: reason || 'Picked for your setup' });
    });

    results.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return (Number(b.product.rating) || 0) - (Number(a.product.rating) || 0);
    });

    return results.slice(0, limit || 8);
  }

  async function fetchLocker(userId) {
    const client = db();
    if (!client || !userId) return { items: [], error: null };
    const { data, error } = await client
      .from('user_hardware_locker')
      .select('id, user_id, device_name, category, specs_or_tags, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) {
      console.warn('[GameGear] Could not load hardware locker:', error.message);
      return { items: [], error: error };
    }
    return {
      items: (data || []).map(function (row) {
        return {
          id: row.id,
          user_id: row.user_id,
          device_name: row.device_name,
          category: row.category,
          specs_or_tags: row.specs_or_tags,
          created_at: row.created_at
        };
      }),
      error: null
    };
  }

  function lockerErrorCopy(error) {
    const message = String((error && error.message) || '');
    if (/user_hardware_locker|does not exist|schema cache/i.test(message)) {
      return 'Hardware Locker is not enabled yet. Run supabase/migration_hardware_locker.sql in the Supabase SQL Editor, then refresh.';
    }
    if (/row-level security|permission denied/i.test(message)) {
      return 'Your session cannot access the locker. Sign out, sign in again, and make sure RLS policies were applied.';
    }
    return message || 'Could not load your hardware locker.';
  }

  function showLockerNotice(message, isError) {
    const notice = $('#lockerNotice');
    if (!notice) return;
    notice.hidden = !message;
    notice.textContent = message || '';
    notice.classList.toggle('is-error', Boolean(isError));
  }

  function lockerCardHtml(item) {
    const category = lockerCategoryMeta(item.category);
    const tags = lockTags(item.specs_or_tags).slice(0, 6);
    const tagsHtml = tags.length
      ? '<div class="locker-tags">' + tags.map(function (tag) { return '<span>' + esc(tag) + '</span>'; }).join('') + '</div>'
      : '<div class="locker-tags locker-tags--empty"><span>No tags</span></div>';
    return '<article class="locker-card">' +
      '<span class="locker-card__icon">' + icon(category.icon) + '</span>' +
      '<div class="locker-card__body">' +
        '<span class="locker-card__cat">' + esc(category.label) + '</span>' +
        '<strong class="locker-card__name">' + esc(item.device_name) + '</strong>' +
        tagsHtml +
      '</div>' +
      '<button class="locker-card__remove" type="button" data-remove-locker="' + esc(item.id) + '" aria-label="Remove ' + esc(item.device_name) + ' from locker" title="Remove">' + icon('trash') + '</button>' +
    '</article>';
  }

  function renderLocker() {
    const items = lockerState.items || [];
    const count = $('#lockerCount');
    if (count) count.textContent = items.length + ' device' + (items.length === 1 ? '' : 's') + ' saved';

    const empty = $('#lockerEmpty');
    if (empty) empty.hidden = items.length > 0;

    const groupsRoot = $('#lockerGroups');
    if (!groupsRoot) return;
    if (!items.length) {
      groupsRoot.innerHTML = '';
      return;
    }

    const order = ['Core PC', 'Display', 'Gaming accessories', 'Other gear'];
    const groups = {};
    items.forEach(function (item) {
      const meta = lockerCategoryMeta(item.category);
      if (!groups[meta.group]) groups[meta.group] = [];
      groups[meta.group].push(item);
    });

    groupsRoot.innerHTML = order.filter(function (group) { return groups[group] && groups[group].length; }).map(function (group) {
      return '<div class="locker-group">' +
        '<div class="locker-group__head"><h3>' + esc(group) + '</h3><span>' + groups[group].length + '</span></div>' +
        '<div class="locker-cards">' + groups[group].map(lockerCardHtml).join('') + '</div>' +
      '</div>';
    }).join('');
  }

  function setProfileIdentity(state) {
    if (!state || !state.user) return;
    const name = Auth ? Auth.displayName(state) : '';
    const email = state.user.email || (state.profile && state.profile.email) || '';
    const role = Auth ? Auth.roleOf(state) : 'customer';
    const initials = Auth ? Auth.initials(name || email) : 'PC';
    const avatar = $('#profileAvatar');
    const nameEl = $('#profileName');
    const emailEl = $('#profileEmail');
    if (avatar) avatar.textContent = initials;
    if (nameEl) nameEl.textContent = name || 'Your profile';
    if (emailEl) emailEl.textContent = (email || 'Signed in') + ' \u00b7 ' + roleTitle(role);
  }

  function populateLockerProducts(products) {
    const select = $('#lockerProductSelect');
    if (!select) return;
    const list = (products || []).filter(Boolean).slice().sort(function (a, b) {
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
    if (!list.length) {
      select.innerHTML = '<option value="">No products available</option>';
      return;
    }
    select.innerHTML = '<option value="">Select a product&hellip;</option>' + list.map(function (product) {
      const meta = product.category === 'peripherals'
        ? lockerCategoryMeta(lockerProductType(product))
        : lockerCategoryMeta(product.category);
      return '<option value="' + esc(product.id) + '">' + esc(product.name) + ' \u2014 ' + esc(meta.label) + '</option>';
    }).join('');
  }

  function updateLockerProductHint() {
    const select = $('#lockerProductSelect');
    const hint = $('#lockerProductHint');
    if (!select || !hint) return;
    const product = (lockerProductsCache || []).find(function (entry) { return entry.id === select.value; });
    if (!product) {
      hint.textContent = 'Pick a part you already own. Platform tags are detected automatically.';
      return;
    }
    const tags = lockerTagsFromProduct(product);
    const meta = product.category === 'peripherals'
      ? lockerCategoryMeta(lockerProductType(product))
      : lockerCategoryMeta(product.category);
    hint.textContent = meta.label + (tags.length ? ' \u00b7 ' + tags.join(', ') : '');
  }

  async function currentLockerUser() {
    if (!Auth || !Auth.client) return null;
    try {
      const state = await Auth.resolve();
      return state && state.user ? state.user : null;
    } catch (error) {
      return null;
    }
  }

  function notifyLockerChange() {
    try {
      window.localStorage.setItem(LOCKER_STORAGE_KEY, String(Date.now()));
    } catch (error) {}
    document.dispatchEvent(new Event('pchub:locker'));
  }

  async function saveLockerDevice(payload) {
    const user = await currentLockerUser();
    if (!user) {
      toast('Sign in to save devices to your locker');
      return false;
    }
    const client = db();
    if (!client) {
      showLockerNotice('Supabase is not configured. Add your project URL and anon key in config.js.', true);
      return false;
    }
    const name = String(payload.name || '').trim();
    if (!name) {
      toast('Enter a device name first');
      return false;
    }
    const duplicate = (lockerState.items || []).some(function (item) {
      return String(item.device_name || '').trim().toLowerCase() === name.toLowerCase();
    });
    if (duplicate) {
      toast('That device is already in your locker');
      return false;
    }

    const row = {
      user_id: user.id,
      device_name: name,
      category: payload.category || 'Other',
      specs_or_tags: Array.isArray(payload.tags) ? payload.tags : []
    };
    const { data, error } = await client
      .from('user_hardware_locker')
      .insert(row)
      .select('id, user_id, device_name, category, specs_or_tags, created_at')
      .single();
    if (error) {
      console.error('[GameGear] Save locker device failed:', error);
      showLockerNotice(lockerErrorCopy(error), true);
      toast('Could not save that device');
      return false;
    }
    lockerState.items.unshift(data);
    lockerState.error = null;
    lockerState.loaded = true;
    lockerState.userId = user.id;
    showLockerNotice('', false);
    renderLocker();
    notifyLockerChange();
    toast('Saved to your locker: ' + name);
    return true;
  }

  async function removeLockerDevice(id) {
    const user = await currentLockerUser();
    if (!user) return;
    const client = db();
    if (!client) return;
    const item = (lockerState.items || []).find(function (entry) { return entry.id === id; });
    const { error } = await client
      .from('user_hardware_locker')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) {
      console.error('[GameGear] Remove locker device failed:', error);
      showLockerNotice(lockerErrorCopy(error), true);
      toast('Could not remove that device');
      return;
    }
    lockerState.items = (lockerState.items || []).filter(function (entry) { return entry.id !== id; });
    renderLocker();
    notifyLockerChange();
    toast('Removed ' + ((item && item.device_name) || 'device') + ' from your locker');
  }

  function paintRecommendationGrids(recs, loggedIn, hasLocker) {
    $$('[data-recommendation-grid]').forEach(function (grid) {
      const section = grid.closest('[data-recommendation-section]');
      const isProfileGrid = grid.id === 'lockerRecommendations';
      const empty = isProfileGrid ? $('#lockerRecommendationEmpty') : null;
      const sub = isProfileGrid ? $('#lockerRecommendationSub') : null;

      if (!loggedIn) {
        grid.innerHTML = '';
        if (section) section.hidden = true;
        return;
      }

      if (!recs.length) {
        grid.innerHTML = '';
        if (section) section.hidden = !isProfileGrid;
        if (empty) empty.hidden = false;
        if (sub) {
          sub.textContent = hasLocker
            ? 'Your saved gear is already well covered. Browse the catalog for an upgrade path.'
            : 'Add a device to your locker and the engine will suggest complementary gear.';
        }
        return;
      }

      if (section) section.hidden = false;
      if (empty) empty.hidden = true;
      if (sub) sub.textContent = 'Based on ' + (lockerState.items.length || 0) + ' saved device' + ((lockerState.items.length || 0) === 1 ? '' : 's') + ' and matching platform tags.';
      grid.innerHTML = recs.map(function (rec) { return productCard(rec.product, rec.reason); }).join('');
    });
  }

  async function refreshRecommendations(products, lockerOverride) {
    const grids = $$('[data-recommendation-grid]');
    if (!grids.length) return;
    const user = await currentLockerUser();
    if (!user) {
      paintRecommendationGrids([], false, false);
      return;
    }

    const list = Array.isArray(products) ? products : (lockerProductsCache || await loadProducts());
    lockerProductsCache = list;

    let lockerItems = lockerOverride;
    if (!Array.isArray(lockerItems)) {
      const result = await fetchLocker(user.id);
      if (result.error) {
        if ($('#hardware-locker')) {
          lockerState = { items: [], error: result.error, loaded: true, userId: user.id };
          showLockerNotice(lockerErrorCopy(result.error), true);
          renderLocker();
        }
        paintRecommendationGrids([], true, false);
        return;
      }
      lockerItems = result.items;
    }

    lockerItems = lockerHydrateItems(lockerItems);
    lockerState.items = lockerItems;
    if ($('#hardware-locker')) {
      lockerState = { items: lockerItems, error: lockerState.error || null, loaded: true, userId: user.id };
      renderLocker();
    }

    const recs = buildRecommendations(list, lockerItems);
    paintRecommendationGrids(recs, true, lockerItems.length > 0);
  }

  async function initProfilePage() {
    const signedOut = $('#lockerSignedOut');
    const content = $('#lockerContent');
    const user = await currentLockerUser();

    if (!user) {
      if (signedOut) signedOut.hidden = false;
      if (content) content.hidden = true;
      paintRecommendationGrids([], false, false);
      return;
    }

    if (signedOut) signedOut.hidden = true;
    if (content) content.hidden = false;

    let state = null;
    try { state = Auth ? await Auth.resolve() : null; } catch (error) {}
    setProfileIdentity(state);

    const categorySelect = $('#lockerCategory');
    if (categorySelect && !categorySelect.options.length) {
      categorySelect.innerHTML = LOCKER_CATEGORIES.map(function (category) {
        return '<option value="' + category.id + '">' + esc(category.label) + '</option>';
      }).join('');
    }

    const products = await loadProducts();
    lockerProductsCache = products;
    populateLockerProducts(products);

    const result = await fetchLocker(user.id);
    lockerState = {
      items: lockerHydrateItems(result.items || []),
      error: result.error || null,
      loaded: true,
      userId: user.id
    };
    if (result.error) showLockerNotice(lockerErrorCopy(result.error), true);
    renderLocker();
    await refreshRecommendations(products, lockerState.items);
  }

  function bindLockerUI() {
    const modeButtons = $$('[data-locker-mode]');
    const panels = $$('[data-locker-panel]');
    modeButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        const mode = button.getAttribute('data-locker-mode');
        modeButtons.forEach(function (tab) {
          const active = tab === button;
          tab.classList.toggle('is-active', active);
          tab.setAttribute('aria-selected', String(active));
        });
        panels.forEach(function (panel) {
          panel.classList.toggle('is-active', panel.getAttribute('data-locker-panel') === mode);
        });
      });
    });

    const productSelect = $('#lockerProductSelect');
    if (productSelect) productSelect.addEventListener('change', updateLockerProductHint);

    const productForm = $('#lockerProductForm');
    if (productForm) {
      productForm.addEventListener('submit', function (event) {
        event.preventDefault();
        const product = (lockerProductsCache || []).find(function (entry) { return entry.id === productSelect.value; });
        if (!product) {
          toast('Select a store product first');
          return;
        }
        const meta = product.category === 'peripherals'
          ? lockerCategoryMeta(lockerProductType(product))
          : lockerCategoryMeta(product.category);
        saveLockerDevice({
          name: product.name,
          category: meta.label,
          tags: lockerTagsFromProduct(product)
        }).then(function (saved) {
          if (saved) productForm.reset();
          updateLockerProductHint();
        });
      });
    }

    const manualForm = $('#lockerManualForm');
    if (manualForm) {
      manualForm.addEventListener('submit', function (event) {
        event.preventDefault();
        const nameInput = $('#lockerDeviceName');
        const tagsInput = $('#lockerTags');
        const category = $('#lockerCategory');
        const name = nameInput ? nameInput.value.trim() : '';
        if (!name) {
          toast('Enter a device name first');
          if (nameInput) nameInput.focus();
          return;
        }
        const meta = lockerCategoryMeta(category ? category.value : 'other');
        const tags = lockTags(tagsInput ? tagsInput.value : '');
        saveLockerDevice({ name: name, category: meta.label, tags: tags }).then(function (saved) {
          if (saved) manualForm.reset();
        });
      });
    }

    const quickRoot = $('.locker-quick');
    if (quickRoot) {
      quickRoot.addEventListener('click', function (event) {
        const button = event.target.closest('[data-quick-name]');
        if (!button) return;
        const meta = lockerCategoryMeta(button.getAttribute('data-quick-category'));
        saveLockerDevice({
          name: button.getAttribute('data-quick-name'),
          category: meta.label,
          tags: lockTags(button.getAttribute('data-quick-tags'))
        });
      });
    }

    const groups = $('#lockerGroups');
    if (groups) {
      groups.addEventListener('click', function (event) {
        const remove = event.target.closest('[data-remove-locker]');
        if (!remove) return;
        removeLockerDevice(remove.getAttribute('data-remove-locker'));
      });
    }
  }

  // ============================================================
  // My Orders (role-agnostic purchase history)
  // ============================================================

  async function loadMyOrders() {
    const user = await getCurrentUser();
    if (!user) {
      myOrders = [];
      return;
    }
    const client = db();
    if (!client) {
      myOrders = [];
      return;
    }
    const { data, error } = await client
      .from('orders')
      .select('*, order_items(quantity, price_at_purchase, products(id, name, category, brand, price, image, stock))')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) {
      console.error('[GameGear] Load my orders failed:', error);
      myOrders = [];
      return;
    }
    myOrders = (data || []).map(function (order) {
      const items = (order.order_items || []).map(function (item) {
        const p = item.products || {};
        return {
          id: item.id,
          product_id: item.product_id,
          quantity: Number(item.quantity) || 0,
          price_at_purchase: Number(item.price_at_purchase) || 0,
          product: {
            id: p.id || item.product_id,
            name: p.name || 'Product',
            category: p.category || '',
            brand: p.brand || '',
            price: Number(p.price) || 0,
            image: p.image || './images/products/placeholder.jpg',
            stock: Number(p.stock) || 0
          }
        };
      });
      return {
        id: order.id,
        user_id: order.user_id,
        total_amount: Number(order.total_amount) || 0,
        status: order.status || 'pending',
        payment_method: order.payment_method || 'cod',
        payment_status: order.payment_status || 'unpaid',
        shipping_address: order.shipping_address || '',
        created_at: order.created_at || '',
        items: items
      };
    });
  }

  function statusStepper(status) {
    const value = String(status || 'pending').toLowerCase();
    const steps = ['pending', 'processing', 'shipped', 'delivered'];
    const current = steps.indexOf(value);
    const badgeClass = 'status-badge status-badge--' + value;
    const label = value.charAt(0).toUpperCase() + value.slice(1);
    let html = '<span class="' + badgeClass + '">' + esc(label) + '</span>';
    if (value === 'cancelled') {
      html = '<span class="status-badge status-badge--cancelled">Cancelled</span>';
    }
    return html;
  }

  function paymentMethodLabel(method) {
    const value = String(method || '').toLowerCase();
    if (value === 'online') return 'Online (Xendit)';
    if (value === 'cod') return 'Cash on delivery';
    if (value === 'card') return 'Card';
    if (value === 'gcash') return 'GCash';
    if (value === 'maya') return 'Maya';
    if (value === 'qrph') return 'QR Ph';
    return value ? value.charAt(0).toUpperCase() + value.slice(1) : '\u2014';
  }

  function paymentStatusBadge(order) {
    const status = String((order && order.payment_status) || 'unpaid').toLowerCase();
    const method = String((order && order.payment_method) || 'cod').toLowerCase();
    if (method === 'cod' && status === 'unpaid') return '';
    if (status === 'paid') return '<span class="payment-status payment-status--paid">Paid</span>';
    if (status === 'failed') return '<span class="payment-status payment-status--failed">Payment failed</span>';
    if (status === 'expired') return '<span class="payment-status payment-status--failed">Payment expired</span>';
    if (status === 'refunded') return '<span class="payment-status payment-status--pending">Refunded</span>';
    return '<span class="payment-status payment-status--pending">Payment pending</span>';
  }

  function renderMyOrders() {
    const container = $('#myOrdersList');
    if (!container) return;
    const trackInput = $('#myOrdersTrackId');
    const trackQuery = trackInput ? trackInput.value.trim().toLowerCase() : '';
    const filtered = myOrders.filter(function (order) {
      if (!trackQuery) return true;
      return String(order.id).toLowerCase().indexOf(trackQuery) > -1;
    });
    if (!filtered.length) {
      container.innerHTML = '<div class="dash-empty">' + (trackQuery ? 'No order found matching that ID.' : 'You haven\'t placed any orders yet.') + '</div>';
      return;
    }
    container.innerHTML = filtered.map(function (order) {
      const date = order.created_at ? new Date(order.created_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
      const itemsHtml = order.items.map(function (item) {
        return '<div class="my-order-item">' +
          '<img src="' + esc(item.product.image) + '" alt="' + esc(item.product.name) + '" class="my-order-item__thumb" onerror="this.onerror=null;this.src=\'./images/products/placeholder.jpg\'">' +
          '<div class="my-order-item__info">' +
            '<div class="my-order-item__name">' + esc(item.product.name) + '</div>' +
            '<div class="my-order-item__meta">Qty ' + item.quantity + ' &middot; ' + money(item.price_at_purchase * item.quantity) + '</div>' +
          '</div>' +
        '</div>';
      }).join('');
      return '<div class="my-order-card">' +
        '<div class="my-order-head">' +
          '<div class="my-order__id"><strong>Order #' + esc(order.id) + '</strong><span class="my-order__date">' + esc(date) + '</span></div>' +
          '<div class="my-order__status">' + statusStepper(order.status) + paymentStatusBadge(order) + '</div>' +
        '</div>' +
        '<div class="my-order__items">' + itemsHtml + '</div>' +
        '<div class="my-order__foot">' +
          '<span class="my-order__total"><strong>Total:</strong> ' + money(order.total_amount) + '</span>' +
          (order.shipping_address ? '<span class="my-order__address">' + esc(order.shipping_address) + '</span>' : '') +
        '</div>' +
      '</div>';
    }).join('');
  }

  function openMyOrdersModal() {
    const modal = $('#myOrdersModal');
    if (!modal) return;
    loadMyOrders().then(renderMyOrders);
    modal.classList.add('is-open');
    document.body.classList.add('no-scroll');
  }

  function closeMyOrdersModal() {
    const modal = $('#myOrdersModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    if (!$('.modal-overlay.is-open')) document.body.classList.remove('no-scroll');
  }

  function initMyOrdersUI() {
    const modal = $('#myOrdersModal');
    if (modal) {
      $$('[data-close-modal]', modal).forEach(function (btn) {
        btn.addEventListener('click', function () { closeMyOrdersModal(); });
      });
      modal.addEventListener('click', function (event) {
        if (event.target === modal) closeMyOrdersModal();
      });
    }
    const trackInput = $('#myOrdersTrackId');
    if (trackInput) {
      trackInput.addEventListener('input', renderMyOrders);
    }
    $$('[data-my-orders]').forEach(function (btn) {
      btn.addEventListener('click', function (event) {
        event.preventDefault();
        openMyOrdersModal();
      });
    });
  }

  function initCommon() {
    hydrateIcons();
    initHeader();
    initNewsletter();
    initReveal();
    initGlobalEvents();
    initMyOrdersUI();
    $$('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
    const user = authState && authState.user ? authState.user : null;
    if (user) {
      updateCartBadge(false);
      loadMyOrders();
    }
  }

  // ============================================================
  // Home
  // ============================================================

  async function initHome() {
    let products = await loadProducts();
    if (!Array.isArray(products) || !products.length) products = [];
    const featuredGrid = $('#featuredGrid');
    const dealsGrid = $('#dealsGrid');
    const categoryGrid = $('#categoryGrid');

    if (categoryGrid) {
      categoryGrid.innerHTML = CATEGORIES.map(function (category) {
        const count = products.filter(function (product) { return product && product.category === category.id; }).length;
        return categoryTile(category, count);
      }).join('');
    }

    if (dealsGrid) {
      const deals = products
        .filter(function (product) { return product && discountPercent(product) > 0; })
        .sort(function (a, b) { return discountPercent(b) - discountPercent(a); })
        .slice(0, 4);
      dealsGrid.innerHTML = deals.length ? deals.map(productCard).join('') : '<p class="empty-state" style="grid-column:1/-1">No deals available right now.</p>';
    }

    if (featuredGrid) {
      let featured = products.filter(function (product) { return product && product.featured; });
      if (featured.length < 8) {
        products.forEach(function (product) {
          if (featured.length < 8 && product && featured.indexOf(product) === -1) featured.push(product);
        });
      }
      featuredGrid.innerHTML = featured.length ? featured.slice(0, 8).map(productCard).join('') : '<p class="empty-state" style="grid-column:1/-1">No featured products available.</p>';
    }

    refreshRecommendations(products);
  }

  // ============================================================
  // Catalog
  // ============================================================

  async function initCatalog() {
    const grid = $('#catalogGrid') || $('#catalog-grid') || $('#product-grid');
    if (!grid) return;

    let products = await loadProducts();
    if (!Array.isArray(products) || !products.length) products = [];
    if (!products.length) products = [];

    const tabs = $('#filterTabs');
    const search = $('#catalogSearch');
    const priceRange = $('#priceRange');
    const priceOutput = $('#priceOutput');
    const sortSelect = $('#sortSelect');
    const resultsCount = $('#resultsCount');
    const clearButton = $('#clearFilters');
    const maxProductPrice = products.reduce(function (max, product) {
      return Math.max(max, Number(product && product.price) || 0);
    }, 0);
    const ceiling = Math.max(60000, Math.ceil(maxProductPrice / 5000) * 5000);
    const params = new URLSearchParams(location.search);
    const paramCategory = params.get('category');
    const paramMax = Number(params.get('max'));
    const paramSort = params.get('sort');
    const allowedSorts = ['featured', 'price-asc', 'price-desc', 'rating-desc', 'name-asc'];
    const state = {
      category: CATEGORIES.some(function (c) { return c.id === paramCategory; }) ? paramCategory : 'all',
      q: params.get('q') || '',
      max: isFinite(paramMax) && paramMax > 0 ? Math.min(paramMax, ceiling) : ceiling,
      sort: allowedSorts.indexOf(paramSort) > -1 ? paramSort : 'featured'
    };

    if (tabs) {
      tabs.innerHTML = [{ id: 'all', label: 'All' }].concat(CATEGORIES).map(function (category) {
        const count = category.id === 'all'
          ? products.length
          : products.filter(function (product) { return product && product.category === category.id; }).length;
        return '<button class="filter-tab" type="button" role="tab" data-filter="' + category.id + '">' +
          esc(category.label) + '<span class="filter-tab__count">' + count + '</span>' +
        '</button>';
      }).join('');
    }

    if (search) search.value = state.q;
    if (priceRange) {
      priceRange.min = '0';
      priceRange.max = String(ceiling);
      priceRange.step = '500';
      priceRange.value = String(state.max);
    }
    if (sortSelect) sortSelect.value = state.sort;

    const updatePriceLabel = function () {
      if (priceOutput && priceRange) priceOutput.textContent = Number(priceRange.value) >= ceiling ? 'Any' : money(priceRange.value);
    };

    const updateURL = function () {
      const next = new URLSearchParams();
      if (state.category !== 'all') next.set('category', state.category);
      if (state.q) next.set('q', state.q);
      if (state.max < ceiling) next.set('max', state.max);
      if (state.sort !== 'featured') next.set('sort', state.sort);
      const query = next.toString();
      history.replaceState(null, '', location.pathname + (query ? '?' + query : ''));
    };

    const render = function () {
      let list = products.filter(Boolean);

      if (state.category !== 'all') {
        list = list.filter(function (product) { return product.category === state.category; });
      }
      if (state.q) {
        const query = String(state.q).toLowerCase();
        list = list.filter(function (product) {
          return [product.name, product.brand, categoryFor(product.category).name]
            .join(' ')
            .toLowerCase()
            .indexOf(query) > -1;
        });
      }
      const maxPrice = Number(state.max);
      list = list.filter(function (product) { return !isFinite(maxPrice) || maxPrice >= ceiling || Number(product.price) <= maxPrice; });

      if (state.sort === 'price-asc') {
        list.sort(function (a, b) { return (Number(a.price) || 0) - (Number(b.price) || 0); });
      } else if (state.sort === 'price-desc') {
        list.sort(function (a, b) { return (Number(b.price) || 0) - (Number(a.price) || 0); });
      } else if (state.sort === 'rating-desc') {
        list.sort(function (a, b) { return (Number(b.rating) || 0) - (Number(a.rating) || 0); });
      } else if (state.sort === 'name-asc') {
        list.sort(function (a, b) { return String(a.name || '').localeCompare(String(b.name || '')); });
      } else {
        list.sort(function (a, b) {
          if (Boolean(b.featured) !== Boolean(a.featured)) return Boolean(b.featured) ? 1 : -1;
          return (Number(b.rating) || 0) - (Number(a.rating) || 0);
        });
      }

      if (resultsCount) resultsCount.innerHTML = 'Showing <strong>' + list.length + '</strong> product' + (list.length === 1 ? '' : 's');
      grid.innerHTML = list.length
        ? list.map(productCard).join('')
        : '<div class="empty-state" style="grid-column:1/-1">' +
            '<span class="empty-state__icon">' + icon('search') + '</span>' +
            '<h3>No products match those filters</h3>' +
            '<p>Try a different category, widen the price range, or clear the search.</p>' +
            '<button class="btn btn--outline" type="button" data-clear-filters>Clear all filters</button>' +
          '</div>';

      if (tabs) $$('.filter-tab', tabs).forEach(function (tab) {
        const active = tab.getAttribute('data-filter') === state.category;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });

      const isFiltered = state.category !== 'all' || state.q || state.max < ceiling || state.sort !== 'featured';
      if (clearButton) clearButton.classList.toggle('hidden', !isFiltered);
      updateURL();
    };

    const reset = function () {
      state.category = 'all';
      state.q = '';
      state.max = ceiling;
      state.sort = 'featured';
      if (search) search.value = '';
      if (priceRange) priceRange.value = String(ceiling);
      if (sortSelect) sortSelect.value = 'featured';
      updatePriceLabel();
      render();
    };

    if (tabs) tabs.addEventListener('click', function (event) {
      const tab = event.target.closest('[data-filter]');
      if (!tab) return;
      state.category = tab.getAttribute('data-filter') || 'all';
      render();
    });

    let debounce;
    if (search) search.addEventListener('input', function () {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(function () {
        state.q = search.value.trim();
        render();
      }, 180);
    });

    if (priceRange) priceRange.addEventListener('input', function () {
      state.max = Number(priceRange.value) || ceiling;
      updatePriceLabel();
      render();
    });

    if (sortSelect) sortSelect.addEventListener('change', function () {
      state.sort = sortSelect.value || 'featured';
      render();
    });

    if (clearButton) clearButton.addEventListener('click', reset);
    grid.addEventListener('click', function (event) {
      if (event.target.closest('[data-clear-filters]')) reset();
    });

    try {
      updatePriceLabel();
      render();
      refreshRecommendations(products);
    } catch (err) {
      try { console.error('Catalog init render failed:', err); } catch (e) {}
      try {
        grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>Unable to load products</h3><p>Please refresh the page.</p></div>';
      } catch (e2) {}
    }
  }

  // ============================================================
  // Product detail
  // ============================================================

  async function initDetail() {
    const root = $('#productDetail');
    if (!root) return;

    let products = await loadProducts();
    if (!products.length) {
      root.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>No products available</h3><p>The catalog is empty right now.</p><a class="btn" href="catalog.html">Back to catalog</a></div>';
      return;
    }

    const id = new URLSearchParams(location.search).get('id');
    const product = products.find(function (p) { return p.id === id; }) || products[0];
    const category = categoryFor(product.category);
    const stock = Math.max(0, Number(product.stock) || 0);
    const discount = discountPercent(product);
    document.title = product.name + ' \u2014 GameGear';

    const image = $('#detailImage');
    image.src = productImage(product);
    image.alt = product.name;
    image.onerror = function () {
      this.onerror = null;
      this.src = './images/products/placeholder.jpg';
    };

    const badge = $('#detailBadge');
    if (product.badge || discount > 0) {
      badge.hidden = false;
      badge.textContent = product.badge || ('-' + discount + '%');
    }

    $('#detailBreadcrumbName').textContent = product.name;
    $('#detailCategory').textContent = category.name;
    $('#detailName').textContent = product.name;
    $('#detailDesc').textContent = product.description || 'A carefully selected component for a clean, reliable build.';
    $('#detailStars').innerHTML = stars(product.rating || 4.5);
    $('#detailRating').textContent = (product.rating || '4.5') + ' \u00B7 ' + (product.reviews || 0) + ' reviews';
    $('#detailPrice').textContent = money(product.price);

    const oldPrice = $('#detailOldPrice');
    if (product.oldPrice && product.oldPrice > product.price) {
      oldPrice.textContent = money(product.oldPrice);
      oldPrice.hidden = false;
      $('#detailSave').textContent = 'Save ' + discount + '%';
      $('#detailSave').hidden = false;
    } else {
      oldPrice.hidden = true;
      $('#detailSave').hidden = true;
    }

    const stockDot = $('#detailStockDot');
    const stockText = $('#detailStock');
    if (stock === 0) {
      stockDot.className = 'stock-dot stock-dot--out';
      stockText.innerHTML = '<strong>Out of stock</strong> \u2014 check back soon';
    } else if (stock <= 5) {
      stockDot.className = 'stock-dot stock-dot--low';
      stockText.innerHTML = 'Low stock \u2014 <strong>only ' + stock + ' left</strong>';
    } else {
      stockDot.className = 'stock-dot';
      stockText.innerHTML = '<strong>In stock</strong> \u2014 ships within 24 hours';
    }

    const rows = [
      ['Brand', product.brand || '\u2014'],
      ['Category', category.name],
      ['SKU', 'PCH-' + product.id.toUpperCase()]
    ].concat(Object.keys(product.specs || {}).map(function (key) {
      return [key, product.specs[key]];
    }));
    $('#detailSpecs').innerHTML = rows.map(function (row) {
      return '<tr><th scope="row">' + esc(row[0]) + '</th><td>' + esc(row[1]) + '</td></tr>';
    }).join('');
    $('#detailSku').textContent = 'SKU PCH-' + product.id.toUpperCase();

    const qtyInput = $('#detailQty');
    const minus = $('#detailMinus');
    const plus = $('#detailPlus');
    const addButton = $('#detailAdd');
    const buyButton = $('#detailBuy');
    let qty = 1;

    const applyQty = function (value) {
      qty = Math.max(1, Math.min(Number(value) || 1, Math.max(stock, 1)));
      qtyInput.value = qty;
      minus.disabled = qty <= 1;
      plus.disabled = qty >= stock || stock === 0;
    };

    minus.addEventListener('click', function () { applyQty(qty - 1); });
    plus.addEventListener('click', function () { applyQty(qty + 1); });
    qtyInput.addEventListener('change', function () { applyQty(qtyInput.value); });

    if (stock === 0) {
      addButton.disabled = true;
      buyButton.disabled = true;
      addButton.innerHTML = icon('alert') + ' Sold out';
      minus.disabled = true;
      plus.disabled = true;
    }

    addButton.addEventListener('click', function () {
      addToCart(product.id, qty);
    });

    buyButton.addEventListener('click', function () {
      openBuyNowCheckout(product.id, qty);
    });

    let related = products.filter(function (p) {
      return p.id !== product.id && p.category === product.category;
    });
    if (related.length < 4) {
      products.forEach(function (p) {
        if (related.length < 4 && p.id !== product.id && related.indexOf(p) === -1) related.push(p);
      });
    }
    const relatedGrid = $('#relatedGrid');
    if (relatedGrid) relatedGrid.innerHTML = related.slice(0, 4).map(productCard).join('');

    applyQty(1);
  }

  // ============================================================
  // Cart page
  // ============================================================

  async function initCartPage() {
    const container = $('#cartItems');
    if (!container) return;

    const render = async function () {
      const data = await getCartDetailed();
      const shipping = data.items.length ? shippingFor(data.subtotal, 'standard') : 0;
      const total = data.subtotal + shipping;
      const remaining = FREE_SHIPPING - data.subtotal;

      $('#cartSubtitle').textContent = data.count
        ? data.count + ' item' + (data.count === 1 ? '' : 's') + ' ready for checkout.'
        : 'Your bag is empty. Find something worth building around.';

      if (data.items.length) {
        container.innerHTML = data.items.map(function (item) {
          const product = item.product;
          const category = categoryFor(product.category);
          return '<article class="cart-item">' +
            '<a class="cart-item__media" href="product-detail.html?id=' + encodeURIComponent(product.id) + '">' +
              '<img src="' + esc(productImage(product)) + '" alt="' + esc(product.name) + '" onerror="this.onerror=null;this.src=\'./images/products/placeholder.jpg\'">' +
            '</a>' +
            '<div>' +
              '<div class="cart-item__cat">' + esc(category.name) + '</div>' +
              '<h3 class="cart-item__name"><a href="product-detail.html?id=' + encodeURIComponent(product.id) + '">' + esc(product.name) + '</a></h3>' +
              '<div class="cart-item__unit">' + money(product.price) + ' each</div>' +
            '</div>' +
            '<div class="cart-item__qty">' +
              '<div class="qty-stepper">' +
                '<button type="button" data-dec="' + esc(product.id) + '" aria-label="Decrease quantity">' + icon('minus') + '</button>' +
                '<input type="number" value="' + item.qty + '" min="1" max="' + (Number(product.stock) || 1) + '" data-cart-qty="' + esc(product.id) + '" aria-label="Quantity for ' + esc(product.name) + '">' +
                '<button type="button" data-inc="' + esc(product.id) + '" aria-label="Increase quantity">' + icon('plus') + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="cart-item__total">' + money(item.lineTotal) + '</div>' +
            '<button class="cart-item__remove" type="button" data-remove="' + esc(product.id) + '" aria-label="Remove ' + esc(product.name) + '">' + icon('trash') + '</button>' +
          '</article>';
        }).join('');
      } else {
        container.innerHTML = '<div class="empty-state">' +
          '<span class="empty-state__icon">' + icon('cart') + '</span>' +
          '<h3>Your cart is empty</h3>' +
          '<p>Browse the catalog and add a few components to get started.</p>' +
          '<a class="btn" href="catalog.html">Browse components ' + icon('arrowRight') + '</a>' +
        '</div>';
      }

      $('#summaryCount').textContent = data.count + ' item' + (data.count === 1 ? '' : 's');
      $('#summarySubtotal').textContent = money(data.subtotal);
      $('#summaryShipping').textContent = data.items.length ? (shipping === 0 ? 'Free' : money(shipping)) : '\u2014';
      $('#summaryTotal').textContent = money(total);

      const checkout = $('#cartCheckoutBtn');
      checkout.classList.toggle('is-disabled', data.items.length === 0);
      checkout.setAttribute('aria-disabled', String(data.items.length === 0));

      let progress = 0;
      let message = 'Free standard shipping over ' + money(FREE_SHIPPING);
      if (data.items.length) {
        if (remaining > 0) {
          progress = Math.min(100, (data.subtotal / FREE_SHIPPING) * 100);
          message = 'Add <strong>' + money(remaining) + '</strong> more for free shipping';
        } else {
          progress = 100;
          message = 'Free standard shipping unlocked';
        }
      }
      $('#shipFill').style.width = progress + '%';
      $('#shipText').innerHTML = message;
    };

    container.addEventListener('click', async function (event) {
      const inc = event.target.closest('[data-inc]');
      if (inc) {
        await changeCartQty(inc.getAttribute('data-inc'), 1);
        await render();
        return;
      }
      const dec = event.target.closest('[data-dec]');
      if (dec) {
        await changeCartQty(dec.getAttribute('data-dec'), -1);
        await render();
        return;
      }
      const remove = event.target.closest('[data-remove]');
      if (remove) {
        await removeFromCart(remove.getAttribute('data-remove'));
        await render();
      }
    });

    container.addEventListener('change', async function (event) {
      const input = event.target.closest('[data-cart-qty]');
      if (input) {
        await setCartQty(input.getAttribute('data-cart-qty'), input.value);
        await render();
      }
    });

    $('#cartCheckoutBtn').addEventListener('click', async function (event) {
      checkoutSource = 'cart';
      const data = await getCartDetailed();
      if (data.count === 0) {
        event.preventDefault();
        toast('Add at least one item before checking out');
      }
    });

    document.addEventListener('pchub:cart', render);
    render();
  }

  // ============================================================
  // Buy Now Checkout Flow
  // ============================================================

  async function openBuyNowCheckout(productId, qty) {
    const user = await getCurrentUser();
    if (!user) {
      window.location.href = 'auth.html';
      return;
    }
    const client = db();
    const { data: productData, error: prodError } = await client
      .from('products')
      .select('id, name, category, brand, price, old_price, stock, rating, reviews, badge, featured, image, description, specs')
      .eq('id', productId)
      .single();
    if (prodError || !productData) {
      toast('This product is no longer available');
      return;
    }
    const stock = Math.max(0, Number(productData.stock) || 0);
    if (stock === 0) {
      toast('This product is out of stock');
      return;
    }
    const requestedQty = Math.max(1, Math.min(Number(qty) || 1, stock));
    checkoutSource = 'buy_now';
    checkoutItems = [{
      id: productData.id,
      qty: requestedQty,
      product: {
        id: productData.id,
        name: productData.name,
        category: productData.category || '',
        brand: productData.brand || '',
        price: Number(productData.price) || 0,
        oldPrice: Number(productData.old_price) || 0,
        stock: stock,
        rating: Number(productData.rating) || 0,
        reviews: Number(productData.reviews) || 0,
        badge: productData.badge || '',
        featured: Boolean(productData.featured),
        image: productData.image || './images/products/placeholder.jpg',
        description: productData.description || '',
        specs: productData.specs || {}
      },
      lineTotal: Number(productData.price) * requestedQty
    }];
    const checkoutUrl = new URL('checkout.html', window.location.origin);
    checkoutUrl.searchParams.set('source', 'buy_now');
    checkoutUrl.searchParams.set('product', productData.id);
    checkoutUrl.searchParams.set('qty', String(requestedQty));
    window.location.href = checkoutUrl.toString();
  }

  // ============================================================
  // Order Confirmation Modal
  // ============================================================

  function openOrderConfirmationModal(orderId, totalAmount, paymentLabel, productName) {
    const overlay = $('#orderConfirmationOverlay');
    const modal = $('#orderConfirmationModal');
    const refEl = $('#orderConfirmationRef');
    const totalEl = $('#orderConfirmationTotal');
    const productEl = $('#orderConfirmationProduct');
    const paymentEl = $('#orderConfirmationPayment');
    if (overlay && modal) {
      if (refEl) refEl.textContent = orderId || '—';
      if (totalEl) totalEl.textContent = money(totalAmount || 0);
      if (productEl) productEl.textContent = productName || '—';
      if (paymentEl) paymentEl.textContent = paymentLabel || '—';
      overlay.classList.add('is-open');
      document.body.classList.add('no-scroll');
    }
  }

  function closeOrderConfirmationModal() {
    const overlay = $('#orderConfirmationOverlay');
    if (overlay) {
      overlay.classList.remove('is-open');
      if (!$('.modal-overlay.is-open')) document.body.classList.remove('no-scroll');
    }
  }

  function initOrderConfirmationModal() {
    const overlay = $('#orderConfirmationOverlay');
    if (!overlay) return;
    $$('[data-close-modal]', overlay).forEach(function (btn) {
      btn.addEventListener('click', function () { closeOrderConfirmationModal(); });
    });
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) closeOrderConfirmationModal();
    });
    const continueBtn = $('#orderConfirmationContinue');
    if (continueBtn) {
      continueBtn.addEventListener('click', function () {
        closeOrderConfirmationModal();
        window.location.href = 'catalog.html';
      });
    }
  }

  async function verifyPaymentStatus(orderId) {
    const client = db();
    if (!client || !client.functions) return null;
    try {
      const { data, error } = await client.functions.invoke('verify-payment', {
        body: { order_id: orderId }
      });
      if (error) {
        console.warn('[GameGear] verify-payment failed:', error);
        return null;
      }
      return data || null;
    } catch (error) {
      console.warn('[GameGear] verify-payment error:', error);
      return null;
    }
  }

  function setPaymentBadge(status, text) {
    const badge = $('#orderPaymentStatus');
    if (!badge) return;
    badge.hidden = false;
    badge.className = 'payment-status payment-status--' + status;
    badge.textContent = text;
  }

  async function handlePaymentReturn(status, orderId) {
    const client = db();
    if (!orderId || !client) {
      toast('Missing order reference');
      return;
    }
    window.history.replaceState({}, document.title, window.location.pathname);

    const finishCart = async function () {
      let source = null;
      try {
        source = window.sessionStorage.getItem('pchub_checkout_source');
        window.sessionStorage.removeItem('pchub_checkout_source');
      } catch (storageError) {}
      if (source !== 'cart') return;
      const user = await getCurrentUser();
      if (!user) return;
      await client.from('cart_items').delete().eq('user_id', user.id);
      await updateCartBadge(true);
      document.dispatchEvent(new Event('pchub:cart'));
    };

    if (status === 'cancelled') {
      try { window.sessionStorage.removeItem('pchub_checkout_source'); } catch (storageError) {}
      const banner = $('#paymentBanner');
      const content = $('#checkoutContent');
      if (content) content.hidden = true;
      if (banner) {
        banner.hidden = false;
        banner.className = 'payment-banner payment-banner--warn';
        banner.innerHTML = 'Payment was cancelled and you were not charged. ' +
          '<a href="catalog.html">Continue shopping</a> to try again.';
      }
      toast('Payment cancelled');
      return;
    }

    const title = $('#orderConfirmationModalTitle');
    const heading = $('#orderConfirmationHeading');
    const refEl = $('#orderConfirmationRef');
    const totalEl = $('#orderConfirmationTotal');
    const totalLabel = $('#orderConfirmationTotalLabel');
    const productEl = $('#orderConfirmationProduct');
    const paymentEl = $('#orderConfirmationPayment');
    const overlay = $('#orderConfirmationOverlay');

    if (title) title.textContent = 'Payment received';
    if (heading) heading.textContent = 'Your order is now being processed';
    if (refEl) refEl.textContent = orderId;
    if (totalLabel) totalLabel.textContent = 'Order total:';
    if (productEl) productEl.textContent = '—';
    if (paymentEl) paymentEl.textContent = 'Online Payment (Xendit)';
    setPaymentBadge('pending', 'Verifying payment\u2026');
    if (overlay) {
      overlay.classList.add('is-open');
      document.body.classList.add('no-scroll');
    }

    try {
      const { data } = await client
        .from('orders')
        .select('total_amount, payment_status, payment_method, order_items(quantity, products(name))')
        .eq('id', orderId)
        .maybeSingle();
      if (data && totalEl) totalEl.textContent = money(data.total_amount);
      if (data) {
        if (paymentEl) {
          paymentEl.textContent = String(data.payment_method || '').toLowerCase() === 'cod'
            ? 'Cash on Delivery'
            : 'Online Payment (Xendit)';
        }
        const orderItems = Array.isArray(data.order_items) ? data.order_items : [];
        const names = orderItems.map(function (item) {
          return item && item.products ? item.products.name : '';
        }).filter(Boolean);
        if (productEl && names.length) {
          if (orderItems.length === 1) {
            const qty = Number(orderItems[0].quantity) || 1;
            productEl.textContent = names[0] + (qty > 1 ? ' \u00d7' + qty : '');
          } else {
            productEl.textContent = names[0] + ' +' + (names.length - 1) + ' more';
          }
        }
      }
      if (data && data.payment_status === 'paid') {
        setPaymentBadge('paid', 'Paid \u2713');
        await finishCart();
        return;
      }
    } catch (error) {
      console.warn('[GameGear] Could not load order summary:', error);
    }

    const startedAt = Date.now();
    while (Date.now() - startedAt < 15000) {
      const result = await verifyPaymentStatus(orderId);
      if (result && result.payment_status === 'paid') {
        setPaymentBadge('paid', 'Paid \u2713');
        await finishCart();
        return;
      }
      if (result && (result.payment_status === 'failed' || result.payment_status === 'expired')) {
        setPaymentBadge('failed', result.payment_status === 'expired' ? 'Payment expired' : 'Payment failed');
        return;
      }
      await new Promise(function (resolve) { window.setTimeout(resolve, 2000); });
    }
    setPaymentBadge('pending', 'Still processing \u2014 this can take a minute. We\u2019ll email you once confirmed.');
  }

  // ============================================================
  // Checkout page
  // ============================================================

  async function initCheckoutPage() {
    const form = $('#checkoutForm');
    if (!form) return;

    // Xendit redirect return (?payment=success|cancelled&order_id=...)
    const returnParams = new URLSearchParams(location.search);
    const paymentReturn = returnParams.get('payment');
    if (paymentReturn === 'success' || paymentReturn === 'cancelled') {
      await handlePaymentReturn(paymentReturn, returnParams.get('order_id'));
      return;
    }

    // Restore Buy Now state from URL params (survives page navigation)
    const urlParams = new URLSearchParams(location.search);
    const urlSource = urlParams.get('source');
    const urlProduct = urlParams.get('product');
    const urlQty = Number(urlParams.get('qty'));
    if (urlSource === 'buy_now' && urlProduct) {
      const client = db();
      const { data: productData, error: prodError } = await client
        .from('products')
        .select('id, name, category, brand, price, old_price, stock, rating, reviews, badge, featured, image, description, specs')
        .eq('id', urlProduct)
        .single();
      if (!prodError && productData) {
        const stock = Math.max(0, Number(productData.stock) || 0);
        if (stock > 0) {
          const requestedQty = Math.max(1, Math.min(isFinite(urlQty) && urlQty > 0 ? urlQty : 1, stock));
          checkoutSource = 'buy_now';
          checkoutItems = [{
            id: productData.id,
            qty: requestedQty,
            product: {
              id: productData.id,
              name: productData.name,
              category: productData.category || '',
              brand: productData.brand || '',
              price: Number(productData.price) || 0,
              oldPrice: Number(productData.old_price) || 0,
              stock: stock,
              rating: Number(productData.rating) || 0,
              reviews: Number(productData.reviews) || 0,
              badge: productData.badge || '',
              featured: Boolean(productData.featured),
              image: productData.image || './images/products/placeholder.jpg',
              description: productData.description || '',
              specs: productData.specs || {}
            },
            lineTotal: Number(productData.price) * requestedQty
          }];
        }
      }
      // Clean URL params after restoring state
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    const itemsEl = $('#checkoutItems');
    const paymentLabels = {
      online: 'Online Payment (Xendit)',
      card: 'Credit / Debit Card',
      ewallet: 'GCash / E-Wallet',
      cod: 'Cash on Delivery'
    };

    const checkoutErrorCopy = async function (error) {
      let body = null;
      const context = error && error.context;
      if (context && typeof context.clone === 'function') {
        try {
          body = await context.clone().json();
        } catch (jsonError) {
          try {
            const raw = await context.clone().text();
            if (raw) body = { error: raw.slice(0, 240) };
          } catch (textError) {}
        }
      }
      const label = body && (body.error || body.message);
      const detail = body && body.details;
      const code = body && body.code;
      const fieldError = body && Array.isArray(body.errors) && body.errors[0];
      const fieldPath = fieldError && fieldError.path ? ' (' + String(fieldError.path) + ')' : '';
      if (body) {
        console.error('[GameGear] create-checkout response body:', body);
      }
      if (label) {
        return String(label)
          + (code ? ' [' + String(code) + ']' : '')
          + (detail ? ': ' + String(detail).slice(0, 240) : '')
          + fieldPath;
      }
      const fallback = String((error && error.message) || '');
      if (fallback && !/failed to send|non-2xx|edge function|network|fetch/i.test(fallback)) return fallback;
      return 'Could not start payment. Please try again.';
    };

    const currentShipping = function () {
      const checked = $('input[name="shipping"]:checked');
      return checked ? checked.value : 'standard';
    };

    const renderSummary = async function () {
      if (!document.getElementById('checkoutItems')) return;
      const items = checkoutSource === 'buy_now' ? checkoutItems : (await getCartDetailed()).items;
      const method = currentShipping();
      const subtotal = items.reduce(function (sum, item) { return sum + item.lineTotal; }, 0);
      const shipping = items.length ? shippingFor(subtotal, method) : 0;
      const total = subtotal + shipping;

      itemsEl.innerHTML = items.length
        ? items.map(function (item) {
            return '<div class="checkout-item">' +
              '<div class="checkout-item__media">' +
                '<img src="' + esc(productImage(item.product)) + '" alt="' + esc(item.product.name) + '" onerror="this.onerror=null;this.src=\'./images/products/placeholder.jpg\'">' +
                '<span class="checkout-item__qty">' + item.qty + '</span>' +
              '</div>' +
              '<div class="checkout-item__name">' + esc(item.product.name) + '</div>' +
              '<div class="checkout-item__price">' + money(item.lineTotal) + '</div>' +
            '</div>';
          }).join('')
        : '<p class="checkout-empty">Your cart is empty. <a href="catalog.html">Browse components</a> to continue.</p>';

      $('#coCount').textContent = items.reduce(function (sum, item) { return sum + item.qty; }, 0) + ' item' + (items.reduce(function (sum, item) { return sum + item.qty; }, 0) === 1 ? '' : 's');
      $('#coSubtotal').textContent = money(subtotal);
      $('#coShipping').textContent = items.length ? (shipping === 0 ? 'Free' : money(shipping)) : '\u2014';
      $('#coTotal').textContent = money(total);
      $('#standardRate').textContent = subtotal >= FREE_SHIPPING ? 'Free' : money(STANDARD_SHIPPING);
      $('#placeOrderBtn').disabled = items.length === 0;
    };

    const paymentDetails = function () {
      const checked = $('input[name="payment"]:checked');
      const value = checked ? checked.value : 'online';
      $$('[data-pay-detail]').forEach(function (panel) {
        panel.classList.toggle('is-active', panel.getAttribute('data-pay-detail') === value);
      });
      const submitLabel = $('#placeOrderLabel');
      if (submitLabel) submitLabel.textContent = value === 'cod' ? 'Place order (COD)' : 'Continue to payment';
    };

    $$('input[name="payment"]').forEach(function (radio) {
      radio.addEventListener('change', paymentDetails);
    });
    $$('input[name="shipping"]').forEach(function (radio) {
      radio.addEventListener('change', renderSummary);
    });
    document.addEventListener('pchub:cart', renderSummary);

    const setError = function (input, message) {
      const field = input.closest('.field');
      if (!field) return !message;
      field.classList.toggle('has-error', Boolean(message));
      const error = $('.field-error', field);
      if (error && message) error.textContent = message;
      return !message;
    };

    const validate = function () {
      let valid = true;
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const checks = [
        ['#coFirst', function (v) { return v ? '' : 'Enter your first name.'; }],
        ['#coLast', function (v) { return v ? '' : 'Enter your last name.'; }],
        ['#coEmail', function (v) { return emailPattern.test(v) ? '' : 'Enter a valid email address.'; }],
        ['#coPhone', function (v) { return v.replace(/\D/g, '').length >= 10 ? '' : 'Enter a valid phone number.'; }],
        ['#coAddress', function (v) { return v ? '' : 'Enter your street address.'; }],
        ['#coCity', function (v) { return v ? '' : 'Enter your city.'; }],
        ['#coProvince', function (v) { return v ? '' : 'Enter your province.'; }],
        ['#coZip', function (v) { return /^\d{4,6}$/.test(v) ? '' : 'Enter a valid ZIP code.'; }]
      ];
      checks.forEach(function (check) {
        const input = $(check[0]);
        if (!input) return;
        if (setError(input, check[1](input.value.trim())) !== true) valid = false;
      });

      if (!valid) {
        const firstError = $('.field.has-error .input, .field.has-error select, .field.has-error textarea');
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
          firstError.focus({ preventScroll: true });
        }
      }
      return valid;
    };

    $$('.input, select, textarea', form).forEach(function (input) {
      input.addEventListener('input', function () {
        const field = input.closest('.field');
        if (field) field.classList.remove('has-error');
      });
    });

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      const items = checkoutSource === 'buy_now' ? checkoutItems : (await getCartDetailed()).items;
      if (!items.length) {
        toast('Your cart is empty');
        return;
      }
      if (!validate()) {
        toast('Please check the highlighted fields');
        return;
      }

      const user = await getCurrentUser();
      if (!user) {
        window.location.href = 'auth.html';
        return;
      }

      const method = currentShipping();
      const subtotal = items.reduce(function (sum, item) { return sum + item.lineTotal; }, 0);
      const shipping = shippingFor(subtotal, method);
      const total = subtotal + shipping;
      const payment = ($('input[name="payment"]:checked') || {}).value || 'online';
      const customerName = $('#coFirst').value.trim() + ' ' + $('#coLast').value.trim();
      const email = $('#coEmail').value.trim();
      const phone = $('#coPhone').value.trim();
      const notesEl = $('#coNotes');
      const notes = notesEl ? notesEl.value.trim() : '';
      const address = [
        $('#coAddress').value.trim(),
        $('#coCity').value.trim(),
        $('#coProvince').value.trim(),
        $('#coZip').value.trim()
      ].join(', ');

      const client = db();

      // ---- Online payment (Xendit hosted checkout) ----------------------
      // Stock is NOT decremented here. The webhook calls mark_order_paid()
      // after the payment is confirmed, which decrements stock exactly once.
      if (payment === 'online') {
        const submitBtn = $('#placeOrderBtn');
        if (submitBtn) submitBtn.disabled = true;
        if (!client || !client.functions) {
          toast('Online payment is not available right now.');
          if (submitBtn) submitBtn.disabled = false;
          return;
        }
        try {
          const { data, error } = await client.functions.invoke('create-checkout', {
            body: {
              items: items.map(function (item) {
                return {
                  product_id: String(item.product.id),
                  quantity: Number(item.quantity || item.qty)
                };
              }),
              shipping_address: address,
              shipping_method: method,
              checkout_mode: checkoutSource,
              customer: {
                name: customerName,
                email: email,
                phone: phone,
                notes: notes
              }
            }
          });

          if (error) {
            const message = await checkoutErrorCopy(error);
            console.error('[GameGear] create-checkout failed:', error, message);
            toast(message);
            if (submitBtn) submitBtn.disabled = false;
            return;
          }
          if (!data || !data.checkout_url) {
            const fieldError = data && Array.isArray(data.errors) && data.errors[0];
            const fieldPath = fieldError && fieldError.path ? ' (' + String(fieldError.path) + ')' : '';
            const message = data && data.error
              ? data.error
                + (data.code ? ' [' + data.code + ']' : '')
                + (data.details ? ': ' + String(data.details).slice(0, 240) : '')
                + fieldPath
              : 'Could not start payment. Please try again.';
            toast(message);
            if (submitBtn) submitBtn.disabled = false;
            return;
          }

          // Keep the cart until payment is confirmed so a cancelled or failed
          // checkout doesn't lose the customer's items. The return handler
          // clears it only when the order is actually paid.
          try {
            window.sessionStorage.setItem('pchub_checkout_source', checkoutSource === 'buy_now' ? 'buy_now' : 'cart');
          } catch (storageError) {}
          checkoutSource = 'cart';
          checkoutItems = [];
          window.location.href = data.checkout_url;
          return;
        } catch (invokeError) {
          const message = await checkoutErrorCopy(invokeError);
          console.error('[GameGear] create-checkout error:', invokeError, message);
          toast(message);
          if (submitBtn) submitBtn.disabled = false;
          return;
        }
      }

      // ---- Cash on delivery (immediate order + stock decrement) ----------
      // Live stock verification to prevent overselling / race conditions
      const productIds = items.map(function (item) { return String(item.product.id); });
      const { data: stockData, error: stockError } = await client
        .from('products')
        .select('id, name, stock')
        .in('id', productIds);
      if (stockError) {
        toast('Could not verify stock. Please try again.');
        console.error('[GameGear] Stock verification failed:', stockError);
        return;
      }
      const stockById = {};
      (stockData || []).forEach(function (p) { stockById[String(p.id)] = Number(p.stock) || 0; });
      const insufficient = items.find(function (item) {
        const pid = String(item.product.id);
        const fresh = stockById[pid];
        const qty = Number(item.quantity || item.qty);
        return fresh === undefined || fresh <= 0 || fresh < qty;
      });
      if (insufficient) {
        const pid = String(insufficient.product.id);
        const name = esc(insufficient.product.name || 'an item');
        const available = stockById[pid] || 0;
        toast('Only ' + available + ' left in stock for "' + name + '".');
        return;
      }

      const { data: orderData, error: orderError } = await client
        .from('orders')
        .insert({
          user_id: user.id,
          total_amount: total,
          status: 'pending',
          payment_method: 'cod',
          payment_status: 'unpaid',
          shipping_address: address
        })
        .select()
        .single();

      if (orderError || !orderData) {
        toast('Could not place order. Please try again.');
        console.error('[GameGear] Order insert failed:', orderError);
        return;
      }

      const orderItems = items.map(function (item) {
        return {
          order_id: orderData.id,
          product_id: String(item.product.id),
          quantity: Number(item.quantity || item.qty),
          price_at_purchase: Number(item.product.price)
        };
      });

      const { error: itemsError } = await client
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error('[GameGear] Order items insert failed:', itemsError);
      }

      // Decrement stock atomically via SECURITY DEFINER RPC (bypasses product UPDATE RLS for customers)
      for (const item of items) {
        const pid = String(item.product.id);
        const qty = Number(item.quantity || item.qty);
        const { data: rpcResult, error: rpcError } = await client
          .rpc('decrement_product_stock', { p_product_id: pid, p_qty: qty });
        const rpcFailed = Boolean(rpcError)
          || rpcResult === false
          || (rpcResult && typeof rpcResult === 'object' && rpcResult.success === false);
        if (rpcFailed) {
          console.error('[GameGear] Stock decrement failed for item', pid, rpcError, rpcResult);
          const available = stockById[pid] || 0;
          toast('Stock changed during checkout for "' + esc(item.product.name) + '". Only ' + available + ' left.');
          return;
        }
      }

      // Clear cart only for cart checkout; leave buy_now cart items untouched
      if (checkoutSource === 'cart') {
        await client.from('cart_items').delete().eq('user_id', user.id);
        await updateCartBadge(true);
      }

      // Reset checkout source for next time
      checkoutSource = 'cart';
      checkoutItems = [];

      // Show order confirmation modal instead of inline page replacement
      const productName = items.length === 1
        ? items[0].product.name
        : items[0].product.name + ' +' + (items.length - 1) + ' more';
      openOrderConfirmationModal(orderData.id, total, paymentLabels[payment], productName);
    });

    paymentDetails();
    renderSummary();
  }

  // Initialize order confirmation modal when DOM is ready
  document.addEventListener('DOMContentLoaded', function () {
    initOrderConfirmationModal();
  });

  // ============================================================
  // Auth page
  // ============================================================

  // ============================================================
  // Auth page
  // ============================================================

  function authConfigMessage() {
    if (!window.supabase) {
      return 'The Supabase SDK could not be loaded. Check your connection and the CDN script tag.';
    }
    return 'Supabase is not configured yet. Add your Project URL and anon key to supabase-client.js.';
  }

  function setAuthFeedback(form, type, message) {
    if (!form) return;
    const el = $('[data-auth-feedback]', form);
    if (!el) {
      if (message) toast(message);
      return;
    }
    el.hidden = !message;
    el.textContent = message || '';
    el.classList.toggle('is-error', type === 'error');
    el.classList.toggle('is-success', type === 'success');
  }

  function clearAuthFeedback(form) {
    setAuthFeedback(form, '', '');
  }

  function setFormBusy(form, busy, label) {
    const button = $('button[type="submit"]', form);
    if (!button) return;
    if (busy) {
      if (!button.dataset.idleHtml) button.dataset.idleHtml = button.innerHTML;
      button.disabled = true;
      button.innerHTML = esc(label || 'Please wait') + '&hellip;';
    } else {
      button.disabled = false;
      if (button.dataset.idleHtml) {
        button.innerHTML = button.dataset.idleHtml;
        delete button.dataset.idleHtml;
      }
    }
  }

  function authErrorMessage(error) {
    const message = (error && (error.message || error.error_description)) || '';
    const code = (error && error.code) || '';
    if (code === 'email_address_invalid' || /email address .* is invalid/i.test(message)) return 'Supabase rejected that email address as undeliverable. Use a normal personal email, or disable "Confirm email" in Supabase Auth settings while testing.';
    if (code === 'email_address_not_authorized' || /not authorized/i.test(message)) return 'Supabase\'s default email service only sends to organization members. Add custom SMTP or disable "Confirm email" while testing.';
    if (code === 'over_email_send_rate_limit' || /email rate limit exceeded/i.test(message)) {
      if (/security purposes/i.test(message)) return 'Please wait about 60 seconds before requesting another email for that address.';
      return 'Supabase\'s hourly email limit was reached. Disable "Confirm email" while testing, or connect custom SMTP.';
    }
    if (/invalid login credentials/i.test(message)) return 'Incorrect email or password. Try again.';
    if (/email not confirmed/i.test(message)) return 'Please confirm your email address, then sign in.';
    if (/user already registered|already been registered/i.test(message)) return 'An account with this email already exists. Try signing in instead.';
    if (/password should be at least|password is too short/i.test(message)) return 'That password is too short. Use at least 6 characters.';
    if (/rate limit|too many requests/i.test(message)) return 'Too many auth attempts from this IP. Wait about 5 minutes, then submit once.';
    if (/failed to fetch|network|load failed/i.test(message)) return 'Could not reach Supabase. Check your internet connection and project URL.';
    if (/invalid api key|no api key/i.test(message)) return 'Supabase rejected the anon key. Double-check your credentials.';
    return message || 'Something went wrong. Please try again.';
  }

  function finishAuth(user, form, successMessage) {
    return Auth.fetchProfile(user).then(function (profile) {
      const state = { user: user, profile: profile, configured: true };
      renderAuthUI(state);
      const role = Auth.roleOf(state);
      setAuthFeedback(form, 'success', successMessage || ('Signed in. Redirecting to your ' + (isStaffRole(role) ? 'dashboard' : 'store') + '...'));
      window.setTimeout(function () {
        window.location.href = isStaffRole(role) ? 'dashboard.html' : 'index.html';
      }, 350);
    });
  }

  function initAuth() {
    const card = $('.auth-card');
    if (!card) return;

    const meta = {
      signin: {
        title: 'Welcome back.',
        subtitle: 'Sign in to track orders, save builds, and check out faster.'
      },
      register: {
        title: 'Create an account.',
        subtitle: 'Save your builds, keep track of orders, and get early access to drops.'
      }
    };

    const setTab = function (tabName) {
      $$('[data-auth-tab]').forEach(function (tab) {
        const active = tab.getAttribute('data-auth-tab') === tabName;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      $$('[data-auth-form]').forEach(function (form) {
        form.classList.toggle('is-active', form.getAttribute('data-auth-form') === tabName);
      });
      const title = $('#authTitle');
      const subtitle = $('#authSubtitle');
      if (title) title.textContent = meta[tabName].title;
      if (subtitle) subtitle.textContent = meta[tabName].subtitle;
    };

    $$('[data-auth-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        setTab(tab.getAttribute('data-auth-tab'));
      });
    });

    $$('[data-pw-toggle]').forEach(function (button) {
      button.addEventListener('click', function () {
        const input = document.getElementById(button.getAttribute('data-pw-toggle'));
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        button.innerHTML = icon(show ? 'eyeOff' : 'eye');
        button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
    });

    const setError = function (input, message) {
      const field = input.closest('.field');
      if (!field) return !message;
      field.classList.toggle('has-error', Boolean(message));
      const error = $('.field-error', field);
      if (error && message) error.textContent = message;
      return !message;
    };

    $$('.auth-form .input').forEach(function (input) {
      input.addEventListener('input', function () {
        const field = input.closest('.field');
        if (field) field.classList.remove('has-error');
      });
    });

    const signin = $('#signinForm');
    if (signin) {
      signin.addEventListener('submit', function (event) {
        event.preventDefault();
        if (signin.dataset.busy === '1') return;
        clearAuthFeedback(signin);
        const email = $('#signinEmail');
        const password = $('#signinPassword');
        let valid = true;
        const emailValue = email.value.trim().toLowerCase();
        if (!setError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue) ? '' : 'Enter a valid email address.')) valid = false;
        if (!setError(password, password.value ? '' : 'Enter your password.')) valid = false;
        if (!valid) return;

        const client = authClient();
        if (!client) {
          setAuthFeedback(signin, 'error', authConfigMessage());
          return;
        }

        signin.dataset.busy = '1';
        setFormBusy(signin, true, 'Signing in');
        client.auth.signInWithPassword({ email: emailValue, password: password.value })
          .then(function (result) {
            if (result.error) {
              setAuthFeedback(signin, 'error', authErrorMessage(result.error));
              return;
            }
            const user = result.data && result.data.user;
            if (!user) {
              setAuthFeedback(signin, 'error', 'Could not start a session. Please try again.');
              return;
            }
            return finishAuth(user, signin);
          })
          .catch(function (error) {
            setAuthFeedback(signin, 'error', authErrorMessage(error));
          })
          .then(function () {
            delete signin.dataset.busy;
            setFormBusy(signin, false);
          });
      });
    }

    const register = $('#registerForm');
    if (register) {
      register.addEventListener('submit', function (event) {
        event.preventDefault();
        if (register.dataset.busy === '1') return;
        clearAuthFeedback(register);
        const name = $('#registerName');
        const email = $('#registerEmail');
        const password = $('#registerPassword');
        const confirm = $('#registerConfirm');
        const terms = $('#registerTerms');
        let valid = true;
        if (!setError(name, name.value.trim() ? '' : 'Enter your full name.')) valid = false;
        if (!setError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Enter a valid email address.')) valid = false;
        const pw = password.value;
        const pwOk = pw.length >= 8 && /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /[0-9]/.test(pw);
        if (!setError(password, pwOk ? '' : 'Use 8+ chars, 1 uppercase, 1 lowercase, 1 number.')) valid = false;
        if (!setError(confirm, confirm.value === password.value && confirm.value ? '' : 'Passwords do not match.')) valid = false;
        if (!terms.checked) {
          valid = false;
          toast('Please accept the terms to continue');
        }
        if (!valid) return;

        const client = authClient();
        if (!client) {
          setAuthFeedback(register, 'error', authConfigMessage());
          return;
        }

        const emailValue = email.value.trim().toLowerCase();
        register.dataset.busy = '1';
        setFormBusy(register, true, 'Creating account');
        client.auth.signUp({
          email: emailValue,
          password: password.value,
          options: { data: { full_name: name.value.trim() } }
        })
          .then(function (result) {
            if (result.error) {
              setAuthFeedback(register, 'error', authErrorMessage(result.error));
              return;
            }
            const data = result.data || {};
            if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
              setAuthFeedback(register, 'error', 'An account with this email already exists. Try signing in instead.');
              return;
            }
            if (data.session && data.user) {
              return finishAuth(data.user, register, 'Account created. Redirecting to the store...');
            }
            setAuthFeedback(register, 'success', 'Account created. Check ' + emailValue + ' for a confirmation link, then sign in.');
            register.reset();
          })
          .catch(function (error) {
            setAuthFeedback(register, 'error', authErrorMessage(error));
          })
          .then(function () {
            delete register.dataset.busy;
            setFormBusy(register, false);
          });
      });
    }
  }

  // ============================================================
  // Dashboard
  // ============================================================

  function statusBadge(status) {
    const value = String(status || 'pending').toLowerCase();
    return '<span class="status-badge status-badge--' + value + '">' + value.charAt(0).toUpperCase() + value.slice(1) + '</span>';
  }

  function stockStatus(stock) {
    if (stock <= 0) return '<span class="status-badge status-badge--cancelled">Sold out</span>';
    if (stock <= 5) return '<span class="status-badge status-badge--pending">Low stock</span>';
    return '<span class="status-badge status-badge--delivered">In stock</span>';
  }

  function normalizeImage(value) {
    const image = String(value || '').trim();
    if (!image) return './images/products/placeholder.jpg';
    if (/^(https?:)?\/\//i.test(image) || image.indexOf('./') === 0 || image.indexOf('../') === 0 || image.indexOf('/') === 0) return image;
    return './' + image;
  }

  function paintDashboardAccount(state) {
    if (!state || !state.user) return;
    const name = Auth.displayName(state);
    const email = state.user.email || (state.profile && state.profile.email) || '';
    const role = Auth.roleOf(state);
    const initials = Auth.initials(name || email);

    $$('[data-dash-user-name]').forEach(function (el) { el.textContent = name; });
    $$('[data-dash-user-email]').forEach(function (el) { el.textContent = email; });
    $$('[data-dash-user-role]').forEach(function (el) {
      el.textContent = role === 'admin' ? 'Store administrator' : role === 'employee' ? 'Staff member' : 'Customer';
    });
    $$('[data-dash-user-avatar]').forEach(function (el) {
      el.textContent = initials;
      el.title = name;
    });

    const greeting = $('#dashGreeting');
    if (greeting) {
      const first = (name || '').split(/\s+/)[0] || 'there';
      const hour = new Date().getHours();
      greeting.textContent = (hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening') + ', ' + first + '.';
    }
  }

  async function initDashboard() {
    if (!Auth || !Auth.client) {
      window.location.replace('index.html');
      return;
    }
    const state = await Auth.resolve();
    const role = Auth.roleOf(state);
    if (!state.user || !isStaffRole(role)) {
      window.location.replace('index.html');
      return;
    }
    dashboardRole = role;
    paintDashboardAccount(state);
    initDashboardView(state);
  }

  async function initDashboardView(state) {
    const shell = $('.dash-shell');
    if (!shell) return;

    const titles = {
      overview: 'Overview',
      products: 'Products',
      orders: 'Orders',
      accounts: 'Accounts'
    };
    let currentView = 'overview';
    let searchQuery = '';
    let orderFilter = 'all';
    let categoryFilter = 'all';
    let editingId = null;
    let pendingDeleteId = null;
    let products = [];
    let orders = [];
    let profilesById = {};

    const sidebar = $('#dashSidebar');
    const overlay = $('#dashOverlay');
    const menuButton = $('#dashMenuBtn');

    const openSidebar = function () {
      if (!sidebar) return;
      sidebar.classList.add('is-open');
      if (overlay) overlay.classList.add('is-open');
    };

    const closeSidebar = function () {
      if (!sidebar) return;
      sidebar.classList.remove('is-open');
      if (overlay) overlay.classList.remove('is-open');
    };

    if (menuButton) {
      menuButton.addEventListener('click', openSidebar);
    }
    if (overlay) overlay.addEventListener('click', closeSidebar);

    const openModal = function (modal) {
      if (!modal) return;
      modal.classList.add('is-open');
      document.body.classList.add('no-scroll');
    };

    const closeModal = function (modal) {
      if (!modal) return;
      modal.classList.remove('is-open');
      if (!$('.modal-overlay.is-open')) document.body.classList.remove('no-scroll');
    };

    const setView = function (view) {
      if (dashboardRole !== 'admin' && (view === 'products' || view === 'accounts')) {
        view = 'overview';
      }
      currentView = view;
      $$('[data-dash-view]').forEach(function (section) {
        section.classList.toggle('is-active', section.getAttribute('data-dash-view') === view);
      });
      $$('[data-view]').forEach(function (button) {
        button.classList.toggle('is-active', button.getAttribute('data-view') === view);
      });
      const title = $('#dashViewTitle');
      if (title) title.textContent = titles[view] || 'Overview';
      closeSidebar();
      if (view === 'products') renderProductsTable();
      if (view === 'orders') renderOrdersTable();
      if (view === 'accounts') loadAccounts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const applyDashboardPermissions = function () {
      const admin = dashboardRole === 'admin';
      $$('[data-admin-only]').forEach(function (el) {
        el.hidden = !admin;
        el.style.display = admin ? '' : 'none';
      });
      const mode = $('.dash-topbar__title > span');
      if (mode) mode.textContent = admin ? 'GameGear admin' : 'GameGear staff';
      if (!admin && (currentView === 'products' || currentView === 'accounts')) setView('overview');
    };

    async function loadData() {
      products = await loadProducts();
      const client = db();
      const user = await getCurrentUser();
      profilesById = {};
      if (user && client) {
        const { data: ordData } = await client
          .from('orders')
          .select('*, order_items(*, products(*))')
          .order('created_at', { ascending: false });
        orders = ordData || [];
        const { data: profData } = await client
          .from('profiles')
          .select('id, full_name');
        (profData || []).forEach(function (p) {
          if (p.id) profilesById[p.id] = p.full_name || '';
        });
      } else {
        orders = [];
      }
    }

    const renderStats = function () {
      const sales = orders
        .filter(function (order) { return order.payment_status === 'paid' && order.status !== 'cancelled'; })
        .reduce(function (sum, order) { return sum + (Number(order.total_amount) || 0); }, 0);
      const pending = orders.filter(function (order) { return order.status === 'pending'; }).length;
      const inventory = products.reduce(function (sum, product) { return sum + (Number(product.stock) || 0); }, 0);
      const active = products.filter(function (product) { return Number(product.stock) > 0; }).length;

      if ($('#statSales')) $('#statSales').textContent = money(sales);
      if ($('#statPending')) $('#statPending').textContent = pending;
      if ($('#statInventory')) $('#statInventory').textContent = inventory.toLocaleString('en-PH');
      if ($('#statProducts')) $('#statProducts').textContent = active;
      if ($('#statSalesMeta')) $('#statSalesMeta').textContent = orders.length + ' orders all time';
      if ($('#statPendingMeta')) $('#statPendingMeta').textContent = pending ? 'Needs attention today' : 'All caught up';
      if ($('#statInventoryMeta')) $('#statInventoryMeta').textContent = 'Across ' + products.length + ' products';
      if ($('#statProductsMeta')) $('#statProductsMeta').textContent = active + ' of ' + products.length + ' active';
    };

    const renderChart = function () {
      const chart = $('#salesChart');
      if (!chart) return;
      const days = [];
      const today = new Date();
      for (let i = 6; i >= 0; i -= 1) {
        days.push(new Date(today.getFullYear(), today.getMonth(), today.getDate() - i));
      }
      const paid = orders.filter(function (order) {
        return order.payment_status === 'paid' && order.status !== 'cancelled';
      });
      const values = days.map(function (day) {
        const key = day.toDateString();
        return paid.reduce(function (sum, order) {
          if (!order.created_at) return sum;
          return new Date(order.created_at).toDateString() === key
            ? sum + (Number(order.total_amount) || 0)
            : sum;
        }, 0);
      });
      const labels = days.map(function (day) {
        return day.toLocaleDateString('en-PH', { weekday: 'short' });
      });
      const max = Math.max.apply(null, values.concat([1]));
      chart.innerHTML = values.map(function (value, index) {
        const height = Math.max(10, Math.round((value / max) * 100));
        return '<div class="chart-col' + (value === max && max > 0 ? ' is-peak' : '') + '">' +
          '<div class="chart-bar-wrap">' +
            '<div class="chart-bar" style="height:' + height + '%">' +
              '<span class="chart-tooltip">' + money(value) + '</span>' +
            '</div>' +
          '</div>' +
          '<span class="chart-label">' + labels[index] + '</span>' +
        '</div>';
      }).join('');
      const total = values.reduce(function (sum, value) { return sum + value; }, 0);
      if ($('#chartTotal')) $('#chartTotal').textContent = money(total);
    };

    const renderLowStock = function () {
      const list = $('#lowStockList');
      if (!list) return;
      const low = products
        .filter(function (product) { return Number(product.stock) <= 12; })
        .sort(function (a, b) { return Number(a.stock) - Number(b.stock); })
        .slice(0, 5);
      list.innerHTML = low.length
        ? low.map(function (product) {
            const stock = Number(product.stock) || 0;
            return '<div class="low-stock-item">' +
              '<span class="low-stock-item__media"><img src="' + esc(productImage(product)) + '" alt="' + esc(product.name) + '" onerror="this.onerror=null;this.src=\'./images/products/placeholder.jpg\'"></span>' +
              '<span class="low-stock-item__name">' + esc(product.name) + '</span>' +
              '<span class="low-stock-item__stock' + (stock <= 5 ? ' is-low' : '') + '">' + stock + ' left</span>' +
            '</div>';
          }).join('')
        : '<div class="dash-empty">Everything is well stocked.</div>';
    };

    const renderRecentOrders = function () {
      const body = $('#recentOrdersBody');
      if (!body) return;
      const recent = orders.slice(0, 5);
      body.innerHTML = recent.length
        ? recent.map(function (order) {
            const count = order.order_items ? order.order_items.reduce(function (sum, item) { return sum + Number(item.quantity); }, 0) : 0;
            return '<tr>' +
              '<td><strong>' + esc(order.id) + '</strong></td>' +
              '<td>' + esc(profilesById[order.user_id] || order.shipping_address || 'Customer') + (order.shipping_address ? '<br><span style="font-size:.82em;opacity:.7;">' + esc(order.shipping_address) + '</span>' : '') + '</td>' +
              '<td>' + money(order.total_amount) + '</td>' +
              '<td>' + statusBadge(order.status) + ' ' + paymentStatusBadge(order) + '</td>' +
            '</tr>';
          }).join('')
        : '<tr><td colspan="4" class="dash-empty">No orders yet.</td></tr>';
    };

    const CATEGORY_LABELS = {
      cpu: 'CPU',
      gpu: 'GPU',
      motherboard: 'Motherboard',
      ram: 'RAM',
      storage: 'Storage',
      psu: 'PSU',
      case: 'Case',
      cooling: 'Cooling',
      peripherals: 'Peripherals'
    };

    const capitalize = function (value) {
      value = String(value || '');
      if (!value) return value;
      return value.charAt(0).toUpperCase() + value.slice(1);
    };

    const categoryLabel = function (key) {
      key = String(key || '').toLowerCase();
      return CATEGORY_LABELS[key] || capitalize(key);
    };

    const populateCategoryFilter = function () {
      const select = $('#admin-category-filter');
      if (!select) return;
      const current = select.value;
      const seen = {};
      const keys = [];
      const addKey = function (cat) {
        const k = String(cat || '').toLowerCase();
        if (!k || seen[k]) return;
        seen[k] = true;
        keys.push(k);
      };
      Object.keys(CATEGORY_LABELS).forEach(addKey);
      products.forEach(function (product) { addKey(product.category); });
      keys.sort();
      const keep = keys.indexOf(current) > -1 ? current : 'all';
      select.innerHTML = '<option value="all" selected>All Categories</option>' +
        keys.map(function (key) {
          return '<option value="' + esc(key) + '">' + esc(categoryLabel(key)) + '</option>';
        }).join('');
      select.value = keep;
      categoryFilter = keep;
    };

    const renderProductsTable = function () {
      const body = $('#productsTableBody');
      if (!body) return;
      populateCategoryFilter();
      const query = searchQuery.toLowerCase();
      const category = categoryFilter;
      const filtered = products.filter(function (product) {
        const matchesCategory = category === 'all' || String(product.category || '').toLowerCase() === String(category).toLowerCase();
        const haystack = [product.name, product.brand, categoryFor(product.category).name]
          .join(' ')
          .toLowerCase()
          .indexOf(query) > -1;
        return matchesCategory && haystack;
      });
      const count = $('#productsTableCount');
      if (count) count.textContent = filtered.length + ' item' + (filtered.length === 1 ? '' : 's');

      const emptyMessage = category !== 'all'
        ? 'No products found in this category.'
        : 'No products match your search.';
      body.innerHTML = filtered.length
        ? filtered.map(function (product) {
            return '<tr>' +
              '<td><div class="table-product">' +
                '<span class="table-product__media"><img src="' + esc(productImage(product)) + '" alt="' + esc(product.name) + '" onerror="this.onerror=null;this.src=\'./images/products/placeholder.jpg\'"></span>' +
                '<span><strong>' + esc(product.name) + '</strong><span>' + esc(product.brand || 'GameGear') + '</span></span>' +
              '</div></td>' +
              '<td>' + esc(categoryFor(product.category).name) + '</td>' +
              '<td>' + money(product.price) + '</td>' +
              '<td>' + (Number(product.stock) || 0) + '</td>' +
              '<td>' + stockStatus(Number(product.stock) || 0) + '</td>' +
              '<td><div class="table-actions">' +
                '<button type="button" data-edit="' + esc(product.id) + '" aria-label="Edit ' + esc(product.name) + '">' + icon('edit') + '</button>' +
                '<button type="button" class="is-danger" data-delete="' + esc(product.id) + '" aria-label="Delete ' + esc(product.name) + '">' + icon('trash') + '</button>' +
              '</div></td>' +
            '</tr>';
          }).join('')
        : '<tr><td colspan="6" class="dash-empty">' + esc(emptyMessage) + '</td></tr>';
    };

    const renderOrdersTable = function () {
      const body = $('#ordersTableBody');
      if (!body) return;
      const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
      const query = searchQuery.toLowerCase();
      const filtered = orders.filter(function (order) {
        const matchesStatus = orderFilter === 'all' || order.status === orderFilter;
        const haystack = [order.id, profilesById[order.user_id] || '', order.shipping_address || '', order.total_amount].join(' ').toLowerCase();
        return matchesStatus && haystack.indexOf(query) > -1;
      });
      const count = $('#ordersTableCount');
      if (count) count.textContent = filtered.length + ' order' + (filtered.length === 1 ? '' : 's');

      body.innerHTML = filtered.length
        ? filtered.map(function (order) {
            const itemCount = order.order_items ? order.order_items.reduce(function (sum, item) { return sum + Number(item.quantity); }, 0) : 0;
            const options = statuses.map(function (status) {
              return '<option value="' + status + '"' + (order.status === status ? ' selected' : '') + '>' + status.charAt(0).toUpperCase() + status.slice(1) + '</option>';
            }).join('');
            return '<tr>' +
              '<td><strong>' + esc(order.id) + '</strong></td>' +
              '<td>' + esc(profilesById[order.user_id] || order.shipping_address || 'Customer') + (order.shipping_address ? '<br><span style="font-size:.82em;opacity:.7;">' + esc(order.shipping_address) + '</span>' : '') + '</td>' +
              '<td>' + esc(order.created_at ? new Date(order.created_at).toLocaleDateString('en-PH') : '') + '</td>' +
              '<td>' + itemCount + '</td>' +
              '<td>' + money(order.total_amount) + '</td>' +
              '<td>' + esc(paymentMethodLabel(order.payment_method)) + ' ' + paymentStatusBadge(order) + '</td>' +
              '<td><select class="status-select" data-order-status="' + esc(order.id) + '" aria-label="Status for ' + esc(order.id) + '">' + options + '</select></td>' +
            '</tr>';
          }).join('')
        : '<tr><td colspan="7" class="dash-empty">No orders match those filters.</td></tr>';
    };

    const formatJoined = function (value) {
      if (!value) return '—';
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return '—';
      return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const roleError = function (error) {
      const message = (error && error.message) || '';
      if (/could not find the function|function .* does not exist|schema cache/i.test(message)) {
        return 'Run supabase/step2-account-manager.sql in Supabase first.';
      }
      if (/permission denied/i.test(message)) return 'Missing database permissions. Re-run the Step 2 SQL.';
      return message || 'Could not update that role.';
    };

    const renderAccountsTable = function () {
      const body = $('#accountsTableBody');
      if (!body) return;
      const query = searchQuery.toLowerCase();
      const filtered = (authState && authState.profile ? [] : []);
      if (!filtered.length) {
        body.innerHTML = '<tr><td colspan="4" class="dash-empty">Loading accounts&hellip;</td></tr>';
        return;
      }
    };

    const loadAccounts = async function () {
      if (dashboardRole !== 'admin') return;
      const client = db();
      if (!client) {
        renderAccountsTable();
        return;
      }
      const { data, error } = await client
        .from('profiles')
        .select('id, full_name, email, role, created_at')
        .order('created_at', { ascending: true });
      if (error) {
        renderAccountsTable();
        return;
      }
      renderAccountsTableWithData(data || []);
    };

    function renderAccountsTableWithData(accounts) {
      const body = $('#accountsTableBody');
      if (!body) return;
      const query = searchQuery.toLowerCase();
      const filtered = accounts.filter(function (account) {
        return [account.full_name, account.email, account.role]
          .join(' ')
          .toLowerCase()
          .indexOf(query) > -1;
      });
      const count = $('#accountsTableCount');
      if (count) count.textContent = filtered.length + ' account' + (filtered.length === 1 ? '' : 's');
      $$('[data-nav-count="accounts"]').forEach(function (el) { el.textContent = accounts.length; });

      if (!filtered.length) {
        body.innerHTML = '<tr><td colspan="4" class="dash-empty">No accounts match your search.</td></tr>';
        return;
      }

      const selfId = state && state.user ? state.user.id : '';
      const roles = ['customer', 'employee', 'admin'];

      body.innerHTML = filtered.map(function (account) {
        const name = account.full_name || (account.email ? account.email.split('@')[0] : 'Account');
        const email = account.email || 'No email';
        const role = account.role === 'admin' || account.role === 'employee' ? account.role : 'customer';
        const self = account.id === selfId;
        const initials = Auth ? Auth.initials(name || email) : 'PC';
        const options = roles.map(function (option) {
          return '<option value="' + option + '"' + (role === option ? ' selected' : '') + '>' + roleTitle(option) + '</option>';
        }).join('');
        return '<tr' + (self ? ' class="is-self"' : '') + '>' +
          '<td><div class="account-user">' +
            '<span class="account-avatar">' + esc(initials) + '</span>' +
            '<span class="account-user__text"><strong>' + esc(name) + (self ? ' <span class="account-self">You</span>' : '') + '</strong><span>' + esc(email) + '</span></span>' +
          '</div></td>' +
          '<td><span class="role-pill role-pill--' + role + '">' + roleTitle(role) + '</span></td>' +
          '<td>' + esc(formatJoined(account.created_at)) + '</td>' +
          '<td><div class="account-role">' +
            '<select class="status-select account-role__select" data-account-role="' + esc(account.id) + '" data-original-role="' + role + '" aria-label="Role for ' + esc(name) + '"' + (self ? ' disabled' : '') + '>' + options + '</select>' +
            '<button class="btn btn--outline btn--sm" type="button" data-save-role="' + esc(account.id) + '" disabled' + (self ? ' title="You cannot change your own role."' : '') + '>Save</button>' +
          '</div></td>' +
        '</tr>';
      }).join('');
    };

    const updateAccountRole = async function (button) {
      const id = button.getAttribute('data-save-role');
      const client = db();
      if (!id || !client || dashboardRole !== 'admin') return;
      const { data: sessionUser } = await client.auth.getUser();
      if (!sessionUser) {
        alert('Session expired. Please sign in again.');
        return;
      }
      if (state && state.user && id === state.user.id) {
        toast('You cannot change your own role');
        return;
      }
      const { data: accountData } = await client
        .from('profiles')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      const account = accountData || {};
      const select = $('[data-account-role="' + id + '"]');
      if (!accountData || !select) {
        toast('That account could not be found.');
        return;
      }
      const nextRole = select.value;
      if (nextRole === account.role) {
        button.disabled = true;
        return;
      }
      const label = account.full_name || account.email || 'This account';
      if (!window.confirm('Change ' + label + '\'s role to ' + roleTitle(nextRole) + '?')) {
        select.value = account.role;
        button.disabled = true;
        return;
      }
      button.disabled = true;
      button.textContent = 'Saving...';
      const { data: result, error: rpcError } = await client.rpc('set_user_role', { target_id: id, new_role: nextRole });
      button.textContent = 'Save';
      if (rpcError) {
        select.value = account.role;
        toast(roleError(rpcError));
        console.error('[GameGear] Role update failed:', rpcError);
        return;
      }
      await loadAccounts();
      toast(label + ' is now ' + roleTitle(nextRole).toLowerCase() + '.');
    };

    const renderCounts = function () {
      $$('[data-nav-count="products"]').forEach(function (el) { el.textContent = products.length; });
      $$('[data-nav-count="orders"]').forEach(function (el) { el.textContent = orders.length; });
    };

    const renderAll = async function () {
      await loadData();
      renderStats();
      renderChart();
      renderLowStock();
      renderRecentOrders();
      renderProductsTable();
      renderOrdersTable();
      renderCounts();
    };

    const openProductModal = function (product) {
      editingId = product ? product.id : null;
      const form = $('#productForm');
      if (!form) return;
      form.reset();
      $('#productModalTitle').textContent = product ? 'Edit product' : 'Add product';
      const categorySelect = $('#pmCategory');
      categorySelect.innerHTML = CATEGORIES.map(function (category) {
        return '<option value="' + category.id + '">' + esc(category.name) + '</option>';
      }).join('');
      categorySelect.value = product ? product.category : 'cpu';
      $('#pmName').value = product ? product.name : '';
      $('#pmBrand').value = product ? (product.brand || '') : '';
      $('#pmPrice').value = product ? product.price : '';
      $('#pmOldPrice').value = product && product.oldPrice ? product.oldPrice : '';
      $('#pmStock').value = product ? product.stock : 0;
      $('#pmBadge').value = product ? (product.badge || '') : '';
      $('#pmImage').value = product ? (product.image || '') : '';
      $('#pmDescription').value = product ? product.description : '';
      $('#pmSpecs').value = product && product.specs
        ? Object.keys(product.specs).map(function (key) { return key + ': ' + product.specs[key]; }).join('\n')
        : '';
      $('#pmImagePreview').innerHTML = product && product.image
        ? '<img src="' + esc(product.image) + '" style="max-width:200px;max-height:200px;border:1px solid var(--line);border-radius:8px;margin-top:10px">'
        : '';
      openModal($('#productModal'));
      window.setTimeout(function () { $('#pmName').focus(); }, 120);
    };

    const parseSpecs = function (text) {
      const specs = {};
      String(text || '').split('\n').forEach(function (line) {
        const index = line.indexOf(':');
        if (index > 0) {
          const key = line.slice(0, index).trim();
          const value = line.slice(index + 1).trim();
          if (key && value) specs[key] = value;
        }
      });
      return specs;
    };

    $$('[data-view]').forEach(function (button) {
      button.addEventListener('click', function () { setView(button.getAttribute('data-view')); });
    });

    $$('[data-view-link]').forEach(function (button) {
      button.addEventListener('click', function () { setView(button.getAttribute('data-view-link')); });
    });

    $$('[data-add-product]').forEach(function (button) {
      button.addEventListener('click', function () { openProductModal(null); });
    });

    $$('[data-close-modal]').forEach(function (button) {
      button.addEventListener('click', function () {
        closeModal(button.closest('.modal-overlay'));
      });
    });

    $$('.modal-overlay').forEach(function (modal) {
      modal.addEventListener('click', function (event) {
        if (event.target === modal) closeModal(modal);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      closeSidebar();
      $$('.modal-overlay.is-open').forEach(closeModal);
    });

    // Image preview on file select
    const pmImageFile = $('#pmImageFile');
    const pmImagePreview = $('#pmImagePreview');
    if (pmImageFile && pmImagePreview) {
      pmImageFile.addEventListener('change', function () {
        const file = pmImageFile.files[0];
        if (!file) {
          pmImagePreview.innerHTML = '';
          return;
        }
        const url = URL.createObjectURL(file);
        pmImagePreview.innerHTML = '<img src="' + url + '" style="max-width:200px;max-height:200px;border:1px solid var(--line);border-radius:8px;margin-top:10px">';
      });
    }

    const productForm = $('#productForm');
    if (productForm) {
      productForm.addEventListener('submit', async function (event) {
        event.preventDefault();
        const name = $('#pmName').value.trim();
        const price = Number($('#pmPrice').value);
        const stock = Number($('#pmStock').value);
        if (!name) {
          toast('Enter a product name');
          $('#pmName').focus();
          return;
        }
        if (!price || price <= 0) {
          toast('Enter a valid price');
          $('#pmPrice').focus();
          return;
        }
        if (Number.isNaN(stock) || stock < 0) {
          toast('Enter a valid stock count');
          $('#pmStock').focus();
          return;
        }

        const client = db();
        const user = await getCurrentUser();
        if (!client || !user) {
          toast('Not authenticated.');
          return;
        }

        let imageValue = $('#pmImage').value.trim();
        const fileInput = $('#pmImageFile');
        if (fileInput && fileInput.files && fileInput.files[0]) {
          const file = fileInput.files[0];
          const fileExt = file.name.split('.').pop();
          const filePath = 'products/' + slugify(name) + '-' + Date.now() + '.' + fileExt;
          const { error: uploadError } = await client.storage.from('product-images').upload(filePath, file);
          if (uploadError) {
            toast('Image upload failed: ' + uploadError.message);
            console.error('[GameGear] Upload failed:', uploadError);
            return;
          }
          const { data: urlData } = client.storage.from('product-images').getPublicUrl(filePath);
          imageValue = urlData.publicUrl;
        }

        const data = {
          id: slugify(name) + '-' + Date.now(),
          name: name,
          category: $('#pmCategory').value,
          brand: $('#pmBrand').value.trim() || 'GameGear',
          price: Number(price) || 0,
          old_price: Number($('#pmOldPrice').value) || 0,
          stock: Math.floor(Number(stock) || 0),
          rating: 5.0,
          reviews: 0,
          featured: false,
          badge: $('#pmBadge').value.trim(),
          image: imageValue || './images/products/placeholder.jpg',
          description: $('#pmDescription').value.trim(),
          specs: parseSpecs($('#pmSpecs').value)
        };

        if (editingId) {
          const updatePayload = {
            name: name,
            category: $('#pmCategory').value,
            brand: $('#pmBrand').value.trim() || 'GameGear',
            price: Number(price) || 0,
            old_price: Number($('#pmOldPrice').value) || 0,
            stock: Math.floor(Number(stock) || 0),
            badge: $('#pmBadge').value.trim(),
            image: imageValue || './images/products/placeholder.jpg',
            description: $('#pmDescription').value.trim(),
            specs: parseSpecs($('#pmSpecs').value)
          };
          const { data: updatedData, error } = await client
            .from('products')
            .update(updatePayload)
            .eq('id', editingId)
            .select();
          if (error) {
            toast('Failed to update product: ' + (error.message || 'unknown error'));
            console.error('Supabase Update Error:', error.message, error.details, error.hint, error);
            return;
          }
          if (!updatedData || updatedData.length === 0) {
            toast('Update blocked: no rows were updated (RLS may have denied access).');
            console.error('Supabase Update Error: RLS blocked update — 0 rows returned for id=' + editingId);
            return;
          }
          toast('Product updated');
        } else {
          const { error } = await client
            .from('products')
            .insert([data]);
          if (error) {
            console.error('Add Product Error:', error, 'message=', error.message, 'details=', error.details, 'hint=', error.hint);
            toast('Failed to add product: ' + (error.message || 'unknown error') + (error.details ? ' — ' + String(error.details) : ''));
            return;
          }
          toast('Product added to the catalog');
        }

        await renderAll();
        closeModal($('#productModal'));
      });
    }

    const confirmDelete = function (id) {
      const product = getProduct(id, products);
      if (!product) return;
      pendingDeleteId = id;
      const name = $('#confirmProductName');
      if (name) name.textContent = product.name;
      openModal($('#confirmModal'));
    };

    const productsBody = $('#productsTableBody');
    if (productsBody) {
      productsBody.addEventListener('click', async function (event) {
        const edit = event.target.closest('[data-edit]');
        if (edit) {
          const product = getProduct(edit.getAttribute('data-edit'), products);
          if (product) openProductModal(product);
          return;
        }
        const remove = event.target.closest('[data-delete]');
        if (remove) confirmDelete(remove.getAttribute('data-delete'));
      });
    }

    const confirmButton = $('#confirmDeleteBtn');
    if (confirmButton) {
      confirmButton.addEventListener('click', async function () {
        if (!pendingDeleteId) return;
        if (dashboardRole !== 'admin') {
          alert('Unauthorized: Admin access required.');
          return;
        }
        const client = db();
        const { data: sessionUser } = await client.auth.getUser();
        if (!sessionUser) {
          alert('Session expired. Please sign in again.');
          return;
        }
        if (!confirm('Are you sure you want to delete this product? This cannot be undone.')) return;
        const product = getProduct(pendingDeleteId, products);
        // Delete image from storage if it's a Supabase URL
        if (product && product.image && product.image.indexOf('supabase.co') > -1) {
          try {
            const path = product.image.split('/product-images/').pop();
            if (path) {
              await client.storage.from('product-images').remove([path]);
            }
          } catch (e) {
            console.error('[GameGear] Image delete failed:', e);
          }
        }
        const { error } = await client.from('products').delete().eq('id', pendingDeleteId);
        if (error) {
          toast('Failed to delete product.');
          console.error('[GameGear] Delete failed:', error);
          return;
        }
        pendingDeleteId = null;
        closeModal($('#confirmModal'));
        await renderAll();
        toast('Product deleted');
      });
    }

    const ordersBody = $('#ordersTableBody');
    if (ordersBody) {
      ordersBody.addEventListener('change', async function (event) {
        const select = event.target.closest('[data-order-status]');
        if (!select) return;
        if (dashboardRole !== 'admin' && dashboardRole !== 'employee') {
          alert('Unauthorized: Staff or Admin access required.');
          return;
        }
        const client = db();
        const { data: sessionUser } = await client.auth.getUser();
        if (!sessionUser) {
          alert('Session expired. Please sign in again.');
          return;
        }
        const orderId = select.getAttribute('data-order-status');
        const newStatus = select.value;

        // Fetch current order status before updating
        const { data: currentOrder, error: fetchError } = await client
          .from('orders')
          .select('status, payment_status, payment_method')
          .eq('id', orderId)
          .single();
        if (fetchError || !currentOrder) {
          toast('Could not load order.');
          return;
        }
        const oldStatus = currentOrder.status;

        // Cancelled is terminal: stock was already restored, so reopening and
        // cancelling again would restore it a second time.
        if (oldStatus === 'cancelled' && newStatus !== 'cancelled') {
          select.value = oldStatus;
          toast('Cancelled orders cannot be reopened. Stock was already restored.');
          return;
        }

        // Only restore stock for orders whose stock was actually decremented.
        // COD decrements at order time; online payments only decrement after payment.
        const stockWasDecremented = currentOrder.payment_method === 'cod'
          || currentOrder.payment_status === 'paid';
        const shouldRestoreStock = newStatus === 'cancelled'
          && oldStatus !== 'cancelled'
          && stockWasDecremented;

        const { error } = await client
          .from('orders')
          .update({ status: newStatus })
          .eq('id', orderId);
        if (error) {
          select.value = oldStatus;
          toast('Failed to update order status.');
          console.error('[GameGear] Order status update failed:', error);
          return;
        }

        if (shouldRestoreStock) {
          // Fetch order items to know what stock to restore
          const { data: orderItems, error: itemsError } = await client
            .from('order_items')
            .select('product_id, quantity')
            .eq('order_id', orderId);
          if (!itemsError && orderItems) {
            for (const item of orderItems) {
              const pid = String(item.product_id);
              const qty = Number(item.quantity);
              const { data: rpcResult, error: rpcError } = await client
                .rpc('increment_product_stock', { p_product_id: pid, p_qty: qty });
              const rpcFailed = Boolean(rpcError)
                || rpcResult === false
                || (rpcResult && typeof rpcResult === 'object' && rpcResult.success === false);
              if (rpcFailed) {
                console.error('[GameGear] Stock restore failed for item', pid, rpcError, rpcResult);
              }
            }
          }
        }

        await renderAll();
        toast('Order ' + orderId + ' marked ' + newStatus);
      });
    }

    const accountsBody = $('#accountsTableBody');
    if (accountsBody) {
      accountsBody.addEventListener('click', function (event) {
        const save = event.target.closest('[data-save-role]');
        if (save) updateAccountRole(save);
      });
      accountsBody.addEventListener('change', function (event) {
        const select = event.target.closest('[data-account-role]');
        if (!select) return;
        const id = select.getAttribute('data-account-role');
        const save = $('[data-save-role="' + id + '"]');
        if (save) save.disabled = select.value === (select.dataset.originalRole || '');
      });
    }

    const orderFilterSelect = $('#orderStatusFilter');
    if (orderFilterSelect) {
      orderFilterSelect.addEventListener('change', function () {
        orderFilter = orderFilterSelect.value;
        renderOrdersTable();
      });
    }

    const categoryFilterSelect = $('#admin-category-filter');
    if (categoryFilterSelect) {
      categoryFilterSelect.addEventListener('change', function () {
        categoryFilter = categoryFilterSelect.value;
        renderProductsTable();
      });
    }

    const searchInput = $('#dashSearch');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        searchQuery = searchInput.value.trim();
        if (currentView === 'products') {
          renderProductsTable();
        } else if (currentView === 'orders') {
          renderOrdersTable();
        } else if (currentView === 'accounts') {
          loadAccounts();
        } else if (searchQuery) {
          setView(dashboardRole === 'admin' ? 'products' : 'orders');
          searchInput.value = searchQuery;
        }
      });
    }

    applyDashboardPermissions();
    renderAll();
    if (dashboardRole === 'admin') loadAccounts();
  }

  // ============================================================
  // Init
  // ============================================================

  function init() {
    try { initCommon(); } catch (e) { try { console.error('initCommon failed:', e); } catch (e2) {} }
    const page = document.body && document.body.getAttribute('data-page');
    const path = (location.pathname.split('/').pop() || '').toLowerCase();
    try {
      if (page === 'home' || path === 'index.html' || path === '') initHome();
      if (page === 'catalog' || path === 'catalog.html' || document.getElementById('catalogGrid')) initCatalog();
      if (page === 'detail' || path === 'product-detail.html') initDetail();
      if (page === 'cart' || path === 'cart.html') initCartPage();
      if (page === 'checkout' || path === 'checkout.html') initCheckoutPage();
      if (page === 'auth' || path === 'auth.html') initAuth();
      if (page === 'profile' || path === 'profile.html') {
        bindLockerUI();
        initProfilePage();
      }
      if (page === 'dashboard' || path === 'dashboard.html') initDashboard();
    } catch (e) {
      try { console.error('Page init failed:', e, { page: page, path: path }); } catch (e2) {}
      try {
        if (document.getElementById('catalogGrid') && typeof initCatalog === 'function') initCatalog();
      } catch (e3) {}
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
