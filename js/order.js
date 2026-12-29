/* ==========================================================================
   PUBLIC CUSTOMER ORDERING LOGIC — js/order.js
   Terhubung langsung ke Supabase (app_settings, master_menu, pesanan)
   ========================================================================== */

// const PROD_CONFIG = {
//   url: 'https://dclmnzevmsegnisdqtey.supabase.co',
//   key: 'sb_publishable_iqQNH4rcYeuMPEYUI_yvqA_82VKO3VA'
// };
const DEV_CONFIG = {
  url: 'https://wemtnlonwixkovzumbdp.supabase.co',
  key: 'sb_publishable_1aHHwuudn2eKGJ6mFeTaDA_S8_WoXwF'
};

const params = new URLSearchParams(window.location.search);
const cfg = DEV_CONFIG;
const sb = window.supabase ? window.supabase.createClient(cfg.url, cfg.key) : null;

let allMenu = [];
let activeCategory = 'Semua';
let searchQuery = '';
let orderType = 'Makan di Tempat';
let cart = []; // [{ id, nama, harga, satuan, qty }]
let isSubmitting = false;

function fmtRp(n) {
  return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', async () => {
  // Auto-isi nomor meja dari URL (?meja=5)
  const mejaParam = (params.get('meja') || '').trim();
  if (mejaParam) {
    const inpMeja = document.getElementById('ordMeja');
    if (inpMeja) inpMeja.value = mejaParam;
    const badge = document.getElementById('ordTableBadge');
    const badgeText = document.getElementById('ordTableBadgeText');
    if (badge && badgeText) {
      badgeText.textContent = 'Meja ' + mejaParam;
      badge.classList.remove('hidden');
    }
  }

  const searchEl = document.getElementById('ordSearchInput');
  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderMenu();
    });
  }

  await Promise.all([loadBranding(), loadMenu()]);
  renderCart();
  updateHistoryButton();
});

async function loadBranding() {
  if (!sb) return;
  try {
    const { data } = await sb.from('app_settings').select('*').eq('id', 1).maybeSingle();
    if (!data) return;
    const nameEl = document.getElementById('ordRestoName');
    const subEl = document.getElementById('ordRestoSub');
    const logoEl = document.getElementById('ordLogo');
    const restoName = data.resto_name || data.app_name || 'Sangkuriang Resto';
    if (nameEl) nameEl.textContent = restoName;
    document.title = 'Pesan Menu - ' + restoName;
    if (subEl) {
      const infoParts = [data.alamat, data.telp].filter(Boolean);
      if (infoParts.length) subEl.textContent = infoParts.join(' • ');
    }
    if (logoEl && data.logo_data) {
      logoEl.innerHTML = `<img src="${esc(data.logo_data)}" alt="Logo">`;
    }
  } catch (err) {
    console.warn('Branding fallback:', err);
  }
}

async function loadMenu() {
  const stateEl = document.getElementById('ordMenuState');
  if (!sb) {
    if (stateEl) stateEl.innerHTML = '<span>Koneksi database belum siap.</span>';
    return;
  }
  try {
    const { data, error } = await sb.from('master_menu').select('*').order('nama', { ascending: true });
    if (error) throw error;
    allMenu = (data || []).filter(m => m && m.nama && Number(m.harga) >= 0);
    renderCategories();
    renderMenu();
  } catch (err) {
    if (stateEl) {
      stateEl.classList.remove('hidden');
      stateEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="color:#fb7185;font-size:24px;"></i><span>Gagal memuat menu: ${esc(err.message || err)}</span>`;
    }
  }
}

const MENU_CATEGORIES = [
  'Semua',
  'Gurame',
  'Nila',
  'Ayam',
  'Cumi & Udang',
  'Nasi & Lainnya',
  'Minuman'
];

function detectMenuCategory(nama) {
  const n = String(nama || '').trim().toUpperCase();
  if (/\b(TEH|KOPI|ES|JUS|JUICE|JERUK|LEMON|MILK|SUSU|SODA|SIRUP|AIR|MINERAL|CAPPUCCINO|LATTE|MATCHA|THAI|MANGO|STRAWBERRY|ALPUKAT|MELON|SEMANGKA|JAMBU|MANGGA|KELAPA|CINC|WEDANG|JAHE|BANDREK|BAJIGUR|COLA|FANTA|SPRITE|MINUM)\b/.test(n) && !/\b(AYAM|NILA|GURAME|CUMI|UDANG|NASI|SOP|SOTO|MIE|KWETIAU|BIHUN)\b/.test(n)) {
    return 'Minuman';
  }
  if (/\bSAMBAL\b/.test(n) && !/\b(AYAM|GURAME|NILA|CUMI|UDANG|BEBEK|IKAN)\b/.test(n)) return 'Nasi & Lainnya';
  if (/\bNASI\b/.test(n) && (n.includes('TIMBEL') || n.includes('GORENG') || n.includes('LIWET') || n.includes('PUTIH'))) return 'Nasi & Lainnya';
  if (n.includes('AYAM') || n.includes('BAKAKAK')) return 'Ayam';
  if (n.includes('NILA')) return 'Nila';
  if (n.includes('GURAME')) return 'Gurame';
  if (n.includes('CUMI') || n.includes('UDANG') || n.includes('SEAFOOD')) return 'Cumi & Udang';
  return 'Nasi & Lainnya';
}

function getCategoryIcon(cat) {
  if (cat === 'Gurame' || cat === 'Nila') return 'fa-fish';
  if (cat === 'Ayam') return 'fa-drumstick-bite';
  if (cat === 'Cumi & Udang') return 'fa-shrimp';
  if (cat === 'Minuman') return 'fa-mug-hot';
  return 'fa-bowl-rice';
}

// Foto makanan & minuman Sunda lokal di folder img/menu/ (tidak masuk ke database)
const MENU_PHOTO_LINKS = {
  gurameBakar: 'img/menu/gurame-bakar.jpg',
  gurameCobek: 'img/menu/gurame-cobek.jpg',
  gurameGoreng: 'img/menu/gurame-goreng.jpg',
  gurameAsamManis: 'img/menu/gurame-asam-manis.jpg',
  guramePesmol: 'img/menu/gurame-pesmol.jpg',
  ayam: 'img/menu/ayam.jpg',
  seafood: 'img/menu/seafood.jpg',
  nasiSunda: 'img/menu/nasi-sunda.jpg',
  minuman: 'img/menu/minuman.jpg',
  jusBuah: 'img/menu/jus-buah.jpg',
  esKelapa: 'img/menu/es-kelapa.jpg',
  jusAlpukat: 'img/menu/jus-alpukat.jpg',
  buahNaga: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=400&q=75',
  kopi: 'img/menu/es-kopi.jpg'
};

function getMenuImageUrl(nama, cat) {
  const n = String(nama || '').toUpperCase();
  if (cat === 'Minuman' || /KELAPA|DEGAN|NAGA|ALPUKAT|KOPI|JUS|JUICE|JERUK|TEH/.test(n)) {
    if (/KELAPA|DEGAN/.test(n)) return MENU_PHOTO_LINKS.esKelapa;
    if (/ALPUKAT|AVOCADO/.test(n)) return MENU_PHOTO_LINKS.jusAlpukat;
    if (/NAGA|DRAGON|STRAWBERRY|STROBERI|JAMBU|SEMANGKA|SIRUP|PINK|BERRY/.test(n)) return MENU_PHOTO_LINKS.buahNaga;
    if (/KOPI|LATTE|CAPPUCCINO|ESPRESSO|MOCHA/.test(n)) return MENU_PHOTO_LINKS.kopi;
    if (/JUS|JUICE|JERUK|LEMON|MANGGA|MANGO|MELON|BUAH/.test(n)) return MENU_PHOTO_LINKS.jusBuah;
    if (cat === 'Minuman') return MENU_PHOTO_LINKS.minuman;
  }
  if (cat === 'Gurame' || cat === 'Nila' || /GURAME|NILA|IKAN/.test(n)) {
    if (/ASAM MANIS|SAOS|SAUS|PADANG|PEDAS MANIS/.test(n)) return MENU_PHOTO_LINKS.gurameAsamManis;
    if (/PESMOL|SOP|SUP|ACAR|KUNING|KUAH/.test(n)) return MENU_PHOTO_LINKS.guramePesmol;
    if (/COBEK|PECAK|KOLOYONG/.test(n)) return MENU_PHOTO_LINKS.gurameCobek;
    if (/GORENG|TERBANG|KERING|KREMES/.test(n)) return MENU_PHOTO_LINKS.gurameGoreng;
    return MENU_PHOTO_LINKS.gurameBakar;
  }
  if (cat === 'Ayam' || /AYAM|BAKAKAK|BEBEK/.test(n)) return MENU_PHOTO_LINKS.ayam;
  if (cat === 'Cumi & Udang' || /UDANG|CUMI|SEAFOOD/.test(n)) return MENU_PHOTO_LINKS.seafood;
  return MENU_PHOTO_LINKS.nasiSunda;
}

function renderCategories() {
  const wrap = document.getElementById('ordCatTabs');
  if (!wrap) return;
  wrap.innerHTML = MENU_CATEGORIES.map(c => {
    const icon = c === 'Semua' ? 'fa-utensils' : getCategoryIcon(c);
    return `
      <button type="button" class="ord-cat-btn ${c === activeCategory ? 'active' : ''}" onclick="selectCategory('${esc(c)}')">
        <i class="fa-solid ${icon}"></i> ${esc(c)}
      </button>`;
  }).join('');
}

function renderFeatured() {
  const wrap = document.getElementById('ordFeaturedWrap');
  const row = document.getElementById('ordFeaturedRow');
  if (!wrap || !row) return;
  if (searchQuery || activeCategory !== 'Semua' || !allMenu.length) {
    wrap.classList.add('hidden');
    return;
  }
  // Ambil 1 contoh menu andalan dari kategori utama
  const picks = [];
  const wanted = ['Gurame', 'Ayam', 'Nila', 'Cumi & Udang', 'Minuman'];
  wanted.forEach(cat => {
    const found = allMenu.find(m => detectMenuCategory(m.nama) === cat && !picks.includes(m));
    if (found) picks.push(found);
  });
  if (!picks.length) {
    wrap.classList.add('hidden');
    return;
  }
  wrap.classList.remove('hidden');
  row.innerHTML = picks.map(m => {
    const cat = detectMenuCategory(m.nama);
    const imgUrl = getMenuImageUrl(m.nama, cat);
    const enc = encodeURIComponent(m.nama);
    return `
      <div class="ord-feat-card" onclick="changeQty('${enc}', 1)" title="Ketuk untuk tambah ke pesanan">
        <img src="${imgUrl}" alt="${esc(m.nama)}" loading="lazy" />
        <div class="ord-feat-overlay">
          <span class="ord-feat-badge">★ Favorit</span>
          <div>
            <h3 class="ord-feat-name">${esc(m.nama)}</h3>
            <div class="ord-feat-price">${fmtRp(m.harga)}</div>
          </div>
        </div>
      </div>`;
  }).join('');
}

function selectCategory(cat) {
  activeCategory = cat;
  renderCategories();
  renderMenu();
}

function getCartQty(nama) {
  const found = cart.find(x => x.nama === nama);
  return found ? found.qty : 0;
}

function renderMenu() {
  const grid = document.getElementById('ordMenuGrid');
  const stateEl = document.getElementById('ordMenuState');
  const secTitle = document.getElementById('ordSectionTitle');
  const countEl = document.getElementById('ordMenuCount');
  if (!grid) return;

  renderFeatured();

  const filtered = allMenu.filter(m => {
    const cat = detectMenuCategory(m.nama);
    const matchCat = activeCategory === 'Semua' || cat === activeCategory;
    const matchSearch = !searchQuery || String(m.nama).toLowerCase().includes(searchQuery) || cat.toLowerCase().includes(searchQuery);
    return matchCat && matchSearch;
  });

  if (secTitle) secTitle.textContent = searchQuery ? `Hasil "${searchQuery}"` : (activeCategory === 'Semua' ? 'Semua Menu' : activeCategory);
  if (countEl) countEl.textContent = filtered.length ? `${filtered.length} menu` : '';

  if (!filtered.length) {
    grid.innerHTML = '';
    if (stateEl) {
      stateEl.classList.remove('hidden');
      stateEl.innerHTML = '<i class="fa-solid fa-utensils" style="font-size:24px;"></i><span>Menu tidak ditemukan di kategori ini.</span>';
    }
    return;
  }

  if (stateEl) stateEl.classList.add('hidden');
  grid.innerHTML = filtered.map((m) => {
    const qty = getCartQty(m.nama);
    const cat = detectMenuCategory(m.nama);
    const icon = getCategoryIcon(cat);
    const imgUrl = getMenuImageUrl(m.nama, cat);
    const encodedName = encodeURIComponent(m.nama);
    return `
      <div class="ord-menu-card ${qty > 0 ? 'in-cart' : ''}">
        <div class="ord-menu-media">
          <img src="${imgUrl}" alt="${esc(m.nama)}" loading="lazy" onerror="this.remove();this.parentElement.innerHTML='<i class=\\'fa-solid ${icon} ord-media-fallback\\'></i>';" />
          <span class="ord-media-cat">${esc(cat)}</span>
          ${qty > 0 ? `<span class="ord-media-qty">${qty}×</span>` : ''}
        </div>
        <div class="ord-menu-body">
          <h3 class="ord-menu-name">${esc(m.nama)}</h3>
          <div class="ord-menu-foot">
            <div class="ord-menu-price">${fmtRp(m.harga)}</div>
            ${qty > 0 ? `
              <div class="ord-stepper">
                <button type="button" onclick="changeQty('${encodedName}', -1)" aria-label="Kurangi">−</button>
                <span>${qty}</span>
                <button type="button" onclick="changeQty('${encodedName}', 1)" aria-label="Tambah">+</button>
              </div>
            ` : `
              <button type="button" class="ord-add-btn" onclick="changeQty('${encodedName}', 1)">
                <i class="fa-solid fa-plus"></i> Pesan
              </button>
            `}
          </div>
        </div>
      </div>`;
  }).join('');
}

function changeQty(encodedName, delta) {
  const nama = decodeURIComponent(encodedName);
  const menu = allMenu.find(m => m.nama === nama);
  if (!menu) return;
  const idx = cart.findIndex(x => x.nama === nama);
  if (idx === -1 && delta > 0) {
    cart.push({
      nama: menu.nama,
      harga: Number(menu.harga) || 0,
      satuan: menu.satuan || '',
      qty: 1
    });
  } else if (idx !== -1) {
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
  }
  renderMenu();
  renderCart();
}

function renderCart() {
  const listEl = document.getElementById('ordCartList');
  const qtyEl = document.getElementById('ordTotalQty');
  const priceEl = document.getElementById('ordTotalPrice');
  const submitBtn = document.getElementById('ordSubmitBtn');
  const mobileBar = document.getElementById('ordMobileBar');
  const mobileCount = document.getElementById('ordMobileCount');
  const mobileTotal = document.getElementById('ordMobileTotal');

  const totalQty = cart.reduce((a, x) => a + x.qty, 0);
  const totalPrice = cart.reduce((a, x) => a + (x.harga * x.qty), 0);

  if (listEl) {
    if (!cart.length) {
      listEl.innerHTML = '<div class="ord-cart-empty">Belum ada menu dipilih.<br/>Pilih menu di sebelah kiri.</div>';
    } else {
      listEl.innerHTML = cart.map(item => {
        const enc = encodeURIComponent(item.nama);
        const cat = detectMenuCategory(item.nama);
        const imgUrl = getMenuImageUrl(item.nama, cat);
        return `
          <div class="ord-cart-item">
            <img class="ord-cart-thumb" src="${imgUrl}" alt="${esc(item.nama)}" />
            <div class="ord-cart-item-info">
              <div class="ord-cart-item-name">${esc(item.nama)}</div>
              <div class="ord-cart-item-price">${fmtRp(item.harga * item.qty)}</div>
            </div>
            <div class="ord-stepper">
              <button type="button" onclick="changeQty('${enc}', -1)">−</button>
              <span>${item.qty}</span>
              <button type="button" onclick="changeQty('${enc}', 1)">+</button>
            </div>
          </div>`;
      }).join('');
    }
  }

  if (qtyEl) qtyEl.textContent = totalQty + ' item';
  if (priceEl) priceEl.textContent = fmtRp(totalPrice);
  if (submitBtn) submitBtn.disabled = !cart.length || isSubmitting;

  if (mobileBar) {
    mobileBar.classList.toggle('hidden', totalQty === 0);
    if (mobileCount) mobileCount.textContent = totalQty;
    if (mobileTotal) mobileTotal.textContent = fmtRp(totalPrice);
  }
}

function setOrderType(type) {
  orderType = type;
  document.querySelectorAll('.ord-type-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === type);
  });
  const mejaWrap = document.getElementById('ordMejaWrap');
  if (mejaWrap) {
    const lbl = mejaWrap.querySelector('label');
    if (lbl) lbl.textContent = type === 'Bungkus' ? 'No. HP / Meja (opsional)' : 'No. Meja *';
  }
}

function toggleMobileCart(open) {
  const panel = document.getElementById('ordCartPanel');
  const bg = document.getElementById('ordSheetBackdrop');
  if (panel) panel.classList.toggle('open', open);
  if (bg) bg.classList.toggle('open', open);
}

function showFormError(msg) {
  const el = document.getElementById('ordFormError');
  if (!el) return;
  if (!msg) {
    el.classList.add('hidden');
    el.textContent = '';
  } else {
    el.textContent = msg;
    el.classList.remove('hidden');
  }
}

async function submitPublicOrder(e) {
  e.preventDefault();
  if (isSubmitting || !sb) return;
  showFormError('');

  if (!cart.length) {
    showFormError('Pilih minimal satu menu terlebih dahulu.');
    return;
  }

  const nama = (document.getElementById('ordNama')?.value || '').trim();
  const meja = (document.getElementById('ordMeja')?.value || '').trim();
  const catatan = (document.getElementById('ordCatatan')?.value || '').trim();
  const metode = document.querySelector('input[name="ordMetode"]:checked')?.value || 'Cash';

  if (!nama) {
    showFormError('Silakan isi Nama Pemesan.');
    document.getElementById('ordNama')?.focus();
    return;
  }

  if (orderType === 'Makan di Tempat' && !meja) {
    showFormError('Silakan isi No. Meja untuk Makan di Tempat.');
    document.getElementById('ordMeja')?.focus();
    return;
  }

  const mejaParts = [];
  if (meja) mejaParts.push('Meja ' + meja);
  mejaParts.push(nama);
  let mejaLabel = mejaParts.join(' - ');
  if (orderType === 'Bungkus') mejaLabel += ' (Bungkus)';
  if (catatan) mejaLabel += ' [' + catatan + ']';

  const now = new Date();
  const tanggal = now.toLocaleDateString('en-CA');
  const waktu = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  const orderId = 'ORD-' + Date.now();
  const total = cart.reduce((a, x) => a + (x.harga * x.qty), 0);

  const rowsToInsert = cart.map(item => ({
    order_id: orderId,
    tanggal,
    waktu,
    kasir: 'Order Mandiri',
    meja: mejaLabel,
    metode,
    menu: item.nama,
    harga: Number(item.harga) || 0,
    qty: Number(item.qty) || 1,
    satuan: item.satuan || '',
    subtotal: (Number(item.harga) || 0) * (Number(item.qty) || 1),
    diskon_persen: 0,
    diskon_rp: 0,
    pajak_persen: 0,
    pajak_rp: 0,
    konsinyasi: 0,
    konsinyasi_detail: '[]',
    total_akhir: total
  }));

  isSubmitting = true;
  const btn = document.getElementById('ordSubmitBtn');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Mengirim pesanan...';
  }

  try {
    const res = await sb.from('pesanan').insert(rowsToInsert);
    if (res.error) throw res.error;

    toggleMobileCart(false);
    const orderInfo = {
      orderId,
      tanggal,
      waktu,
      createdAt: Date.now(),
      mejaLabel,
      metode,
      items: [...cart],
      total,
      status: 'diproses'
    };
    saveOrderToHistory(orderInfo);
    showSuccessReceipt(orderInfo);
  } catch (err) {
    showFormError('Gagal mengirim pesanan: ' + (err && err.message ? err.message : err));
  } finally {
    isSubmitting = false;
    if (btn) {
      btn.innerHTML = '<span>Kirim Pesanan</span><i class="fa-solid fa-paper-plane"></i>';
    }
    renderCart();
  }
}

function showSuccessReceipt(info) {
  const box = document.getElementById('ordReceiptBox');
  const modal = document.getElementById('ordSuccessModal');
  if (box) {
    const itemsHtml = info.items.map(i => `
      <div class="ord-receipt-row">
        <span>${i.qty}× ${esc(i.nama)}</span>
        <strong>${fmtRp(i.harga * i.qty)}</strong>
      </div>`).join('');

    box.innerHTML = `
      <div class="ord-receipt-row"><span>No. Order</span><strong>${esc(info.orderId)}</strong></div>
      <div class="ord-receipt-row"><span>Pemesan</span><strong>${esc(info.mejaLabel)}</strong></div>
      <div class="ord-receipt-row"><span>Waktu &amp; Bayar</span><strong>${esc(info.waktu)} • ${esc(info.metode)}</strong></div>
      <div class="ord-receipt-sep"></div>
      ${itemsHtml}
      <div class="ord-receipt-sep"></div>
      <div class="ord-receipt-row" style="font-size:15px;">
        <strong>Total</strong>
        <strong style="color:#facc15;">${fmtRp(info.total)}</strong>
      </div>`;
  }
  if (modal) modal.classList.remove('hidden');
}

function resetAfterOrder() {
  cart = [];
  const catEl = document.getElementById('ordCatatan');
  if (catEl) catEl.value = '';
  const modal = document.getElementById('ordSuccessModal');
  if (modal) modal.classList.add('hidden');
  renderMenu();
  renderCart();
}

// ==========================================================================
// RIWAYAT & PELACAKAN PESANAN (Tersimpan di localStorage + Cookie Perangkat)
// ==========================================================================
const HISTORY_KEY = 'sangkuriang_order_history';

function getOrderHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [];
}

function saveOrderToHistory(orderInfo) {
  const list = getOrderHistory().filter(x => x.orderId !== orderInfo.orderId);
  list.unshift(orderInfo);
  const trimmed = list.slice(0, 15);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  } catch (e) {}
  try {
    const maxAge = 60 * 60 * 24 * 7; // 7 hari
    document.cookie = `sangkuriang_last_order=${encodeURIComponent(orderInfo.orderId)}; path=/; max-age=${maxAge}; SameSite=Lax`;
  } catch (e) {}
  updateHistoryButton();
}

function updateHistoryButton() {
  const list = getOrderHistory();
  const btn = document.getElementById('ordHistoryBtn');
  const cnt = document.getElementById('ordHistoryCount');
  if (btn) btn.classList.toggle('hidden', list.length === 0);
  if (cnt) cnt.textContent = list.length;
}

function openOrderHistoryFromSuccess() {
  const modal = document.getElementById('ordSuccessModal');
  if (modal) modal.classList.add('hidden');
  cart = [];
  renderMenu();
  renderCart();
  openOrderHistory();
}

function openOrderHistory() {
  const modal = document.getElementById('ordHistoryModal');
  const bg = document.getElementById('ordHistoryBackdrop');
  if (modal) modal.classList.add('open');
  if (bg) bg.classList.add('open');
  renderOrderHistory();
  refreshOrderStatuses();
}

function closeOrderHistory() {
  const modal = document.getElementById('ordHistoryModal');
  const bg = document.getElementById('ordHistoryBackdrop');
  if (modal) modal.classList.remove('open');
  if (bg) bg.classList.remove('open');
}

function formatTimeAgo(ts) {
  if (!ts) return '';
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const jam = Math.floor(diffMin / 60);
  if (jam < 24) return `${jam} jam lalu`;
  return `${Math.floor(jam / 24)} hari lalu`;
}

async function refreshOrderStatuses() {
  if (!sb) return;
  const list = getOrderHistory();
  if (!list.length) return;
  const icon = document.querySelector('#ordRefreshHistBtn i');
  if (icon) icon.classList.add('fa-spin');

  try {
    const ids = list.map(o => o.orderId).filter(Boolean);
    const [pRes, sRes] = await Promise.all([
      sb.from('pesanan').select('order_id').in('order_id', ids),
      sb.from('sales').select('ket').limit(100)
    ]);
    const inPesanan = new Set((pRes.data || []).map(r => r.order_id));
    const salesKets = (sRes.data || []).map(r => String(r.ket || ''));

    let changed = false;
    list.forEach(o => {
      const isPaid = salesKets.some(k => k.includes(o.orderId));
      const newStatus = isPaid ? 'selesai' : (inPesanan.has(o.orderId) ? 'diproses' : (o.status || 'diproses'));
      if (o.status !== newStatus) {
        o.status = newStatus;
        changed = true;
      }
    });
    if (changed) {
      try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list)); } catch (e) {}
    }
  } catch (err) {
    // Jika RLS membatasi baca publik, tetap tampilkan status lokal dengan aman
  } finally {
    if (icon) icon.classList.remove('fa-spin');
    renderOrderHistory();
  }
}

function renderOrderHistory() {
  const wrap = document.getElementById('ordHistoryList');
  if (!wrap) return;
  const list = getOrderHistory();
  if (!list.length) {
    wrap.innerHTML = '<div class="ord-cart-empty">Belum ada riwayat pesanan di perangkat ini.</div>';
    return;
  }

  wrap.innerHTML = list.map(o => {
    const isDone = o.status === 'selesai';
    const step = isDone ? 3 : 2;
    const statusLabel = isDone ? 'Selesai / Sudah Bayar' : 'Sedang Diproses Dapur';
    const itemsText = (o.items || []).map(i => `${i.qty}× ${esc(i.nama)}`).join(', ');
    return `
      <div class="ord-hist-card">
        <div class="ord-hist-top">
          <div>
            <div class="ord-hist-id">${esc(o.orderId)}</div>
            <div class="ord-hist-meta">${esc(o.waktu || '')} • ${formatTimeAgo(o.createdAt)} • ${esc(o.metode || 'Cash')}</div>
          </div>
          <span class="ord-hist-badge ${isDone ? 'is-done' : 'is-proc'}">${statusLabel}</span>
        </div>

        <div class="ord-steps">
          <div class="ord-step done"><span>1</span>Terkirim</div>
          <div class="ord-step-line ${step >= 2 ? 'done' : ''}"></div>
          <div class="ord-step ${step >= 2 ? 'done' : ''}"><span>2</span>Diproses</div>
          <div class="ord-step-line ${step >= 3 ? 'done' : ''}"></div>
          <div class="ord-step ${step >= 3 ? 'done' : ''}"><span>3</span>Selesai</div>
        </div>

        <div class="ord-hist-items">${itemsText}</div>
        <div class="ord-hist-foot">
          <strong>${fmtRp(o.total)}</strong>
          <button type="button" class="ord-reorder-btn" onclick="reorderFromHistory('${esc(o.orderId)}')">
            <i class="fa-solid fa-rotate-right"></i> Pesan Lagi
          </button>
        </div>
      </div>`;
  }).join('');
}

function reorderFromHistory(orderId) {
  const found = getOrderHistory().find(o => o.orderId === orderId);
  if (!found || !Array.isArray(found.items)) return;
  found.items.forEach(item => {
    const existing = cart.find(x => x.nama === item.nama);
    if (existing) existing.qty += item.qty;
    else cart.push({ ...item });
  });
  closeOrderHistory();
  renderMenu();
  renderCart();
  toggleMobileCart(true);
}
