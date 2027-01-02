/* ==========================================================================
   THEME SWITCHER — MartabakApps Style (Mode, 6 Accent Colors, Sidebar Style)
   Standalone: zero modifications to js/app.js
   ========================================================================== */

(function () {
  const KEY = 'restoapp_theme_pref';
  const DEFAULTS = { mode: 'light', color: 'emerald', sidebar: 'dark', density: 'normal', radius: 'rounded' };

  const COLORS = [
    { id: 'emerald', label: 'Emerald', hex: '#059669' },
    { id: 'amber',   label: 'Amber',   hex: '#d97706' },
    { id: 'indigo',  label: 'Indigo',  hex: '#4f46e5' },
    { id: 'rose',    label: 'Rose',    hex: '#e11d48' },
    { id: 'violet',  label: 'Violet',  hex: '#7c3aed' },
    { id: 'cyan',    label: 'Cyan',    hex: '#0891b2' }
  ];

  function loadPref() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
    } catch (e) {}
    return { ...DEFAULTS };
  }

  function savePref(p) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
  }

  function applyTheme(p) {
    const root = document.documentElement;
    root.setAttribute('data-mode', p.mode || 'light');
    root.setAttribute('data-color', p.color || 'emerald');
    root.setAttribute('data-sidebar', p.sidebar || 'dark');
    root.setAttribute('data-density', p.density || 'normal');
    root.setAttribute('data-radius', p.radius || 'rounded');
  }

  let pref = loadPref();
  applyTheme(pref);

  function setPref(patch) {
    pref = { ...pref, ...patch };
    savePref(pref);
    applyTheme(pref);
    renderPopover();
  }

  function renderPopover() {
    const pop = document.getElementById('themePopover');
    if (!pop) return;

    const colorBtns = COLORS.map(c => `
      <button type="button" class="tp-swatch ${pref.color === c.id ? 'active' : ''}" data-c="${c.id}" title="${c.label}" style="--sw:${c.hex}" onclick="__setThemePref({color:'${c.id}'})">
        ${pref.color === c.id ? '<i class="fa-solid fa-check"></i>' : ''}
      </button>`).join('');

    pop.innerHTML = `
      <div class="tp-head">
        <span><i class="fa-solid fa-palette"></i> Pengaturan Tema</span>
        <button type="button" class="tp-close" onclick="closeThemePopover()"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="tp-sec">
        <div class="tp-lbl">Mode Tampilan</div>
        <div class="tp-seg">
          <button type="button" class="${pref.mode === 'light' ? 'active' : ''}" onclick="__setThemePref({mode:'light'})"><i class="fa-regular fa-sun"></i> Terang</button>
          <button type="button" class="${pref.mode === 'dark' ? 'active' : ''}" onclick="__setThemePref({mode:'dark'})"><i class="fa-regular fa-moon"></i> Gelap</button>
        </div>
      </div>
      <div class="tp-sec">
        <div class="tp-lbl">Warna Aksen</div>
        <div class="tp-swatches">${colorBtns}</div>
      </div>
      <div class="tp-sec">
        <div class="tp-lbl">Gaya Sidebar</div>
        <div class="tp-seg is-3">
          <button type="button" class="${pref.sidebar === 'dark' ? 'active' : ''}" onclick="__setThemePref({sidebar:'dark'})">Gelap</button>
          <button type="button" class="${pref.sidebar === 'light' ? 'active' : ''}" onclick="__setThemePref({sidebar:'light'})">Terang</button>
          <button type="button" class="${pref.sidebar === 'brand' ? 'active' : ''}" onclick="__setThemePref({sidebar:'brand'})">Tema</button>
        </div>
      </div>
      <div class="tp-sec">
        <div class="tp-lbl">Kepadatan</div>
        <div class="tp-seg">
          <button type="button" class="${pref.density !== 'compact' ? 'active' : ''}" onclick="__setThemePref({density:'normal'})">Nyaman</button>
          <button type="button" class="${pref.density === 'compact' ? 'active' : ''}" onclick="__setThemePref({density:'compact'})">Ringkas</button>
        </div>
      </div>
      <div class="tp-sec">
        <div class="tp-lbl">Sudut Kartu</div>
        <div class="tp-seg">
          <button type="button" class="${pref.radius !== 'sharp' ? 'active' : ''}" onclick="__setThemePref({radius:'rounded'})">Membulat</button>
          <button type="button" class="${pref.radius === 'sharp' ? 'active' : ''}" onclick="__setThemePref({radius:'sharp'})">Tegas</button>
        </div>
      </div>
      <button type="button" class="tp-reset" onclick="__setThemePref({mode:'light',color:'emerald',sidebar:'dark',density:'normal',radius:'rounded'})">
        <i class="fa-solid fa-rotate-left"></i> Reset Default
      </button>`;
  }

  window.__setThemePref = setPref;

  window.closeThemePopover = function () {
    const pop = document.getElementById('themePopover');
    if (pop) pop.remove();
  };

  window.toggleThemePopover = function (e) {
    if (e) e.stopPropagation();
    const existing = document.getElementById('themePopover');
    if (existing) { existing.remove(); return; }
    const pop = document.createElement('div');
    pop.id = 'themePopover';
    pop.className = 'tp-pop';
    pop.addEventListener('click', ev => ev.stopPropagation());
    document.body.appendChild(pop);
    renderPopover();
  };

  document.addEventListener('click', () => window.closeThemePopover());

  // Sinkronisasi otomatis status aktif & hak akses Mobile Bottom Navbar
  function syncMobileBottomNav() {
    const nav = document.getElementById('mobileBottomNav');
    const side = document.getElementById('sidebarMenu');
    if (!nav || !side) return;

    const activeSide = side.querySelector('.tab-btn.active');
    const activeTab = activeSide ? activeSide.getAttribute('data-tab') : '';
    const knownTabs = ['dashboard', 'kasir', 'waitress', 'rekap'];

    nav.querySelectorAll('.mbn-item').forEach(btn => {
      const tab = btn.getAttribute('data-mbn');
      if (tab === 'more') {
        btn.classList.toggle('active', Boolean(activeTab) && !knownTabs.includes(activeTab));
        return;
      }
      const sideBtn = side.querySelector(`.tab-btn[data-tab="${tab}"]`);
      if (sideBtn) {
        btn.classList.toggle('hidden', sideBtn.classList.contains('hidden'));
      }
      btn.classList.toggle('active', activeTab === tab);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const side = document.getElementById('sidebarMenu');
    if (!side) return;
    syncMobileBottomNav();
    const obs = new MutationObserver(syncMobileBottomNav);
    obs.observe(side, { attributes: true, subtree: true, attributeFilter: ['class'] });
  });
})();
