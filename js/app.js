
    // =========================================================================
    // KREDENSIAL SUPABASE (PRODUKSI & DEV TERPISAH)
    // - URL biasa                    -> Database PRODUKSI
    // - URL dengan ?dev=1            -> Database DEV (ada banner kuning MODE DEV)
    // =========================================================================
    const PROD_CONFIG = {
      url: 'https://dclmnzevmsegnisdqtey.supabase.co',
      key: 'sb_publishable_iqQNH4rcYeuMPEYUI_yvqA_82VKO3VA'
    };
    const DEV_CONFIG = {
      url: 'https://wemtnlonwixkovzumbdp.supabase.co',
      key: 'sb_publishable_1aHHwuudn2eKGJ6mFeTaDA_S8_WoXwF'
    };
    const DEV_MODE_KEY = 'restoapps_dev_mode';

    function deteksiModeDev() {
      try {
        const q = new URLSearchParams(window.location.search);
        if (q.get('dev') === '1') { sessionStorage.setItem(DEV_MODE_KEY, '1'); return true; }
        if (q.get('dev') === '0') { sessionStorage.removeItem(DEV_MODE_KEY); return false; }
        return sessionStorage.getItem(DEV_MODE_KEY) === '1';
      } catch (e) {
        return /[?&]dev=1(&|$)/.test(window.location.search);
      }
    }

    const IS_DEV_MODE = deteksiModeDev();

    // Di mode DEV, pisahkan localStorage aplikasi agar tidak bercampur cache produksi
    if (IS_DEV_MODE && typeof Storage !== 'undefined') {
      try {
        const prefixDev = (k) => {
          k = String(k);
          if (k.startsWith('sb-') || k === DEV_MODE_KEY || k.startsWith('dev::')) return k;
          return 'dev::' + k;
        };
        const origGet = Storage.prototype.getItem;
        const origSet = Storage.prototype.setItem;
        const origRemove = Storage.prototype.removeItem;
        Storage.prototype.getItem = function (k) { return origGet.call(this, prefixDev(k)); };
        Storage.prototype.setItem = function (k, v) { return origSet.call(this, prefixDev(k), String(v)); };
        Storage.prototype.removeItem = function (k) { return origRemove.call(this, prefixDev(k)); };
      } catch (e) { console.warn('Gagal isolasi storage DEV:', e); }
    }

    const SUPABASE_URL = IS_DEV_MODE ? DEV_CONFIG.url : PROD_CONFIG.url;
    const SUPABASE_ANON_KEY = IS_DEV_MODE ? DEV_CONFIG.key : PROD_CONFIG.key;

    const sb = (SUPABASE_URL.startsWith('http') && !SUPABASE_ANON_KEY.includes('GANTI_'))
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
      : null;

    function pindahModeDev(aktifDev) {
      try {
        if (aktifDev) sessionStorage.setItem(DEV_MODE_KEY, '1');
        else sessionStorage.removeItem(DEV_MODE_KEY);
        const u = new URL(window.location.href);
        u.searchParams.delete('dev');
        if (aktifDev) u.searchParams.set('dev', '1');
        window.location.href = u.toString();
      } catch (e) {
        window.location.href = aktifDev ? '?dev=1' : window.location.pathname;
      }
    }

    function pasangPenandaModeEnv() {
      try {
        if (!IS_DEV_MODE) return;
        if (!/\[DEV\]/.test(document.title)) document.title = '[DEV] ' + document.title;

        if (!document.getElementById('devModeBanner')) {
          const bar = document.createElement('div');
          bar.id = 'devModeBanner';
          bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483647;background:#f59e0b;color:#1c1917;border-top:2px solid #92400e;padding:6px 10px;font:700 12px/1.4 "Plus Jakarta Sans",Arial,sans-serif;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;text-align:center;box-shadow:0 -2px 10px rgba(0,0,0,.2);';
          bar.innerHTML = '<span>MODE DEV — Database testing (' + DEV_CONFIG.url.replace(/^https?:\/\//, '').split('.')[0] + '), BUKAN data asli resto.</span>';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = 'Kembali ke Produksi';
          btn.style.cssText = 'background:#1c1917;color:#fff;border:0;border-radius:6px;padding:4px 10px;font:700 11px/1.2 inherit;cursor:pointer;';
          btn.onclick = () => pindahModeDev(false);
          bar.appendChild(btn);
          document.body.appendChild(bar);
        }

        const loginCard = document.querySelector('.login-card');
        if (loginCard && !document.getElementById('devLoginBadge')) {
          const badge = document.createElement('div');
          badge.id = 'devLoginBadge';
          badge.style.cssText = 'margin:0 0 10px;padding:6px 10px;border-radius:8px;background:#fef3c7;color:#92400e;border:1px solid #f59e0b;font:700 12px/1.3 Arial,sans-serif;text-align:center;';
          badge.textContent = 'MODE DEV (Database Testing — Bukan Data Resto)';
          const errBox = document.getElementById('loginError');
          if (errBox && errBox.parentNode === loginCard) loginCard.insertBefore(badge, errBox);
          else loginCard.appendChild(badge);
        }
      } catch (e) { console.warn(e); }
    }

    pasangPenandaModeEnv();

    const NOMINAL_ITEMS = ['PINJAM', 'CAFE'];

    const TAB_META = {
      dashboard: { title: 'Dashboard', sub: '' },
      waitress: { title: 'Taking Order Waitress', sub: '' },
      semua: { title: 'Kasir', sub: '' },
      sales: { title: 'Kasir', sub: '' },
      terjual: { title: 'Kasir', sub: '' },
      pesanan: { title: 'Kasir', sub: '' },
      pengeluaran: { title: 'Kasir', sub: '' },
      konsinyasi: { title: 'Kasir', sub: '' },
      qris: { title: 'Kasir', sub: '' },
      jurnal: { title: 'Jurnal', sub: '' },
      rekap: { title: 'Rekap', sub: '' },
      laporan: { title: 'Laporan', sub: '' },
      gaji: { title: 'Gaji & Kasbon', sub: '' },
      hutang: { title: 'Hutang & Pembayaran', sub: '' },
      pengiriman_bahan: { title: 'Pengiriman Bahan Baku & Pembayaran', sub: '' },
      stok: { title: 'Stok Harian', sub: '' },
      kwitansi: { title: 'Invoice & Kwitansi Pembayaran', sub: '' },
      belanja: { title: 'Data Belanja', sub: '' },
      master: { title: 'Master', sub: '' },
      users: { title: 'Manajemen User', sub: '' },
      settings: { title: 'Manajemen Aplikasi', sub: '' }
    };

    const DEFAULT_MASTER = {
      metode: ['Cash', 'Transfer', 'QRIS', 'Piutang', 'Komplimen'],
      menu: [
        { nama: 'Nasi Goreng Kampung', harga: 25000, satuan: 'porsi' },
        { nama: 'Ayam Bakar Sangkuriang', harga: 35000, satuan: 'porsi' },
        { nama: 'Ikan Bakar', harga: 45000, satuan: 'porsi' },
        { nama: 'Soto Ayam', harga: 22000, satuan: 'mangkok' },
        { nama: 'Es Teh Manis', harga: 6000, satuan: 'gelas' },
        { nama: 'Kopi Hitam', harga: 8000, satuan: 'cangkir' }
      ],
      items: ['Otak Otak', 'Es Njonja', 'Es Lilin', 'Cafe', 'Pinjam', 'Air Mineral', 'Kerupuk', 'Sate'],
      priceMap: {
        'OTAK OTAK': 5000,
        'ES NJONJA': 10000,
        'ES LILIN': 3000,
        'AIR MINERAL': 5000,
        'KERUPUK': 2000,
        'SATE': 25000
      }
    };

    let state = {
      tab: 'semua',
      showAll: false,
      modalType: 'sales',
      masterTab: 'menu',
      rekapSubTab: 'komplimen',
      kwitansiSubTab: 'kwitansi',
      masterSearch: '',
      userSearch: '',
      users: [],
      jurnal: [],
      dbAkun: [],
      jurnalSearch: '',
      jurnalAkunFilter: 'ALL',
      jurnalPosFilter: 'ALL',
      gaji: [],
      gajiSearch: '',
      gajiPeriodeFilter: '2026-12',
      hutang: [],
      hutangSearch: '',
      hutangStatusFilter: 'ALL',
      stokHarian: [],
      stokTanggal: '',
      stokAwal: {},
      stokMode: 'harian',
      pengirimanBahan: [],
      pengirimanSubTab: 'pengiriman',
      qrisList: [],
      karyawanList: [],
      qrisSalesAll: [],
      reservasiList: [],
      reservasiExpList: [],
      reservasiFilter: '',
      kwitansiList: [],
      kwitansiSearch: '',
      kwitansiStatusFilter: 'ALL',
      settings: {
        app_name: 'Kasir Resto',
        app_subtitle: 'SANGKURIANG',
        resto_name: 'Sangkuriang Resto',
        alamat: 'Jl.Raya Cijambe Subang KM11',
        telp: 'Telp. 0813-6429-9777',
        logo_data: '',
        target_omset: 110000000
      },
      data: null,
      saving: false,
      actionBusy: false
    };

    let groupedOrdersMap = {};
    let menuCart = [];
    let modeTambahan = false; // kalau aktif, menu yang ditekan dicatat sebagai Tambahan
    let konsCart = [];
    let lastMenuTapAt = 0;
    let lastKonsTapAt = 0;

    const fmt = (n) => Number(n || 0).toLocaleString('en-US');

    function escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function toggleSidebar(forceState) {
      const sidebar = document.getElementById('sidebar');
      const backdrop = document.getElementById('sidebarBackdrop');
      const isMobile = window.innerWidth < 768;
      if (isMobile) {
        const willOpen = typeof forceState === 'boolean' ? forceState : !sidebar.classList.contains('open');
        sidebar.classList.toggle('open', willOpen);
        backdrop.classList.toggle('open', willOpen);
      } else {
        sidebar.classList.toggle('collapsed');
      }
    }

    function setLoading(text) {
      document.getElementById('statusLoading').textContent = text || '';
    }

    async function fetchMasterFromSupabase() {
      const master = {
        metode: DEFAULT_MASTER.metode.slice(),
        menu: DEFAULT_MASTER.menu.map((m, i) => ({ id: i + 1, ...m, aktif: true })),
        allMenu: DEFAULT_MASTER.menu.map((m, i) => ({ id: i + 1, ...m, aktif: true })),
        items: DEFAULT_MASTER.items.slice(),
        allItems: DEFAULT_MASTER.items.map((n, i) => ({
          id: i + 1,
          nama: n,
          harga: Number(DEFAULT_MASTER.priceMap[String(n).toUpperCase()] || 0),
          aktif: true
        })),
        priceMap: { ...DEFAULT_MASTER.priceMap }
      };
      if (!sb) return master;

      const [metRes, menuRes, konsRes] = await Promise.all([
        sb.from('master_metode').select('nama').order('id', { ascending: true }),
        sb.from('master_menu').select('*').order('nama', { ascending: true }),
        sb.from('master_konsinyasi').select('*').order('nama', { ascending: true })
      ]);

      if (!metRes.error && metRes.data && metRes.data.length) {
        master.metode = metRes.data.map(r => r.nama);
      }
      if (!master.metode.some(m => String(m || '').trim().toLowerCase() === 'komplimen')) {
        master.metode.push('Komplimen');
      }
      if (!menuRes.error && menuRes.data) {
        master.allMenu = menuRes.data.map(r => ({
          id: r.id,
          nama: r.nama || '',
          harga: Number(r.harga) || 0,
          satuan: r.satuan || '',
          aktif: r.aktif !== false
        }));
        master.menu = master.allMenu.filter(r => r.aktif);
      }
      if (!konsRes.error && konsRes.data) {
        master.allItems = konsRes.data.map(r => ({
          id: r.id,
          nama: r.nama || '',
          harga: Number(r.harga) || 0,
          aktif: r.aktif !== false
        }));
        master.items = master.allItems.filter(r => r.aktif).map(r => r.nama);
        master.priceMap = {};
        master.allItems.forEach(r => {
          master.priceMap[String(r.nama || '').trim().toUpperCase()] = Number(r.harga) || 0;
        });
      }
      return master;
    }

    function computeDashboard(tanggal, master, sales, pesanan, pengeluaran, konsinyasi) {
      let cashSales = 0, transferSales = 0, qrisSales = 0, piutangSales = 0, komplimenSales = 0;
      sales.forEach(r => {
        const val = Number(r.nominal) || 0;
        const m = String(r.metode || '').trim().toLowerCase();
        if (m === 'cash') cashSales += val;
        else if (m === 'transfer') transferSales += val;
        else if (m === 'qris') qrisSales += val;
        else if (m === 'piutang') piutangSales += val;
        else if (m === 'komplimen') komplimenSales += val;
      });

      const totalSales = cashSales + transferSales + qrisSales + piutangSales + komplimenSales;
      const totalPengeluaran = pengeluaran.reduce((a, r) => a + (Number(r.jumlah) || 0), 0);

      let konsCash = 0, konsTransfer = 0, konsQris = 0;
      let konsBelum = 0, konsLunas = 0;
      konsinyasi.forEach(r => {
        const val = Number(r.total) || 0;
        const m = String(r.metode || '').toLowerCase();
        if (m === 'cash') konsCash += val;
        else if (m === 'transfer') konsTransfer += val;
        else if (m === 'qris') konsQris += val;

        if (r.lunas) konsLunas += val;
        else konsBelum += val;
      });

      const totalCash = cashSales + konsCash;
      const totalTransfer = transferSales + konsTransfer;
      const totalQris = qrisSales + konsQris;
      const sisaSales = totalSales - piutangSales - komplimenSales - totalPengeluaran;
      const murni = sisaSales - qrisSales;

      return {
        tanggal,
        master,
        sales,
        pesanan,
        pengeluaran,
        konsinyasi,
        summary: {
          totalSales,
          cashSales,
          transferSales,
          qrisSales,
          piutangSales,
          komplimenSales,
          totalPengeluaran,
          sisaSales,
          murni,
          konsCash,
          konsTransfer,
          konsQris,
          totalCash,
          totalTransfer,
          totalQris,
          konsBelum,
          konsLunas
        }
      };
    }

    function init() {
      const today = new Date();
      const iso = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0')
      ].join('-');
      document.getElementById('datePicker').value = iso;
      if (!sb) {
        document.getElementById('configBanner').classList.remove('hidden');
      }
      updateSummaryVisibility();
      loadData();
    }

    function toggleShowAll() {
      const el = document.getElementById('toggleShowAll');
      state.showAll = el ? el.checked : false;
      loadData();
    }

    function updateSummaryVisibility() {
      const summarySection = document.getElementById('summarySection');
      if (!summarySection) return;
      const shouldHide = (state.tab === 'terjual' || state.tab === 'dashboard' || state.tab === 'waitress' || state.tab === 'jurnal' || state.tab === 'rekap' || state.tab === 'laporan' || state.tab === 'gaji' || state.tab === 'hutang' || state.tab === 'pengiriman_bahan' || state.tab === 'stok' || state.tab === 'belanja' || state.tab === 'kwitansi' || state.tab === 'pengeluaran' || state.tab === 'konsinyasi' || state.tab === 'qris' || state.tab === 'pesanan' || state.tab === 'master' || state.tab === 'users' || state.tab === 'settings');
      summarySection.classList.toggle('hidden', shouldHide);
    }

    function formatWaktuPesanan(tanggal, waktu) {
      const p = String(tanggal || '').split('-');
      let tanggalTampil = '-';
      if (p.length === 3) tanggalTampil = `${p[2]}/${p[1]}/${p[0]}`;
      let jamTampil = String(waktu || '').trim();
      const match = jamTampil.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
      if (match) jamTampil = `${match[1].padStart(2, '0')}:${match[2]}${match[3] ? ':' + match[3] : ''}`;
      else jamTampil = '--:--';
      return `${tanggalTampil} ${jamTampil}`;
    }

    function formatTanggalIndo(iso) {
      if (!iso) return '-';
      const parts = iso.split('-');
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      const hari = ['Minggu','Senin','Selasa','Rabu','Kamis',"Jum'at",'Sabtu'][d.getDay()];
      const bulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][d.getMonth()];
      return `${hari} ${d.getDate()} ${bulan} ${d.getFullYear()}`;
    }

    async function loadData() {
      pastikanTanggalHariIni();
      const tgl = document.getElementById('datePicker').value;
      const elLabel = document.getElementById('labelTanggal');
      if (elLabel) elLabel.textContent = formatTanggalIndo(tgl);

      if (!sb) {
        const res = computeDashboard(tgl, DEFAULT_MASTER, [], [], [], []);
        state.data = res;
        populateDropdowns(res.master);
        renderSummary(res.summary);
        renderTables();
        return;
      }

      setLoading('Memuat data...');
      try {
        const master = await fetchMasterFromSupabase();

        let qSales = sb.from('sales').select('*').order('id', { ascending: true });
        let qPesanan = sb.from('pesanan').select('*').order('id', { ascending: true });
        let qPengeluaran = sb.from('pengeluaran').select('*').order('id', { ascending: true });
        let qKons = sb.from('konsinyasi').select('*').order('id', { ascending: true });

        if (!state.showAll && tgl) {
          qSales = qSales.eq('tanggal', tgl);
          qPesanan = qPesanan.eq('tanggal', tgl);
          qPengeluaran = qPengeluaran.eq('tanggal', tgl);
          qKons = qKons.eq('tanggal', tgl);
        }

        const [sRes, pRes, eRes, kRes] = await Promise.all([qSales, qPesanan, qPengeluaran, qKons]);
        if (sRes.error) throw sRes.error;
        if (pRes.error) throw pRes.error;
        if (eRes.error) throw eRes.error;
        if (kRes.error) throw kRes.error;

        // Urut dari yang pertama sampai terakhir diinput
        const urutInput = (a, b) => (Date.parse(a.created_at || '') || 0) - (Date.parse(b.created_at || '') || 0)
          || String(a.id).localeCompare(String(b.id), undefined, { numeric: true });
        const sales = [...(sRes.data || [])].sort(urutInput).map(r => ({
          rowIndex: r.id,
          tanggal: r.tanggal,
          kasir: r.kasir || '',
          ket: r.ket || '',
          metode: r.metode || '',
          nominal: Number(r.nominal) || 0
        }));

        const pesanan = (pRes.data || []).map(r => ({
          rowIndex: r.id,
          id: r.order_id,
          tanggal: r.tanggal,
          waktu: r.waktu || '',
          kasir: r.kasir || '',
          meja: r.meja || '',
          metode: r.metode || '',
          menu: r.menu || '',
          harga: Number(r.harga) || 0,
          qty: Number(r.qty) || 0,
          satuan: r.satuan || '',
          subtotal: Number(r.subtotal) || 0,
          diskonPersen: Number(r.diskon_persen) || 0,
          diskonRp: Number(r.diskon_rp) || 0,
          pajakPersen: Number(r.pajak_persen) || 0,
          pajakRp: Number(r.pajak_rp) || 0,
          konsinyasi: Number(r.konsinyasi) || 0,
          konsinyasiDetail: r.konsinyasi_detail || '',
          totalAkhir: Number(r.total_akhir) || 0
        }));

        const pengeluaran = [...(eRes.data || [])].sort(urutInput).map(r => ({
          rowIndex: r.id,
          tanggal: r.tanggal,
          pembayaran: r.pembayaran || '',
          jumlah: Number(r.jumlah) || 0,
          keterangan: r.keterangan || ''
        }));

        const konsinyasi = (kRes.data || []).map(r => ({
          rowIndex: r.id,
          tanggal: r.tanggal,
          ket: r.ket || '',
          item: r.item || '',
          qty: Number(r.qty) || 0,
          total: Number(r.total) || 0,
          metode: r.metode || '',
          lunas: Boolean(r.lunas)
        }));

        await Promise.all([fetchAppSettings(), fetchAppUsers(), fetchJurnal(), fetchDbAkun(), fetchGajiKasbon(), fetchHutangPembayaran(), fetchPengirimanBahan(), fetchStokHarian(), fetchReservasi(), fetchKwitansiReservasi(), fetchQrisData()]);

        const res = computeDashboard(tgl, master, sales, pesanan, pengeluaran, konsinyasi);
        state.data = res;
        populateDropdowns(res.master);
        renderSummary(res.summary);
        renderTables();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal memuat data Supabase: ' + (err && err.message ? err.message : err));
      }
    }

    function populateDropdowns(master) {
      const metOpts = (master.metode || []).map(m => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join('');
      document.getElementById('fMetodeSales').innerHTML = metOpts;
      document.getElementById('fMetodeKons').innerHTML = metOpts;
      document.getElementById('fMetodeMenu').innerHTML = metOpts;

      renderMenuDropdownOptions('');

      const itemOpts = (master.items || []).map(it => `<option value="${escapeHtml(it)}">${escapeHtml(it)}</option>`).join('');
      document.getElementById('fItemKons').innerHTML = itemOpts;

      const konsMenuOpts = (master.items || []).map(it => `<option value="${escapeHtml(it)}">${escapeHtml(it)}</option>`).join('');
      const elKonsMenu = document.getElementById('fKonsItemMenu');
      if (elKonsMenu) elKonsMenu.innerHTML = konsMenuOpts;
    }

    function updateKonsinyasiInputLabel() {
      const item = (document.getElementById('fItemKons').value || '').trim().toUpperCase();
      const label = document.getElementById('labelQtyKons');
      const input = document.getElementById('fQty');
      if (NOMINAL_ITEMS.includes(item)) {
        label.textContent = 'Nominal';
        input.step = '1';
        input.inputMode = 'numeric';
      } else {
        label.textContent = 'Qty';
        input.step = 'any';
        input.inputMode = 'decimal';
      }
    }

    // Laporan Kasir dalam format tab (TSV): langsung masuk ke kolom saat ditempel di spreadsheet
    function susunLaporanKasir() {
      const d = state.data;
      const s = d.summary;
      const teks = v => {
        const t = String(v == null ? '' : v).replace(/[\t\r\n]+/g, ' ').trim();
        return /^[=+\-@]/.test(t) ? "'" + t : t; // jangan sampai dibaca sebagai rumus
      };
      const baris = [];
      const tambah = (...kol) => baris.push(kol.map(k => typeof k === 'number' ? String(k) : teks(k)).join('\t'));
      const jumlah = (arr, f) => arr.reduce((a, x) => a + (Number(f(x)) || 0), 0);
      const periode = state.showAll ? 'Semua tanggal' : document.getElementById('datePicker').value;
      const sales = d.sales || [], keluar = d.pengeluaran || [], kons = d.konsinyasi || [];

      tambah('LAPORAN KASIR - SANGKURIANG RESTO');
      tambah('Tanggal', periode);
      tambah('');
      tambah('RINGKASAN');
      const konsLunas = jumlah(kons.filter(r => r.lunas), r => r.total);
      [['Total Sales', s.totalSales], ['Cash', s.cashSales], ['Transfer', s.transferSales], ['QRIS', s.qrisSales],
       ['Piutang', s.piutangSales], ['Komplimen', s.komplimenSales], ['Pengeluaran', s.totalPengeluaran],
       ['Sisa Sales', s.sisaSales], ['Murni', s.murni], ['Total Cash', s.totalCash], ['Total Transfer', s.totalTransfer],
       ['Total QRIS', s.totalQris], ['Sisa Cash', (Number(s.totalCash) || 0) - (Number(s.totalPengeluaran) || 0) - konsLunas]
      ].forEach(([nama, nilai]) => tambah(nama, Number(nilai) || 0));

      tambah('');
      tambah('SALES');
      tambah('No', 'Tanggal', 'Kasir', 'Keterangan', 'Metode', 'Nominal');
      sales.forEach((r, i) => tambah(i + 1, r.tanggal, r.kasir, r.ket, r.metode, Number(r.nominal) || 0));
      tambah('', '', '', '', 'Total', jumlah(sales, r => r.nominal));

      tambah('');
      tambah('PENGELUARAN');
      tambah('No', 'Tanggal', 'Keterangan', 'Pembayaran', 'Jumlah');
      keluar.forEach((r, i) => tambah(i + 1, r.tanggal, r.keterangan, r.pembayaran, Number(r.jumlah) || 0));
      tambah('', '', '', 'Total', jumlah(keluar, r => r.jumlah));

      tambah('');
      tambah('KONSINYASI');
      tambah('No', 'Tanggal', 'Keterangan', 'Item', 'Qty', 'Total', 'Metode', 'Status');
      kons.forEach((r, i) => tambah(i + 1, r.tanggal, r.ket, r.item, Number(r.qty) || 0, Number(r.total) || 0, r.metode, r.lunas ? 'Lunas' : 'Belum'));
      tambah('', '', '', 'Total', jumlah(kons, r => r.qty), jumlah(kons, r => r.total));

      const item = new Map();
      (d.pesanan || []).forEach(r => {
        if (!r.menu || !(Number(r.qty) > 0)) return;
        const x = item.get(r.menu) || { qty: 0, nilai: 0 };
        x.qty += Number(r.qty) || 0;
        x.nilai += Number(r.subtotal) || 0;
        item.set(r.menu, x);
      });
      const daftar = [...item.entries()].sort((a, b) => b[1].qty - a[1].qty);
      tambah('');
      tambah('ITEM DIPESAN');
      tambah('No', 'Menu', 'Qty', 'Nilai');
      daftar.forEach(([nama, x], i) => tambah(i + 1, nama, x.qty, x.nilai));
      tambah('', 'Total', jumlah(daftar, e => e[1].qty), jumlah(daftar, e => e[1].nilai));
      return baris.join('\n');
    }

    async function salinLaporanKasir() {
      if (!canManageSales()) return;
      if (!state.data || !state.data.summary) { alert('Data belum selesai dimuat.'); return; }
      const isi = susunLaporanKasir();
      let berhasil = false;
      try {
        await navigator.clipboard.writeText(isi);
        berhasil = true;
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = isi;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        berhasil = document.execCommand('copy');
        ta.remove();
      }
      alert(berhasil ? 'Laporan disalin. Buka spreadsheet, pilih satu sel, lalu Tempel.' : 'Gagal menyalin laporan.');
    }

    function renderSummary(s) {
      document.getElementById('sTotalSales').textContent = fmt(s.totalSales);
      document.getElementById('sCashSales').textContent = fmt(s.cashSales);
      document.getElementById('sTransferSales').textContent = fmt(s.transferSales);
      document.getElementById('sQrisSales').textContent = fmt(s.qrisSales);
      document.getElementById('sPiutangSales').textContent = fmt(s.piutangSales);
      const elKomplimen = document.getElementById('sKomplimenSales');
      if (elKomplimen) elKomplimen.textContent = fmt(s.komplimenSales);

      document.getElementById('sPengeluaran').textContent = fmt(s.totalPengeluaran);
      document.getElementById('sSisaSales').textContent = fmt(s.sisaSales);
      document.getElementById('sMurni').textContent = fmt(s.murni);

      document.getElementById('sTotalCash').textContent = fmt(s.totalCash);
      document.getElementById('sTotalTransfer').textContent = fmt(s.totalTransfer);
      document.getElementById('sTotalQris').textContent = fmt(s.totalQris);

      const totalKonsLunas = (s.konsLunas !== undefined)
        ? (Number(s.konsLunas) || 0)
        : ((state.data && state.data.konsinyasi) ? state.data.konsinyasi : []).reduce((acc, r) => acc + (r.lunas ? (Number(r.total) || 0) : 0), 0);
      const sisaCash = (Number(s.totalCash) || 0) - (Number(s.totalPengeluaran) || 0) - totalKonsLunas;
      document.getElementById('sSisaCash').textContent = fmt(sisaCash);

      updateSummaryVisibility();
    }

    let lastKasirTab = 'semua';

    function openKasirTab() {
      switchTab(lastKasirTab || 'semua');
    }

    function toggleNavGroup(groupId) {
      const grp = document.getElementById(groupId);
      if (grp) grp.classList.toggle('open');
    }

    // ---------- TOMBOL KEMBALI ----------
    let riwayatMenu = [];
    const KASIR_CHILD_TABS = ['semua', 'sales', 'pesanan', 'pengeluaran', 'konsinyasi', 'qris', 'terjual'];

    function updateTombolKembali() {
      const btn = document.getElementById('btnKembali');
      if (!btn) return;
      btn.classList.toggle('hidden', state.tab === 'dashboard' || (!riwayatMenu.length && !hasPerm('dashboard')));
    }

    // Kembali ke menu sebelumnya; kalau tidak ada riwayat, ke Dashboard
    function kembaliMenu() {
      switchTab(riwayatMenu.pop() || 'dashboard', true);
    }

    function switchTab(tab, sedangKembali = false) {
      const tabSebelum = state.tab;
      if (tab === 'belanja') belanjaDimuat = false; // ambil data terbaru tiap dibuka
      if (tab === 'laporan') lapPdf.periode = lapPdf.reservasi = null;
      if (tab === 'hutang') {
        state.pengirimanSubTab = 'hutang';
        tab = 'pengiriman_bahan';
      }
      const kasirTabs = ['semua', 'sales', 'pesanan', 'pengeluaran', 'konsinyasi', 'qris', 'terjual'];
      const isKasirChild = kasirTabs.includes(tab);
      if (isKasirChild) lastKasirTab = tab;

      // pindah antar sub-menu Kasir tidak dicatat sebagai menu baru
      const samaMenu = tabSebelum === tab || (isKasirChild && KASIR_CHILD_TABS.includes(tabSebelum));
      if (!sedangKembali && tabSebelum && !samaMenu) riwayatMenu.push(tabSebelum);
      if (riwayatMenu.length > 30) riwayatMenu.shift();

      state.tab = tab;
      if (tab === 'terjual') terjual.data = null; // ambil data terbaru tiap dibuka
      updateTombolKembali();
      document.querySelectorAll('.tab-btn').forEach(btn => {
        if (btn.dataset.tab === 'kasir') {
          btn.classList.toggle('active', isKasirChild);
        } else {
          btn.classList.toggle('active', btn.dataset.tab === tab);
        }
      });
      document.querySelectorAll('.kasir-subtab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.subtab === tab);
      });
      const topBar = document.getElementById('kasirTopBar');
      const subBar = document.getElementById('kasirSubTabs');
      const addBtn = document.getElementById('btnAddKasir');
      if (topBar) topBar.classList.toggle('hidden', !isKasirChild);
      if (subBar) subBar.classList.toggle('hidden', !isKasirChild);
      if (addBtn) addBtn.classList.toggle('hidden', !isKasirChild || tab === 'terjual' || !hasPerm('tambah'));
      const meta = TAB_META[tab];
      if (meta) {
        document.getElementById('pageTitle').textContent = isKasirChild ? 'Kasir' : meta.title;
        const subEl = document.getElementById('pageSubtitle');
        if (subEl) { subEl.textContent = ''; subEl.classList.add('hidden'); }
      }
      updateSummaryVisibility();
      updateTopbarDateVisibility();
      renderTables();
      if (window.innerWidth < 768) toggleSidebar(false);
    }

    // Hanya Admin yang boleh mengganti tanggal; user lain selalu memakai tanggal hari ini
    function bolehPilihTanggal() {
      return String((currentUser && currentUser.role) || '').toUpperCase() === 'ADMIN';
    }

    // true kalau tanggal baru saja dikembalikan ke hari ini
    function pastikanTanggalHariIni() {
      const picker = document.getElementById('datePicker');
      if (!currentUser || bolehPilihTanggal() || !picker) return false;
      const hariIni = new Date().toLocaleDateString('en-CA');
      if (picker.value === hariIni) return false;
      picker.value = hariIni;
      return true;
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && pastikanTanggalHariIni()) loadData();
    });

    function updateTopbarDateVisibility() {
      const hideTopTabs = ['terjual', 'dashboard', 'waitress', 'qris', 'jurnal', 'rekap', 'laporan', 'gaji', 'hutang', 'pengiriman_bahan', 'stok', 'belanja', 'kwitansi', 'master', 'users', 'settings'];
      const hideTopDate = hideTopTabs.includes(state.tab);
      const dp = document.querySelector('.topbar-right .date-pill');
      const refBtn = document.querySelector('.topbar-right .btn-refresh');
      if (dp) dp.classList.toggle('hidden', hideTopDate || !bolehPilihTanggal());
      if (pastikanTanggalHariIni() && state.data) window.setTimeout(loadData, 0);
      if (refBtn) refBtn.classList.remove('hidden'); // tombol Sinkron tampil di semua menu
    }

    // ---------- REKAP ITEM TERJUAL ----------
    const terjual = { dari: '', sampai: '', data: null, loading: false, error: '' };

    async function ambilSemuaBaris(tabel, kolom, dari, sampai) {
      const hasil = [];
      for (let awal = 0; ; awal += 1000) {
        const res = await sb.from(tabel).select(kolom).gte('tanggal', dari).lte('tanggal', sampai).order('id', { ascending: true }).range(awal, awal + 999);
        if (res.error) throw res.error;
        hasil.push(...res.data);
        if (res.data.length < 1000) return hasil;
      }
    }

    function gabungItem(rows, kolomNama, kolomNilai) {
      const map = new Map();
      rows.forEach(r => {
        const nama = String(r[kolomNama] || '').trim();
        if (!nama) return;
        const item = map.get(nama.toUpperCase()) || { nama, qty: 0, nilai: 0 };
        item.qty += Number(r.qty) || 0;
        item.nilai += Number(r[kolomNilai]) || 0;
        map.set(nama.toUpperCase(), item);
      });
      return [...map.values()].sort((a, b) => a.nama.localeCompare(b.nama, 'id', { sensitivity: 'base' }));
    }

    async function muatTerjual() {
      if (!sb || terjual.loading) return;
      terjual.loading = true;
      terjual.error = '';
      const { dari, sampai } = terjual;
      try {
        const [reguler, kons] = await Promise.all([
          ambilSemuaBaris('pesanan', 'menu,qty,subtotal', dari, sampai),
          ambilSemuaBaris('konsinyasi', 'item,qty,total', dari, sampai)
        ]);
        terjual.data = { reguler: gabungItem(reguler, 'menu', 'subtotal'), kons: gabungItem(kons, 'item', 'total') };
      } catch (err) {
        terjual.data = { reguler: [], kons: [] };
        terjual.error = err && err.message ? err.message : String(err);
      }
      terjual.loading = false;
      if (state.tab === 'terjual') renderTables();
    }

    function ubahPeriodeTerjual() {
      const dari = document.getElementById('tjDari').value;
      const sampai = document.getElementById('tjSampai').value;
      if (!dari || !sampai || dari > sampai) { alert('Isi tanggal dengan benar.'); return; }
      terjual.dari = dari;
      terjual.sampai = sampai;
      terjual.data = null;
      renderTables();
    }

    function tabelTerjual(judul, rows) {
      const qty = rows.reduce((a, r) => a + r.qty, 0);
      const nilai = rows.reduce((a, r) => a + r.nilai, 0);
      const body = rows.length ? rows.map((r, i) => `
        <tr><td>${i + 1}</td><td>${escapeHtml(r.nama)}</td><td class="num right">${fmt(r.qty)}</td><td class="num right">${fmt(r.nilai)}</td></tr>`).join('')
        : '<tr><td colspan="4" class="empty">Belum ada item terjual.</td></tr>';
      return `
        <div class="table-card" style="margin-bottom:14px;">
          <div class="table-head"><span>${judul}</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>No</th><th>Item</th><th class="right">Jumlah</th><th class="right">Nilai (Rp)</th></tr></thead>
              <tbody>${body}</tbody>
              <tfoot><tr style="font-weight:700;"><td></td><td>Total</td><td class="num right">${fmt(qty)}</td><td class="num right">${fmt(nilai)}</td></tr></tfoot>
            </table>
          </div>
        </div>`;
    }

    function buildTerjualSection() {
      // Selain Admin hanya boleh melihat data hari ini
      const admin = bolehPilihTanggal();
      const hariIni = new Date().toLocaleDateString('en-CA');
      if (!admin || !terjual.dari) {
        if (terjual.dari !== hariIni || terjual.sampai !== hariIni) terjual.data = null;
        terjual.dari = terjual.sampai = hariIni;
      }
      if (!terjual.data) window.setTimeout(() => { if (!terjual.data) muatTerjual(); }, 0);
      const inp = 'padding:8px 12px;border:1px solid var(--border);border-radius:10px;font-size:13px;';
      return `
        <div class="master-toolbar">
          ${admin ? `
          <label>Dari <input type="date" id="tjDari" value="${terjual.dari}" style="${inp}" /></label>
          <label>Sampai <input type="date" id="tjSampai" value="${terjual.sampai}" style="${inp}" /></label>
          <button type="button" class="btn-primary" onclick="ubahPeriodeTerjual()">Tampilkan</button>` : '<span class="terjual-today-label">Item terjual hari ini</span>'}
          ${terjual.data && !terjual.error ? `
          <button type="button" class="btn-primary" onclick="printBluetoothTerjual()"><i class="fa-brands fa-bluetooth-b"></i> Cetak Bluetooth</button>
          <button type="button" class="btn-primary" onclick="printRawbtTerjual()"><i class="fa-solid fa-print"></i> Cetak RawBT</button>
          <button type="button" class="btn-outline" onclick="cetakTerjual()"><i class="fa-solid fa-file-pdf"></i> Simpan PDF</button>` : ''}
        </div>
        ${terjual.error ? `<p style="color:var(--red);">Gagal memuat data: ${escapeHtml(terjual.error)}</p>` : ''}
        ${terjual.data ? tabelTerjual('Menu Reguler', terjual.data.reguler) + tabelTerjual('Konsinyasi', terjual.data.kons) : '<p>Memuat data...</p>'}`;
    }

    // Isi struk rekap untuk tombol Print
    function barisStrukTerjual() {
      const tgl = v => v.split('-').reverse().join('-');
      const st = state.settings || {};
      const grup = [['MENU REGULER', terjual.data.reguler], ['KONSINYASI', terjual.data.kons]].map(([judul, rows]) => ({
        judul, rows,
        qty: rows.reduce((a, r) => a + r.qty, 0),
        nilai: rows.reduce((a, r) => a + r.nilai, 0)
      }));
      return {
        resto: (st.resto_name || 'Sangkuriang Resto').toUpperCase(),
        alamat: st.alamat || '',
        telp: st.telp || '',
        periode: terjual.dari === terjual.sampai ? tgl(terjual.dari) : `${tgl(terjual.dari)} s/d ${tgl(terjual.sampai)}`,
        grup,
        total: grup.reduce((a, g) => a + g.nilai, 0)
      };
    }

    function printStrukTerjual() {
      if (!terjual.data) return;
      const d = barisStrukTerjual();
      const c = getReceiptEditorConfig();
      const lebar = Math.max(50, Number(c.paper) - 8);
      const garis = '<div class="garis"></div>';
      const isi = d.grup.map(g => `${garis}<b>${g.judul}</b>
        ${g.rows.map(r => `<div>${escapeHtml(r.nama)}</div><div class="baris"><span>${fmt(r.qty)} x</span><span>${fmt(r.nilai)}</span></div>`).join('') || '<div>-</div>'}
        <div class="baris tebal"><span>Total ${fmt(g.qty)} item</span><span>${fmt(g.nilai)}</span></div>`).join('');
      cetakLewatFrame(`<!doctype html><html><head><meta charset="utf-8"><title>Struk Item Terjual</title>
        <style>
          @page { size: ${c.paper}mm auto; margin: ${c.top}mm 0 0 0; }
          body { width: ${lebar}mm; margin: 0; padding: 1mm 4mm; font-family: ${c.family}, Arial, sans-serif; font-size: ${c.font}px; line-height: 1.3; color: #000; }
          h2 { font-size: ${Number(c.font) + 2}px; margin: 1mm 0; text-align: center; }
          .tengah { text-align: center; }
          .garis { border-top: 1px dashed #000; margin: 2mm 0; }
          .baris { display: flex; justify-content: space-between; gap: 6px; }
          .tebal { font-weight: 700; }
          .grand { font-size: ${Math.max(14, Number(c.grand) || 14)}px; font-weight: 800; text-align: right; }
        </style></head><body>
        <h2>${escapeHtml(d.resto)}</h2>
        <div class="tengah">${escapeHtml(d.alamat)}</div>
        <div class="tengah">${escapeHtml(d.telp)}</div>
        ${garis}<div class="tengah tebal">REKAP ITEM TERJUAL</div><div class="tengah">${d.periode}</div>
        ${isi}${garis}<div class="grand">Grand Total Rp ${fmt(d.total)}</div>
        </body></html>`);
    }

    function buildTerjualEscPosBytes() {
      const d = barisStrukTerjual();
      const cfg = getReceiptEditorConfig();
      const width = Number(cfg.paper) >= 80 ? 48 : 32;
      const chunks = [];
      const pushBytes = (arr) => chunks.push(arr instanceof Uint8Array ? arr : new Uint8Array(arr));
      const pushLine = (txt) => {
        pushBytes(encodeEscPosText(txt));
        pushBytes([0x0A]);
      };

      pushBytes([0x1B, 0x40, 0x1B, 0x61, 0x01, 0x1B, 0x45, 0x01, 0x1B, 0x21, 0x10]);
      pushLine(d.resto);
      pushBytes([0x1B, 0x21, 0x00, 0x1B, 0x45, 0x00]);
      if (d.alamat) pushLine(d.alamat);
      if (d.telp) pushLine(d.telp);
      pushLine('-'.repeat(width));

      pushLine('REKAP ITEM TERJUAL');
      pushLine(d.periode);
      pushLine('-'.repeat(width));

      pushBytes([0x1B, 0x61, 0x00]);
      d.grup.forEach(g => {
        pushBytes([0x1B, 0x45, 0x01]);
        pushLine(g.judul);
        pushBytes([0x1B, 0x45, 0x00]);
        g.rows.forEach(r => {
          pushLine(r.nama);
          pushLine(padEscPosLine(fmt(r.qty) + ' x', fmt(r.nilai), width));
        });
        pushLine(padEscPosLine('Total ' + fmt(g.qty) + ' item', fmt(g.nilai), width));
        pushLine('-'.repeat(width));
      });

      pushBytes([0x1B, 0x61, 0x02, 0x1B, 0x45, 0x01]);
      pushLine('Grand Total Rp ' + fmt(d.total));
      pushBytes([0x1B, 0x45, 0x00, 0x1B, 0x61, 0x01]);
      pushLine('Terima kasih');
      pushBytes([0x0A, 0x0A, 0x0A]);

      const totalLen = chunks.reduce((acc, a) => acc + a.length, 0);
      const out = new Uint8Array(totalLen);
      let offset = 0;
      chunks.forEach(a => { out.set(a, offset); offset += a.length; });
      return out;
    }

    async function printBluetoothTerjual() {
      if (!terjual.data) return;
      try {
        const ch = await connectBluetoothPrinterCharacteristic();
        const bytes = buildTerjualEscPosBytes();
        await writeEscPosChunks(ch, bytes);
        alert('Rekap item terjual berhasil dikirim ke printer Bluetooth.');
      } catch (err) {
        alert('Gagal cetak Bluetooth: ' + (err && err.message ? err.message : err));
      }
    }

    function cetakLewatFrame(html) {
      const lama = document.getElementById('frameCetakTerjual');
      if (lama) lama.remove();
      const frame = document.createElement('iframe');
      frame.id = 'frameCetakTerjual';
      frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
      document.body.appendChild(frame);
      const doc = frame.contentDocument;
      doc.open();
      doc.write(html);
      doc.close();
      window.setTimeout(() => { frame.contentWindow.focus(); frame.contentWindow.print(); }, 250);
    }

    function cetakTerjual() {
      if (!terjual.data) return;
      const tgl = v => v.split('-').reverse().join('-');
      const periode = terjual.dari === terjual.sampai ? tgl(terjual.dari) : `${tgl(terjual.dari)} s/d ${tgl(terjual.sampai)}`;
      cetakLewatFrame(`<!doctype html><html><head><meta charset="utf-8"><title>Rekap Item Terjual ${periode}</title>
        <style>
          @page { size: A4; margin: 14mm; }
          body { font-family: Arial, sans-serif; font-size: 12px; color: #000; }
          h1 { font-size: 18px; margin: 0 0 4px; }
          p { margin: 0 0 14px; }
          .table-head { font-weight: 700; font-size: 14px; margin: 14px 0 6px; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #999; padding: 4px 7px; text-align: left; }
          .right { text-align: right; }
          tr { break-inside: avoid; }
          tfoot { display: table-row-group; }
        </style></head><body>
        <h1>Sangkuriang Resto - Rekap Item Terjual</h1>
        <p>Periode: ${periode}</p>
        ${tabelTerjual('Menu Reguler', terjual.data.reguler)}
        ${tabelTerjual('Konsinyasi', terjual.data.kons)}
        </body></html>`);
    }

    function renderTables() {
      updateTopbarDateVisibility();
      if (!state.data) return;
      const area = document.getElementById('tablesArea');
      let html = '';

      if (state.tab === 'dashboard') html += buildDashboardSection();
      if (state.tab === 'waitress') html += buildWaitressSection();
      if (state.tab === 'sales' || state.tab === 'semua') html += buildSalesTable(state.data.sales || []);
      if (state.tab === 'pesanan') html += buildPesananTable(state.data.pesanan || []);
      if (state.tab === 'pengeluaran' || state.tab === 'semua') html += buildPengeluaranTable(state.data.pengeluaran || []);
      if (state.tab === 'konsinyasi' || state.tab === 'semua') html += buildKonsinyasiTable(state.data.konsinyasi || []);
      if (state.tab === 'qris') html += buildQrisSection();
      if (state.tab === 'terjual') html += buildTerjualSection();
      if (state.tab === 'jurnal') html += buildJurnalSection();
      if (state.tab === 'rekap') html += buildRekapSection();
      if (state.tab === 'laporan' && bolehLaporan()) html += buildLaporanSection();
      if (state.tab === 'gaji') html += buildGajiSection();
      if (state.tab === 'belanja') html += buildBelanjaSection();
      if (state.tab === 'hutang') html += buildHutangSection();
      if (state.tab === 'pengiriman_bahan') html += buildPengirimanBahanSection();
      if (state.tab === 'stok') html += buildStokSection();
      if (state.tab === 'kwitansi') html += buildKwitansiSection();
      if (state.tab === 'master') html += buildMasterSection();
      if (state.tab === 'settings') html += buildSettingsSection();

      area.innerHTML = html;
      if (state.tab === 'settings') { applyReceiptEditorConfig(); refreshReceiptEditorPreview(); }
      if (state.tab === 'belanja' && !belanjaDimuat) fetchDataBelanja();
    }

    function editEntryByIndex(type, idx) {
      if (!state.data || !state.data[type] || !state.data[type][idx]) return;
      editEntry(type, state.data[type][idx]);
    }

    function removeEntryByIndex(type, idx) {
      if (!state.data || !state.data[type] || !state.data[type][idx]) return;
      removeEntry(type, state.data[type][idx].rowIndex);
    }

    function toggleLunasByIndex(idx, lunas) {
      if (!state.data || !state.data.konsinyasi || !state.data.konsinyasi[idx]) return;
      toggleLunas(state.data.konsinyasi[idx].rowIndex, lunas);
    }

    function editOrderByKey(key) {
      const o = groupedOrdersMap[key];
      if (!o) return;
      editEntry('pesanan', o);
    }

    function showSavedReceiptByKey(key) {
      const o = groupedOrdersMap[key];
      if (!o) return;
      showSavedReceipt(o);
    }

    function removeOrderByKey(key) {
      const o = groupedOrdersMap[key];
      if (!o || !o.id) return;
      removeOrder(o.id);
    }

    function computeGajiKasbonTotals(pf = 'ALL', q = '') {
      const list = Array.isArray(state.gaji) ? state.gaji : [];
      const qUpper = String(q || '').trim().toUpperCase();
      const filtered = list.filter(r => {
        const matchQ = !qUpper || String(r.nama_karyawan).toUpperCase().includes(qUpper);
        const matchP = pf === 'ALL' || r.periode === pf;
        return matchQ && matchP;
      });
      const groups = new Map();
      filtered.forEach(r => {
        const key = r.periode + '|' + String(r.nama_karyawan).trim().toUpperCase();
        if (!groups.has(key)) groups.set(key, { periode: r.periode, nama: r.nama_karyawan, gaji: 0, kasbon: 0 });
        const g = groups.get(key);
        g.gaji += Number(r.gaji_pokok) || 0;
        g.kasbon += Number(r.nominal_kasbon) || 0;
      });
      const defaultPeriode = (pf !== 'ALL')
        ? pf
        : ((filtered[0] && filtered[0].periode) || (document.getElementById('datePicker')?.value || new Date().toLocaleDateString('en-CA')).slice(0, 7));
      (state.karyawanList || []).forEach(k => {
        const namaK = String(k.nama || '').trim();
        if (!namaK) return;
        const nameKey = namaK.toUpperCase();
        if (qUpper && !nameKey.includes(qUpper)) return;
        const alreadyExists = Array.from(groups.values()).some(g => String(g.nama || '').trim().toUpperCase() === nameKey);
        const gpMaster = Number(k.gaji_pokok) || 0;
        if (!alreadyExists) {
          groups.set(defaultPeriode + '|' + nameKey, { periode: defaultPeriode, nama: namaK, gaji: gpMaster, kasbon: 0 });
        } else if (gpMaster > 0) {
          groups.forEach(g => {
            if (String(g.nama || '').trim().toUpperCase() === nameKey && !(Number(g.gaji) > 0)) {
              g.gaji = gpMaster;
            }
          });
        }
      });
      const rows = Array.from(groups.values());
      return {
        totalGaji: rows.reduce((acc, g) => acc + (Number(g.gaji) || 0), 0),
        totalKasbon: rows.reduce((acc, g) => acc + (Number(g.kasbon) || 0), 0)
      };
    }

    
    function closeDashDetailModal() {
      const bg = document.getElementById('dashDetailModalBg');
      if (bg) bg.classList.add('hidden');
    }

        function openRekapSubTabFromDash(sub) {
      state.rekapSubTab = sub === 'piutang' ? 'piutang' : 'komplimen';
      switchTab('rekap');
    }

    function openDashDetailModal(jenis) {
      const norm = v => String(v || '').trim().toUpperCase();
      const akunDb = new Map((state.dbAkun || []).map(a => [norm(a.nama_akun), a.pos]));
      const rows = (state.jurnal || []).filter(r => {
        const key = norm(r.nama_akun);
        const pos = akunDb.get(key) || r.pos;
        const ciri = norm(pos) + ' ' + key + ' ' + norm(r.tipe_arus);
        const isKomplimen = /KOMPLIM|COMPLIM|BU DIMA/.test(ciri);
        const isPiutang = !isKomplimen && ciri.includes('PIUTANG');
        return jenis === 'komplimen' ? isKomplimen : isPiutang;
      });
      const total = rows.reduce((t, r) => t + (Number(r.jumlah) || 0), 0);
      const titleEl = document.getElementById('dashDetailModalTitle');
      const bodyEl = document.getElementById('dashDetailModalBody');
      if (titleEl) titleEl.textContent = jenis === 'komplimen' ? 'Rincian Data Komplimen' : 'Rincian Data Piutang';
      if (bodyEl) {
        const tbody = rows.length ? rows.map((r, i) => `
          <tr>
            <td class="center">${i + 1}</td>
            <td style="white-space:nowrap;">${escapeHtml(r.tanggal || '-')}</td>
            <td>${escapeHtml(r.nama_akun || '-')}</td>
            <td>${escapeHtml(r.keterangan || r.uraian || '-')}</td>
            <td class="num right">${fmt(r.jumlah || 0)}</td>
          </tr>`).join('') : `<tr><td colspan="5" class="empty">Belum ada data ${jenis === 'komplimen' ? 'komplimen' : 'piutang'}.</td></tr>`;
        bodyEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid var(--border);">
            <span style="font-size:13px;color:var(--muted);">Total (${rows.length} transaksi)</span>
            <strong style="font-size:16px;color:var(--accent);">${fmt(total)}</strong>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th class="center">No</th>
                  <th>Tanggal</th>
                  <th>Nama Akun</th>
                  <th>Keterangan</th>
                  <th class="right">Jumlah</th>
                </tr>
              </thead>
              <tbody>${tbody}</tbody>
            </table>
          </div>`;
      }
      const bg = document.getElementById('dashDetailModalBg');
      if (bg) bg.classList.remove('hidden');
    }

    function buildDashboardSection() {
      const rk = computeRekapSummary();
      const totalOmset = rk.totalOmset;
      const totalPiutang = rk.piutang;
      const totalKomplimen = rk.komplimen;
      const totalPengeluaran = rk.totalKeluar;
      const saldo = rk.saldo;
      const qrisSalesRows = (Array.isArray(state.qrisSalesAll) && state.qrisSalesAll.length)
        ? state.qrisSalesAll
        : ((state.data && Array.isArray(state.data.sales)) ? state.data.sales : []);
      const totalQrisMasuk = qrisSalesRows
        .filter(r => String(r.metode || '').trim().toLowerCase() === 'qris')
        .reduce((a, r) => a + (Number(r.nominal) || 0), 0);
      const totalQrisKeluar = Array.isArray(state.qrisList)
        ? state.qrisList.reduce((a, r) => a + (Number(r.nominal) || 0), 0)
        : 0;
      const saldoQris = totalQrisMasuk - totalQrisKeluar;
      const saldoCash = saldo - saldoQris;

      const cfg = state.settings || {};
      const targetOmset = Number(cfg.target_omset) > 0 ? Number(cfg.target_omset) : 110000000;
      const capaianPct = targetOmset > 0 ? (totalOmset / targetOmset) * 100 : 0;
      const targetBarPct = Math.max(0, Math.min(100, capaianPct));

      const gajiPeriods = [...new Set((state.gaji || []).map(r => normalizePeriode(r.periode)).filter(Boolean))].sort().reverse();
      const latestGajiPeriode = gajiPeriods[0] || (document.getElementById('datePicker')?.value || new Date().toLocaleDateString('en-CA')).slice(0, 7);
      const gajiTotals = typeof computeGajiKasbonTotals === 'function'
        ? computeGajiKasbonTotals(latestGajiPeriode)
        : { totalGaji: 0, totalKasbon: 0 };
      const totalGaji = gajiTotals.totalGaji;
      const totalKasbon = gajiTotals.totalKasbon;
      const pctGajiTerbayar = totalGaji > 0 ? (totalKasbon / totalGaji) * 100 : 0;
      const gajiBarPct = Math.max(0, Math.min(100, pctGajiTerbayar));

      const pbRows = Array.isArray(state.pengirimanBahan) ? state.pengirimanBahan : [];
      const pbGroups = typeof groupPengirimanBahan === 'function' ? groupPengirimanBahan(pbRows) : [];
      const hutangBerjalan = pbGroups.length
        ? pbGroups.reduce((a, g) => a + (Number(g.belum) || 0), 0)
        : pbRows.reduce((a, r) => {
            const st = String(r.status || 'BELUM').toUpperCase();
            return st === 'LUNAS' ? a : a + (Number(r.total ?? r.nominal) || 0);
          }, 0);

      const hlGroups = typeof getHutangLamaGroups === 'function' ? getHutangLamaGroups() : [];
      const totalHutangLama = hlGroups.reduce((a, g) => a + (Number(g.totalHutang) || 0), 0);
      const hutangTerbayar = hlGroups.reduce((a, g) => a + (Number(g.terbayar) || 0), 0);
      const sisaHutang = Math.max(0, totalHutangLama - hutangTerbayar);

      return `
        <div class="dash-wrap">
          <div class="dash-kpi-grid">
            <div class="dash-kpi">
              <div class="dash-kpi-lbl"><i class="fa-solid fa-chart-line" aria-hidden="true"></i>Total Omset</div>
              <div class="dash-kpi-val orange">${fmt(totalOmset)}</div>
            </div>
            <div class="dash-kpi dash-kpi-clickable" role="button" tabindex="0" onclick="openRekapSubTabFromDash('piutang')" title="Klik untuk melihat rincian Piutang" style="cursor:pointer;">
              <div class="dash-kpi-lbl"><i class="fa-solid fa-hourglass-half" aria-hidden="true"></i>Piutang</div>
              <div class="dash-kpi-val">${fmt(totalPiutang)}</div>
            </div>
            <div class="dash-kpi dash-kpi-clickable" role="button" tabindex="0" onclick="openRekapSubTabFromDash('komplimen')" title="Klik untuk melihat rincian Komplimen" style="cursor:pointer;">
              <div class="dash-kpi-lbl"><i class="fa-solid fa-gift" aria-hidden="true"></i>Komplimen</div>
              <div class="dash-kpi-val">${fmt(totalKomplimen)}</div>
            </div>
            <div class="dash-kpi">
              <div class="dash-kpi-lbl"><i class="fa-solid fa-arrow-trend-down" aria-hidden="true"></i>Pengeluaran</div>
              <div class="dash-kpi-val red">${fmt(totalPengeluaran)}</div>
            </div>
            <div class="dash-kpi">
              <div class="dash-kpi-lbl"><i class="fa-solid fa-wallet" aria-hidden="true"></i>Saldo</div>
              <div class="dash-kpi-val green">${fmt(saldo)}</div>
              <div style="margin-top:4px;padding-top:6px;border-top:1px dashed var(--border);display:flex;flex-direction:column;gap:4px;font-size:13px;">
                <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;">
                  <span style="color:var(--muted);font-weight:600;">QRIS</span>
                  <span style="font-weight:700;color:var(--amber, #d97706);font-variant-numeric:tabular-nums;">${fmt(saldoQris)}</span>
                </div>
                <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;">
                  <span style="color:var(--muted);font-weight:600;">Cash</span>
                  <span style="font-weight:700;color:var(--green);font-variant-numeric:tabular-nums;">${fmt(saldoCash)}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="dash-detail-grid">
            <div style="--p:#ea580c" class="dash-panel">
              <div class="dash-panel-head">
                <span><i class="fa-solid fa-bullseye"></i> Target</span>
              </div>
              <div class="dash-kv-row"><span class="dash-kv-lbl">Target Omset Desember</span><span class="dash-kv-val">${fmt(targetOmset)}</span></div>
              <div class="dash-kv-row"><span class="dash-kv-lbl">Omset Tercapai</span><span class="dash-kv-val orange">${fmt(totalOmset)}</span></div>
              <div class="dash-kv-row"><span class="dash-kv-lbl">Capaian target</span><span class="dash-pct-pill">${capaianPct.toFixed(1)}%</span></div>
              <div class="dash-bar-track"><div class="dash-bar-fill" style="width:${targetBarPct.toFixed(1)}%;"></div></div>
            </div>

            <div style="--p:#2563eb" class="dash-panel" ${hasPerm('gaji') ? `role="button" tabindex="0" style="cursor:pointer;" title="Klik untuk buka Gaji & Kasbon" onclick="switchTab('gaji')" onkeydown="if(event.key==='Enter')switchTab('gaji')"` : ''}>
              <div class="dash-panel-head">
                <span><i class="fa-solid fa-users"></i> Gaji &amp; Kasbon</span>
              </div>
              <div class="dash-kv-row"><span class="dash-kv-lbl">Total Gaji</span><span class="dash-kv-val">${fmt(totalGaji)}</span></div>
              <div class="dash-kv-row"><span class="dash-kv-lbl">Total Kasbon</span><span class="dash-kv-val orange">${fmt(totalKasbon)}</span></div>
              <div class="dash-kv-row"><span class="dash-kv-lbl">Capaian Gaji Terbayar</span><span class="dash-pct-pill">${pctGajiTerbayar.toFixed(1)}%</span></div>
              <div class="dash-bar-track"><div class="dash-bar-fill" style="width:${gajiBarPct.toFixed(1)}%;"></div></div>
            </div>

            <div style="--p:#d97706" class="dash-panel">
              <div class="dash-panel-head">
                <span><i class="fa-solid fa-truck-ramp-box"></i> Beban Berjalan</span>
              </div>
              <div class="dash-kv-row"><span class="dash-kv-lbl">Hutang Berjalan</span><span class="dash-kv-val red">${fmt(hutangBerjalan)}</span></div>
            </div>

            <div style="--p:#e11d48" class="dash-panel" ${(hasPerm('pengiriman_bahan') || hasPerm('hutang')) ? `role="button" tabindex="0" style="cursor:pointer;" title="Klik untuk buka Hutang Lama" onclick="switchTab('hutang')" onkeydown="if(event.key==='Enter')switchTab('hutang')"` : ''}>
              <div class="dash-panel-head">
                <span><i class="fa-solid fa-book-bookmark"></i> Hutang Lama</span>
              </div>
              <div class="dash-kv-row"><span class="dash-kv-lbl">Total Hutang</span><span class="dash-kv-val">${fmt(totalHutangLama)}</span></div>
              <div class="dash-kv-row"><span class="dash-kv-lbl">Terbayar</span><span class="dash-kv-val green">${fmt(hutangTerbayar)}</span></div>
              <div class="dash-kv-row"><span class="dash-kv-lbl">Sisa Hutang Lama</span><span class="dash-kv-val red">${fmt(sisaHutang)}</span></div>
            </div>
          </div>
        </div>`;
    }

    // Edit & hapus data Sales hanya untuk Owner/Admin
    function aturTombolSalin() {
      const btn = document.getElementById('btnSalinLaporan');
      if (btn) btn.classList.toggle('hidden', !canManageSales());
    }

    function canManageSales() {
      const role = String((currentUser && currentUser.role) || '').toUpperCase();
      return role === 'OWNER' || role === 'ADMIN';
    }

    function buildSalesTable(rows) {
      const body = rows.length ? rows.map((r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${escapeHtml(r.kasir)}</td>
          <td class="center">${escapeHtml(r.ket)}</td>
          <td class="center">${escapeHtml(r.metode)}</td>
          <td class="num right">${fmt(r.nominal)}</td>
          <td class="center">
            ${canManageSales() ? `<button type="button" class="icon-btn edit" title="Edit" onclick="editEntryByIndex('sales', ${i})"><i class="fa-solid fa-pen"></i></button>
            <button type="button" class="icon-btn del" title="Hapus" onclick="removeEntryByIndex('sales', ${i})"><i class="fa-solid fa-trash"></i></button>` : '-'}
          </td>
        </tr>`).join('') : `<tr><td colspan="5" class="empty">Belum ada data sales</td></tr>`;

      return `
        <div class="table-card">
          <div class="table-head"><span>Data Sales</span></div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Kasir</th>
                  <th class="center">Ket</th>
                  <th class="center">Metode</th>
                  <th class="right">Nominal</th>
                  <th class="center">Aksi</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    function buildPengeluaranTable(rows) {
      const totalPengeluaran = rows.reduce((acc, r) => acc + (Number(r.jumlah) || 0), 0);
      const body = rows.length ? rows.map((r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${escapeHtml(r.pembayaran)}</td>
          <td class="num right" style="color:var(--red);">${fmt(r.jumlah)}</td>
          <td class="center">${escapeHtml(r.keterangan)}</td>
          <td class="center">
            <button type="button" class="icon-btn edit" title="Edit" onclick="editEntryByIndex('pengeluaran', ${i})"><i class="fa-solid fa-pen"></i></button>
            ${canManageSales() ? `<button type="button" class="icon-btn del" title="Hapus" onclick="removeEntryByIndex('pengeluaran', ${i})"><i class="fa-solid fa-trash"></i></button>` : ''}
          </td>
        </tr>`).join('') : `<tr><td colspan="5" class="empty">Belum ada data pengeluaran</td></tr>`;

      return `
        <div class="table-card">
          <div class="table-head">
            <span>Data Pengeluaran</span>
            <span class="badge" id="badgeTotalPengeluaran">${fmt(totalPengeluaran)}</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Pembayaran</th>
                  <th class="right">Jumlah</th>
                  <th class="center">Keterangan</th>
                  <th class="center">Aksi</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    function buildKonsinyasiTable(rows) {
      const totalSemuaKons = rows.reduce((acc, r) => acc + (Number(r.total) || 0), 0);
      const totalBelumLunas = rows.reduce((acc, r) => acc + (r.lunas ? 0 : (Number(r.total) || 0)), 0);

      const defaultOrder = [
        { name: 'Otak Otak', color: '#059669' },
        { name: 'Es Njonja', color: '#2563eb' },
        { name: 'Es Lilin', color: '#f97316' },
        { name: 'Cafe', color: '#e11d48' },
        { name: 'Pinjam', color: '#9333ea' },
        { name: 'Air Mineral', color: '#0891b2' },
        { name: 'Kerupuk', color: '#65a30d' },
        { name: 'Sate', color: '#1d4ed8' }
      ];
      const fallbackColors = ['#059669', '#2563eb', '#f97316', '#e11d48', '#9333ea', '#0891b2', '#65a30d', '#1d4ed8'];

      const itemTotals = {};
      rows.forEach(r => {
        const key = String(r.item || '').trim().toUpperCase();
        itemTotals[key] = (itemTotals[key] || 0) + (Number(r.total) || 0);
      });

      const masterAllItems = (state.data && state.data.master && state.data.master.allItems) ? state.data.master.allItems : [];
      const activeItems = (state.data && state.data.master && state.data.master.items) ? state.data.master.items : [];
      const activeUpperSet = new Set(activeItems.map(n => String(n || '').trim().toUpperCase()));
      const inactiveUpperSet = new Set(masterAllItems.filter(it => it.aktif === false).map(it => String(it.nama || '').trim().toUpperCase()));

      const displayItems = [];
      defaultOrder.forEach(d => {
        const key = d.name.toUpperCase();
        if (!inactiveUpperSet.has(key) && (masterAllItems.length === 0 || activeUpperSet.has(key))) {
          displayItems.push(d);
        }
      });
      activeItems.forEach((mName, idx) => {
        const cleanName = String(mName).trim();
        const isOnlyNumber = cleanName !== '' && !isNaN(Number(cleanName));
        const exists = displayItems.some(d => d.name.toUpperCase() === cleanName.toUpperCase());
        if (cleanName && !isOnlyNumber && !exists) {
          displayItems.push({ name: cleanName, color: fallbackColors[idx % fallbackColors.length] });
        }
      });

      const gridCells = displayItems.map(it => {
        const val = itemTotals[it.name.toUpperCase()] || 0;
        return `
          <div class="kons-grid-cell">
            <div class="kons-cell-name">
              <span class="kons-cell-dot" style="background:${it.color}"></span>
              <span>${escapeHtml(it.name)}</span>
            </div>
            <div class="kons-cell-val">${fmt(val)}</div>
          </div>`;
      }).join('');

      const body = rows.length ? rows.map((r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td class="center">${escapeHtml(r.ket)}</td>
          <td>${escapeHtml(r.item)}</td>
          <td class="center">${r.qty}</td>
          <td class="num right">${fmt(r.total)}</td>
          <td class="center">${escapeHtml(r.metode)}</td>
          <td class="center"><input type="checkbox" ${r.lunas ? 'checked' : ''} onchange="toggleLunasByIndex(${i}, this.checked)" /></td>
          <td class="center">
            <button type="button" class="icon-btn edit" title="Edit" onclick="editEntryByIndex('konsinyasi', ${i})"><i class="fa-solid fa-pen"></i></button>
            <button type="button" class="icon-btn del" title="Hapus" onclick="removeEntryByIndex('konsinyasi', ${i})"><i class="fa-solid fa-trash"></i></button>
          </td>
        </tr>`).join('') : `<tr><td colspan="8" class="empty">Belum ada data konsinyasi</td></tr>`;

      return `
        <div class="kons-summary-panel">
          <div class="kons-summary-total">
            <div class="label" style="margin:0;">Total Konsinyasi</div>
            <div class="big-num">${fmt(totalSemuaKons)}</div>
          </div>
          <div class="kons-grid-4">${gridCells}</div>
        </div>
        <div class="table-card">
          <div class="table-head">
            <span>Konsinyasi</span>
            <span class="badge" id="badgeTotalKonsinyasi">${fmt(totalBelumLunas)}</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th class="center">Ket</th>
                  <th>Item</th>
                  <th class="center">Qty</th>
                  <th class="right">Total</th>
                  <th class="center">Metode</th>
                  <th class="center">Lunas</th>
                  <th class="center">Aksi</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    function parseKonsDetail(str) {
      if (!str) return [];
      try {
        const arr = typeof str === 'string' ? JSON.parse(str) : str;
        return Array.isArray(arr) ? arr : [];
      } catch (e) {
        return [];
      }
    }

    // Normalisasi rincian konsinyasi dari form, database, maupun data struk lama.
    function getReceiptKonsItems(data) {
      if (!data) return [];
      let source = data.konsinyasiItems;
      if (typeof source === 'string') source = parseKonsDetail(source);
      if (!Array.isArray(source) || source.length === 0) {
        source = parseKonsDetail(data.konsinyasiDetail || data.konsinyasi_detail || data.konsinyasi_details || '');
      }
      if (!Array.isArray(source)) return [];
      return source.map(k => {
        const item = k.item || k.nama || k.menu || k.name || 'Konsinyasi';
        const qty = Number(k.qty ?? k.jumlah ?? 1) || 1;
        const harga = Number(k.harga ?? k.price ?? 0) || 0;
        const total = Number(k.total ?? k.subtotal ?? 0) || (harga * qty);
        return { ...k, item, qty, harga, total };
      });
    }

    function getReceiptKonsTotal(data, items) {
      const savedTotal = Number(data && data.konsinyasi) || 0;
      return savedTotal > 0 ? savedTotal : (items || []).reduce((sum, k) => sum + (Number(k.total) || 0), 0);
    }

    let manualPaidOrderIds = new Set();

    function isOrderPaid(o) {
      if (!o) return false;
      const oid = String(o.id || '').trim();
      const tgl = String(o.tanggal || '').trim();
      if (oid && (recordedReceiptOrderIds.has(oid) || recordedReceiptOrderIds.has(oid + '|' + tgl) || manualPaidOrderIds.has(oid))) {
        return true;
      }
      const salesRows = (state.data && Array.isArray(state.data.sales)) ? state.data.sales : [];
      if (!salesRows.length) return false;
      const kasirLow = String(o.kasir || '').trim().toLowerCase();
      const mejaLow = String(o.meja || '').trim().toLowerCase();
      const oidLow = oid.toLowerCase();
      const total = Number(o.totalAkhir > 0 ? o.totalAkhir : ((Number(o.subtotal) || 0) + (Number(o.konsinyasi) || 0)));
      const expectedNominal = Math.max(0, total - (Number(o.konsinyasi) || 0));
      return salesRows.some(s => {
        if (tgl && String(s.tanggal || '').trim() !== tgl) return false;
        const sKet = String(s.ket || '').trim().toLowerCase();
        const sKasir = String(s.kasir || '').trim().toLowerCase();
        const ketMatch = (oidLow && sKet === oidLow) || (mejaLow && sKet === mejaLow);
        const kasirMatch = !kasirLow || !sKasir || sKasir === kasirLow;
        const nomMatch = expectedNominal <= 0 || Math.abs((Number(s.nominal) || 0) - expectedNominal) <= 1;
        return ketMatch && kasirMatch && nomMatch;
      });
    }

    function toggleOrderPaidByKey(key) {
      const o = groupedOrdersMap[key];
      if (!o || !o.id) return;
      const oid = String(o.id).trim();
      const paid = isOrderPaid(o);
      if (paid) {
        recordedReceiptOrderIds.delete(oid);
        recordedReceiptOrderIds.delete(oid + '|' + String(o.tanggal || '').trim());
        manualPaidOrderIds.delete(oid);
      } else {
        manualPaidOrderIds.add(oid);
      }
      renderTables();
    }

    function buildPesananTable(rows) {
      groupedOrdersMap = {};
      const groups = {};
      rows.forEach(r => {
        if (!groups[r.id]) {
          groups[r.id] = {
            ...r,
            items: [],
            subtotal: 0,
            diskonPersen: Number(r.diskonPersen) || 0,
            diskonRp: Number(r.diskonRp) || 0,
            pajakPersen: Number(r.pajakPersen) || 0,
            pajakRp: Number(r.pajakRp) || 0,
            konsinyasi: Number(r.konsinyasi) || 0,
            konsinyasiDetail: r.konsinyasiDetail || '',
            totalAkhir: Number(r.totalAkhir) || 0
          };
        }
        groups[r.id].items.push(r);
        groups[r.id].subtotal += r.subtotal;
        if (r.totalAkhir > 0) groups[r.id].totalAkhir = r.totalAkhir;
        if (r.konsinyasi > 0) groups[r.id].konsinyasi = r.konsinyasi;
        if (r.konsinyasiDetail && r.konsinyasiDetail !== '[]') groups[r.id].konsinyasiDetail = r.konsinyasiDetail;
      });
      const list = Object.values(groups).reverse();
      let paidCount = 0;
      let unpaidCount = 0;
      const body = list.map((o, idx) => {
        o.total = o.totalAkhir > 0 ? o.totalAkhir : (o.subtotal + o.konsinyasi);
        const key = 'o_' + idx;
        groupedOrdersMap[key] = o;
        const paid = isOrderPaid(o);
        if (paid) paidCount++; else unpaidCount++;
        const kList = parseKonsDetail(o.konsinyasiDetail);
        const konsCell = kList.length
          ? `${kList.map(k => `${escapeHtml(k.item)} (${k.qty})`).join('<br>')}<br><b>${fmt(o.konsinyasi)}</b>`
          : (o.konsinyasi > 0 ? fmt(o.konsinyasi) : '-');
        const statusBadge = paid
          ? `<button type="button" class="struk-status paid" title="Sudah masuk Sales — klik untuk ubah tanda" onclick="toggleOrderPaidByKey('${key}')"><i class="fa-solid fa-circle-check"></i> Sudah Bayar</button>`
          : `<button type="button" class="struk-status unpaid" title="Belum masuk Sales — klik untuk tandai sudah bayar" onclick="toggleOrderPaidByKey('${key}')"><i class="fa-solid fa-clock"></i> Belum Bayar</button>`;
        return `<tr style="${paid ? '' : 'background:#fffbeb;'}">
          <td>${formatWaktuPesanan(o.tanggal, o.waktu)}</td>
          <td>${escapeHtml(o.kasir)}</td>
          <td>${escapeHtml(o.meja || '-')}</td>
          <td>${o.items.map(x => {
            const rawSat = String(x.satuan || '');
            const isT = rawSat.toUpperCase().includes('[TAMBAHAN]');
            const cleanSat = rawSat.replace(/\s*\[TAMBAHAN\]\s*/gi, '').trim();
            return `${escapeHtml(x.menu)} (${x.qty}${cleanSat ? ' ' + escapeHtml(cleanSat) : ''})${isT ? '<span class="badge-tambahan">Tambahan</span>' : ''}`;
          }).join('<br>')}</td>
          <td class="right">${o.diskonPersen > 0 ? o.diskonPersen + '% (-' + fmt(o.diskonRp) + ')' : '-'}</td>
          <td class="right">${o.pajakPersen > 0 ? o.pajakPersen + '% (+' + fmt(o.pajakRp) + ')' : '-'}</td>
          <td class="right">${konsCell}</td>
          <td class="num right">Rp ${fmt(o.total)}</td>
          <td>${escapeHtml(o.metode)}</td>
          <td class="center">${statusBadge}</td>
          <td class="center"><button type="button" class="icon-btn receipt" title="Cetak struk" onclick="showSavedReceiptByKey('${key}')"><i class="fa-solid fa-receipt"></i></button></td>
          <td class="center">
            <button type="button" class="icon-btn edit" title="Edit pesanan" onclick="editOrderByKey('${key}')"><i class="fa-solid fa-pen"></i></button>
            ${canManageSales() ? `<button type="button" class="icon-btn del" title="Hapus pesanan" onclick="removeOrderByKey('${key}')"><i class="fa-solid fa-trash"></i></button>` : ''}
          </td>
        </tr>`;
      }).join('');
      return `<div class="table-card"><div class="table-head"><span>Pesanan Menu</span><div style="display:flex;gap:6px;flex-wrap:wrap;"><label class="struk-status" style="background:var(--surface-soft);border-color:var(--border);color:var(--text-dark);cursor:pointer;"><input type="checkbox" ${autoPrintEnabled ? 'checked' : ''} onchange="toggleAutoPrintKasir(this.checked)" style="width:auto;margin:0 4px 0 0;accent-color:var(--accent);" />Auto Print</label><span class="struk-status paid">Sudah Bayar: ${paidCount}</span><span class="struk-status unpaid">Belum Bayar: ${unpaidCount}</span></div></div><div class="table-wrap"><table><thead><tr><th>Waktu</th><th>Kasir</th><th>Meja</th><th>Pesanan</th><th class="right">Diskon</th><th class="right">Pajak</th><th class="right">Konsinyasi</th><th class="right">Total</th><th>Bayar</th><th class="center">Status Struk</th><th class="center">Struk</th><th class="center">Aksi</th></tr></thead><tbody>${body || '<tr><td colspan="12" class="empty">Belum ada pesanan menu.</td></tr>'}</tbody></table></div></div>`;
    }

    function renderMenuDropdownOptions(keyword) {
      const box = document.getElementById('menuDropdownList');
      if (!box) return;
      const menuList = (state.data && state.data.master && state.data.master.menu) ? state.data.master.menu : [];
      const q = String(keyword || '').trim().toUpperCase();
      const filtered = q
        ? menuList.filter(m => String(m.nama || '').toUpperCase().includes(q))
        : menuList;
      if (!filtered.length) {
        box.innerHTML = '<div class="menu-dropdown-empty">Menu tidak ditemukan</div>';
        return;
      }
      box.innerHTML = filtered.map(m => {
        const idx = menuList.indexOf(m);
        return `<div class="menu-dropdown-item" onmousedown="selectMenuFromDropdown(event, ${idx})" onclick="selectMenuFromDropdown(event, ${idx})">${escapeHtml(m.nama)}</div>`;
      }).join('');
    }

    function openMenuDropdown() {
      const box = document.getElementById('menuDropdownList');
      const input = document.getElementById('fMenuPilihan');
      if (!box || !input) return;
      renderMenuDropdownOptions(input.value);
      box.classList.add('open');
    }

    function closeMenuDropdown() {
      const box = document.getElementById('menuDropdownList');
      if (box) box.classList.remove('open');
    }

    function toggleMenuDropdown() {
      const box = document.getElementById('menuDropdownList');
      const input = document.getElementById('fMenuPilihan');
      if (!box || !input) return;
      if (box.classList.contains('open')) {
        box.classList.remove('open');
      } else {
        renderMenuDropdownOptions('');
        box.classList.add('open');
        input.focus();
      }
    }

    function filterMenuDropdown() {
      const input = document.getElementById('fMenuPilihan');
      const box = document.getElementById('menuDropdownList');
      if (!input || !box) return;
      renderMenuDropdownOptions(input.value);
      box.classList.add('open');
    }

    function selectMenuFromDropdown(ev, idx) {
      if (ev) { ev.preventDefault(); ev.stopPropagation(); }
      const menuList = (state.data && state.data.master && state.data.master.menu) ? state.data.master.menu : [];
      const item = menuList[idx];
      const input = document.getElementById('fMenuPilihan');
      if (item && input) {
        input.value = item.nama;
      }
      closeMenuDropdown();
    }

    document.addEventListener('click', function(ev) {
      const combo = document.getElementById('menuCombo');
      if (combo && !combo.contains(ev.target)) {
        closeMenuDropdown();
      }
    });

    function addMenuToCart() {
      const now = Date.now();
      if (now - lastMenuTapAt < 350) return;
      lastMenuTapAt = now;
      if (state.saving) return;
      const inputMenu = document.getElementById('fMenuPilihan');
      const namaInput = String(inputMenu.value || '').trim().toUpperCase();
      const menuList = (state.data && state.data.master && state.data.master.menu) ? state.data.master.menu : [];
      const item = menuList.find(m => String(m.nama || '').trim().toUpperCase() === namaInput);
      const qty = Number(document.getElementById('fMenuQty').value || 0);
      if (!item || qty <= 0) { alert('Pilih menu dari daftar dan masukkan jumlah yang benar.'); return; }
      const found = menuCart.find(x => x.nama === item.nama);
      if (found) found.qty += qty; else menuCart.push({ nama: item.nama, harga: item.harga, qty, satuan: item.satuan });
      inputMenu.value = '';
      closeMenuDropdown();
      document.getElementById('fMenuQty').value = '';
      renderMenuCart();
    }
    function removeMenuCart(i) { menuCart.splice(i, 1); renderMenuCart(); }

    function updateKonsMenuLabel() {
      const sel = document.getElementById('fKonsItemMenu');
      const label = document.getElementById('labelKonsQtyMenu');
      const input = document.getElementById('fKonsQtyMenu');
      if (!sel || !label || !input) return;
      const item = String(sel.value || '').trim().toUpperCase();
      if (NOMINAL_ITEMS.includes(item)) {
        label.textContent = 'Nominal (Rp)';
        input.step = '1';
        input.inputMode = 'numeric';
      } else {
        label.textContent = 'Qty';
        input.step = 'any';
        input.inputMode = 'decimal';
      }
    }

    function addKonsToCart() {
      const now = Date.now();
      if (now - lastKonsTapAt < 350) return;
      lastKonsTapAt = now;
      if (state.saving) return;
      const itemName = String(document.getElementById('fKonsItemMenu').value || '').trim();
      const rawQty = Number(document.getElementById('fKonsQtyMenu').value || 0);
      if (!itemName || rawQty <= 0) {
        alert('Pilih item konsinyasi dan masukkan jumlah/nominal yang benar.');
        return;
      }
      const itemUpper = itemName.toUpperCase();
      const priceMap = (state.data && state.data.master && state.data.master.priceMap) ? state.data.master.priceMap : {};
      if (NOMINAL_ITEMS.includes(itemUpper)) {
        konsCart.push({ item: itemName, qty: 1, harga: rawQty, total: rawQty });
      } else {
        const harga = Number(priceMap[itemUpper] || 0);
        const total = harga > 0 ? rawQty * harga : rawQty;
        const found = konsCart.find(x => x.item.toUpperCase() === itemUpper);
        if (found) {
          found.qty += rawQty;
          found.total = found.harga > 0 ? found.qty * found.harga : found.qty;
        } else {
          konsCart.push({ item: itemName, qty: rawQty, harga, total });
        }
      }
      document.getElementById('fKonsQtyMenu').value = '';
      renderKonsCart();
      renderMenuCart();
    }

    function removeKonsCart(i) {
      konsCart.splice(i, 1);
      renderKonsCart();
      renderMenuCart();
    }

    function renderKonsCart() {
      const box = document.getElementById('konsCart');
      if (!box) return;
      box.innerHTML = konsCart.length
        ? `<table><thead><tr><th>Konsinyasi</th><th>Qty</th><th>Harga</th><th>Subtotal</th><th></th></tr></thead><tbody>${konsCart.map((x, i) => `<tr><td>${escapeHtml(x.item)}</td><td>${x.qty}</td><td>${fmt(x.harga)}</td><td>${fmt(x.total)}</td><td><button type="button" class="icon-btn del" onclick="removeKonsCart(${i})">✕</button></td></tr>`).join('')}</tbody></table>`
        : '';
    }

    function getMenuTotals() {
      const subtotal = menuCart.reduce((a, x) => a + x.harga * x.qty, 0);
      const diskonPersen = Math.max(0, Math.min(100, Number(document.getElementById('fDiskonPersen').value || 0)));
      const diskonRp = Math.round(subtotal * (diskonPersen / 100));
      const dpp = Math.max(0, subtotal - diskonRp);
      const pajakPersen = Math.max(0, Math.min(100, Number(document.getElementById('fPajakPersen').value || 0)));
      const pajakRp = Math.round(dpp * (pajakPersen / 100));
      const konsinyasi = konsCart.reduce((a, x) => a + (Number(x.total) || 0), 0);
      const total = dpp + pajakRp + konsinyasi;
      return { subtotal, diskonPersen, diskonRp, pajakPersen, pajakRp, konsinyasi, total };
    }

    let modalPesananCategory = 'Gurame';
    let modalPesananSearch = '';

    function renderModalPesananCategories() {
      const wrap = document.getElementById('mPesananCatTabs');
      if (!wrap) return;
      wrap.innerHTML = WAITRESS_CATEGORIES.map(cat => `
        <button type="button" class="w-cat-btn ${modalPesananCategory === cat ? 'active' : ''}" onclick="selectModalPesananCategory('${escapeHtml(cat)}')">
          ${escapeHtml(cat)}
        </button>`).join('');
    }

    function selectModalPesananCategory(cat) {
      modalPesananCategory = cat;
      renderModalPesananCategories();
      renderModalPesananMenuGrid();
    }

    function hapusPencarianPesanan() {
      const inp = document.getElementById('mPesananSearch');
      if (inp) { inp.value = ''; inp.focus(); }
      onModalPesananSearch('');
    }

    function onModalPesananSearch(val) {
      modalPesananSearch = val || '';
      renderModalPesananMenuGrid();
    }


    const fishGroupExpanded = {};

    const FISH_SUBCATEGORIES = {
      Gurame: [
        'GURAME SUP',
        'GURAME BAKAR ASAP',
        'GURAME ASAM MANIS',
        'GURAME COBEK KOLOYONG',
        'GURAME COBEK SUNDA',
        'GURAME GORENG KERING',
        'GURAME GORENG KIPAS',
        'GURAME SAUS PADANG',
        'GURAME PESMOL',
        'GURAME ACAR KUNING',
        'GURAME SAUS SANGKURIANG'
      ],
      Nila: [
        'NILA SUP',
        'NILA BAKAR ASAP',
        'NILA ASAM MANIS',
        'NILA COBEK KOLOYONG',
        'NILA COBEK SUNDA',
        'NILA GORENG',
        'NILA GORENG KIPAS',
        'NILA SAUS PADANG',
        'NILA PESMOL',
        'NILA ACAR KUNING',
        'NILA SAUS SANGKURIANG'
      ],
      'Cumi & Udang': [
        'Cumi',
        'Udang'
      ],
      'Nasi & Lainnya': [
        'Nasi',
        'Sayuran & Lainnya'
      ]
    };

    function extractFishSubCategory(nama, baseCat) {
      let clean = String(nama || '').trim().toUpperCase();
      clean = clean.replace(/\b\d+(?:[.,]\d+)?\s*(?:ONS|KG|GR|GRAM|PORSI|EKOR)\b/gi, ' ').replace(/\s+/g, ' ').trim();
      if (baseCat === 'Cumi & Udang') {
        if (clean.includes('UDANG') && !clean.includes('CUMI')) return 'Udang';
        if (clean.includes('CUMI')) return 'Cumi';
        return 'Cumi';
      }
      if (baseCat === 'Nasi & Lainnya') {
        if (clean.includes('SAMBAL') || clean.includes('SAMBEL')) return 'Sayuran & Lainnya';
        if (/(?:^|\b)NASI\s+(?:TIMBEL|GORENG|LIWET|PUTIH|ULAM|BAKAR|KUNING|MERAH|UJUNG)/.test(clean) || clean.includes('TIMBEL KOMPLIT')) {
          return 'Nasi';
        }
        const isSayur = /\b(SAYUR|SAYURAN|TUMIS|CAH|CAPCAY|KANGKUNG|GENJER|BAYAM|TAUGE|TOGE|BUNCIS|KACANG|LABU|TERONG|PARE|DAUN SINGKONG|PEPES|SAMBEL|LALAP|TAHU|TEMPE|IKAN ASIN|JENGKOL|KAREDOK|LOTEK|PAKCOY|PENCOK|LEUNCA|TELOR|TELUR|MATA SAPI|DADAR|REBUS)\b/.test(clean);
        if (isSayur) return 'Sayuran & Lainnya';
        return 'Nasi';
      }
      if (clean.startsWith('GRAME ')) clean = 'GURAME ' + clean.slice(6);
      const list = FISH_SUBCATEGORIES[baseCat] || [];
      const exact = list.find(sub => clean === sub || clean.startsWith(sub + ' '));
      if (exact) return exact;
      if (baseCat === 'Gurame' && clean.includes('GORENG') && !clean.includes('KERING') && !clean.includes('KIPAS')) {
        return 'GURAME GORENG KERING';
      }
      if (baseCat === 'Nila' && clean.includes('GORENG') && !clean.includes('KIPAS')) {
        return 'NILA GORENG';
      }
      const partial = list.find(sub => clean.includes(sub.replace(/^(GURAME|NILA)\s+/, '')));
      return partial || clean || (baseCat.toUpperCase() + ' LAINNYA');
    }

    function toggleFishGroup(scope, key) {
      const k = scope + '::' + key;
      fishGroupExpanded[k] = !fishGroupExpanded[k];
      if (scope === 'modal') renderModalPesananMenuGrid();
      else {
        const wrap = document.getElementById('waitressMenuGridWrap');
        if (wrap) wrap.innerHTML = buildWaitressMenuGridHtml();
      }
    }

    function renderGroupedFishGrid(items, scope, onClickFnName) {
      const baseCat = items[0] ? items[0].cat : 'Gurame';
      const orderedSubs = FISH_SUBCATEGORIES[baseCat] || [];
      const groups = new Map();
      orderedSubs.forEach(sub => groups.set(sub, []));
      items.forEach(({ m, idx, cat }) => {
        const sub = extractFishSubCategory(m.nama, cat);
        if (!groups.has(sub)) groups.set(sub, []);
        groups.get(sub).push({ m, idx });
      });
      const entries = Array.from(groups.entries()).filter(([, arr]) => arr.length > 0);
      return entries.map(([sub, arr]) => {
        const k = scope + '::' + sub;
        const isOpen = Boolean(fishGroupExpanded[k]);
        const safeSub = escapeHtml(sub).replace(/'/g, '&#39;');
        const cards = arr.map(({ m, idx }) => `
          <button type="button" class="w-menu-card" onclick="${onClickFnName}(${idx})">
            <div class="w-menu-name">${escapeHtml(m.nama)}</div>
            <div class="w-menu-price">Rp ${fmt(m.harga)}</div>
          </button>`).join('');
        return `
          <div class="fish-group-card">
            <div class="fish-group-head" onclick="toggleFishGroup('${scope}', '${safeSub}')">
              <div class="fish-group-title">
                <span>${escapeHtml(sub)}</span>
              </div>
              <button type="button" class="fish-hide-btn" aria-label="Buka atau tutup ${safeSub}" onclick="event.stopPropagation(); toggleFishGroup('${scope}', '${safeSub}')">
                <i class="fa-solid ${isOpen ? 'fa-chevron-up' : 'fa-chevron-down'}"></i>
              </button>
            </div>
            <div class="fish-group-body ${isOpen ? '' : 'collapsed'}">
              <div class="waitress-menu-grid">${cards}</div>
            </div>
          </div>`;
      }).join('');
    }

    function renderModalPesananMenuGrid() {
      const wrap = document.getElementById('mPesananMenuGrid');
      if (!wrap) return;
      const menuList = (state.data && state.data.master && state.data.master.menu) ? state.data.master.menu : [];
      const q = String(modalPesananSearch || '').trim().toUpperCase();
      const filtered = menuList
        .map((m, idx) => ({ m, idx, cat: detectWaitressCategory(m.nama) }))
        .filter(({ m, cat }) => {
          if (q) return String(m.nama || '').toUpperCase().includes(q);
          return cat === modalPesananCategory;
        });
      if (!filtered.length) {
        wrap.innerHTML = '<div class="empty" style="padding:18px 8px;">Menu tidak ditemukan di kategori ini.</div>';
        return;
      }
      if (!q && (modalPesananCategory === 'Gurame' || modalPesananCategory === 'Nila' || modalPesananCategory === 'Cumi & Udang' || modalPesananCategory === 'Nasi & Lainnya')) {
        wrap.innerHTML = renderGroupedFishGrid(filtered, 'modal', 'addMenuCardToCart');
        return;
      }
      wrap.innerHTML = `<div class="waitress-menu-grid">${filtered.map(({ m, idx }) => `
        <button type="button" class="w-menu-card" onclick="addMenuCardToCart(${idx})">
          <div class="w-menu-name">${escapeHtml(m.nama)}</div>
          <div class="w-menu-price">Rp ${fmt(m.harga)}</div>
        </button>`).join('')}</div>`;
    }

    function setModeTambahan(aktif) {
      modeTambahan = Boolean(aktif);
      const btn = document.getElementById('btnModeTambahan');
      if (!btn) return;
      btn.setAttribute('aria-pressed', String(modeTambahan));
      btn.style.background = modeTambahan ? '#ea580c' : '';
      btn.style.borderColor = modeTambahan ? '#ea580c' : '';
      btn.style.color = modeTambahan ? '#fff' : '';
    }

    function toggleMenuCartTambahan(i) {
      if (!menuCart[i]) return;
      menuCart[i].tambahan = !menuCart[i].tambahan;
      renderMenuCart();
    }

    // Tanda visual saat kartu menu ditekan: kartu berkedip dan muncul "+1"
    document.addEventListener('click', e => {
      const card = e.target.closest && e.target.closest('.w-menu-card');
      if (!card) return;
      card.classList.remove('dipilih');
      void card.offsetWidth; // ulangi animasi kalau ditekan berkali-kali
      card.classList.add('dipilih');
      const r = card.getBoundingClientRect();
      const tanda = document.createElement('span');
      tanda.className = 'plus-satu';
      tanda.textContent = '+1';
      tanda.style.left = (r.left + r.width / 2) + 'px';
      tanda.style.top = (r.top + r.height / 2) + 'px';
      document.body.appendChild(tanda);
      setTimeout(() => tanda.remove(), 700);
    }, true);

    function addMenuCardToCart(idx) {
      const menuList = (state.data && state.data.master && state.data.master.menu) ? state.data.master.menu : [];
      const item = menuList[idx];
      if (!item) return;
      const found = menuCart.find(x => x.nama === item.nama && Boolean(x.tambahan) === modeTambahan);
      if (found) found.qty += 1;
      else menuCart.push({ nama: item.nama, harga: Number(item.harga) || 0, qty: 1, satuan: (item.satuan || '').replace(/\s*\[TAMBAHAN\]\s*/gi, '').trim() + (item.tambahan ? ' [TAMBAHAN]' : ''), tambahan: modeTambahan });
      renderMenuCart();
    }

    function changeMenuCartQty(i, delta) {
      if (!menuCart[i]) return;
      menuCart[i].qty += delta;
      if (menuCart[i].qty <= 0) menuCart.splice(i, 1);
      renderMenuCart();
    }

    function renderMenuCart() {
      const t = getMenuTotals();
      document.getElementById('menuSubtotal').textContent = 'Rp ' + fmt(t.subtotal);
      document.getElementById('menuDiskonRp').textContent = '- Rp ' + fmt(t.diskonRp);
      document.getElementById('menuPajakRp').textContent = 'Rp ' + fmt(t.pajakRp);
      document.getElementById('rowMenuDiskon').style.display = t.diskonRp > 0 ? '' : 'none';
      document.getElementById('rowMenuPajak').style.display = t.pajakRp > 0 ? '' : 'none';
      document.getElementById('menuKonsinyasiRp').textContent = 'Rp ' + fmt(t.konsinyasi);
      document.getElementById('menuCartTotal').textContent = fmt(t.total);
      document.getElementById('menuCart').innerHTML = menuCart.length
        ? menuCart.map((x, i) => `
          <div class="w-cart-item">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:700;color:var(--text-dark);">${escapeHtml(x.nama)}${x.tambahan ? '<span class="badge-tambahan">Tambahan</span>' : ''}</div>
              <div style="font-size:12px;color:var(--muted);display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span>Rp ${fmt(x.harga)} × ${x.qty} = <b>Rp ${fmt(x.harga * x.qty)}</b></span>
              </div>
            </div>
            <div class="w-qty-ctrl">
              <button type="button" class="w-qty-btn" onclick="changeMenuCartQty(${i}, -1)">-</button>
              <span style="min-width:20px;text-align:center;font-weight:700;">${x.qty}</span>
              <button type="button" class="w-qty-btn" onclick="changeMenuCartQty(${i}, 1)">+</button>
              <button type="button" class="w-qty-btn" title="Hapus item" onclick="removeMenuCart(${i})" style="color:var(--red);border-color:#fecaca;"><i class="fa-solid fa-trash"></i></button>
            </div>
          </div>`).join('')
        : '<div class="empty" style="padding:12px 8px;">Belum ada menu dipilih. Ketuk kartu menu di samping.</div>';
    }

    function showReceipt(data) {
      lastReceiptData = data;
      const subtotal = data.items.reduce((a, x) => a + (Number(x.harga) * Number(x.qty)), 0);
      const diskonPersen = Number(data.diskonPersen) || 0;
      const diskonRp = data.diskonRp !== undefined ? Number(data.diskonRp) : Math.round(subtotal * (diskonPersen / 100));
      const dpp = Math.max(0, subtotal - diskonRp);
      const pajakPersen = Number(data.pajakPersen) || 0;
      const pajakRp = data.pajakRp !== undefined ? Number(data.pajakRp) : Math.round(dpp * (pajakPersen / 100));
      const totalSebelumKons = dpp + pajakRp;
      const konsItems = getReceiptKonsItems(data);
      const konsinyasi = getReceiptKonsTotal(data, konsItems);
      const total = data.totalAkhir > 0 ? Number(data.totalAkhir) : (totalSebelumKons + konsinyasi);

      const konsHtml = konsItems.length
        ? `<div style="margin-top:4px;font-weight:normal">+</div>${konsItems.map(k => `<div style="display:flex;justify-content:space-between;gap:8px;font-weight:normal"><span>${escapeHtml(k.item)} (${k.qty} x ${fmt(k.harga)})</span><span>${fmt(k.total)}</span></div>`).join('')}`
        : (konsinyasi > 0 ? `<div style="display:flex;justify-content:space-between;font-weight:normal"><span>+</span><span>${fmt(konsinyasi)}</span></div>` : '');

      const receiptEl = document.getElementById('receiptContent');
      receiptEl.innerHTML = `
        <div id="printReceiptArea" style="font-family:monospace;color:#111">

          <h2 style="text-align:center;margin:0 0 2px;font-size:14px;font-weight:700;letter-spacing:0.02em">${escapeHtml((state.settings.resto_name || 'Sangkuriang Resto').toUpperCase())}</h2>
          <p class="receipt-meta" style="text-align:center;margin:4px 0 6px;font-size:12.5px;line-height:1.5;font-weight:normal">${escapeHtml(state.settings.alamat || '')}${state.settings.alamat && state.settings.telp ? '<br>' : ''}${escapeHtml(state.settings.telp || '')}</p>
          <hr>
          <p style="margin:6px 0;font-size:13.5px;line-height:1.4">Tanggal: ${escapeHtml(data.tanggal)}<br>Kasir: ${escapeHtml(data.kasir)}<br>Meja: ${escapeHtml(data.meja || '-')}</p><hr>
          <div class="receipt-body" style="font-size:13.5px;font-weight:normal;line-height:1.4">
            ${(() => {
              const isTambahanItem = (x) => {
                if (Boolean(x.tambahan)) return true;
                return String(x.satuan || '').toUpperCase().includes('[TAMBAHAN]');
              };
              const awalItems = data.items.filter(x => !isTambahanItem(x));
              const tambahanItems = data.items.filter(x => isTambahanItem(x));
              const renderRow = (x) => `<div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:6px"><span class="receipt-item-name" style="font-weight:normal">${escapeHtml(x.nama)}<br>${x.qty} x ${fmt(x.harga)}</span><span style="font-weight:normal">${fmt(x.qty*x.harga)}</span></div>`;
              let out = awalItems.map(renderRow).join('');
              if (tambahanItems.length) {
                out += `<div style="border-top:1px dashed #000;margin:6px 0 4px;padding-top:4px;font-weight:normal">Tambahan</div>`;
                out += tambahanItems.map(renderRow).join('');
              }
              return out;
            })()}
            <hr>
            <div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>${fmt(subtotal)}</span></div>
            ${diskonRp > 0 ? `<div style="display:flex;justify-content:space-between"><span>Diskon (${diskonPersen}%)</span><span>-${fmt(diskonRp)}</span></div>` : ''}
            ${pajakRp > 0 ? `<div style="display:flex;justify-content:space-between"><span>Pajak (${pajakPersen}%)</span><span>${fmt(pajakRp)}</span></div>` : ''}
            <div style="display:flex;justify-content:space-between;font-weight:700;margin-top:3px"><span>Total</span><span>${fmt(totalSebelumKons)}</span></div>
            ${konsHtml}
            <p class="receipt-grand-total" style="text-align:right;font-size:12px;font-weight:800;margin:8px 0 4px"><b>Grand Total Rp ${fmt(total)}</b></p>
            <p style="text-align:center;margin:18px 0 2px;font-size:13px">Terima kasih</p>
          </div>
        </div>`;

      populateReceiptPaymentBox(data, total);
      const bg = document.getElementById('receiptBg');
      bg.classList.add('open');
      bg.scrollTop = 0;
    }

    function showSavedReceipt(o) {
      showReceipt({
        id: o.id || '',
        tanggal: o.tanggal,
        kasir: o.kasir,
        meja: o.meja,
        metode: o.metode,
        diskonPersen: o.diskonPersen || 0,
        diskonRp: o.diskonRp || 0,
        pajakPersen: o.pajakPersen || 0,
        pajakRp: o.pajakRp || 0,
        konsinyasi: o.konsinyasi || 0,
        konsinyasiDetail: o.konsinyasiDetail || o.konsinyasi_detail || '',
        konsinyasiItems: getReceiptKonsItems({ konsinyasiItems: o.konsinyasiItems, konsinyasiDetail: o.konsinyasiDetail || o.konsinyasi_detail }),
        totalAkhir: o.totalAkhir || 0,
        items: o.items.map(x => ({ nama: x.menu, qty: x.qty, harga: x.harga, satuan: x.satuan || '', tambahan: String(x.satuan || '').toUpperCase().includes('[TAMBAHAN]') }))
      });
    }

    let lastReceiptData = null;

    function buildThermerPayload(data) {
      const subtotal = data.items.reduce((a, x) => a + (Number(x.harga) * Number(x.qty)), 0);
      const diskonPersen = Number(data.diskonPersen) || 0;
      const diskonRp = data.diskonRp !== undefined ? Number(data.diskonRp) : Math.round(subtotal * (diskonPersen / 100));
      const dpp = Math.max(0, subtotal - diskonRp);
      const pajakPersen = Number(data.pajakPersen) || 0;
      const pajakRp = data.pajakRp !== undefined ? Number(data.pajakRp) : Math.round(dpp * (pajakPersen / 100));
      const totalSebelumKons = dpp + pajakRp;
      const konsItems = getReceiptKonsItems(data);
      const konsinyasi = getReceiptKonsTotal(data, konsItems);
      const total = data.totalAkhir > 0 ? Number(data.totalAkhir) : (totalSebelumKons + konsinyasi);

      const restoName = (state.settings && state.settings.resto_name) ? state.settings.resto_name : 'Sangkuriang Resto';
      const alamat = (state.settings && state.settings.alamat) ? state.settings.alamat : '';
      const telp = (state.settings && state.settings.telp) ? state.settings.telp : '';

      const lines = [];
      lines.push('[C]<b>' + restoName.toUpperCase() + '</b>');
      if (alamat) lines.push('[C]' + alamat);
      if (telp) lines.push('[C]' + telp);

      lines.push('[L]Tanggal: ' + (data.tanggal || '-'));
      lines.push('[L]Kasir  : ' + (data.kasir || '-'));
      lines.push('[L]Meja   : ' + (data.meja || '-'));


      data.items.forEach(x => {
        const sub = Number(x.qty) * Number(x.harga);
        lines.push('[L]' + x.nama);
        lines.push('[L]' + x.qty + ' x ' + fmt(x.harga) + '[R]' + fmt(sub));
      });


      lines.push('[L]Subtotal[R]' + fmt(subtotal));
      if (diskonRp > 0) lines.push('[L]Diskon (' + diskonPersen + '%)[R]-' + fmt(diskonRp));
      if (pajakRp > 0) lines.push('[L]Pajak (' + pajakPersen + '%)[R]' + fmt(pajakRp));
      lines.push('[L]<b>Total</b>[R]<b>' + fmt(totalSebelumKons) + '</b>');

      if (konsItems.length) {
        lines.push('[L]+');
        konsItems.forEach(k => {
          lines.push('[L]' + k.item + ' (' + k.qty + ')[R]' + fmt(k.total));
        });
      } else if (konsinyasi > 0) {
        lines.push('[L]+[R]' + fmt(konsinyasi));
      }

      lines.push('[R]<b>Grand Total Rp ' + fmt(total) + '</b>');
      lines.push('[L] ');
      lines.push('[C]Terima kasih');
      lines.push('[L]\n');
      return lines.join('\n');
    }

    const BLUETOOTH_PRINT_ENDPOINT = 'https://sangkuriangresto.afriandibrian.workers.dev/receipt';

    function buildBluetoothPrintJson(data) {
      applyReceiptEditorConfig();
      const subtotal = data.items.reduce((a, x) => a + (Number(x.harga) * Number(x.qty)), 0);
      const diskonPersen = Number(data.diskonPersen) || 0;
      const diskonRp = data.diskonRp !== undefined ? Number(data.diskonRp) : Math.round(subtotal * (diskonPersen / 100));
      const dpp = Math.max(0, subtotal - diskonRp);
      const pajakPersen = Number(data.pajakPersen) || 0;
      const pajakRp = data.pajakRp !== undefined ? Number(data.pajakRp) : Math.round(dpp * (pajakPersen / 100));
      const totalSebelumKons = dpp + pajakRp;
      const konsItems = getReceiptKonsItems(data);
      const konsinyasi = getReceiptKonsTotal(data, konsItems);
      const total = data.totalAkhir > 0 ? Number(data.totalAkhir) : (totalSebelumKons + konsinyasi);

      const restoName = (state.settings && state.settings.resto_name) ? state.settings.resto_name : 'Sangkuriang Resto';
      const alamat = (state.settings && state.settings.alamat) ? state.settings.alamat : '';
      const telp = (state.settings && state.settings.telp) ? state.settings.telp : '';

      const entries = {};
      let idx = 0;
      const pushEntry = (obj) => {
        entries[String(idx++)] = obj;
      };
      const pushText = (content, bold = 0, align = 0, format = 0) => {
        const text = (content === '' || content === null || content === undefined) ? ' ' : String(content);
        pushEntry({
          type: 0,
          content: text,
          bold: bold ? 1 : 0,
          align: Number(align) || 0,
          format: Number(format) || 0
        });
      };

      pushText(restoName.toUpperCase(), 1, 1, 2);
      if (alamat) pushText(alamat, 0, 1, 4);
      if (telp) pushText(telp, 0, 1, 4);
      pushText(' ', 0, 0, 0);
      pushText('Tanggal: ' + (data.tanggal || '-') + '<br />Kasir: ' + (data.kasir || '-') + '<br />Meja: ' + (data.meja || '-'), 0, 0, 0);
      pushText(' ', 0, 0, 0);

      data.items.forEach(x => {
        const sub = Number(x.qty) * Number(x.harga);
        pushText(x.nama + '<br />' + x.qty + ' x ' + fmt(x.harga) + ' = ' + fmt(sub), 0, 0, 0);
      });

      pushText(' ', 0, 0, 0);
      pushText('Subtotal: ' + fmt(subtotal), 0, 2, 0);
      if (diskonRp > 0) pushText('Diskon (' + diskonPersen + '%): -' + fmt(diskonRp), 0, 2, 0);
      if (pajakRp > 0) pushText('Pajak (' + pajakPersen + '%): ' + fmt(pajakRp), 0, 2, 0);
      pushText('Total: ' + fmt(totalSebelumKons), 1, 2, 0);

      if (konsItems.length) {
        konsItems.forEach(k => {
          pushText('+ ' + k.item + ' (' + k.qty + '): ' + fmt(k.total), 0, 0, 0);
        });
      } else if (konsinyasi > 0) {
        pushText('+ Konsinyasi: ' + fmt(konsinyasi), 0, 2, 0);
      }

      const receiptCfg = getReceiptEditorConfig();
      const grandFormat = Number(receiptCfg.grand) >= 13 ? 3 : (Number(receiptCfg.grand) <= 11 ? 1 : 2);
      pushText('Grand Total Rp ' + fmt(total), 1, 2, 0);
      pushText(' ', 0, 1, 0);
      pushText('Terima kasih', 0, 1, 0);
      pushText(' ', 0, 0, 0);
      return entries;
    }

    function printThermerReceipt() {
      if (!lastReceiptData) return;
      const jsonObj = buildBluetoothPrintJson(lastReceiptData);
      const jsonPayload = JSON.stringify(jsonObj);
      const baseEndpoint = (BLUETOOTH_PRINT_ENDPOINT || (window.location.origin + '/receipt')).replace(/\?+$/, '');
      const sep = baseEndpoint.includes('?') ? '&' : '?';
      const responseUrl = baseEndpoint + sep + 'data=' + encodeURIComponent(jsonPayload);
      window.location.href = 'my.bluetoothprint.scheme://' + responseUrl;
    }

    let btDeviceCache = null;
    let btCharacteristicCache = null;
    let btConnectPromise = null;
    let btKeepAliveTimer = null;

    function encodeEscPosText(text) {
      const clean = String(text || '')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[^\x20-\x7E\n]/g, ' ');
      return new TextEncoder().encode(clean);
    }

    function padEscPosLine(left, right, width = 32) {
      const l = String(left || '');
      const r = String(right || '');
      if (!r) return l.slice(0, width);
      const space = Math.max(1, width - l.length - r.length);
      return (l.slice(0, Math.max(0, width - r.length - 1)) + ' '.repeat(space) + r).slice(0, width);
    }

    function buildRasterLogoEscPosBytes(dataUrl, widthChars = 32) {
      if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return null;
      try {
        const img = document.createElement('img');
        // Note: synchronous rasterization is only possible if already decoded; skip safely if not complete
        if (!img.complete) return null;
      } catch (e) {}
      return null;
    }

    async function buildRasterLogoFromDataUrl(dataUrl, maxWidthPx = 160) {
      if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return null;
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          try {
            const ratio = Math.min(1, maxWidthPx / (img.width || maxWidthPx));
            const w = Math.max(8, Math.round((img.width || maxWidthPx) * ratio));
            const h = Math.max(8, Math.round((img.height || maxWidthPx) * ratio));
            const bytesPerRow = Math.ceil(w / 8);
            const canvas = document.createElement('canvas');
            canvas.width = bytesPerRow * 8;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, w, h);
            const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
            const raster = new Uint8Array(bytesPerRow * h);
            for (let y = 0; y < h; y++) {
              for (let xByte = 0; xByte < bytesPerRow; xByte++) {
                let byteVal = 0;
                for (let bit = 0; bit < 8; bit++) {
                  const x = xByte * 8 + bit;
                  const idx = (y * canvas.width + x) * 4;
                  const r = rgba[idx], g = rgba[idx + 1], b = rgba[idx + 2], a = rgba[idx + 3];
                  const lum = a < 128 ? 255 : (0.299 * r + 0.587 * g + 0.114 * b);
                  if (lum < 150) byteVal |= (1 << (7 - bit));
                }
                raster[y * bytesPerRow + xByte] = byteVal;
              }
            }
            const header = new Uint8Array([
              0x1B, 0x61, 0x01,
              0x1D, 0x76, 0x30, 0x00,
              bytesPerRow & 0xFF, (bytesPerRow >> 8) & 0xFF,
              h & 0xFF, (h >> 8) & 0xFF
            ]);
            const out = new Uint8Array(header.length + raster.length + 1);
            out.set(header, 0);
            out.set(raster, header.length);
            out[out.length - 1] = 0x0A;
            resolve(out);
          } catch (e) {
            resolve(null);
          }
        };
        img.onerror = () => resolve(null);
        img.src = dataUrl;
      });
    }

    // Huruf printer hanya bisa kelipatan penuh, jadi Grand Total dicetak sebagai gambar (GS v 0)
    const UKURAN_GRAND_TOTAL = 28; // tinggi huruf dalam dot; huruf biasa = 24

    function buatGrandTotalRaster(teks, lebarDot) {
      const canvas = document.createElement('canvas');
      canvas.width = lebarDot;
      canvas.height = UKURAN_GRAND_TOTAL + 10;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#000000';
      ctx.font = 'bold ' + UKURAN_GRAND_TOTAL + 'px monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(teks, lebarDot - 2, canvas.height / 2, lebarDot - 4);

      const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const perBaris = lebarDot / 8;
      const out = new Uint8Array(8 + perBaris * canvas.height);
      out.set([0x1D, 0x76, 0x30, 0x00, perBaris & 0xFF, perBaris >> 8, canvas.height & 0xFF, canvas.height >> 8]);
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < lebarDot; x++) {
          if (rgba[(y * lebarDot + x) * 4] < 160) out[8 + y * perBaris + (x >> 3)] |= 0x80 >> (x & 7);
        }
      }
      return out;
    }

    async function buildEscPosReceiptBytes(data) {
      const subtotal = data.items.reduce((a, x) => a + (Number(x.harga) * Number(x.qty)), 0);
      const diskonPersen = Number(data.diskonPersen) || 0;
      const diskonRp = data.diskonRp !== undefined ? Number(data.diskonRp) : Math.round(subtotal * (diskonPersen / 100));
      const dpp = Math.max(0, subtotal - diskonRp);
      const pajakPersen = Number(data.pajakPersen) || 0;
      const pajakRp = data.pajakRp !== undefined ? Number(data.pajakRp) : Math.round(dpp * (pajakPersen / 100));
      const totalSebelumKons = dpp + pajakRp;
      const konsItems = getReceiptKonsItems(data);
      const konsinyasi = getReceiptKonsTotal(data, konsItems);
      const total = data.totalAkhir > 0 ? Number(data.totalAkhir) : (totalSebelumKons + konsinyasi);

      const cfg = getReceiptEditorConfig();
      const width = Number(cfg.paper) >= 80 ? 48 : 32;
      const restoName = (state.settings && state.settings.resto_name) ? state.settings.resto_name : 'Sangkuriang Resto';
      const alamat = (state.settings && state.settings.alamat) ? state.settings.alamat : '';
      const telp = (state.settings && state.settings.telp) ? state.settings.telp : '';

      const chunks = [];
      const pushBytes = (arr) => chunks.push(arr instanceof Uint8Array ? arr : new Uint8Array(arr));
      const pushLine = (txt) => {
        pushBytes(encodeEscPosText(txt));
        pushBytes([0x0A]);
      };

      pushBytes([0x1B, 0x40]);



      const titleMode = (Number(cfg.titleFont) >= 16) ? 0x30 : 0x10;
      pushBytes([0x1B, 0x61, 0x01, 0x1B, 0x45, 0x01, 0x1B, 0x21, titleMode]);
      pushLine(restoName.toUpperCase());
      pushBytes([0x1B, 0x21, 0x00, 0x1B, 0x45, 0x00]);
      if (alamat) pushLine(alamat);
      if (telp) pushLine(telp);
      pushLine('-'.repeat(width));

      pushBytes([0x1B, 0x61, 0x00]);
      pushLine('Tanggal: ' + (data.tanggal || '-'));
      pushLine('Kasir  : ' + (data.kasir || '-'));
      pushLine('Meja   : ' + (data.meja || '-'));
      pushLine('-'.repeat(width));

      const isTambahanItem = (x) => Boolean(x.tambahan) || String(x.satuan || '').toUpperCase().includes('[TAMBAHAN]');
      const awalItems = data.items.filter(x => !isTambahanItem(x));
      const tambahanItems = data.items.filter(x => isTambahanItem(x));

      const pushItemRows = (items) => {
        items.forEach(x => {
          const sub = Number(x.qty) * Number(x.harga);
          pushLine(x.nama);
          pushLine(padEscPosLine(x.qty + ' x ' + fmt(x.harga), fmt(sub), width));
        });
      };

      pushItemRows(awalItems);
      if (tambahanItems.length) {
        pushLine('-'.repeat(width));
        pushLine('Tambahan');
        pushItemRows(tambahanItems);
      }

      pushLine('-'.repeat(width));
      pushLine(padEscPosLine('Subtotal', fmt(subtotal), width));
      if (diskonRp > 0) pushLine(padEscPosLine('Diskon (' + diskonPersen + '%)', '-' + fmt(diskonRp), width));
      if (pajakRp > 0) pushLine(padEscPosLine('Pajak (' + pajakPersen + '%)', fmt(pajakRp), width));
      pushBytes([0x1B, 0x45, 0x01]);
      pushLine(padEscPosLine('Total', fmt(totalSebelumKons), width));
      pushBytes([0x1B, 0x45, 0x00]);

      if (konsItems.length) {
        pushLine('+');
        konsItems.forEach(k => {
          pushLine(padEscPosLine(k.item + ' (' + k.qty + ')', fmt(k.total), width));
        });
      } else if (konsinyasi > 0) {
        pushLine(padEscPosLine('+', fmt(konsinyasi), width));
      }

      // Grand Total: diberi jarak dari baris atas, bold, sedikit lebih besar dari Total
      pushBytes([0x1B, 0x4A, 0x18, 0x1B, 0x61, 0x02]); // jarak 3 mm, rata kanan
      pushBytes(buatGrandTotalRaster('Grand Total Rp ' + fmt(total), width >= 48 ? 576 : 384));
      pushBytes([0x1B, 0x21, 0x00, 0x1B, 0x45, 0x00, 0x1B, 0x61, 0x01]);
      pushBytes([0x1B, 0x4A, 0x18]); // jarak 3 mm
      pushLine('Terima kasih');
      pushBytes([0x0A, 0x0A, 0x0A]);

      const totalLen = chunks.reduce((acc, a) => acc + a.length, 0);
      const out = new Uint8Array(totalLen);
      let offset = 0;
      chunks.forEach(a => { out.set(a, offset); offset += a.length; });
      return out;
    }

    function startBtKeepAlive() {
      if (btKeepAliveTimer) return;
      btKeepAliveTimer = window.setInterval(async () => {
        try {
          if (!btDeviceCache || !btDeviceCache.gatt || !btDeviceCache.gatt.connected || !btCharacteristicCache) return;
          // NUL/NOP keep-alive only if supported silently; ignore errors
        } catch (e) {}
      }, 20000);
    }

    async function connectBluetoothPrinterCharacteristic(forcePicker = false) {
      if (!navigator.bluetooth || !navigator.bluetooth.requestDevice) {
        throw new Error('Browser ini tidak mendukung Web Bluetooth. Gunakan Chrome/Edge di Android atau laptop.');
      }
      if (!forcePicker && btCharacteristicCache && btDeviceCache && btDeviceCache.gatt && btDeviceCache.gatt.connected) {
        return btCharacteristicCache;
      }
      if (btConnectPromise && !forcePicker) {
        return btConnectPromise;
      }

      btConnectPromise = (async () => {
        const knownServices = [
          '000018f0-0000-1000-8000-00805f9b34fb',
          '0000ff00-0000-1000-8000-00805f9b34fb',
          '0000ffe0-0000-1000-8000-00805f9b34fb',
          '0000fff0-0000-1000-8000-00805f9b34fb',
          '0000ae00-0000-1000-8000-00805f9b34fb',
          'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
          '49535343-fe7d-4ae5-8f15-faa9aef0c3f2',
          '49535343-fe7d-4ae5-8fa9-9fafd205e455'
        ];

        let device = forcePicker ? null : btDeviceCache;
        if (device && device.gatt) {
          try {
            if (!device.gatt.connected) {
              await device.gatt.connect();
            }
            if (btCharacteristicCache) {
              startBtKeepAlive();
              return btCharacteristicCache;
            }
          } catch (reconnectErr) {
            btCharacteristicCache = null;
          }
        }

        if (!device) {
          device = await navigator.bluetooth.requestDevice({
            acceptAllDevices: true,
            optionalServices: knownServices
          });
          btDeviceCache = device;
          device.addEventListener('gattserverdisconnected', () => {
            btCharacteristicCache = null;
          });
        }

        const server = device.gatt.connected ? device.gatt : await device.gatt.connect();
        const services = await server.getPrimaryServices();
        for (const svc of services) {
          const chars = await svc.getCharacteristics();
          for (const ch of chars) {
            if (ch.properties && (ch.properties.writeWithoutResponse || ch.properties.write)) {
              btCharacteristicCache = ch;
              startBtKeepAlive();
              return ch;
            }
          }
        }
        throw new Error('Characteristic tulis printer Bluetooth tidak ditemukan.');
      })();

      try {
        return await btConnectPromise;
      } finally {
        btConnectPromise = null;
      }
    }

    async function writeEscPosChunks(ch, bytes) {
      if (!ch) throw new Error('Koneksi printer belum siap.');
      // Android BLE thermal printers commonly negotiate the default ATT MTU,
      // whose safe payload is 20 bytes. Larger chunks can connect successfully
      // but fail to deliver print data.
      const chunkSize = 20;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        if (!btDeviceCache || !btDeviceCache.gatt || !btDeviceCache.gatt.connected) {
          throw new Error('Koneksi Bluetooth terputus saat mengirim data.');
        }
        const slice = bytes.slice(i, i + chunkSize);
        if (ch.properties && ch.properties.writeWithoutResponse && typeof ch.writeValueWithoutResponse === 'function') {
          await ch.writeValueWithoutResponse(slice);
        } else if (ch.properties && ch.properties.write && typeof ch.writeValueWithResponse === 'function') {
          await ch.writeValueWithResponse(slice);
        } else if (typeof ch.writeValue === 'function') {
          await ch.writeValue(slice);
        } else {
          throw new Error('Karakteristik printer tidak mendukung pengiriman data.');
        }
        // Small pacing delay prevents overflowing low-cost printer BLE buffers.
        await new Promise(r => setTimeout(r, 35));
      }
    }

    // RawBT (Android): data ESC/POS dikirim ke aplikasi RawBT lewat intent URL
    // Coba kirim diam-diam ke "Server for RawBT" (WebSocket lokal, tanpa popup).
    // Kalau server tidak aktif, pakai intent URL seperti biasa (membuka aplikasi RawBT).
    function kirimKeRawbt(bytes) {
      let biner = '';
      for (let i = 0; i < bytes.length; i++) biner += String.fromCharCode(bytes[i]);
      const data = 'base64,' + btoa(biner);
      const lewatIntent = () => {
        window.location.href = 'intent:' + data + '#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;';
      };
      let selesai = false, timer = null;
      const gagal = () => {
        if (selesai) return;
        selesai = true;
        clearTimeout(timer);
        lewatIntent();
      };
      try {
        const ws = new WebSocket('ws://127.0.0.1:40213/');
        timer = setTimeout(() => { gagal(); ws.close(); }, 1500);
        ws.onopen = () => {
          if (selesai) return;
          selesai = true;
          clearTimeout(timer);
          ws.send('rawbt:' + data);
          ws.close(1000);
        };
        ws.onerror = gagal;
      } catch (e) {
        gagal();
      }
    }

    function printRawbtTerjual() {
      if (!terjual.data) return;
      try {
        kirimKeRawbt(buildTerjualEscPosBytes());
      } catch (err) {
        alert('Gagal cetak RawBT: ' + (err && err.message ? err.message : err));
      }
    }

    // Satu tombol Cetak Struk: HP/tablet Android lewat RawBT, laptop lewat Bluetooth
    function cetakStruk() {
      return /Android/i.test(navigator.userAgent) ? printRawbtReceipt() : printBluetoothReceipt();
    }

    async function printRawbtReceipt() {
      if (!lastReceiptData) return;
      const btn = document.getElementById('btnPrintReceipt');
      if (btn) btn.disabled = true;
      try {
        await simpanDiskonPajak(lastReceiptData);
        const autoCb = document.getElementById('rAutoSales');
        if (sb && !isPrintingReceipt && autoCb && autoCb.checked) {
          await recordReceiptToSales(lastReceiptData);
        }
        kirimKeRawbt(await buildEscPosReceiptBytes(lastReceiptData));
      } catch (err) {
        alert('Gagal cetak RawBT: ' + (err && err.message ? err.message : err));
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    async function printBluetoothReceipt() {
      if (!lastReceiptData) return;
      const btn = document.getElementById('btnPrintReceipt') || document.getElementById('btnPrintBluetooth');
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menghubungkan...';
      }
      try {
        if (sb && !isPrintingReceipt) {
          await simpanDiskonPajak(lastReceiptData);
          const autoCb = document.getElementById('rAutoSales');
          if (autoCb && autoCb.checked) {
            await recordReceiptToSales(lastReceiptData);
          }
        }
        const ch = await connectBluetoothPrinterCharacteristic();
        const bytes = await buildEscPosReceiptBytes(lastReceiptData);
        await writeEscPosChunks(ch, bytes);
        alert('Struk berhasil dikirim ke printer Bluetooth.');
      } catch (err) {
        alert('Gagal cetak Bluetooth: ' + (err && err.message ? err.message : err) + '\nAnda tetap bisa memakai tombol Cetak Struk.');
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<i class="fa-solid fa-print"></i> Cetak Struk';
        }
      }
    }

    function closeReceipt() {
      document.getElementById('receiptBg').classList.remove('open');
    }
    let lastReceiptGrandTotal = 0;
    let recordedReceiptOrderIds = new Set();
    let isPrintingReceipt = false;

    function populateReceiptPaymentBox(data, grandTotal) {
      lastReceiptGrandTotal = Number(grandTotal) || 0;
      const masterMetode = (state.data && state.data.master && Array.isArray(state.data.master.metode) && state.data.master.metode.length)
        ? state.data.master.metode
        : DEFAULT_MASTER.metode;
      const sel = document.getElementById('rMetodeBayar');
      if (sel) {
        sel.innerHTML = masterMetode.map(m => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join('');
        const target = String(data.metode || '').trim().toLowerCase();
        const found = masterMetode.find(m => String(m).trim().toLowerCase() === target);
        if (found) sel.value = found;
      }
      ['Diskon', 'Pajak'].forEach(k => {
        const el = document.getElementById('r' + k + 'Persen');
        if (el && el !== document.activeElement) el.value = Number(data[k.toLowerCase() + 'Persen']) || '';
      });
      const nomInp = document.getElementById('rNominalBayar');
      if (nomInp) {
        nomInp.value = lastReceiptGrandTotal;
      }
      const autoCb = document.getElementById('rAutoSales');
      const statusEl = document.getElementById('rSalesStatus');
      const orderKey = data && data.id ? String(data.id) : '';
      const alreadyRecorded = orderKey && recordedReceiptOrderIds.has(orderKey);
      if (autoCb) autoCb.checked = !alreadyRecorded;
      if (statusEl) {
        statusEl.textContent = alreadyRecorded
          ? 'Sudah masuk ke Sales (centang ulang jika ingin input lagi)'
          : 'Siap dicatat ke Sales saat cetak';
      }
      isPrintingReceipt = false;
      const printBtn = document.getElementById('btnPrintReceipt');
      if (printBtn) {
        printBtn.disabled = false;
        printBtn.innerHTML = '<i class="fa-solid fa-print"></i> Cetak Struk';
      }
      updateReceiptChange();
    }

    function ubahMetodeBayar() {
      if (!lastReceiptData) return;
      lastReceiptData.metode = document.getElementById('rMetodeBayar').value;
      lastReceiptData.metodeDiubah = true;
    }

    function ubahDiskonPajak() {
      const data = lastReceiptData;
      if (!data) return;
      const persen = id => Math.max(0, Math.min(100, Number(document.getElementById(id).value || 0)));
      const subtotal = data.items.reduce((a, x) => a + (Number(x.harga) * Number(x.qty)), 0);
      const diskonPersen = persen('rDiskonPersen');
      const diskonRp = Math.round(subtotal * (diskonPersen / 100));
      const dpp = Math.max(0, subtotal - diskonRp);
      const pajakPersen = persen('rPajakPersen');
      const pajakRp = Math.round(dpp * (pajakPersen / 100));
      const kons = getReceiptKonsTotal(data, getReceiptKonsItems(data));
      const autoCb = document.getElementById('rAutoSales');
      const catat = autoCb ? autoCb.checked : false;
      showReceipt(Object.assign(data, {
        diskonPersen, diskonRp, pajakPersen, pajakRp,
        totalAkhir: dpp + pajakRp + kons,
        metode: document.getElementById('rMetodeBayar').value,
        diskonPajakDiubah: true
      }));
      if (autoCb) autoCb.checked = catat;
    }

    async function simpanDiskonPajak(data) {
      if (!sb || !data || !data.id) return;
      // Metode di form pesanan sudah tidak ada, jadi pilihan saat bayar yang disimpan
      if (!data.diskonPajakDiubah && !data.metodeDiubah) return;
      const ubah = {};
      if (data.metodeDiubah) ubah.metode = data.metode;
      if (data.diskonPajakDiubah) {
        Object.assign(ubah, {
          diskon_persen: data.diskonPersen,
          diskon_rp: data.diskonRp,
          pajak_persen: data.pajakPersen,
          pajak_rp: data.pajakRp,
          total_akhir: data.totalAkhir
        });
      }
      const res = await sb.from('pesanan').update(ubah).eq('order_id', data.id);
      if (res.error) throw res.error;
      data.diskonPajakDiubah = false;
      data.metodeDiubah = false;
      await loadData();
    }

    function updateReceiptChange() {
      const nom = Number(document.getElementById('rNominalBayar')?.value || 0);
      const kembalian = Math.max(0, nom - lastReceiptGrandTotal);
      const el = document.getElementById('rKembalian');
      if (el) el.textContent = 'Rp ' + fmt(kembalian);
    }

    // Item konsinyasi pada struk yang sudah dibayar masuk ke Data Konsinyasi (belum Lunas)
    async function recordReceiptKonsinyasi(data, metode, tanggal) {
      const items = Array.isArray(data.konsinyasiItems) ? data.konsinyasiItems : [];
      if (!items.length || !tanggal) return 0;
      const orderId = String(data.id || '').trim();
      const meja = String(data.meja || '').trim();
      const ket = [meja || 'Struk', orderId].filter(Boolean).join(' - ');

      if (orderId) { // cegah dobel saat struk dicetak ulang
        const cek = await sb.from('konsinyasi').select('id').like('ket', '%' + orderId + '%').limit(1);
        if (cek.error) throw cek.error;
        if (cek.data && cek.data.length) return 0;
      }

      const rows = items.map(k => ({
        tanggal,
        ket,
        item: k.item,
        qty: Number(k.qty) || 1,
        total: Number(k.total) || 0,
        metode,
        lunas: false // dicentang manual setelah dibayarkan ke penitip
      }));
      const res = await sb.from('konsinyasi').insert(rows);
      if (res.error) throw res.error;
      return rows.length;
    }

    async function recordReceiptToSales(data) {
      if (!sb || !data) return;
      const autoCb = document.getElementById('rAutoSales');
      if (autoCb && !autoCb.checked) return;

      const nomInput = Number(document.getElementById('rNominalBayar')?.value);
      const dibayar = Number.isFinite(nomInput) && nomInput > 0 ? Math.min(nomInput, lastReceiptGrandTotal) : lastReceiptGrandTotal;
      // Sales dicatat tanpa konsinyasi (kembalian juga tidak ikut)
      const nominal = Math.max(0, dibayar - (Number(data.konsinyasi) || 0));
      const metode = (document.getElementById('rMetodeBayar')?.value || data.metode || 'Cash').trim();
      const tanggal = data.tanggal || document.getElementById('datePicker')?.value || '';
      const kasir = String(data.kasir || '').trim();
      const ket = String(data.meja || data.id || 'Pesanan Menu').trim();

      // Piutang atau bayar kurang dari total = belum lunas, konsinyasi belum dicatat
      const terbayar = metode.toLowerCase() !== 'piutang' && dibayar >= lastReceiptGrandTotal;
      const jumlahKons = terbayar ? await recordReceiptKonsinyasi(data, metode, tanggal) : 0;

      if (!tanggal || nominal <= 0) {
        if (jumlahKons) await loadData();
        return;
      }

      const payload = { tanggal, kasir, ket, metode, nominal };
      const res = await sb.from('sales').insert(payload);
      if (res.error) throw res.error;

      if (data.id) { recordedReceiptOrderIds.add(String(data.id)); recordedReceiptOrderIds.add(String(data.id) + '|' + String(tanggal)); }
      if (autoCb) autoCb.checked = false;
      const statusEl = document.getElementById('rSalesStatus');
      if (statusEl) statusEl.textContent = 'Tercatat ke Sales (' + metode + ' ' + fmt(nominal) + ')' + (jumlahKons ? ' + ' + jumlahKons + ' item Konsinyasi' : '');
      await loadData();
    }

    async function printReceipt() { return printBluetoothReceipt(); }
    async function printReceiptBrowserLegacy() {
      const btn = document.getElementById('btnPrintReceipt');
      if (isPrintingReceipt || (btn && btn.disabled)) return;
      isPrintingReceipt = true;
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memproses...';
      }
      let salesOk = true;
      try {
        if (lastReceiptData) {
          await recordReceiptToSales(lastReceiptData);
        }
      } catch (err) {
        salesOk = false;
        isPrintingReceipt = false;
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<i class="fa-solid fa-print"></i> Cetak Struk';
        }
        alert('Gagal mencatat ke Sales: ' + (err && err.message ? err.message : err));
        return;
      }
      if (salesOk && btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Tercatat &amp; Dicetak';
      }
      applyReceiptEditorConfig();
      window.print();
    }

    function openAddModal() {
      document.getElementById('entryForm').reset();
      document.getElementById('fRowIndex').value = '';
      document.getElementById('fOrderId').value = '';
      document.getElementById('fDiskonPersen').value = '';
      document.getElementById('fPajakPersen').value = '';
      menuCart = [];
      setModeTambahan(false);
      konsCart = [];
      renderKonsCart();
      renderMenuCart();
      updateKonsMenuLabel();
      document.getElementById('fTanggal').value = document.getElementById('datePicker').value;
      document.getElementById('modalTitle').textContent = 'Tambah Data';
      document.getElementById('modalTabs').style.display = 'flex';
      if (state.tab === 'qris') {
        document.getElementById('modalTitle').textContent = 'Tambah Data QRIS';
        document.getElementById('modalTabs').style.display = 'none';
        setModalType('qris');
        setQrisModalMode('masuk');
      } else {
        const modalTargetType = state.tab === 'semua' ? 'sales' : state.tab;
        setModalType(modalTargetType);
        if (modalTargetType === 'pesanan' && currentUser) {
          const kasirInp = document.getElementById('fKasirMenu');
          if (kasirInp) {
            kasirInp.value = currentUser.nama || currentUser.username || '';
            syncPesananTopFields('kasir', kasirInp.value);
          }
        }
      }
      updateKonsinyasiInputLabel();
      const bg = document.getElementById('modalBg');
      bg.classList.add('open');
      bg.scrollTop = 0;
    }

    function editEntry(type, row) {
      if (type === 'sales' && !canManageSales()) { alert('Kasir tidak bisa mengubah atau menghapus data Sales.'); return; }
      document.getElementById('entryForm').reset();
      document.getElementById('fRowIndex').value = row.rowIndex;
      document.getElementById('fTanggal').value = row.tanggal;
      document.getElementById('modalTitle').textContent = 'Edit Data';
      document.getElementById('modalTabs').style.display = 'none';
      setModalType(type);

      if (type === 'pesanan') {
        document.getElementById('fOrderId').value = row.id || '';
        document.getElementById('fKasirMenu').value = row.kasir || '';
        document.getElementById('fMejaMenu').value = row.meja || '';
        document.getElementById('fMetodeMenu').value = row.metode || '';
        document.getElementById('fDiskonPersen').value = row.diskonPersen ? row.diskonPersen : '';
        document.getElementById('fPajakPersen').value = row.pajakPersen ? row.pajakPersen : '';
        menuCart = (row.items || []).map(x => {
          const rawSat = String(x.satuan || '').trim();
          const isTambahan = rawSat.toUpperCase().includes('[TAMBAHAN]');
          const cleanSat = rawSat.replace(/\s*\[TAMBAHAN\]\s*/gi, '').trim();
          return { nama: x.menu, harga: Number(x.harga) || 0, qty: Number(x.qty) || 1, satuan: cleanSat, tambahan: isTambahan };
        });
        konsCart = parseKonsDetail(row.konsinyasiDetail);
        document.getElementById('modalTitle').textContent = 'Edit Pesanan Menu';
        setModeTambahan(true);
        renderKonsCart();
        renderMenuCart();
        updateKonsMenuLabel();
      } else if (type === 'sales') {
        document.getElementById('fKasir').value = row.kasir;
        document.getElementById('fKetSales').value = row.ket;
        document.getElementById('fMetodeSales').value = row.metode;
        document.getElementById('fNominal').value = row.nominal;
      } else if (type === 'pengeluaran') {
        document.getElementById('fPembayaran').value = row.pembayaran;
        document.getElementById('fJumlah').value = row.jumlah;
        document.getElementById('fKeterangan').value = row.keterangan;
      } else if (type === 'konsinyasi') {
        document.getElementById('fKetKons').value = row.ket;
        document.getElementById('fItemKons').value = row.item;
        const isDirectNominal = NOMINAL_ITEMS.includes(String(row.item || '').trim().toUpperCase());
        document.getElementById('fQty').value = isDirectNominal ? row.total : row.qty;
        document.getElementById('fMetodeKons').value = row.metode;
        document.getElementById('fLunas').checked = row.lunas;
        updateKonsinyasiInputLabel();
      }
      const bg = document.getElementById('modalBg');
      bg.classList.add('open');
      bg.scrollTop = 0;
    }

    function setModalType(type) {
      state.modalType = type;
      document.querySelectorAll('#modalTabs button').forEach(b => b.classList.toggle('active', b.dataset.mtype === type));
      document.getElementById('fieldsSales').style.display = type === 'sales' ? 'block' : 'none';
      document.getElementById('fieldsPesanan').style.display = type === 'pesanan' ? 'block' : 'none';
      document.getElementById('fieldsPengeluaran').style.display = type === 'pengeluaran' ? 'block' : 'none';
      document.getElementById('fieldsKonsinyasi').style.display = type === 'konsinyasi' ? 'block' : 'none';
      document.getElementById('fieldsQris').style.display = (type === 'qris' || type === 'qris_masuk') ? 'block' : 'none';
      const modalCard = document.querySelector('#modalBg .modal');
      const isPesanan = type === 'pesanan';
      const isEditPesanan = isPesanan && Boolean((document.getElementById('fRowIndex')?.value || '').trim());
      const showPesananTop = isPesanan && !isEditPesanan;
      const modalTabsEl = document.getElementById('modalTabs');
      const pesananTopEl = document.getElementById('pesananTopHeader');
      const pesananRightMetaEl = document.getElementById('pesananRightMetaFields');
      if (modalCard) modalCard.classList.toggle('modal-pesanan-wide', isPesanan);
      if (modalTabsEl) modalTabsEl.style.display = showPesananTop ? 'none' : (isEditPesanan ? 'none' : 'flex');
      if (pesananTopEl) pesananTopEl.style.display = showPesananTop ? 'grid' : 'none';
      if (pesananRightMetaEl) pesananRightMetaEl.style.display = isEditPesanan ? 'grid' : 'none';
      const modalTglFieldEl = document.getElementById('modalTanggalField');
      if (modalTglFieldEl) modalTglFieldEl.style.display = showPesananTop ? 'none' : 'block';
      if (showPesananTop) {
        const topK = document.getElementById('pTopKasir');
        const topM = document.getElementById('pTopMeja');
        const topT = document.getElementById('pTopTanggal');
        const fK = document.getElementById('fKasirMenu');
        const fM = document.getElementById('fMejaMenu');
        const fT = document.getElementById('fTanggal');
        if (topK && fK) topK.value = fK.value || '';
        if (topM && fM) topM.value = fM.value || '';
        if (topT && fT) topT.value = fT.value || '';
      }
      if (type === 'pesanan') {
        modalPesananSearch = '';
        const sInp = document.getElementById('mPesananSearch');
        if (sInp) sInp.value = '';
        renderModalPesananCategories();
        renderModalPesananMenuGrid();
        renderMenuCart();
      }
      if (type === 'pesanan' && currentUser) {
        const kasirInp = document.getElementById('fKasirMenu');
        const rowIdxVal = document.getElementById('fRowIndex')?.value || '';
        if (kasirInp && !rowIdxVal && !kasirInp.value.trim()) {
          kasirInp.value = currentUser.nama || currentUser.username || '';
        }
      }
    }


    function syncPesananTopFields(field, val) {
      if (field === 'kasir') {
        const fK = document.getElementById('fKasirMenu');
        const pK = document.getElementById('pTopKasir');
        if (fK && fK.value !== val) fK.value = val;
        if (pK && pK.value !== val) pK.value = val;
      } else if (field === 'meja') {
        const fM = document.getElementById('fMejaMenu');
        const pM = document.getElementById('pTopMeja');
        if (fM && fM.value !== val) fM.value = val;
        if (pM && pM.value !== val) pM.value = val;
      } else if (field === 'tanggal') {
        const fT = document.getElementById('fTanggal');
        const pT = document.getElementById('pTopTanggal');
        if (fT && fT.value !== val) fT.value = val;
        if (pT && pT.value !== val) pT.value = val;
      }
    }

    function closeModal() {
      closeMenuDropdown();
      const bg = document.getElementById('modalBg');
      bg.classList.remove('open');
      if (document.activeElement && bg.contains(document.activeElement)) document.activeElement.blur();
    }

    async function submitForm(e) {
      e.preventDefault();
      if (!sb) { alert('Isi SUPABASE_URL dan SUPABASE_ANON_KEY terlebih dahulu.'); return; }
      if (state.saving || state.actionBusy) return;
      state.saving = true;

      const type = state.modalType;
      const rowIndexVal = document.getElementById('fRowIndex').value;
      const tanggal = document.getElementById('fTanggal').value;

      if (!tanggal) {
        state.saving = false;
        alert('Tanggal wajib diisi.');
        return;
      }

      document.getElementById('btnSave').disabled = true;
      setLoading('Menyimpan...');

      try {
        if (type === 'pesanan') {
          const calc = getMenuTotals();
          const kasir = document.getElementById('fKasirMenu').value;
          const meja = document.getElementById('fMejaMenu').value;
          const metode = document.getElementById('fMetodeMenu').value;
          if (!kasir.trim()) throw new Error('Nama kasir wajib diisi.');
          if (!menuCart.length) throw new Error('Tambahkan minimal satu menu.');

          const existingOrderId = document.getElementById('fOrderId').value || '';
          const orderId = existingOrderId || ('ORD-' + Date.now());
          const now = new Date();
          const waktu = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
          const konsDetailStr = JSON.stringify(konsCart || []);

          if (existingOrderId) {
            const delRes = await sb.from('pesanan').delete().eq('order_id', existingOrderId);
            if (delRes.error) throw delRes.error;
          }

          const rowsToInsert = menuCart.map(item => ({
            order_id: orderId,
            tanggal,
            waktu,
            kasir,
            meja,
            metode,
            menu: item.nama,
            harga: Number(item.harga) || 0,
            qty: Number(item.qty) || 1,
            satuan: String(item.satuan || '').replace(/\s*\[TAMBAHAN\]\s*/gi, '').trim() + (item.tambahan ? ' [TAMBAHAN]' : ''),
            subtotal: (Number(item.harga) || 0) * (Number(item.qty) || 1),
            diskon_persen: calc.diskonPersen,
            diskon_rp: calc.diskonRp,
            pajak_persen: calc.pajakPersen,
            pajak_rp: calc.pajakRp,
            konsinyasi: calc.konsinyasi,
            konsinyasi_detail: konsDetailStr,
            total_akhir: calc.total
          }));

          const insRes = await sb.from('pesanan').insert(rowsToInsert);
          if (insRes.error) throw insRes.error;

          closeModal();
          showReceipt({
            id: orderId,
            tanggal,
            kasir,
            meja,
            metode,
            items: menuCart.slice(),
            diskonPersen: calc.diskonPersen,
            diskonRp: calc.diskonRp,
            pajakPersen: calc.pajakPersen,
            pajakRp: calc.pajakRp,
            konsinyasi: calc.konsinyasi,
            konsinyasiItems: konsCart.slice(),
            totalAkhir: calc.total
          });
        } else if (type === 'sales') {
          const payload = {
            tanggal,
            kasir: document.getElementById('fKasir').value.trim(),
            ket: document.getElementById('fKetSales').value.trim(),
            metode: document.getElementById('fMetodeSales').value,
            nominal: Number(document.getElementById('fNominal').value) || 0
          };
          const res = rowIndexVal
            ? await sb.from('sales').update(payload).eq('id', rowIndexVal)
            : await sb.from('sales').insert(payload);
          if (res.error) throw res.error;
          closeModal();
        } else if (type === 'pengeluaran') {
          const payload = {
            tanggal,
            pembayaran: document.getElementById('fPembayaran').value.trim(),
            jumlah: Number(document.getElementById('fJumlah').value) || 0,
            keterangan: document.getElementById('fKeterangan').value.trim()
          };
          const res = rowIndexVal
            ? await sb.from('pengeluaran').update(payload).eq('id', rowIndexVal)
            : await sb.from('pengeluaran').insert(payload);
          if (res.error) throw res.error;
          closeModal();
        } else if (type === 'konsinyasi') {
          const item = document.getElementById('fItemKons').value;
          const rawQty = Number(document.getElementById('fQty').value) || 0;
          const up = String(item || '').trim().toUpperCase();
          const priceMap = (state.data && state.data.master && state.data.master.priceMap) ? state.data.master.priceMap : {};
          const isNominal = NOMINAL_ITEMS.includes(up);
          const qty = isNominal ? 1 : rawQty;
          const total = isNominal ? rawQty : (Number(priceMap[up] || 0) > 0 ? rawQty * Number(priceMap[up]) : rawQty);

          const payload = {
            tanggal,
            ket: document.getElementById('fKetKons').value.trim(),
            item,
            qty,
            total,
            metode: document.getElementById('fMetodeKons').value,
            lunas: document.getElementById('fLunas').checked
          };
          const res = rowIndexVal
            ? await sb.from('konsinyasi').update(payload).eq('id', rowIndexVal)
            : await sb.from('konsinyasi').insert(payload);
          if (res.error) throw res.error;
          closeModal();
        } else if (type === 'qris' || type === 'qris_masuk') {
          const ketQris = document.getElementById('fKetQris').value.trim();
          const nomQris = Number(document.getElementById('fNominalQris').value) || 0;
          if (!tanggal) throw new Error('Tanggal wajib diisi.');
          if (nomQris <= 0) throw new Error('Nominal wajib lebih dari 0.');
          if (!ketQris) throw new Error('Keterangan wajib diisi.');
          if (qrisModalMode === 'pengeluaran') {
            const payload = { tanggal, keterangan: ketQris, nominal: nomQris };
            const res = await sb.from('qris_pengeluaran').insert(payload);
            if (res.error) throw res.error;
          } else {
            const payload = {
              tanggal,
              kasir: (currentUser && (currentUser.nama || currentUser.username)) || '',
              ket: ketQris,
              metode: 'QRIS',
              nominal: nomQris
            };
            const res = await sb.from('sales').insert(payload);
            if (res.error) throw res.error;
          }
          closeModal();
        }

        document.getElementById('datePicker').value = tanggal;
        await loadData();
        setLoading('Berhasil disimpan');
        window.setTimeout(() => {
          if (document.getElementById('statusLoading').textContent === 'Berhasil disimpan') setLoading('');
        }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan: ' + (err && err.message ? err.message : err));
      } finally {
        state.saving = false;
        document.getElementById('btnSave').disabled = false;
      }
    }

    async function removeEntry(type, rowIndex) {
      if (type === 'pengeluaran' && !canManageSales()) { alert('Kasir tidak bisa menghapus data Pengeluaran.'); return; }
      if (type === 'sales' && !canManageSales()) { alert('Kasir tidak bisa mengubah atau menghapus data Sales.'); return; }
      if (!sb || state.actionBusy || !confirm('Hapus data ini?')) return;
      state.actionBusy = true;
      setLoading('Menghapus...');
      try {
        const res = await sb.from(type).delete().eq('id', normalizeDbId(rowIndex)).select();
        if (!res.error && (!Array.isArray(res.data) || res.data.length === 0)) throw new Error('0 baris terhapus (cek RLS policy DELETE tabel ' + type + ').');
        if (res.error) throw res.error;
        await loadData();
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    async function removeOrder(orderId) {
      if (!canManageSales()) { alert('Kasir tidak bisa menghapus data Pesanan.'); return; }
      if (!sb || !orderId || state.actionBusy || !confirm('Hapus seluruh pesanan ini beserta semua itemnya?')) return;
      state.actionBusy = true;
      setLoading('Menghapus pesanan...');
      try {
        const res = await sb.from('pesanan').delete().eq('order_id', orderId).select();
        if (!res.error && (!Array.isArray(res.data) || res.data.length === 0)) throw new Error('0 baris pesanan terhapus (cek RLS policy DELETE tabel pesanan).');
        if (res.error) throw res.error;
        await loadData();
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    async function toggleLunas(rowIndex, lunas) {
      if (!sb || state.actionBusy) return;
      state.actionBusy = true;
      try {
        const res = await sb.from('konsinyasi').update({ lunas: Boolean(lunas) }).eq('id', rowIndex);
        if (res.error) throw res.error;
        await loadData();
      } catch (err) {
        alert('Gagal memperbarui status: ' + (err && err.message ? err.message : err));
        await loadData();
      } finally {
        state.actionBusy = false;
      }
    }


    // ==================== ADMIN MASTER (MENU & KONSINYASI) ====================
    function switchMasterTab(mt) {
      state.masterTab = mt;
      renderTables();
    }

    function onMasterSearch(val) {
      state.masterSearch = val || '';
      const area = document.getElementById('masterTableWrap');
      if (area) {
        area.innerHTML = buildMasterActiveTableHtml();
      }
    }

    function buildMasterActiveTableHtml() {
      if (state.masterTab === 'menu') return buildMasterMenuTableHtml();
      if (state.masterTab === 'karyawan') return buildMasterKaryawanTableHtml();
      if (state.masterTab === 'akun') return buildMasterAkunTableHtml();
      return buildMasterKonsTableHtml();
    }

    function buildMasterAkunTableHtml() {
      const list = Array.isArray(state.dbAkun) ? state.dbAkun : [];
      const filtered = list;

      const body = filtered.length ? filtered.map((a, i) => {
        const rawIdx = list.indexOf(a);
        return `
          <tr>
            <td>${i + 1}</td>
            <td>${escapeHtml(a.kode_akun || '-')}</td>
            <td style="font-weight:600;color:var(--text-dark);">${escapeHtml(a.nama_akun || '-')}</td>
            <td class="center">${escapeHtml(a.pos || '-')}</td>
            <td class="center">${escapeHtml(a.tipe_arus || '-')}</td>
            <td class="center">
              <button type="button" class="icon-btn edit" title="Edit" onclick="openMasterAkunModal(${rawIdx})"><i class="fa-solid fa-pen"></i></button>
              <button type="button" class="icon-btn del" title="Hapus" onclick="deleteMasterAkun(${rawIdx})"><i class="fa-solid fa-trash"></i></button>
            </td>
          </tr>`;
      }).join('') : `<tr><td colspan="6" class="empty">Belum ada data Master Akun (<b>db_akun</b>).</td></tr>`;

      return `
        <div class="table-card">
          <div class="table-head">
            <span>Master Akun</span>
            <span class="badge">${filtered.length} akun</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Kode Akun</th>
                  <th>Nama Akun</th>
                  <th class="center">POS</th>
                  <th class="center">Tipe Arus</th>
                  <th class="center">Aksi</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    function openMasterAkunModal(rawIdx = null) {
      const list = Array.isArray(state.dbAkun) ? state.dbAkun : [];
      const item = (rawIdx !== null && rawIdx !== undefined) ? list[rawIdx] : null;
      let bg = document.getElementById('masterAkunModalBg');
      if (!bg) {
        bg = document.createElement('div');
        bg.id = 'masterAkunModalBg';
        bg.className = 'modal-bg';
        bg.innerHTML = `
          <div class="modal" style="max-width:440px;">
            <div class="modal-head">
              <h3 id="masterAkunModalTitle">Edit Master Akun</h3>
              <button type="button" class="modal-close" onclick="closeMasterAkunModal()" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="modal-body">
              <form id="masterAkunForm" onsubmit="submitMasterAkunForm(event)" novalidate>
                <input type="hidden" id="maOrigKode" />
                <input type="hidden" id="maOrigNama" />
                <div class="field"><label>Kode Akun</label><input type="text" id="maKode" /></div>
                <div class="field"><label>Nama Akun</label><input type="text" id="maNama" required /></div>
                <div class="field"><label>POS</label><input type="text" id="maPos" /></div>
                <div class="field"><label>Tipe Arus</label><input type="text" id="maTipe" /></div>
                <div class="modal-actions">
                  <button type="button" class="btn-outline" onclick="closeMasterAkunModal()">Batal</button>
                  <button type="submit" class="btn-primary" id="btnMasterAkunSave">Simpan</button>
                </div>
              </form>
            </div>
          </div>`;
        document.body.appendChild(bg);
      }
      const titleEl = document.getElementById('masterAkunModalTitle');
      if (titleEl) titleEl.textContent = item ? 'Edit Master Akun' : 'Tambah Master Akun';
      document.getElementById('maOrigKode').value = item ? (item.kode_akun || '') : '';
      document.getElementById('maOrigNama').value = item ? (item.nama_akun || '') : '';
      document.getElementById('maKode').value = item ? (item.kode_akun || '') : '';
      document.getElementById('maNama').value = item ? (item.nama_akun || '') : '';
      document.getElementById('maPos').value = item ? (item.pos || '') : '';
      document.getElementById('maTipe').value = item ? (item.tipe_arus || '') : 'Debet';
      bg.classList.add('open');
      bg.scrollTop = 0;
    }

    function closeMasterAkunModal() {
      const bg = document.getElementById('masterAkunModalBg');
      if (bg) bg.classList.remove('open');
    }

    function applyDbAkunKeyFilter(query, kodeAkun, namaAkun) {
      const cleanKode = String(kodeAkun || '').trim();
      const cleanNama = String(namaAkun || '').trim();
      if (cleanKode) {
        query = query.eq('kode_akun', cleanKode);
        if (cleanNama) query = query.eq('nama_akun', cleanNama);
        return query;
      }
      if (cleanNama) return query.eq('nama_akun', cleanNama);
      throw new Error('Kode akun dan nama akun kosong.');
    }

    async function submitMasterAkunForm(e) {
      e.preventDefault();
      if (!sb || state.saving || state.actionBusy) return;
      const origKode = document.getElementById('maOrigKode').value.trim();
      const origNama = document.getElementById('maOrigNama').value.trim();
      const kode_akun = document.getElementById('maKode').value.trim();
      const nama_akun = document.getElementById('maNama').value.trim();
      const pos = document.getElementById('maPos').value.trim();
      const tipe_arus = document.getElementById('maTipe').value.trim() || 'Debet';
      if (!nama_akun) { alert('Nama akun wajib diisi.'); return; }
      state.saving = true;
      const btn = document.getElementById('btnMasterAkunSave');
      if (btn) btn.disabled = true;
      setLoading('Menyimpan akun...');
      try {
        const isEdit = Boolean(origKode || origNama);
        let res;
        if (isEdit) {
          let q = sb.from('db_akun').update({ kode_akun, nama_akun, pos, tipe_arus });
          q = applyDbAkunKeyFilter(q, origKode, origNama);
          res = await q.select();
          if (res.error) throw res.error;
          if (!Array.isArray(res.data) || res.data.length === 0) {
            throw new Error('0 baris berubah (cek RLS policy UPDATE tabel db_akun atau kecocokan kode_akun).');
          }
        } else {
          res = await sb.from('db_akun').insert({ kode_akun, nama_akun, pos, tipe_arus }).select();
          if (res.error) throw res.error;
        }
        closeMasterAkunModal();
        await fetchDbAkun();
        renderTables();
        setLoading('Berhasil disimpan');
        window.setTimeout(() => { if (document.getElementById('statusLoading').textContent === 'Berhasil disimpan') setLoading(''); }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan akun: ' + (err && err.message ? err.message : err));
      } finally {
        state.saving = false;
        if (btn) btn.disabled = false;
      }
    }

    async function deleteMasterAkun(rawIdx) {
      if (!sb || state.actionBusy) return;
      const list = Array.isArray(state.dbAkun) ? state.dbAkun : [];
      const item = list[rawIdx];
      if (!item || !confirm(`Hapus akun "${item.nama_akun}" dari Master Akun?`)) return;
      state.actionBusy = true;
      setLoading('Menghapus akun...');
      try {
        let q = sb.from('db_akun').delete();
        q = applyDbAkunKeyFilter(q, item.kode_akun, item.nama_akun);
        const res = await q.select();
        if (res.error) throw res.error;
        if (!Array.isArray(res.data) || res.data.length === 0) {
          throw new Error('0 baris terhapus (cek RLS policy DELETE tabel db_akun).');
        }
        await fetchDbAkun();
        renderTables();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus akun: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    
    // ==================== MASTER KARYAWAN (URUTKAN & SINKRON KASBON) ====================
    function loadMasterKaryawan() {
      try {
        const raw = localStorage.getItem('kasir_master_karyawan');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) state.karyawanList = parsed;
        }
      } catch (e) {}
      if (!Array.isArray(state.karyawanList)) state.karyawanList = [];
    }

    function saveMasterKaryawan() {
      try {
        localStorage.setItem('kasir_master_karyawan', JSON.stringify(state.karyawanList || []));
      } catch (e) {}
      populateKaryawanDatalist();
    }

    function syncMasterKaryawanFromGaji(forceRender = false) {
      const gajiRows = Array.isArray(state.gaji) ? state.gaji : [];
      if (!gajiRows.length) {
        if (forceRender) renderTables();
        return;
      }
      if (!Array.isArray(state.karyawanList)) state.karyawanList = [];
      const existingMap = new Map();
      state.karyawanList.forEach((k, i) => {
        existingMap.set(String(k.nama || '').trim().toUpperCase(), i);
      });

      const latestGajiByName = new Map();
      gajiRows.forEach(r => {
        const nama = String(r.nama_karyawan || '').trim();
        if (!nama) return;
        const key = nama.toUpperCase();
        const gp = Number(r.gaji_pokok) || 0;
        if (!latestGajiByName.has(key) || gp > 0) {
          latestGajiByName.set(key, { nama, gaji_pokok: gp || (latestGajiByName.get(key)?.gaji_pokok || 0) });
        }
      });

      let changed = false;
      latestGajiByName.forEach((info, key) => {
        if (!existingMap.has(key)) {
          state.karyawanList.push({
            id: 'K-' + key.replace(/[^A-Z0-9]/g, '_') + '-' + (state.karyawanList.length + 1),
            nama: info.nama,
            gaji_pokok: info.gaji_pokok
          });
          existingMap.set(key, state.karyawanList.length - 1);
          changed = true;
        } else {
          const idx = existingMap.get(key);
          const cur = state.karyawanList[idx];
          if (!(Number(cur.gaji_pokok) > 0) && info.gaji_pokok > 0) {
            state.karyawanList[idx] = { ...cur, gaji_pokok: info.gaji_pokok };
            changed = true;
          }
        }
      });

      if (changed) {
        try { localStorage.setItem('kasir_master_karyawan', JSON.stringify(state.karyawanList)); } catch (e) {}
      }
      populateKaryawanDatalist();
      if (forceRender) renderTables();
    }

    function populateKaryawanDatalist(selectedVal = '') {
      const sel = document.getElementById('gNamaKaryawan');
      if (!sel) return;
      const names = Array.from(new Set([
        ...(state.karyawanList || []).map(k => k.nama),
        ...(state.gaji || []).map(g => g.nama_karyawan)
      ].map(n => String(n || '').trim()).filter(Boolean)))
        .sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' }));
      if (selectedVal && !names.some(n => n.toUpperCase() === String(selectedVal).trim().toUpperCase())) {
        names.unshift(String(selectedVal).trim());
      }
      sel.innerHTML = `<option value="">-- Pilih Karyawan --</option>` +
        names.map(n => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
      if (selectedVal) sel.value = selectedVal;
    }

    function openKaryawanModal(idx = null) {
      const modal = document.getElementById('karyawanModalBg');
      const title = document.getElementById('karyawanModalTitle');
      const idxEl = document.getElementById('mkIdx');
      const namaEl = document.getElementById('mkNama');
      const gajiEl = document.getElementById('mkGajiPokok');
      if (!modal) return;
      if (idx !== null && (state.karyawanList || [])[idx]) {
        const k = state.karyawanList[idx];
        title.textContent = 'Edit Karyawan';
        idxEl.value = String(idx);
        namaEl.value = k.nama || '';
        gajiEl.value = (k.gaji_pokok || 0) > 0 ? String(k.gaji_pokok) : '';
      } else {
        title.textContent = 'Tambah Karyawan';
        idxEl.value = '';
        namaEl.value = '';
        gajiEl.value = '';
      }
      modal.classList.add('open');
      modal.scrollTop = 0;
      window.setTimeout(() => { if (namaEl) namaEl.focus(); }, 60);
    }

    function closeKaryawanModal() {
      const modal = document.getElementById('karyawanModalBg');
      if (modal) modal.classList.remove('open');
    }

    function submitKaryawanForm(e) {
      e.preventDefault();
      const idxVal = document.getElementById('mkIdx').value;
      const nama = document.getElementById('mkNama').value.trim();
      if (!nama) {
        alert('Nama karyawan wajib diisi.');
        return;
      }
      const gajiRaw = document.getElementById('mkGajiPokok').value;
      const gaji = Math.max(0, Number(String(gajiRaw || '0').replace(/[^0-9]/g, '')) || 0);
      if (!Array.isArray(state.karyawanList)) state.karyawanList = [];
      if (idxVal !== '') {
        const i = Number(idxVal);
        if (state.karyawanList[i]) {
          state.karyawanList[i] = { ...state.karyawanList[i], nama, gaji_pokok: gaji };
        }
      } else {
        state.karyawanList.push({ id: 'K-' + Date.now(), nama, gaji_pokok: gaji });
      }
      saveMasterKaryawan();
      closeKaryawanModal();
      renderTables();
    }

    function addMasterKaryawan() {
      openKaryawanModal(null);
    }

    function editMasterKaryawan(idx) {
      openKaryawanModal(idx);
    }

    let draggedKaryawanIdx = null;
    function onKaryawanDragStart(e, idx) {
      draggedKaryawanIdx = idx;
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(idx));
      }
      e.currentTarget.classList.add('dragging');
    }
    function onKaryawanDragOver(e) {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      e.currentTarget.classList.add('drag-over');
    }
    function onKaryawanDragLeave(e) {
      e.currentTarget.classList.remove('drag-over');
    }
    function onKaryawanDragEnd(e) {
      e.currentTarget.classList.remove('dragging');
      document.querySelectorAll('.karyawan-drag-row.drag-over').forEach(el => el.classList.remove('drag-over'));
      draggedKaryawanIdx = null;
    }
    function onKaryawanDrop(e, targetIdx) {
      e.preventDefault();
      e.currentTarget.classList.remove('drag-over');
      const fromIdx = draggedKaryawanIdx !== null ? draggedKaryawanIdx : Number(e.dataTransfer ? e.dataTransfer.getData('text/plain') : NaN);
      if (isNaN(fromIdx) || fromIdx === targetIdx) return;
      const list = state.karyawanList || [];
      if (fromIdx < 0 || fromIdx >= list.length || targetIdx < 0 || targetIdx >= list.length) return;
      const [moved] = list.splice(fromIdx, 1);
      list.splice(targetIdx, 0, moved);
      saveMasterKaryawan();
      renderTables();
    }

    function deleteMasterKaryawan(idx) {
      const k = (state.karyawanList || [])[idx];
      if (!k || !confirm('Hapus karyawan "' + k.nama + '" dari Master?')) return;
      state.karyawanList.splice(idx, 1);
      saveMasterKaryawan();
      renderTables();
    }

    function moveMasterKaryawan(idx, dir) {
      const list = state.karyawanList || [];
      const target = idx + dir;
      if (target < 0 || target >= list.length) return;
      const tmp = list[idx];
      list[idx] = list[target];
      list[target] = tmp;
      saveMasterKaryawan();
      renderTables();
    }

    function buildMasterKaryawanTableHtml() {
      const list = state.karyawanList || [];
      const q = String(state.masterSearch || '').trim().toUpperCase();
      const rows = list
        .map((k, idx) => ({ k, idx }))
        .filter(({ k }) => !q || String(k.nama || '').toUpperCase().includes(q));

      const body = rows.length ? rows.map(({ k, idx }, i) => `
        <tr class="karyawan-drag-row" draggable="true" ondragstart="onKaryawanDragStart(event, ${idx})" ondragover="onKaryawanDragOver(event)" ondragleave="onKaryawanDragLeave(event)" ondragend="onKaryawanDragEnd(event)" ondrop="onKaryawanDrop(event, ${idx})">
          <td class="center" style="width:58px;white-space:nowrap;"><i class="fa-solid fa-grip-vertical drag-handle" title="Tarik untuk mengurutkan"></i>${i + 1}</td>
          <td style="font-weight:600;">${escapeHtml(k.nama)}</td>
          <td class="num right">${fmt(k.gaji_pokok || 0)}</td>
          <td class="center" style="white-space:nowrap;width:90px;">
            <button type="button" class="icon-btn edit" title="Edit" onclick="editMasterKaryawan(${idx})"><i class="fa-solid fa-pen"></i></button>
            <button type="button" class="icon-btn del" title="Hapus" onclick="deleteMasterKaryawan(${idx})"><i class="fa-solid fa-trash"></i></button>
          </td>
        </tr>`).join('') : `<tr><td colspan="4" class="empty">Belum ada data karyawan. Klik <b>+ Tambah</b> untuk menambahkan.</td></tr>`;

      return `
        <div class="table-card">
          <div class="table-head"><span>Daftar Karyawan</span></div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Karyawan</th>
                  <th class="right">Gaji Pokok (Rp)</th>
                  <th class="center">Aksi</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    function buildMasterSection() {
      const m = (state.data && state.data.master) ? state.data.master : {};
      const menuCount = (m.allMenu || []).length;
      const konsCount = (m.allItems || []).length;
      const akunCount = (state.dbAkun || []).length;
      if (state.masterTab === 'users' && !hasPerm('users')) state.masterTab = 'menu';
      const isUsers = state.masterTab === 'users';
      const isMenu = state.masterTab === 'menu';
      const isAkun = state.masterTab === 'akun';
      const isKaryawan = state.masterTab === 'karyawan';

      return `
        <div class="master-toolbar">
          <div class="master-subtabs">
            <button type="button" class="master-subtab ${isMenu ? 'active' : ''}" onclick="switchMasterTab('menu')">
              <i class="fa-solid fa-utensils"></i><span>Master Menu (${menuCount})</span>
            </button>
            <button type="button" class="master-subtab ${state.masterTab === 'konsinyasi' ? 'active' : ''}" onclick="switchMasterTab('konsinyasi')">
              <i class="fa-solid fa-boxes-stacked"></i><span>Master Konsinyasi (${konsCount})</span>
            </button>
            <button type="button" class="master-subtab ${isKaryawan ? 'active' : ''}" onclick="switchMasterTab('karyawan')">
              <i class="fa-solid fa-users"></i><span>Master Karyawan (${(state.karyawanList || []).length})</span>
            </button>
            <button type="button" class="master-subtab ${isAkun ? 'active' : ''}" onclick="switchMasterTab('akun')">
              <i class="fa-solid fa-book-open"></i><span>Master Akun (${akunCount})</span>
            </button>
            ${hasPerm('users') ? `<button type="button" class="master-subtab ${isUsers ? 'active' : ''}" onclick="switchMasterTab('users')">
              <i class="fa-solid fa-users-gear"></i><span>Manajemen User (${(state.users || []).length})</span>
            </button>` : ''}
          </div>
          ${isMenu ? `<div class="master-search-wrap">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="text" value="${escapeHtml(state.masterSearch)}" oninput="onMasterSearch(this.value)" placeholder="Cari menu..." />
          </div>` : ''}
          ${isKaryawan ? `<button type="button" class="btn-outline" onclick="syncMasterKaryawanFromGaji(true)"><i class="fa-solid fa-rotate"></i><span>Sync Gaji</span></button>` : ''}
          ${isUsers ? '' : `<button type="button" class="btn-primary" onclick="${isAkun ? 'openMasterAkunModal(null)' : (isKaryawan ? 'addMasterKaryawan()' : `openMasterModal('${isMenu ? 'menu' : 'konsinyasi'}')`)}">
            <i class="fa-solid fa-plus"></i><span>Tambah ${isAkun ? 'Akun' : (isKaryawan ? 'Karyawan' : (isMenu ? 'Menu' : 'Konsinyasi'))}</span>
          </button>`}
        </div>
        <div id="masterTableWrap">
          ${isUsers ? buildUsersSection() : buildMasterActiveTableHtml()}
        </div>`;
    }

    function buildMasterMenuTableHtml() {
      const allMenu = (state.data && state.data.master && state.data.master.allMenu) ? state.data.master.allMenu : [];
      const q = String(state.masterSearch || '').trim().toUpperCase();
      const filtered = q ? allMenu.filter(r => String(r.nama || '').toUpperCase().includes(q)) : allMenu;

      const body = filtered.length ? filtered.map((r, i) => {
        const rawIdx = allMenu.indexOf(r);
        return `
          <tr>
            <td>${i + 1}</td>
            <td style="font-weight:600;color:var(--text-dark);">${escapeHtml(r.nama)}</td>
            <td class="num right">${fmt(r.harga)}</td>
            <td class="center">${escapeHtml(r.satuan || '-')}</td>
            <td class="center">
              <button type="button" class="status-pill ${r.aktif ? 'on' : 'off'}" onclick="toggleMasterAktif('menu', ${rawIdx})">
                <i class="fa-solid ${r.aktif ? 'fa-circle-check' : 'fa-circle-xmark'}"></i>
                ${r.aktif ? 'Aktif' : 'Nonaktif'}
              </button>
            </td>
            <td class="center">
              <button type="button" class="icon-btn edit" title="Edit" onclick="openMasterModal('menu', ${rawIdx})"><i class="fa-solid fa-pen"></i></button>
              <button type="button" class="icon-btn del" title="Hapus" onclick="deleteMasterItem('menu', ${rawIdx})"><i class="fa-solid fa-trash"></i></button>
            </td>
          </tr>`;
      }).join('') : `<tr><td colspan="6" class="empty">Menu tidak ditemukan.</td></tr>`;

      return `
        <div class="table-card">
          <div class="table-head">
            <span>Daftar Menu</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Menu</th>
                  <th class="right">Harga</th>
                  <th class="center">Satuan</th>
                  <th class="center">Status</th>
                  <th class="center">Aksi</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    function buildMasterKonsTableHtml() {
      const allItems = (state.data && state.data.master && state.data.master.allItems) ? state.data.master.allItems : [];
      const q = String(state.masterSearch || '').trim().toUpperCase();
      const filtered = q ? allItems.filter(r => String(r.nama || '').toUpperCase().includes(q)) : allItems;

      const body = filtered.length ? filtered.map((r, i) => {
        const rawIdx = allItems.indexOf(r);
        return `
          <tr>
            <td>${i + 1}</td>
            <td style="font-weight:600;color:var(--text-dark);">${escapeHtml(r.nama)}</td>
            <td class="num right">${fmt(r.harga)}</td>
            <td class="center">
              <button type="button" class="status-pill ${r.aktif ? 'on' : 'off'}" onclick="toggleMasterAktif('konsinyasi', ${rawIdx})">
                <i class="fa-solid ${r.aktif ? 'fa-circle-check' : 'fa-circle-xmark'}"></i>
                ${r.aktif ? 'Aktif' : 'Nonaktif'}
              </button>
            </td>
            <td class="center">
              <button type="button" class="icon-btn edit" title="Edit" onclick="openMasterModal('konsinyasi', ${rawIdx})"><i class="fa-solid fa-pen"></i></button>
              <button type="button" class="icon-btn del" title="Hapus" onclick="deleteMasterItem('konsinyasi', ${rawIdx})"><i class="fa-solid fa-trash"></i></button>
            </td>
          </tr>`;
      }).join('') : `<tr><td colspan="5" class="empty">Item konsinyasi tidak ditemukan.</td></tr>`;

      return `
        <div class="table-card">
          <div class="table-head">
            <span>Daftar Konsinyasi</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Item</th>
                  <th class="right">Harga</th>
                  <th class="center">Status</th>
                  <th class="center">Aksi</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    function openMasterModal(type, rawIdx = null) {
      const form = document.getElementById('masterForm');
      if (form) form.reset();
      document.getElementById('mType').value = type;
      document.getElementById('mSatuanField').style.display = type === 'menu' ? 'block' : 'none';
      document.getElementById('mNamaLabel').textContent = type === 'menu' ? 'Nama Menu' : 'Nama Item Konsinyasi';

      const list = type === 'menu'
        ? ((state.data && state.data.master && state.data.master.allMenu) || [])
        : ((state.data && state.data.master && state.data.master.allItems) || []);
      const item = (rawIdx !== null && list[rawIdx]) ? list[rawIdx] : null;

      if (item) {
        document.getElementById('masterModalTitle').textContent = type === 'menu' ? 'Edit Menu' : 'Edit Item Konsinyasi';
        document.getElementById('mId').value = item.id;
        document.getElementById('mNama').value = item.nama || '';
        document.getElementById('mHarga').value = item.harga ?? '';
        if (type === 'menu') document.getElementById('mSatuan').value = item.satuan || '';
        document.getElementById('mAktif').checked = item.aktif !== false;
      } else {
        document.getElementById('masterModalTitle').textContent = type === 'menu' ? 'Tambah Menu Baru' : 'Tambah Item Konsinyasi';
        document.getElementById('mId').value = '';
        document.getElementById('mAktif').checked = true;
      }

      const bg = document.getElementById('masterModalBg');
      bg.classList.add('open');
      bg.scrollTop = 0;
    }

    function closeMasterModal() {
      const bg = document.getElementById('masterModalBg');
      if (bg) bg.classList.remove('open');
    }

    async function submitMasterForm(e) {
      e.preventDefault();
      if (!sb) { alert('Isi SUPABASE_URL dan SUPABASE_ANON_KEY terlebih dahulu.'); return; }
      if (state.saving || state.actionBusy) return;

      const type = document.getElementById('mType').value;
      const id = document.getElementById('mId').value;
      const nama = document.getElementById('mNama').value.trim();
      const harga = Number(document.getElementById('mHarga').value) || 0;
      const satuan = document.getElementById('mSatuan').value.trim();
      const aktif = document.getElementById('mAktif').checked;

      if (!nama) { alert('Nama wajib diisi.'); return; }

      const table = type === 'menu' ? 'master_menu' : 'master_konsinyasi';
      const payload = type === 'menu' ? { nama, harga, satuan, aktif } : { nama, harga, aktif };

      state.saving = true;
      document.getElementById('btnMasterSave').disabled = true;
      setLoading('Menyimpan master...');
      try {
        let res;
        if (id) {
          res = await sb.from(table).update(payload).eq('id', normalizeDbId(id)).select();
          if (!res.error && (!Array.isArray(res.data) || res.data.length === 0)) {
            res = await sb.from(table).update(payload).eq('nama', nama).select();
          }
        } else {
          res = await sb.from(table).insert(payload).select();
          if (res.error && String(res.error.message || '').toLowerCase().includes('null value in column "id"')) {
            const masterObj = (state.data && state.data.master) ? state.data.master : {};
            const list = type === 'menu' ? (masterObj.allMenu || []) : (masterObj.allItems || []);
            const maxId = list.reduce((m, r) => Math.max(m, Number(r && r.id) || 0), 0);
            res = await sb.from(table).insert({ id: maxId + 1, ...payload }).select();
          }
        }
        if (res.error) throw res.error;
        closeMasterModal();
        await loadData();
        setLoading('Berhasil disimpan');
        window.setTimeout(() => {
          if (document.getElementById('statusLoading').textContent === 'Berhasil disimpan') setLoading('');
        }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan master: ' + (err && err.message ? err.message : err) + '\n\nPastikan kolom "aktif" sudah ditambahkan di Supabase SQL Editor.');
      } finally {
        state.saving = false;
        document.getElementById('btnMasterSave').disabled = false;
      }
    }

    async function toggleMasterAktif(type, rawIdx) {
      if (!sb || state.actionBusy) return;
      const list = type === 'menu'
        ? ((state.data && state.data.master && state.data.master.allMenu) || [])
        : ((state.data && state.data.master && state.data.master.allItems) || []);
      const item = list[rawIdx];
      if (!item) return;

      const table = type === 'menu' ? 'master_menu' : 'master_konsinyasi';
      const nextAktif = !(item.aktif !== false);
      state.actionBusy = true;
      setLoading('Memperbarui status...');
      try {
        const res = await sb.from(table).update({ aktif: nextAktif }).eq('id', item.id);
        if (res.error) throw res.error;
        await loadData();
      } catch (err) {
        setLoading('');
        alert('Gagal mengubah status aktif: ' + (err && err.message ? err.message : err) + '\n\nPastikan kolom "aktif" sudah ditambahkan di Supabase SQL Editor.');
      } finally {
        state.actionBusy = false;
      }
    }

    async function deleteMasterItem(type, rawIdx) {
      if (!sb || state.actionBusy) return;
      const list = type === 'menu'
        ? ((state.data && state.data.master && state.data.master.allMenu) || [])
        : ((state.data && state.data.master && state.data.master.allItems) || []);
      const item = list[rawIdx];
      if (!item || !confirm(`Hapus "${item.nama}" dari daftar master?`)) return;

      const table = type === 'menu' ? 'master_menu' : 'master_konsinyasi';
      state.actionBusy = true;
      setLoading('Menghapus...');
      try {
        const res = await sb.from(table).delete().eq('id', normalizeDbId(item.id)).select();
        if (!res.error && (!Array.isArray(res.data) || res.data.length === 0)) throw new Error('0 baris terhapus (cek RLS policy DELETE tabel ' + table + ').');
        if (res.error) throw res.error;
        await loadData();
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }


    // ==================== MANAJEMEN USER & MANAJEMEN APLIKASI ====================
    let pendingLogoData = null;

    function loadCachedSettings() {
      try {
        const raw = localStorage.getItem('kasir_app_settings');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            state.settings = { ...state.settings, ...parsed };
            applyBranding();
          }
        }
        if (state.tab === 'dashboard' && typeof renderTables === 'function') {
          renderTables();
        }
      } catch (e) {}
    }

    function setShortcutIcon(logo, name) {
      if (!logo) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const make = (size) => {
            const c = document.createElement('canvas');
            c.width = c.height = size;
            const g = c.getContext('2d');
            g.fillStyle = '#ffffff';
            g.fillRect(0, 0, size, size);
            const k = Math.min(size * 0.8 / img.width, size * 0.8 / img.height);
            g.drawImage(img, (size - img.width * k) / 2, (size - img.height * k) / 2, img.width * k, img.height * k);
            return c.toDataURL('image/png');
          };
          const link = (rel, href) => {
            let el = document.querySelector(`link[rel="${rel}"]`);
            if (!el) { el = document.createElement('link'); el.rel = rel; document.head.appendChild(el); }
            el.href = href;
          };
          link('icon', make(192));
          link('apple-touch-icon', make(180));
          const url = location.origin + location.pathname;
          const manifest = {
            name, short_name: name, start_url: url, scope: location.origin + '/',
            display: 'standalone', background_color: '#ffffff', theme_color: '#ea580c',
            icons: [192, 512].map(n => ({ src: make(n), sizes: `${n}x${n}`, type: 'image/png' }))
          };
          link('manifest', 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(manifest)));
        } catch (e) { console.warn('Ikon shortcut gagal dibuat', e); }
      };
      img.src = logo;
    }

    function applyBranding() {
      const cfg = state.settings || {};
      const appName = cfg.app_name || 'Kasir Resto';
      const appBadge = cfg.app_subtitle || 'SANGKURIANG';
      const restoName = cfg.resto_name || 'Sangkuriang Resto';

      document.title = (typeof IS_DEV_MODE !== 'undefined' && IS_DEV_MODE ? '[DEV] ' : '') + (restoName ? `${appName} - ${restoName}` : appName);
      const elAppName = document.getElementById('sideAppName');
      const elBadge = document.getElementById('sideAppBadge');
      const elResto = document.getElementById('sideRestoName');
      const elAvatar = document.getElementById('sideAvatar');
      const elLogo = document.getElementById('sideLogoBox');

      if (elAppName) elAppName.textContent = appName;
      if (elBadge) elBadge.textContent = appBadge;
      if (elResto) elResto.textContent = restoName;
      if (elAvatar) elAvatar.textContent = (restoName.trim().charAt(0) || 'R').toUpperCase();
      if (elLogo) {
        elLogo.innerHTML = cfg.logo_data
          ? `<img src="${cfg.logo_data}" alt="Logo">`
          : '<i class="fa-solid fa-fire-burner"></i>';
      }
      const lLogo = document.getElementById('loginLogoBox');
      const lName = document.getElementById('loginAppName');
      const lSub = document.getElementById('loginAppSub');
      if (lName) lName.textContent = appName;
      if (lSub) lSub.textContent = restoName;
      if (lLogo) {
        lLogo.innerHTML = cfg.logo_data
          ? `<img src="${cfg.logo_data}" alt="Logo">`
          : '<i class="fa-solid fa-fire-burner"></i>';
      }
      setShortcutIcon(cfg.logo_data, restoName);
      if (currentUser) {
        const elUName = document.getElementById('sideRestoName');
        const elUSub = document.getElementById('sideUserSub');
        if (elUName) elUName.textContent = currentUser.nama || currentUser.username;
        if (elUSub) elUSub.textContent = `@${currentUser.username} • ${currentUser.role}`;
        if (elAvatar) elAvatar.textContent = (String(currentUser.nama || currentUser.username || 'U').trim().charAt(0) || 'U').toUpperCase();
      }
    }

    async function fetchAppSettings() {
      if (!sb) return;
      try {
        const res = await sb.from('app_settings').select('*').eq('id', 1).maybeSingle();
        if (!res.error && res.data) {
          state.settings = {
            app_name: res.data.app_name || 'Kasir Resto',
            app_subtitle: res.data.app_subtitle || 'SANGKURIANG',
            resto_name: res.data.resto_name || 'Sangkuriang Resto',
            alamat: res.data.alamat || '',
            telp: res.data.telp || '',
            logo_data: res.data.logo_data || '',
            target_omset: Number(res.data.target_omset) > 0 ? Number(res.data.target_omset) : 110000000
          };
          try { localStorage.setItem('kasir_app_settings', JSON.stringify(state.settings)); } catch (e) {}
          applyBranding();
        }
      } catch (e) {}
    }


    const USER_ACTIVITY_KEY = 'kasir_user_last_active_map';
    function getUserActivityMap() {
      try {
        const raw = localStorage.getItem(USER_ACTIVITY_KEY);
        return raw ? (JSON.parse(raw) || {}) : {};
      } catch (e) { return {}; }
    }
    function touchUserActivity(username) {
      if (!username) return;
      try {
        const map = getUserActivityMap();
        map[String(username).trim().toLowerCase()] = new Date().toISOString();
        localStorage.setItem(USER_ACTIVITY_KEY, JSON.stringify(map));
      } catch (e) {}
    }
    function getUserLastActiveIso(u) {
      return (u && u.last_active) || '';
    }
    function isUserOnlineNow(u) {
      if (!u || !u.aktif) return false;
      if (currentUser && String(currentUser.username || '').trim().toLowerCase() === String(u.username || '').trim().toLowerCase()) {
        return true;
      }
      const iso = getUserLastActiveIso(u);
      if (!iso) return false;
      if (u.online === false) return false;
      // Toleransi 2 menit, termasuk selisih jam antar perangkat
      return Math.abs(Date.now() - new Date(iso).getTime()) <= 2 * 60 * 1000;
    }
    function fmtStatusOnlineText(u) {
      if (!u || !u.aktif) return '-';
      if (isUserOnlineNow(u)) return 'Online';
      const iso = getUserLastActiveIso(u);
      if (!iso) return '-';
      const d = new Date(iso);
      if (isNaN(d.getTime())) return '-';
      const jam = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      return `Terakhir ${jam}`;
    }

    async function fetchAppUsers() {
      if (!sb) return;
      try {
        const res = await sb.from('app_users').select(KOLOM_USER + ',online,last_active').order('id', { ascending: true });
        if (!res.error && Array.isArray(res.data)) {
          state.users = res.data.map(r => ({
            id: r.id,
            username: r.username || '',
            nama: r.nama || '',
            role: String(r.role || 'KASIR').toUpperCase(),
            aktif: r.aktif !== false,
            last_active: r.last_active || r.terakhir_aktif || '',
            online: r.online !== false,
            akses: parseUserAkses(r.akses, r.role)
          }));
          validateCurrentUserSession();
        }
      } catch (e) {}
    }

    function validateCurrentUserSession() {
      if (!currentUser || !currentUser.username) return;
      if (!Array.isArray(state.users) || !state.users.length) return;
      const uname = String(currentUser.username).trim().toLowerCase();
      const match = state.users.find(u => String(u.username || '').trim().toLowerCase() === uname);
      if (!match || match.aktif === false) {
        logout();
        showLoginError(!match ? 'Akun sudah dihapus oleh admin.' : 'Akun Anda sedang dinonaktifkan.');
      } else {
        currentUser = {
          ...currentUser,
          id: match.id,
          nama: match.nama || currentUser.nama,
          role: match.role || currentUser.role,
          aktif: match.aktif !== false,
          akses: match.akses
        };
        applyUserPermissions();
      }
    }

    function onUserSearch(val) {
      state.userSearch = val || '';
      const area = document.getElementById('usersTableWrap');
      if (area) area.innerHTML = buildUsersTableHtml();
    }

    function buildUsersSection() {
      if (currentUser && currentUser.username) touchUserActivity(currentUser.username);
      const list = state.users || [];
      const onlineCount = list.filter(u => isUserOnlineNow(u)).length;
      const nonaktifCount = list.filter(u => !u.aktif).length;
      return `
        <div class="master-toolbar" style="flex-wrap:wrap;gap:10px;">
          <div style="display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;">
            <span style="padding:5px 10px;border-radius:999px;background:rgba(16,185,129,0.14);color:#059669;border:1px solid rgba(16,185,129,0.3);display:inline-flex;align-items:center;gap:6px;">
              <i class="fa-solid fa-circle" style="font-size:8px;"></i>Online: ${onlineCount}
            </span>
            <span style="padding:5px 10px;border-radius:999px;background:rgba(239,68,68,0.12);color:#dc2626;border:1px solid rgba(239,68,68,0.28);display:inline-flex;align-items:center;gap:6px;">
              <i class="fa-solid fa-circle-xmark" style="font-size:10px;"></i>Nonaktif: ${nonaktifCount}
            </span>
          </div>
          <button type="button" class="btn-primary" onclick="openUserModal()">
            <i class="fa-solid fa-user-plus"></i><span>Tambah User</span>
          </button>
        </div>
        <div id="usersTableWrap">
          ${buildUsersTableHtml()}
        </div>`;
    }

    const ALL_PERMS = ['dashboard', 'kasir', 'waitress', 'jurnal', 'rekap', 'gaji', 'pengiriman_bahan', 'stok', 'belanja', 'kwitansi', 'master', 'users', 'settings', 'semua', 'sales', 'pesanan', 'pengeluaran', 'konsinyasi', 'qris', 'hutang', 'tambah', 'edit', 'hapus'];
    const KASIR_DEFAULT_PERMS = ['kasir', 'waitress', 'semua', 'sales', 'pesanan', 'pengeluaran', 'konsinyasi', 'tambah', 'edit'];
    const USER_DEFAULT_PERMS = ['dashboard', 'jurnal', 'rekap', 'gaji', 'pengiriman_bahan'];
    const PERM_LABELS = {
      dashboard: 'Dashboard',
      kasir: 'Kasir',
      waitress: 'Taking Order',
      jurnal: 'Jurnal',
      rekap: 'Rekap',
      gaji: 'Gaji & Kasbon',
      pengiriman_bahan: 'Pengiriman Bahan Baku & Pembayaran',
      stok: 'Stok',
      belanja: 'Data Belanja',
      kwitansi: 'Invoice & Kwitansi Pembayaran',
      master: 'Master',
      users: 'Manajemen User',
      settings: 'Manajemen Aplikasi',
      semua: 'Semua',
      sales: 'Sales',
      pesanan: 'Pesanan',
      pengeluaran: 'Pengeluaran',
      konsinyasi: 'Konsinyasi',
      qris: 'Data QRIS',
      hutang: 'Hutang',
      tambah: '+Tambah',
      edit: 'Edit',
      hapus: 'Hapus'
    };

    function parseUserAkses(raw, role) {
      if (Array.isArray(raw)) return raw;
      if (typeof raw === 'string' && raw.trim()) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        } catch (e) {}
      }
      const r = String(role || '').toUpperCase();
      if (r === 'ADMIN') return ALL_PERMS.slice();
      if (r === 'USER') return USER_DEFAULT_PERMS.slice();
      return KASIR_DEFAULT_PERMS.slice();
    }

    function applyPermPreset(preset) {
      const target = preset === 'ADMIN' ? ALL_PERMS : (preset === 'KASIR' ? KASIR_DEFAULT_PERMS : (preset === 'USER' ? USER_DEFAULT_PERMS : []));
      document.querySelectorAll('input[name="uAkses"]').forEach(cb => {
        cb.checked = target.includes(cb.value);
      });
    }

    function onUserRoleChange(role) {
      const isEdit = Boolean(document.getElementById('uId').value);
      if (!isEdit) applyPermPreset(role);
    }

    function getSelectedPerms() {
      const arr = [];
      document.querySelectorAll('input[name="uAkses"]:checked').forEach(cb => arr.push(cb.value));
      return arr;
    }

    function renderAksesSummary(akses) {
      const list = Array.isArray(akses) ? akses : [];
      if (list.length >= ALL_PERMS.length) {
        return '<span class="akses-pill all">Semua Akses</span>';
      }
      if (!list.length) {
        return '<span class="akses-pill">Tidak ada</span>';
      }
      const shown = list.slice(0, 3).map(k => `<span class="akses-pill">${escapeHtml(PERM_LABELS[k] || k)}</span>`).join('');
      const more = list.length > 3 ? `<span class="akses-pill">+${list.length - 3}</span>` : '';
      return shown + more;
    }

    function buildUsersTableHtml() {
      const list = state.users || [];
      const q = String(state.userSearch || '').trim().toUpperCase();
      const filtered = q
        ? list.filter(u => String(u.username).toUpperCase().includes(q) || String(u.nama).toUpperCase().includes(q))
        : list;

      const body = filtered.length ? filtered.map((u, i) => {
        const rawIdx = list.indexOf(u);
        const rClass = u.role === 'ADMIN' ? 'admin' : (u.role === 'USER' ? 'user' : 'kasir');
        return `
          <tr>
            <td>${i + 1}</td>
            <td style="font-weight:600;color:var(--text-dark);">${escapeHtml(u.username)}</td>
            <td>${escapeHtml(u.nama)}</td>
            <td class="center"><span class="role-badge ${rClass}">${escapeHtml(u.role)}</span></td>
            <td>${renderAksesSummary(u.akses)}</td>
            <td class="center">
              <button type="button" class="status-pill ${u.aktif ? 'on' : 'off'}" onclick="toggleUserAktif(${rawIdx})" title="Klik untuk ubah Aktif/Nonaktif">
                <i class="fa-solid ${u.aktif ? 'fa-circle-check' : 'fa-circle-xmark'}"></i>
                ${u.aktif ? 'Aktif' : 'Nonaktif'}
              </button>
            </td>
            <td class="center" style="font-size:12.5px;white-space:nowrap;min-width:140px;color:${isUserOnlineNow(u) ? '#059669' : 'var(--muted)'};font-weight:${isUserOnlineNow(u) ? '700' : '500'};">
              ${isUserOnlineNow(u) ? `<span style="display:inline-flex;align-items:center;gap:6px;"><i class="fa-solid fa-circle" style="font-size:8px;color:#10b981;"></i>Online</span>` : escapeHtml(fmtStatusOnlineText(u))}
            </td>
            <td class="center">
              <button type="button" class="icon-btn edit" title="Edit & Atur Hak Akses" onclick="openUserModal(${rawIdx})"><i class="fa-solid fa-pen"></i></button>
              <button type="button" class="icon-btn del" title="Hapus" onclick="deleteUser(${rawIdx})"><i class="fa-solid fa-trash"></i></button>
            </td>
          </tr>`;
      }).join('') : `<tr><td colspan="8" class="empty">Belum ada data user. Pastikan tabel <b>app_users</b> sudah dibuat di Supabase SQL Editor.</td></tr>`;

      return `
        <div class="table-card">
          <div class="table-head">
            <span>Daftar User &amp; Hak Akses</span>
            <span class="badge">${filtered.length} user</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Username</th>
                  <th>Nama Lengkap</th>
                  <th class="center">Role</th>
                  <th>Hak Akses</th>
                  <th class="center">Status</th>
                  <th class="center">Status Online</th>
                  <th class="center">Aksi</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    function openUserModal(rawIdx = null) {
      const form = document.getElementById('userForm');
      if (form) form.reset();
      const item = (rawIdx !== null && state.users[rawIdx]) ? state.users[rawIdx] : null;
      if (item) {
        document.getElementById('userModalTitle').textContent = 'Edit User';
        document.getElementById('uId').value = item.id;
        document.getElementById('uUsername').value = item.username;
        document.getElementById('uNama').value = item.nama;
        document.getElementById('uRole').value = item.role;
        document.getElementById('uAktif').checked = item.aktif !== false;
        const userPerms = parseUserAkses(item.akses, item.role);
        document.querySelectorAll('input[name="uAkses"]').forEach(cb => {
          cb.checked = userPerms.includes(cb.value);
        });
      } else {
        document.getElementById('userModalTitle').textContent = 'Tambah User Baru';
        document.getElementById('uId').value = '';
        document.getElementById('uRole').value = 'KASIR';
        document.getElementById('uAktif').checked = true;
        applyPermPreset('KASIR');
      }
      const bg = document.getElementById('userModalBg');
      bg.classList.add('open');
      bg.scrollTop = 0;
    }

    function closeUserModal() {
      const bg = document.getElementById('userModalBg');
      if (bg) bg.classList.remove('open');
    }

    async function submitUserForm(e) {
      e.preventDefault();
      if (!sb || state.saving || state.actionBusy) return;
      const id = document.getElementById('uId').value;
      const username = document.getElementById('uUsername').value.trim();
      const nama = document.getElementById('uNama').value.trim();
      const role = document.getElementById('uRole').value;
      const aktif = document.getElementById('uAktif').checked;

      if (!username || !nama) {
        alert('Username dan nama lengkap wajib diisi.');
        return;
      }

      const akses = getSelectedPerms();
      if (akses.includes('kasir') && !['semua', 'sales', 'pesanan', 'pengeluaran', 'konsinyasi', 'qris'].some(t => akses.includes(t))) {
        alert('Menu Kasir dicentang, pilih minimal satu Sub-Menu Kasir.');
        return;
      }
      const payload = { username, nama, role, aktif, akses };
      state.saving = true;
      document.getElementById('btnUserSave').disabled = true;
      setLoading('Menyimpan user...');
      try {
        const res = id
          ? await sb.from('app_users').update(payload).eq('id', id)
          : await sb.from('app_users').insert(payload);
        if (res.error) throw res.error;
        closeUserModal();
        await fetchAppUsers();
        renderTables();
        setLoading('Berhasil disimpan');
        window.setTimeout(() => {
          if (document.getElementById('statusLoading').textContent === 'Berhasil disimpan') setLoading('');
        }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan user: ' + (err && err.message ? err.message : err) + '\n\nPastikan tabel "app_users" sudah dibuat di Supabase SQL Editor.');
      } finally {
        state.saving = false;
        document.getElementById('btnUserSave').disabled = false;
      }
    }

    async function toggleUserAktif(rawIdx) {
      if (!sb || state.actionBusy) return;
      const u = state.users[rawIdx];
      if (!u) return;
      state.actionBusy = true;
      setLoading('Memperbarui status...');
      try {
        const res = await sb.from('app_users').update({ aktif: !(u.aktif !== false) }).eq('id', u.id);
        if (res.error) throw res.error;
        await fetchAppUsers();
        renderTables();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal memperbarui status user: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    async function deleteUser(rawIdx) {
      if (!sb || state.actionBusy) return;
      const u = state.users[rawIdx];
      if (!u || !confirm(`Hapus user "${u.username}"?`)) return;
      state.actionBusy = true;
      setLoading('Menghapus user...');
      try {
        const res = await sb.from('app_users').delete().eq('id', normalizeDbId(u.id)).select();
        if (!res.error && (!Array.isArray(res.data) || res.data.length === 0)) throw new Error('0 baris terhapus (cek RLS policy DELETE tabel app_users).');
        if (res.error) throw res.error;
        await fetchAppUsers();
        renderTables();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus user: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }


    // Editor Struk: hanya Owner/Admin. Preferensi disimpan di browser perangkat ini.
    function isReceiptEditorAdmin() {
      const role = String(currentUser && currentUser.role || '').toUpperCase();
      return role === 'OWNER' || role === 'ADMIN';
    }
    function getReceiptEditorConfig() {
      const defaults = {
        paper: '58',
        titleFont: '12.5',
        metaFont: '10',
        font: '10',
        grand: '14',
        top: '2',
        showLogo: false,
        logoSize: '42',
        family: 'Roboto'
      };
      try {
        const saved = JSON.parse(localStorage.getItem('kasir_receipt_editor') || '{}');
        return Object.assign({}, defaults, saved);
      } catch (e) { return defaults; }
    }
    function applyReceiptEditorConfig() {
      const c = getReceiptEditorConfig();
      const titlePx = Math.max(8.5, Number(c.titleFont) || 12.5);
      const metaPx = Math.max(8, Number(c.metaFont) || 10);
      const bodyPx = Math.max(8, Number(c.font) || 10);
      const grandPx = 12;
      const logoPx = Math.max(20, Math.min(96, Number(c.logoSize) || 42));
      let style = document.getElementById('receiptEditorDynamicStyle');
      if (!style) {
        style = document.createElement('style');
        style.id = 'receiptEditorDynamicStyle';
        document.head.appendChild(style);
      }
      style.textContent = `
        #printReceiptArea .receipt-logo { max-width: ${logoPx}px; max-height: ${logoPx}px; width: auto; height: auto; object-fit: contain; display: block; margin: 0 auto 4px; }
        #printReceiptArea h2 { font-size: ${titlePx}px !important; }
        #printReceiptArea .receipt-meta { font-size: ${metaPx}px !important; }
        #printReceiptArea .receipt-body, #printReceiptArea .receipt-body * { font-size: ${bodyPx}px !important; }
        #printReceiptArea .receipt-grand-total, #printReceiptArea .receipt-grand-total * { font-size: ${grandPx}px !important; font-weight: 800 !important; }
        @media print {
          @page { size: ${c.paper}mm auto; margin: ${c.top}mm 0 0 0; }
          #printReceiptArea { width: ${Math.max(50, Number(c.paper)-8)}mm !important; max-width: ${Math.max(50, Number(c.paper)-8)}mm !important; font-family: ${c.family}, Arial, sans-serif !important; font-size: ${bodyPx}px !important; }
          #printReceiptArea * { font-family: ${c.family}, Arial, sans-serif !important; }
          #printReceiptArea .receipt-logo { max-width: ${logoPx}px !important; max-height: ${logoPx}px !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          #printReceiptArea h2 { font-size: ${titlePx}px !important; line-height: 1.3 !important; }
          #printReceiptArea .receipt-meta { font-size: ${metaPx}px !important; }
          #printReceiptArea .receipt-body, #printReceiptArea .receipt-body * { font-size: ${bodyPx}px !important; }
          #printReceiptArea .receipt-grand-total, #printReceiptArea .receipt-grand-total * { font-size: ${grandPx}px !important; font-weight: 800 !important; }
        }`;
    }
    function refreshReceiptEditorPreview() {
      const box = document.getElementById('receiptEditorPreviewBox');
      if (!box) return;
      const showLogo = document.getElementById('receiptEditShowLogo')?.checked ?? true;
      const logoSize = Math.max(20, Math.min(96, Number(document.getElementById('receiptEditLogoSize')?.value) || 42));
      const titleFont = Math.max(8, Number(document.getElementById('receiptEditTitleFont')?.value) || 12);
      const metaFont = Math.max(8, Number(document.getElementById('receiptEditMetaFont')?.value) || 10);
      const font = Math.max(8, Number(document.getElementById('receiptEditFont')?.value) || 10);
      const grand = Math.max(9, Number(document.getElementById('receiptEditGrand')?.value) || 12);
      const cfg = state.settings || {};
      const logoSrc = (pendingLogoData !== null ? pendingLogoData : cfg.logo_data) || '';
      const resto = escapeHtml((cfg.resto_name || 'Sangkuriang Resto').toUpperCase());
      const alamat = escapeHtml(cfg.alamat || 'Jl. Raya Cijambe Subang KM11');
      const logoHtml = (showLogo && logoSrc)
        ? `<img src="${logoSrc}" alt="Logo Struk" style="max-width:${logoSize}px;max-height:${logoSize}px;object-fit:contain;display:block;margin:0 auto 4px;" />`
        : (showLogo ? `<div style="font-size:11px;color:var(--muted);text-align:center;margin-bottom:4px;">[Logo belum diatur di atas]</div>` : '');
      box.innerHTML = `
        ${logoHtml}
        <div style="font:700 ${titleFont}px Roboto,Arial,sans-serif;text-align:center;">${resto}</div>
        <div style="font:400 ${metaFont}px Roboto,Arial,sans-serif;text-align:center;margin:3px 0 6px;color:#475569;">${alamat}</div>
        <div style="font:400 ${font}px Roboto,Arial,sans-serif;border-top:1px dashed #999;padding-top:6px;">Menu makanan <span style="float:right">25,000</span></div>
        <div style="font:700 ${grand}px Roboto,Arial,sans-serif;text-align:right;margin-top:8px;">Grand Total Rp 25,000</div>`;
    }
    function saveReceiptEditor() {
      if (!isReceiptEditorAdmin()) { alert('Hanya Owner/Admin yang boleh mengubah desain struk.'); return; }
      const config = {
        paper: document.getElementById('receiptEditPaper').value,
        titleFont: document.getElementById('receiptEditTitleFont').value,
        metaFont: document.getElementById('receiptEditMetaFont').value,
        font: document.getElementById('receiptEditFont').value,
        grand: document.getElementById('receiptEditGrand').value,
        top: document.getElementById('receiptEditTop').value,
        showLogo: Boolean(document.getElementById('receiptEditShowLogo').checked),
        logoSize: document.getElementById('receiptEditLogoSize').value,
        family: 'Roboto'
      };
      try {
        localStorage.setItem('kasir_receipt_editor', JSON.stringify(config));
        applyReceiptEditorConfig();
        refreshReceiptEditorPreview();
        const status = document.getElementById('receiptEditorStatus');
        if (status) status.textContent = 'Pengaturan struk tersimpan di perangkat ini.';
        alert('Pengaturan struk berhasil disimpan.');
      } catch (e) { alert('Tidak dapat menyimpan pengaturan struk di perangkat ini.'); }
    }
    function resetReceiptEditor() {
      if (!isReceiptEditorAdmin()) return;
      localStorage.removeItem('kasir_receipt_editor');
      applyReceiptEditorConfig();
      if (state.tab === 'settings') renderTables();
    }
    function buildReceiptEditorHtml() {
      if (!isReceiptEditorAdmin()) return '';
      const c = getReceiptEditorConfig();
      return `
        <div class="settings-card" style="margin-top:16px;">
          <h3><i class="fa-solid fa-receipt"></i> Editor Struk (Logo &amp; Ukuran Huruf)</h3>
          <p class="settings-sub">Khusus Owner/Admin. Atur tampilan logo dan ukuran huruf struk. Logo diambil dari Logo Aplikasi/Resto di atas.</p>
          <div class="field">
            <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;">
              <input type="checkbox" id="receiptEditShowLogo" ${c.showLogo !== false ? 'checked' : ''} onchange="refreshReceiptEditorPreview()" style="width:auto;" />
              <span>Tampilkan Logo di Struk</span>
            </label>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">
            <div class="field">
              <label>Ukuran Logo (px)</label>
              <input type="number" id="receiptEditLogoSize" min="20" max="96" step="2" value="${escapeHtml(String(c.logoSize || 42))}" oninput="refreshReceiptEditorPreview()" />
            </div>
            <div class="field">
              <label>Ukuran kertas</label>
              <select id="receiptEditPaper" onchange="refreshReceiptEditorPreview()">
                <option value="58" ${c.paper==='58'?'selected':''}>58 mm</option>
                <option value="80" ${c.paper==='80'?'selected':''}>80 mm</option>
              </select>
            </div>
            <div class="field">
              <label>Jarak atas (mm)</label>
              <select id="receiptEditTop" onchange="refreshReceiptEditorPreview()">
                <option value="0" ${c.top==='0'?'selected':''}>0 mm</option>
                <option value="1" ${c.top==='1'?'selected':''}>1 mm</option>
                <option value="2" ${c.top==='2'?'selected':''}>2 mm</option>
                <option value="3" ${c.top==='3'?'selected':''}>3 mm</option>
                <option value="4" ${c.top==='4'?'selected':''}>4 mm</option>
              </select>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;">
            <div class="field">
              <label>Huruf Nama Resto (px)</label>
              <input type="number" id="receiptEditTitleFont" min="8" max="24" value="${escapeHtml(String(c.titleFont || 12.5))}" oninput="refreshReceiptEditorPreview()" />
            </div>
            <div class="field">
              <label>Huruf Alamat/Telp (px)</label>
              <input type="number" id="receiptEditMetaFont" min="8" max="18" value="${escapeHtml(String(c.metaFont || 10))}" oninput="refreshReceiptEditorPreview()" />
            </div>
            <div class="field">
              <label>Huruf Isi / Menu (px)</label>
              <input type="number" id="receiptEditFont" min="8" max="18" value="${escapeHtml(String(c.font || 10))}" oninput="refreshReceiptEditorPreview()" />
            </div>
            <div class="field">
              <label>Huruf Grand Total (px)</label>
              <input type="number" id="receiptEditGrand" min="9" max="24" value="${escapeHtml(String(c.grand || 14))}" oninput="refreshReceiptEditorPreview()" />
            </div>
          </div>
          <div id="receiptEditorPreviewBox" style="border:1px dashed var(--border);border-radius:12px;padding:12px;margin:12px 0;background:var(--surface-secondary,#f8fafc);"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-primary" onclick="saveReceiptEditor()"><i class="fa-solid fa-floppy-disk"></i> Simpan Desain Struk</button>
            <button type="button" class="btn-secondary" onclick="resetReceiptEditor()">Reset</button>
          </div>
          <p id="receiptEditorStatus" class="settings-sub" style="margin:10px 0 0;">Font Roboto. Pengaturan tersimpan pada browser/perangkat ini.</p>
        </div>`;
    }

    function buildSettingsSection() {
      const cfg = state.settings || {};
      const logoHtml = (pendingLogoData !== null ? pendingLogoData : cfg.logo_data)
        ? `<img src="${pendingLogoData !== null ? pendingLogoData : cfg.logo_data}" alt="Logo">`
        : '<i class="fa-solid fa-fire-burner"></i>';

      return `
        <div class="settings-card">
          <h3>Identitas &amp; Pengaturan Aplikasi</h3>
          <p class="settings-sub">Ubah nama aplikasi, badge sidebar, logo, dan informasi struk. Perubahan tersimpan ke tabel <b>app_settings</b> di Supabase.</p>
          <form id="settingsForm" onsubmit="submitSettingsForm(event)" novalidate>
            <div class="logo-upload-box">
              <div class="logo-preview" id="setLogoPreview">${logoHtml}</div>
              <div style="flex:1;min-width:190px;">
                <div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:4px;">Logo Aplikasi / Resto</div>
                <div style="font-size:12px;color:var(--muted);margin-bottom:8px;">Format PNG, JPG, atau WEBP. Otomatis dikompres sebelum disimpan.</div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                  <input type="file" id="setLogoFile" accept="image/*" onchange="onSettingsLogoChange(event)" style="font-size:12px;max-width:240px;" />
                  <button type="button" class="btn-outline" style="padding:6px 10px;font-size:12px;" onclick="resetSettingsLogo()">Hapus Logo</button>
                </div>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
              <div class="field">
                <label>Nama Aplikasi (Sidebar)</label>
                <input type="text" id="sAppName" value="${escapeHtml(cfg.app_name || '')}" />
              </div>
              <div class="field">
                <label>Subjudul / Badge (Sidebar)</label>
                <input type="text" id="sAppSubtitle" value="${escapeHtml(cfg.app_subtitle || '')}" />
              </div>
            </div>

            <div class="field">
              <label>Nama Resto (Header Struk &amp; Footer)</label>
              <input type="text" id="sRestoName" value="${escapeHtml(cfg.resto_name || '')}" />
            </div>

            <div class="field">
              <label>Alamat Resto (Struk)</label>
              <input type="text" id="sAlamat" value="${escapeHtml(cfg.alamat || '')}" />
            </div>

            <div class="field">
              <label>No. Telepon (Struk)</label>
              <input type="text" id="sTelp" value="${escapeHtml(cfg.telp || '')}" />
            </div>
            <div class="field">
              <label>Target Omset (Rp)</label>
              <input type="number" id="sTargetOmset" min="0" step="1000" inputmode="numeric" value="${escapeHtml(String(cfg.target_omset || 110000000))}" placeholder="110000000" />
            </div>

            <div style="display:flex;justify-content:flex-end;margin-top:16px;">
              <button type="submit" class="btn-primary" id="btnSettingsSave">
                <i class="fa-solid fa-floppy-disk"></i><span>Simpan Pengaturan</span>
              </button>
            </div>
          </form>
          ${buildReceiptEditorHtml()}
        </div>`;
    }

    function onSettingsLogoChange(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxW = 240;
          const scale = Math.min(1, maxW / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          pendingLogoData = canvas.toDataURL('image/png');
          const preview = document.getElementById('setLogoPreview');
          if (preview) preview.innerHTML = `<img src="${pendingLogoData}" alt="Logo">`;
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    function resetSettingsLogo() {
      pendingLogoData = '';
      const fileInput = document.getElementById('setLogoFile');
      if (fileInput) fileInput.value = '';
      const preview = document.getElementById('setLogoPreview');
      if (preview) preview.innerHTML = '<i class="fa-solid fa-fire-burner"></i>';
    }

    async function submitSettingsForm(e) {
      e.preventDefault();
      if (!sb || state.saving || state.actionBusy) return;

      const targetOmsetVal = Math.max(0, Number(document.getElementById('sTargetOmset')?.value) || 110000000);
      const payload = {
        id: 1,
        app_name: document.getElementById('sAppName').value.trim() || 'Kasir Resto',
        app_subtitle: document.getElementById('sAppSubtitle').value.trim(),
        resto_name: document.getElementById('sRestoName').value.trim() || 'Sangkuriang Resto',
        alamat: document.getElementById('sAlamat').value.trim(),
        telp: document.getElementById('sTelp').value.trim(),
        logo_data: pendingLogoData !== null ? pendingLogoData : (state.settings.logo_data || ''),
        target_omset: targetOmsetVal,
        updated_at: new Date().toISOString()
      };

      state.saving = true;
      const btn = document.getElementById('btnSettingsSave');
      if (btn) btn.disabled = true;
      setLoading('Menyimpan pengaturan...');
      try {
        let res = await sb.from('app_settings').upsert(payload, { onConflict: 'id' });
        if (res.error && String(res.error.message || '').toLowerCase().includes('target_omset')) {
          const fallbackPayload = { ...payload };
          delete fallbackPayload.target_omset;
          res = await sb.from('app_settings').upsert(fallbackPayload, { onConflict: 'id' });
        }
        if (res.error) throw res.error;
        state.settings = {
          app_name: payload.app_name,
          app_subtitle: payload.app_subtitle,
          resto_name: payload.resto_name,
          alamat: payload.alamat,
          telp: payload.telp,
          logo_data: payload.logo_data,
          target_omset: payload.target_omset
        };
        pendingLogoData = null;
        try { localStorage.setItem('kasir_app_settings', JSON.stringify(state.settings)); } catch (err) {}
        applyBranding();
        setLoading('Pengaturan tersimpan');
        window.setTimeout(() => {
          if (document.getElementById('statusLoading').textContent === 'Pengaturan tersimpan') setLoading('');
        }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan pengaturan: ' + (err && err.message ? err.message : err) + '\n\nPastikan tabel "app_settings" sudah dibuat di Supabase SQL Editor.');
      } finally {
        state.saving = false;
        if (btn) btn.disabled = false;
      }
    }


    // ==================== TAKING ORDER WAITRESS ====================
    let waitressCart = [];
    let waitressSearch = '';
    let waitressCategory = 'Gurame';
    let waitressMeja = '';
    let waitressCatatan = '';
    let waitressTipe = 'Makan di Tempat';

    const WAITRESS_CATEGORIES = [
      'Gurame',
      'Nila',
      'Ayam',
      'Cumi & Udang',
      'Nasi & Lainnya',
      'Minuman'
    ];

    function detectWaitressCategory(nama) {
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

    function selectWaitressCategory(cat) {
      waitressCategory = cat;
      document.querySelectorAll('.w-cat-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.wcat === cat);
      });
      const wrap = document.getElementById('waitressMenuGridWrap');
      if (wrap) wrap.innerHTML = buildWaitressMenuGridHtml();
    }

    function onWaitressSearch(val) {
      waitressSearch = val || '';
      const wrap = document.getElementById('waitressMenuGridWrap');
      if (wrap) wrap.innerHTML = buildWaitressMenuGridHtml();
    }

    function addWaitressItem(idx) {
      const menuList = (state.data && state.data.master && state.data.master.menu) ? state.data.master.menu : [];
      const item = menuList[idx];
      if (!item) return;
      const found = waitressCart.find(x => x.nama === item.nama);
      if (found) found.qty += 1;
      else waitressCart.push({ nama: item.nama, harga: Number(item.harga) || 0, qty: 1, satuan: item.satuan || '' });
      refreshWaitressCart();
    }

    function changeWaitressQty(i, delta) {
      if (!waitressCart[i]) return;
      waitressCart[i].qty += delta;
      if (waitressCart[i].qty <= 0) waitressCart.splice(i, 1);
      refreshWaitressCart();
    }

    function removeWaitressItem(i) {
      if (!waitressCart[i]) return;
      waitressCart.splice(i, 1);
      refreshWaitressCart();
    }

    function clearWaitressCart() {
      if (!waitressCart.length) return;
      if (!confirm('Hapus seluruh pesanan di Taking Order?')) return;
      waitressCart = [];
      waitressMeja = '';
      waitressCatatan = '';
      const mejaEl = document.getElementById('wMeja');
      const catEl = document.getElementById('wCatatan');
      if (mejaEl) mejaEl.value = '';
      if (catEl) catEl.value = '';
      refreshWaitressCart();
    }

    function refreshWaitressCart() {
      const wrap = document.getElementById('waitressCartWrap');
      if (wrap) wrap.innerHTML = buildWaitressCartHtml();
    }

    function buildWaitressMenuGridHtml() {
      const menuList = (state.data && state.data.master && state.data.master.menu) ? state.data.master.menu : [];
      const q = String(waitressSearch || '').trim().toUpperCase();
      const filtered = menuList
        .map((m, idx) => ({ m, idx, cat: detectWaitressCategory(m.nama) }))
        .filter(({ m, cat }) => {
          if (q) return String(m.nama || '').toUpperCase().includes(q);
          return cat === waitressCategory;
        });
      if (!filtered.length) {
        return '<div class="empty" style="padding:18px 8px;">Menu tidak ditemukan di kategori ini.</div>';
      }
      if (!q && (waitressCategory === 'Gurame' || waitressCategory === 'Nila' || waitressCategory === 'Cumi & Udang' || waitressCategory === 'Nasi & Lainnya')) {
        return renderGroupedFishGrid(filtered, 'waitress', 'addWaitressItem');
      }
      return `<div class="waitress-menu-grid">${filtered.map(({ m, idx }) => `
        <button type="button" class="w-menu-card" onclick="addWaitressItem(${idx})">
          <div class="w-menu-name">${escapeHtml(m.nama)}</div>
          <div class="w-menu-price">Rp ${fmt(m.harga)}</div>
        </button>`).join('')}</div>`;
    }

    function buildWaitressCartHtml() {
      const total = waitressCart.reduce((a, x) => a + (x.harga * x.qty), 0);
      const totalQty = waitressCart.reduce((a, x) => a + x.qty, 0);
      const itemsHtml = waitressCart.length
        ? waitressCart.map((x, i) => `
          <div class="w-cart-item">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:700;color:var(--text-dark);">${escapeHtml(x.nama)}</div>
              <div style="font-size:12px;color:var(--muted);">Rp ${fmt(x.harga)} × ${x.qty} = <b>Rp ${fmt(x.harga * x.qty)}</b></div>
            </div>
            <div class="w-qty-ctrl">
              <button type="button" class="w-qty-btn" onclick="changeWaitressQty(${i}, -1)">-</button>
              <span style="min-width:20px;text-align:center;font-weight:700;">${x.qty}</span>
              <button type="button" class="w-qty-btn" onclick="changeWaitressQty(${i}, 1)">+</button>
              <button type="button" class="w-qty-btn" title="Hapus item" aria-label="Hapus item" onclick="removeWaitressItem(${i})" style="color:var(--red);border-color:#fecaca;"><i class="fa-solid fa-trash"></i></button>
            </div>
          </div>`).join('')
        : '<div class="empty" style="padding:14px 8px;">Belum ada menu dipilih. Ketuk kartu menu di atas.</div>';

      return `
        <div class="w-order-scroll">${itemsHtml}</div>
        <div class="order-summary-total" style="margin-top:8px;padding-top:8px;font-size:15px;">
          <span>Total (${totalQty} item)</span>
          <span>Rp ${fmt(total)}</span>
        </div>
        <div style="display:flex;gap:8px;margin-top:8px;">
          <button type="button" class="btn-outline" style="flex:1;justify-content:center;padding:8px 10px;color:var(--red);border-color:#fecaca;" onclick="clearWaitressCart()"><i class="fa-solid fa-trash"></i> Hapus Pesanan</button>
          <button type="button" class="btn-primary" style="flex:2;justify-content:center;padding:8px 12px;" onclick="submitWaitressOrder()"><i class="fa-solid fa-paper-plane"></i> Kirim ke Kasir</button>
        </div>`;
    }

    function buildWaitressSection() {
      const namaUser = (currentUser && (currentUser.nama || currentUser.username)) || 'Waitress';
      const catTabsHtml = WAITRESS_CATEGORIES.map(cat => `
        <button type="button" class="w-cat-btn ${waitressCategory === cat ? 'active' : ''}" data-wcat="${escapeHtml(cat)}" onclick="selectWaitressCategory('${escapeHtml(cat)}')">
          ${escapeHtml(cat)}
        </button>`).join('');

      return `
        <div class="waitress-layout">
          <div class="card" style="padding:14px;">
            <div class="w-top-toolbar">
              <div class="master-search-wrap">
                <i class="fa-solid fa-magnifying-glass"></i>
                <input type="text" value="${escapeHtml(waitressSearch)}" oninput="onWaitressSearch(this.value)" placeholder="Cari..." />
              </div>
              <input type="text" id="wMeja" class="w-top-meja" value="${escapeHtml(waitressMeja)}" oninput="waitressMeja=this.value" placeholder="Meja" />
              <select id="wTipe" class="w-top-tipe" onchange="waitressTipe=this.value">
                <option value="Makan di Tempat" ${waitressTipe === 'Makan di Tempat' ? 'selected' : ''}>Dine-in</option>
                <option value="Bungkus" ${waitressTipe === 'Bungkus' ? 'selected' : ''}>Take Away</option>
              </select>
            </div>
            <div class="w-cat-tabs">${catTabsHtml}</div>
            <div class="w-menu-scroll" id="waitressMenuGridWrap">${buildWaitressMenuGridHtml()}</div>
          </div>

          <div class="card w-order-panel" style="padding:14px;">
            <h3 style="margin:0 0 8px;font-size:15px;font-weight:700;color:var(--text-dark);display:flex;justify-content:space-between;align-items:center;">
              <span><i class="fa-solid fa-receipt" style="color:var(--accent);"></i> Ringkasan Order</span>
              <span style="font-size:12px;font-weight:600;color:var(--muted);">${escapeHtml(namaUser)}</span>
            </h3>
            <div class="field" style="margin-bottom:6px;">
              <input type="text" id="wCatatan" value="${escapeHtml(waitressCatatan)}" oninput="waitressCatatan=this.value" placeholder="Catatan (opsional, mis: tidak pedas)" style="padding:7px 10px;font-size:13px;" />
            </div>
            <div id="waitressCartWrap">${buildWaitressCartHtml()}</div>
          </div>
        </div>`;
    }

    async function submitWaitressOrder() {
      if (!sb) { alert('Supabase belum dikonfigurasi.'); return; }
      if (!waitressCart.length) { alert('Pilih minimal satu menu terlebih dahulu.'); return; }
      const mejaRaw = (document.getElementById('wMeja')?.value || '').trim();
      if (!mejaRaw) { alert('Isi No. Meja atau Nama Pemesan.'); return; }
      const tipe = (document.getElementById('wTipe')?.value || 'Makan di Tempat').trim();
      const catatan = (document.getElementById('wCatatan')?.value || '').trim();
      const kasir = (currentUser && (currentUser.nama || currentUser.username)) || 'Waitress';
      const mejaLabel = mejaRaw + (tipe === 'Bungkus' ? ' (Bungkus)' : '') + (catatan ? ' - ' + catatan : '');
      const tanggal = (document.getElementById('datePicker')?.value) || new Date().toLocaleDateString('en-CA');
      const now = new Date();
      const waktu = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      const orderId = 'ORD-' + Date.now();
      const total = waitressCart.reduce((a, x) => a + (x.harga * x.qty), 0);

      const rowsToInsert = waitressCart.map(item => ({
        order_id: orderId,
        tanggal,
        waktu,
        kasir,
        meja: mejaLabel,
        metode: 'Cash',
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

      setLoading('Mengirim pesanan...');
      try {
        const res = await sb.from('pesanan').insert(rowsToInsert);
        if (res.error) throw res.error;
        waitressCart = [];
        waitressMeja = '';
        waitressCatatan = '';
        await loadData();
        setLoading('Pesanan terkirim ke Kasir');
        window.setTimeout(() => {
          if (document.getElementById('statusLoading').textContent === 'Pesanan terkirim ke Kasir') setLoading('');
        }, 3000);
        alert('Pesanan ' + mejaLabel + ' berhasil dikirim ke Kasir!');
      } catch (err) {
        setLoading('');
        alert('Gagal mengirim pesanan: ' + (err && err.message ? err.message : err));
      }
    }


    // ==================== AUTO-PRINT PESANAN BARU DI KASIR ====================
    const AUTO_PRINTED_KEY = 'sangkuriang_auto_printed_orders_v1';
    let autoPrintEnabled = localStorage.getItem('sangkuriang_auto_print_enabled') !== 'false';
    let autoPrintTimer = null;

    function getAutoPrintedSet() {
      try {
        const arr = JSON.parse(localStorage.getItem(AUTO_PRINTED_KEY) || '[]');
        return new Set(Array.isArray(arr) ? arr : []);
      } catch (e) { return new Set(); }
    }

    function saveAutoPrintedSet(set) {
      try {
        const arr = Array.from(set).slice(-300);
        localStorage.setItem(AUTO_PRINTED_KEY, JSON.stringify(arr));
      } catch (e) {}
    }

    function toggleAutoPrintKasir(checked) {
      autoPrintEnabled = Boolean(checked);
      localStorage.setItem('sangkuriang_auto_print_enabled', autoPrintEnabled ? 'true' : 'false');
    }

    // Info 1 baris ringkas sesuai contoh: "28 Des 2026 | 12:15 | Nita | L5"
    function formatInfoTiketPesanan(o) {
      const bulanPendek = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const tglRaw = String(o.tanggal || '').trim();
      let tglStr = tglRaw || '-';
      let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(tglRaw);
      if (m) {
        const bln = bulanPendek[Number(m[2]) - 1] || m[2];
        tglStr = Number(m[3]) + ' ' + bln + ' ' + m[1];
      } else {
        m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/.exec(tglRaw);
        if (m) tglStr = Number(m[1]) + ' ' + (bulanPendek[Number(m[2]) - 1] || m[2]) + ' ' + m[3];
      }
      const wRaw = String(o.waktu || '').trim();
      const mw = /^(\d{1,2}:\d{2})/.exec(wRaw);
      const jamStr = mw ? mw[1].padStart(5, '0') : wRaw;
      const parts = [tglStr];
      if (jamStr) parts.push(jamStr);
      parts.push(o.kasir || '-');
      parts.push(o.meja || '-');
      return parts.join(' | ');
    }

    // Tiket pesanan DAPUR / BAR sesuai contoh PDF:
    // - Tanpa header nama resto, hanya judul DAPUR / BAR
    // - 1 baris info ringkas di tengah
    // - Font monospace seragam (ukuran tetap), qty rata kanan & satuan di kolom sendiri
    // - Ukuran kertas auto sepanjang isi agar hemat kertas (tanpa sisa kosong panjang)
    function buildPesananAutoPrintHtml(input) {
      const daftar = (Array.isArray(input) ? input : [input]).filter(Boolean);
      // Kertas tiket pesanan dikunci 58mm (tidak ikut pengaturan kertas struk kasir)
      const paperMm = 58;
      const tickets = [];

      daftar.forEach(o => {
        const semua = Array.isArray(o.items) ? o.items : [];
        const isBar = x => detectWaitressCategory(x.menu || x.nama) === 'Minuman';
        [
          { judul: 'DAPUR', items: semua.filter(x => !isBar(x)) },
          { judul: 'BAR', items: semua.filter(isBar) }
        ].filter(g => g.items.length).forEach(g => {
          tickets.push({ judul: g.judul, meja: o.meja || '-', info: formatInfoTiketPesanan(o), items: g.items });
        });
      });

      const bodyHtml = tickets.map((t, i) => {
        const rows = t.items.map(x => {
          const tambahan = /\[TAMBAHAN\]/i.test(x.satuan || '') ? ' (TAMBAHAN)' : '';
          const namaFull = String(x.menu || x.nama || '-') + tambahan;
          const qty = String(Number(x.qty) || 1);
          const sat = String(satuanCetak(x) || '').toLowerCase();
          return `<div class="item"><div class="nm">${escapeHtml(namaFull)}</div><div class="qty">${escapeHtml(qty)}</div><div class="sat">${escapeHtml(sat)}</div></div>`;
        }).join('');
        const cls = i < tickets.length - 1 ? 'tiket pisah' : 'tiket';
        return `<section class="${cls}"><div class="judul">${t.judul}</div><div class="info">${escapeHtml(t.info)}</div><div class="garis atas"></div>${rows}<div class="garis"></div></section>`;
      }).join('');

      let judulDoc = 'Tiket Pesanan';
      if (tickets.length === 1) {
        judulDoc = `Tiket Pesanan ${tickets[0].judul === 'DAPUR' ? 'Dapur' : 'Bar'} - Meja ${tickets[0].meja}`;
      } else if (tickets.length > 1) {
        judulDoc = `Tiket Pesanan (${tickets.length} tiket)`;
      }

      return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(judulDoc)}</title>
        <style>
          @page { size: ${paperMm}mm auto; margin: 0; }
          html, body { margin: 0; padding: 0; background: #fff; }
          body { font-family: "Liberation Mono", "Courier New", Courier, monospace; color: #000; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .tiket { width: ${paperMm}mm; box-sizing: border-box; padding: 4mm 3mm 1.5mm 3mm; break-inside: avoid; page-break-inside: avoid; }
          .tiket.pisah { break-after: page; page-break-after: always; }
          .judul { text-align: center; font-weight: 700; font-size: 11pt; line-height: 1.2; margin: 0; }
          .info { text-align: center; font-weight: 700; font-size: 6.5pt; line-height: 1.25; margin: 1.2mm 0 0 0; }
          .garis { border-top: 1px dashed #000; margin: 2.5mm 0; height: 0; line-height: 0; }
          .garis.atas { margin-top: 1.5mm; }
          .item { display: grid; grid-template-columns: minmax(0, 1fr) 2ch 5ch; column-gap: 5px; align-items: baseline; font-size: 9.5pt; font-weight: 400; line-height: 1.35; margin: 0 0 1mm 0; }
          .nm { overflow-wrap: break-word; word-break: normal; min-width: 0; }
          .qty { text-align: right; white-space: nowrap; }
          .sat { text-align: left; white-space: nowrap; }
        </style></head><body>${bodyHtml}</body></html>`;
    }

    let autoPrintBtQueue = [];
    let autoPrintBtBusy = false;

    // satuan untuk struk order: dari pesanan, lalu master menu
    function satuanCetak(x) {
      const nama = String(x.menu || x.nama || '').trim().toLowerCase();
      const bersih = v => String(v || '').replace(/\s*\[TAMBAHAN\]\s*/gi, '').trim();
      const menu = ((state.data && state.data.master && state.data.master.allMenu) || []).find(m => String(m.nama || '').trim().toLowerCase() === nama);
      return bersih(x.satuan) || bersih(menu && menu.satuan) || (detectWaitressCategory(nama) === 'Minuman' ? 'gelas' : 'porsi');
    }

    function buildAutoOrderEscPosBytes(o) {
      const semua = Array.isArray(o.items) ? o.items : [];
      const isBar = x => detectWaitressCategory(x.menu || x.nama) === 'Minuman';
      const bagian = [
        { judul: 'DAPUR', items: semua.filter(x => !isBar(x)) },
        { judul: 'BAR', items: semua.filter(isBar) }
      ].filter(g => g.items.length);
      // Kertas 58mm = 32 kolom karakter standar (font 1x1)
      const width = 32;
      const garisIsi = '-'.repeat(width);
      const chunks = [];
      const pushBytes = (arr) => chunks.push(arr instanceof Uint8Array ? arr : new Uint8Array(arr));
      const pushLine = (txt) => {
        pushBytes(encodeEscPosText(txt));
        pushBytes([0x0A]);
      };
      const bungkusKata = (teks, maxLen) => {
        const potongan = [];
        String(teks || '').trim().split(/\s+/).filter(Boolean).forEach(k => {
          if (k.length <= maxLen) potongan.push(k);
          else for (let i = 0; i < k.length; i += maxLen) potongan.push(k.slice(i, i + maxLen));
        });
        const baris = [];
        let cur = '';
        potongan.forEach(k => {
          if (!cur) cur = k;
          else if (cur.length + 1 + k.length <= maxLen) cur += ' ' + k;
          else { baris.push(cur); cur = k; }
        });
        if (cur) baris.push(cur);
        return baris.length ? baris : ['-'];
      };

      // Info 1 baris sesuai contoh: "28 Des 2026 | 12:15 | Nita | L5"
      const infoRingkas = formatInfoTiketPesanan(o);

      bagian.forEach(g => {
        // Ukuran huruf seragam 1x1 dari atas sampai bawah tiket
        pushBytes([
          0x1B, 0x40,       // ESC @ reset printer
          0x1B, 0x61, 0x01, // ESC a 1 rata tengah untuk judul & info
          0x1B, 0x45, 0x01, // ESC E 1 tebal ON untuk judul & info
          0x1B, 0x21, 0x00, // ESC ! 0 ukuran font normal
          0x1D, 0x21, 0x00  // GS ! 0 ukuran karakter normal (1x1)
        ]);

        pushLine(g.judul);
        bungkusKata(infoRingkas, width).forEach(b => pushLine(b));

        pushBytes([0x1B, 0x61, 0x00, 0x1B, 0x45, 0x00]); // rata kiri, huruf normal (tidak tebal) untuk isi
        pushLine(garisIsi);

        const qtyArr = g.items.map(x => String(Number(x.qty) || 1));
        const satArr = g.items.map(x => String(satuanCetak(x) || '').toLowerCase());
        const kolomQty = Math.max(...qtyArr.map(s => s.length), 1);
        const kolomSat = Math.max(...satArr.map(s => s.length), 1);
        const lebarNama = Math.max(8, width - kolomQty - kolomSat - 4);

        g.items.forEach((x, idx) => {
          const tambahan = /\[TAMBAHAN\]/i.test(x.satuan || '') ? ' (TAMBAHAN)' : '';
          const namaFull = String(x.menu || x.nama || '-') + tambahan;
          const barisNama = bungkusKata(namaFull, lebarNama);
          pushLine(barisNama[0].padEnd(lebarNama, ' ') + '  ' + qtyArr[idx].padStart(kolomQty, ' ') + '  ' + satArr[idx]);
          barisNama.slice(1).forEach(sisa => pushLine(sisa)); // sejajar rata kiri dengan kolom nama
        });

        pushLine(garisIsi);
        pushBytes([0x0A, 0x0A, 0x1D, 0x56, 0x42, 0x00]); // jarak sobek tipis lalu potong (hemat kertas)
      });

      const totalLen = chunks.reduce((acc, a) => acc + a.length, 0);
      const out = new Uint8Array(totalLen);
      let offset = 0;
      chunks.forEach(a => { out.set(a, offset); offset += a.length; });
      return out;
    }

    function tandaiSudahCetak(id) {
      const set = getAutoPrintedSet();
      set.add(id);
      saveAutoPrintedSet(set);
    }

    // Pesanan baru menunggu di tombol ini; sekali ketuk semuanya dikirim ke RawBT
    function tampilTombolCetakPesanan() {
      let el = document.getElementById('autoPrintTertunda');
      if (!autoPrintBtQueue.length) { if (el) el.remove(); return; }
      if (!el) {
        el = document.createElement('button');
        el.type = 'button';
        el.id = 'autoPrintTertunda';
        el.className = 'btn-primary';
        el.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom, 0px));z-index:100000;justify-content:center;';
        el.onclick = cetakPesananTertunda;
        document.body.appendChild(el);
      }
      el.innerHTML = '<i class="fa-solid fa-print"></i><span>Cetak Pesanan (' + autoPrintBtQueue.length + ')</span>';
    }

    function cetakPesananTertunda() {
      if (!autoPrintBtQueue.length) return;
      try {
        const antrean = autoPrintBtQueue.slice();
        if (/Android/i.test(navigator.userAgent)) {
          // HP/tablet Android: kirim ESC/POS langsung ke RawBT
          const bagian = antrean.map(buildAutoOrderEscPosBytes);
          const bytes = new Uint8Array(bagian.reduce((n, x) => n + x.length, 0));
          let posisi = 0;
          bagian.forEach(x => { bytes.set(x, posisi); posisi += x.length; });
          kirimKeRawbt(bytes);
        } else {
          // Laptop/PC Windows (misalnya printer Rongta via driver Windows):
          // cetak HTML sesuai contoh lewat dialog Print browser (pilih printer thermal)
          cetakLewatFrame(buildPesananAutoPrintHtml(antrean));
        }
        antrean.forEach(o => tandaiSudahCetak(o.id));
        autoPrintBtQueue = [];
        tampilTombolCetakPesanan();
      } catch (err) {
        alert('Gagal cetak pesanan: ' + (err && err.message ? err.message : err));
      }
    }

    function autoPrintOrder(o) {
      if (!o || !o.id || autoPrintBtQueue.some(x => x.id === o.id)) return;
      autoPrintBtQueue.push(o);
    }

    async function checkNewOrdersForAutoPrint() {
      if (!sb || !autoPrintEnabled) return;
      // Hanya berjalan untuk user Kasir / Admin (bukan Waitress)
      const role = String((currentUser && currentUser.role) || '').toUpperCase();
      if (role !== 'KASIR' && role !== 'ADMIN' && role !== 'OWNER') return;
      if (state.tab === 'waitress') return;

      const tgl = (document.getElementById('datePicker')?.value) || new Date().toLocaleDateString('en-CA');
      try {
        const res = await sb.from('pesanan').select('*').eq('tanggal', tgl).order('id', { ascending: true });
        if (res.error || !Array.isArray(res.data)) return;

        const printedSet = getAutoPrintedSet();
        const isFirstBoot = printedSet.size === 0 && !sessionStorage.getItem('sangkuriang_autoprint_booted');
        const groups = {};
        res.data.forEach(r => {
          if (!groups[r.order_id]) {
            groups[r.order_id] = {
              id: r.order_id,
              tanggal: r.tanggal,
              waktu: r.waktu || '',
              kasir: r.kasir || '',
              meja: r.meja || '',
              metode: r.metode || 'Cash',
              totalAkhir: Number(r.total_akhir) || 0,
              items: []
            };
          }
          groups[r.order_id].items.push({
            menu: r.menu || '',
            harga: Number(r.harga) || 0,
            qty: Number(r.qty) || 1,
            satuan: r.satuan || ''
          });
        });

        const allOrders = Object.values(groups);
        if (isFirstBoot) {
          // Saat pertama kali dibuka, tandai pesanan lama agar tidak ikut tercetak ulang
          allOrders.forEach(o => printedSet.add(o.id));
          saveAutoPrintedSet(printedSet);
          sessionStorage.setItem('sangkuriang_autoprint_booted', '1');
          return;
        }

        let hasNew = false;
        allOrders.forEach(o => {
          if (!printedSet.has(o.id) && !autoPrintBtQueue.some(x => x.id === o.id)) {
            hasNew = true;
            autoPrintOrder(o); // ditandai tercetak setelah tombol diketuk
          }
        });
        tampilTombolCetakPesanan();
        if (hasNew) await loadData();
      } catch (e) {}
    }

    function startAutoPrintWatcher() {
      if (autoPrintTimer) return;
      autoPrintTimer = window.setInterval(checkNewOrdersForAutoPrint, 6000);
    }


    // ==================== AUTH & HAK AKSES ====================
    let currentUser = null;

    function hasPerm(perm) {
      if (!currentUser) return false;
      // Owner/Admin selalu mendapat akses ke seluruh menu utama.
      // Hak akses terbatas hanya diterapkan untuk role selain Owner/Admin.
      const role = String(currentUser.role || '').toUpperCase();
      if (role === 'OWNER' || role === 'ADMIN') return true;
      if (perm === 'users') return false; // hak akses hanya diatur Admin/Owner
      return parseUserAkses(currentUser.akses, role).includes(perm);
    }

    function getFirstAllowedTab() {
      const order = ['dashboard', 'waitress', 'semua', 'sales', 'pesanan', 'pengeluaran', 'konsinyasi', 'qris', 'jurnal', 'rekap', 'gaji', 'pengiriman_bahan', 'stok', 'belanja', 'kwitansi', 'hutang', 'master', 'users', 'settings'];
      for (const t of order) {
        if (t === 'pengiriman_bahan') {
          if (hasPerm('pengiriman_bahan') || hasPerm('hutang')) return t;
        } else if (hasPerm(t)) {
          return t;
        }
      }
      return '';
    }

    function applyUserPermissions() {
      const kasirTabs = ['semua', 'sales', 'pesanan', 'pengeluaran', 'konsinyasi', 'qris'];
      const hasAnyKasir = kasirTabs.some(t => hasPerm(t));

      const navDash = document.querySelector('.tab-btn[data-tab="dashboard"]');
      const navKasir = document.getElementById('navKasir');
      const navJurnal = document.querySelector('.tab-btn[data-tab="jurnal"]');
      const navGaji = document.querySelector('.tab-btn[data-tab="gaji"]');
      const navHutang = document.querySelector('.tab-btn[data-tab="hutang"]');
      const navPengiriman = document.querySelector('.tab-btn[data-tab="pengiriman_bahan"]');
      const navStok = document.querySelector('.tab-btn[data-tab="stok"]');
      const navKwitansi = document.querySelector('.tab-btn[data-tab="kwitansi"]');
      const navMaster = document.querySelector('.tab-btn[data-tab="master"]');
      const navUsers = document.querySelector('.tab-btn[data-tab="users"]');
      const navSettings = document.querySelector('.tab-btn[data-tab="settings"]');

      document.body.classList.toggle('tanpa-edit', !hasPerm('edit'));
      document.body.classList.toggle('tanpa-hapus', !hasPerm('hapus'));
      if (navDash) navDash.classList.toggle('hidden', !hasPerm('dashboard'));
      const navWaitress = document.querySelector('.tab-btn[data-tab="waitress"]');
      if (navWaitress) navWaitress.classList.toggle('hidden', !hasPerm('waitress'));
      if (navKasir) navKasir.classList.toggle('hidden', !hasAnyKasir);
      if (navJurnal) navJurnal.classList.toggle('hidden', !hasPerm('jurnal'));
      const navRekap = document.querySelector('.tab-btn[data-tab="rekap"]');
      if (navRekap) navRekap.classList.toggle('hidden', !hasPerm('rekap'));
      if (navGaji) navGaji.classList.toggle('hidden', !hasPerm('gaji'));
      if (navHutang) navHutang.classList.add('hidden');
      if (navPengiriman) navPengiriman.classList.toggle('hidden', !(hasPerm('pengiriman_bahan') || hasPerm('hutang')));
      if (navStok) navStok.classList.toggle('hidden', !hasPerm('stok'));
      const navBelanja = document.querySelector('.tab-btn[data-tab="belanja"]');
      if (navBelanja) navBelanja.classList.toggle('hidden', !hasPerm('belanja'));
      if (navKwitansi) navKwitansi.classList.toggle('hidden', !hasPerm('kwitansi'));
      if (navMaster) navMaster.classList.toggle('hidden', !hasPerm('master'));
      if (navUsers) navUsers.classList.toggle('hidden', !hasPerm('users'));
      const navLaporan = document.querySelector('.tab-btn[data-tab="laporan"]');
      if (navLaporan) navLaporan.classList.toggle('hidden', !bolehLaporan());
      if (navSettings) navSettings.classList.toggle('hidden', !hasPerm('settings'));

      document.querySelectorAll('.kasir-subtab').forEach(btn => {
        const t = btn.dataset.subtab;
        btn.classList.toggle('hidden', !(t === 'terjual' ? (hasPerm('pesanan') || hasPerm('konsinyasi')) : hasPerm(t)));
      });

      if (!kasirTabs.includes(lastKasirTab) || !hasPerm(lastKasirTab)) {
        lastKasirTab = kasirTabs.find(t => hasPerm(t)) || 'semua';
      }

      if (currentUser) {
        const elAvatar = document.getElementById('sideAvatar');
        const elUName = document.getElementById('sideRestoName');
        const elUSub = document.getElementById('sideUserSub');
        if (elUName) elUName.textContent = currentUser.nama || currentUser.username;
        if (elUSub) elUSub.textContent = `@${currentUser.username} • ${currentUser.role}`;
        if (elAvatar) elAvatar.textContent = (String(currentUser.nama || currentUser.username || 'U').trim().charAt(0) || 'U').toUpperCase();
      }
    }

    function toggleLoginPass() {
      const inp = document.getElementById('loginPassword');
      const icon = document.getElementById('loginEyeIcon');
      if (!inp || !icon) return;
      const isPass = inp.type === 'password';
      inp.type = isPass ? 'text' : 'password';
      icon.className = isPass ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
    }

    function showLoginError(msg) {
      const box = document.getElementById('loginError');
      if (!box) return;
      if (!msg) {
        box.textContent = '';
        box.classList.remove('show');
      } else {
        box.textContent = msg;
        box.classList.add('show');
      }
    }

    // Tandai akun yang sedang login di database, supaya terlihat dari perangkat lain
    async function kirimStatusOnline(id, online) {
      if (!sb || id == null) return;
      try {
        const res = await sb.rpc('set_online', { p_online: !!online });
        if (res.error) console.warn('Status online:', res.error.message);
      } catch (e) {}
    }

    async function segarkanStatusOnline() {
      if (!currentUser) return;
      await kirimStatusOnline(currentUser.id, true);
      await sinkronAkses();
      const bukaUser = () => currentUser && state.tab === 'master' && state.masterTab === 'users';
      if (bukaUser()) {
        await fetchAppUsers();
        if (bukaUser()) renderTables();
      }
    }
    window.setInterval(segarkanStatusOnline, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) segarkanStatusOnline(); });

    function enterApp(user) {
      currentUser = user;
      kirimStatusOnline(user.id, true);
      document.getElementById('loginView').classList.add('hidden');
      document.getElementById('appShell').classList.remove('hidden');
      applyBranding();
      applyUserPermissions();
      const startTab = getFirstAllowedTab();
      init();
      switchTab(startTab);
      sinkronAkses();
      riwayatMenu = [];
      updateTombolKembali();
      if (typeof startAutoPrintWatcher === 'function') startAutoPrintWatcher();
      aturTombolSalin();
    }

    const KOLOM_USER = 'id,username,nama,role,akses,aktif';
    function emailStaf(username) {
      return String(username || '').toLowerCase().replace(/[^a-z0-9._-]/g, '') + '@sangkuriang.local';
    }

    async function handleLogin(e) {
      e.preventDefault();
      showLoginError('');
      const username = document.getElementById('loginUsername').value.trim();
      const password = document.getElementById('loginPassword').value;

      if (!username || !password) {
        showLoginError('Username dan password wajib diisi.');
        return;
      }

      if (!sb) {
        showLoginError('Supabase belum dikonfigurasi.');
        return;
      }

      const btn = document.getElementById('btnLogin');
      if (btn) btn.disabled = true;

      try {
        const masuk = await sb.auth.signInWithPassword({ email: emailStaf(username), password });
        if (masuk.error) {
          showLoginError(masuk.error.status === 400 ? 'Username atau password salah.' : 'Gagal login: ' + masuk.error.message);
          return;
        }
        const res = await sb.from('app_users').select(KOLOM_USER).eq('auth_id', masuk.data.user.id).maybeSingle();
        if (res.error) throw res.error;
        if (!res.data) {
          await sb.auth.signOut();
          showLoginError('Akun belum terhubung atau nonaktif. Hubungi Admin.');
          return;
        }
        if (res.data.aktif === false) {
          showLoginError('Akun ini sedang dinonaktifkan oleh Admin.');
          return;
        }

        const userObj = {
          id: res.data.id,
          username: res.data.username,
          nama: res.data.nama || res.data.username,
          role: String(res.data.role || 'KASIR').toUpperCase(),
          akses: parseUserAkses(res.data.akses, res.data.role)
        };
        document.getElementById('loginPassword').value = '';
        enterApp(userObj);
      } catch (err) {
        showLoginError('Gagal login: ' + (err && err.message ? err.message : err));
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    function logout() {
      if (sb) {
        const tutup = () => sb.auth.signOut();
        if (currentUser) kirimStatusOnline(currentUser.id, false).finally(tutup); else tutup();
      }
      currentUser = null;
      try { localStorage.removeItem('kasir_session_user'); } catch (err) {}
      document.getElementById('appShell').classList.add('hidden');
      document.getElementById('loginView').classList.remove('hidden');
      document.getElementById('loginPassword').value = '';
      showLoginError('');
    }


    // Ambil data terbaru tanpa memuat ulang halaman
    async function sinkronData() {
      const btn = document.getElementById('btnSinkron');
      if (btn) btn.disabled = true;
      try {
        await sinkronAkses();
        if (!currentUser) return;
        belanjaDimuat = false;
        lapPdf.periode = lapPdf.reservasi = null;
        terjual.data = null;
        await loadData();
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    // ==================== PENJAGA HAK AKSES ====================
    // Ambil ulang hak akses dari database, supaya perubahan Admin langsung berlaku
    async function sinkronAkses() {
      if (!sb || !currentUser || currentUser.id == null) return;
      const id = currentUser.id;
      const res = await sb.from('app_users').select('id,username,nama,role,akses,aktif').eq('id', id).maybeSingle();
      if (res.error || !currentUser || currentUser.id !== id) return; // gangguan jaringan: jangan keluarkan user
      const u = res.data;
      if (!u || u.aktif === false) {
        logout();
        showLoginError('Akun ini sudah dinonaktifkan atau dihapus oleh Admin.');
        return;
      }
      const role = String(u.role || 'KASIR').toUpperCase();
      const baru = { username: u.username, nama: u.nama || u.username, role, akses: parseUserAkses(u.akses, role) };
      const sidik = x => JSON.stringify([x.username, x.nama, String(x.role).toUpperCase(), parseUserAkses(x.akses, x.role)]);
      if (sidik(currentUser) === sidik(baru)) return;
      Object.assign(currentUser, baru);
      applyUserPermissions();
      switchTab(state.tab);
    }

    function bolehBukaTab(tab) {
      if (tab === 'laporan') return bolehLaporan();
      if (tab === 'rekap') return hasPerm('rekap');
      if (tab === 'pengiriman_bahan' || tab === 'hutang') return hasPerm('pengiriman_bahan') || hasPerm('hutang');
      if (tab === 'terjual') return hasPerm('pesanan') || hasPerm('konsinyasi');
      if (ALL_PERMS.includes(tab) || tab === 'users') return hasPerm(tab);
      return true;
    }

    (function pasangPenjagaAkses() {
      const bukaTabAsli = switchTab;
      switchTab = function (tab, sedangKembali) {
        if (!bolehBukaTab(tab)) tab = getFirstAllowedTab();
        if (tab) return bukaTabAsli(tab, sedangKembali);
        const area = document.getElementById('tablesArea');
        if (area) area.innerHTML = '';
      };
      const tolak = () => alert('Anda tidak punya hak akses untuk tindakan ini. Hubungi Admin.');
      const jaga = (nama, boleh) => {
        const asli = window[nama];
        if (typeof asli !== 'function') { console.warn('Penjaga akses: fungsi tidak ada', nama); return; }
        window[nama] = function (...args) {
          if (boleh(args)) return asli.apply(this, args);
          if (args[0] && args[0].preventDefault) args[0].preventDefault();
          tolak();
        };
      };
      const admin = () => ['ADMIN', 'OWNER'].includes(String(currentUser && currentUser.role || '').toUpperCase());
      ['openUserModal', 'submitUserForm', 'toggleUserAktif', 'deleteUser'].forEach(n => jaga(n, admin));
      ['openAddModal', 'openQrisMasukModal', 'openJurnalPasteModal', 'submitJurnalPasteRows']
        .forEach(n => jaga(n, () => hasPerm('tambah')));
      ['loadKwitansiFromHistory', 'editEntry', 'editOrderByKey', 'editMasterKaryawan', 'openEditKasbon', 'simpanEditKasbon', 'toggleLunasByIndex']
        .forEach(n => jaga(n, () => hasPerm('edit')));
      ['removeEntryByIndex', 'removeEntry', 'deleteMasterAkun', 'deleteMasterKaryawan', 'deleteMasterItem',
       'deleteReservasiExpItem', 'deleteReservasiCard', 'deleteReservasiExp', 'hapusDataBelanja', 'deleteJurnal',
       'hapusDariEdit', 'hapusKasbon', 'deleteGaji', 'deleteHutang', 'hapusStokHarian', 'deletePengirimanBahan',
       'deleteKwitansi', 'deleteQrisPengeluaran'].forEach(n => jaga(n, () => hasPerm('hapus')));
      // Form yang dipakai untuk tambah (tanpa nomor baris) maupun edit
      ['openMasterAkunModal', 'openKaryawanModal', 'openQrisModal', 'openJurnalModal', 'openGajiModal',
       'openHutangModal', 'openPengirimanModal'].forEach(n => jaga(n, a => hasPerm(a[0] == null ? 'tambah' : 'edit')));
      jaga('openMasterModal', a => hasPerm(a[1] == null ? 'tambah' : 'edit'));
      jaga('openStokModal', () => hasPerm('tambah') || hasPerm('edit'));
    })();

    async function bootApp() {
      loadCachedSettings(); loadMasterKaryawan();
      fetchAppSettings();
      try { localStorage.removeItem('kasir_session_user'); } catch (err) {}
      try {
        const sesi = sb ? (await sb.auth.getSession()).data.session : null;
        if (sesi) {
          const res = await sb.from('app_users').select(KOLOM_USER).eq('auth_id', sesi.user.id).maybeSingle();
          if (res.data && res.data.aktif !== false) {
            const u = res.data;
            const role = String(u.role || 'KASIR').toUpperCase();
            touchUserActivity(u.username);
            enterApp({ id: u.id, username: u.username, nama: u.nama || u.username, role, akses: parseUserAkses(u.akses, role) });
            return;
          }
          await sb.auth.signOut();
        }
      } catch (err) { console.warn(err); }
      document.getElementById('appShell').classList.add('hidden');
      document.getElementById('loginView').classList.remove('hidden');
    }


    // ==================== RESERVASI (SUPABASE SYNC) ====================
    const RESERVASI_STORAGE_KEY = 'sangkuriang_reservasi_v1';
    let reservasiSyncError = '';

    function loadReservasiLocal() {
      try {
        const raw = localStorage.getItem(RESERVASI_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) { return []; }
    }

    function saveReservasiLocal(list) {
      state.reservasiList = Array.isArray(list) ? list : [];
      try { localStorage.setItem(RESERVASI_STORAGE_KEY, JSON.stringify(state.reservasiList)); } catch (e) {}
    }

    function normalizeReservasiRow(r) {
      let exp = [];
      if (Array.isArray(r.pengeluaran)) {
        exp = r.pengeluaran;
      } else if (typeof r.pengeluaran === 'string' && r.pengeluaran.trim()) {
        try { const p = JSON.parse(r.pengeluaran); if (Array.isArray(p)) exp = p; } catch (e) {}
      }
      return {
        id: String(r.id),
        tanggal: r.tanggal || '',
        nama: r.nama || '',
        uang_masuk: Number(r.uang_masuk) || 0,
        keterangan: r.keterangan || '',
        pengeluaran: exp
      };
    }

    async function fetchReservasi() {
      reservasiSyncError = '';
      const localRows = loadReservasiLocal().map(normalizeReservasiRow);
      if (!sb) {
        state.reservasiList = localRows;
        return;
      }
      try {
        const res = await sb
          .from('reservasi')
          .select('*')
          .order('tanggal', { ascending: false })
          .order('created_at', { ascending: false });
        if (res.error) throw res.error;
        const dbRows = (res.data || []).map(normalizeReservasiRow);
        if (!dbRows.length && localRows.length) {
          // Migrasi otomatis data lokal lama ke Supabase jika tabel masih kosong
          const toInsert = localRows.map(r => ({
            id: r.id,
            tanggal: r.tanggal || new Date().toLocaleDateString('en-CA'),
            nama: r.nama,
            uang_masuk: Number(r.uang_masuk) || 0,
            keterangan: r.keterangan || '',
            pengeluaran: Array.isArray(r.pengeluaran) ? r.pengeluaran : [],
            dibuat_oleh: (currentUser && (currentUser.username || currentUser.nama)) || ''
          }));
          const ins = await sb.from('reservasi').upsert(toInsert, { onConflict: 'id' }).select();
          if (!ins.error && Array.isArray(ins.data) && ins.data.length) {
            const migrated = ins.data.map(normalizeReservasiRow);
            saveReservasiLocal(migrated);
            return;
          }
        }
        saveReservasiLocal(dbRows);
      } catch (e) {
        reservasiSyncError = e && e.message ? e.message : String(e);
        console.warn('fetchReservasi fallback local:', e);
        state.reservasiList = localRows;
      }
    }

    function ensureReservasiLoaded() {
      if (!Array.isArray(state.reservasiList) || !state.reservasiList.length) {
        const localRows = loadReservasiLocal();
        if (localRows.length) state.reservasiList = localRows.map(normalizeReservasiRow);
      }
      if (sb && !state._reservasiFetchedOnce) {
        state._reservasiFetchedOnce = true;
        fetchReservasi().then(() => {
          if (state.tab === 'reservasi') renderTables();
        });
      }
    }

    async function addReservasiMasuk(e) {
      e.preventDefault();
      ensureReservasiLoaded();
      const tanggal = (document.getElementById('resTgl')?.value || new Date().toLocaleDateString('en-CA')).trim();
      const nama = (document.getElementById('resNama')?.value || '').trim();
      const uangMasuk = Math.max(0, Number(document.getElementById('resMasuk')?.value) || 0);
      const keterangan = (document.getElementById('resKet')?.value || '').trim();
      if (!nama || uangMasuk <= 0) {
        alert('Nama/acara reservasi dan uang masuk wajib diisi.');
        return;
      }
      const row = {
        id: 'RES-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        tanggal,
        nama,
        uang_masuk: uangMasuk,
        keterangan,
        pengeluaran: [],
        dibuat_oleh: (currentUser && (currentUser.username || currentUser.nama)) || ''
      };
      if (sb) {
        const res = await sb.from('reservasi').insert(row).select().single();
        if (res.error) {
          alert('Gagal simpan ke Supabase: ' + res.error.message);
          return;
        }
        await fetchReservasi();
      } else {
        saveReservasiLocal([normalizeReservasiRow(row), ...(state.reservasiList || [])]);
      }
      renderTables();
    }

    const RESERVASI_EXP_KEY = 'sangkuriang_reservasi_exp_v1';
    const RESERVASI_EXP_DB_ID = 'RES-PENGELUARAN-UMUM';

    function loadReservasiExpLocal() {
      try {
        const raw = localStorage.getItem(RESERVASI_EXP_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) { return []; }
    }

    function saveReservasiExpLocal(list) {
      state.reservasiExpList = Array.isArray(list) ? list : [];
      try { localStorage.setItem(RESERVASI_EXP_KEY, JSON.stringify(state.reservasiExpList)); } catch (e) {}
    }

    function getAllReservasiPengeluaran() {
      const seen = new Set();
      const result = [];
      (state.reservasiList || []).forEach(r => {
        (Array.isArray(r.pengeluaran) ? r.pengeluaran : []).forEach(x => {
          const key = String(x.id || '');
          if (key && seen.has(key)) return;
          if (key) seen.add(key);
          result.push({
            ...x,
            _source: 'card',
            _resId: r.id,
            tanggal: x.tanggal || r.tanggal || ''
          });
        });
      });
      (state.reservasiExpList || []).forEach(x => {
        const key = String(x.id || '');
        if (key && seen.has(key)) return;
        if (key) seen.add(key);
        result.push({ ...x, _source: 'direct' });
      });
      return result;
    }

    async function ensureReservasiExpRowInDb() {
      const existing = (state.reservasiList || []).find(r => String(r.id) === RESERVASI_EXP_DB_ID);
      if (existing) return existing;
      const today = (document.getElementById('datePicker')?.value) || new Date().toLocaleDateString('en-CA');
      const newRow = {
        id: RESERVASI_EXP_DB_ID,
        tanggal: today,
        nama: 'Pengeluaran Reservasi Umum',
        uang_masuk: 0,
        keterangan: 'SYS_EXP_POOL',
        pengeluaran: [],
        dibuat_oleh: (currentUser && (currentUser.username || currentUser.nama)) || ''
      };
      const ins = await sb.from('reservasi').upsert(newRow, { onConflict: 'id' }).select().single();
      if (ins.error) throw ins.error;
      return normalizeReservasiRow(ins.data || newRow);
    }

    async function addReservasiPengeluaran(e) {
      e.preventDefault();
      ensureReservasiLoaded();
      const ket = (document.getElementById('resExpKet')?.value || '').trim();
      const nominal = Math.max(0, Number(document.getElementById('resExpNominal')?.value) || 0);
      if (nominal <= 0) {
        alert('Isi nominal pengeluaran.');
        return;
      }
      const today = (document.getElementById('datePicker')?.value) || new Date().toLocaleDateString('en-CA');
      const expItem = {
        id: 'EXP-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
        tanggal: today,
        keterangan: ket || 'Pengeluaran',
        nominal
      };
      if (sb) {
        try {
          const pool = await ensureReservasiExpRowInDb();
          const nextExp = [expItem, ...(Array.isArray(pool.pengeluaran) ? pool.pengeluaran : [])];
          const res = await sb.from('reservasi').update({ pengeluaran: nextExp }).eq('id', RESERVASI_EXP_DB_ID).select();
          if (res.error) throw res.error;
          saveReservasiExpLocal(nextExp);
          await fetchReservasi();
          renderTables();
          return;
        } catch (err) {
          alert('Gagal sinkron pengeluaran ke Supabase: ' + (err && err.message ? err.message : err));
          return;
        }
      }
      const currentDirect = Array.isArray(state.reservasiExpList) ? state.reservasiExpList : loadReservasiExpLocal();
      saveReservasiExpLocal([expItem, ...currentDirect]);
      renderTables();
    }

    async function deleteReservasiExpItem(source, resId, expId) {
      if (source === 'direct') {
        const next = (state.reservasiExpList || []).filter(x => String(x.id) !== String(expId));
        saveReservasiExpLocal(next);
        if (sb) {
          const pool = (state.reservasiList || []).find(r => String(r.id) === RESERVASI_EXP_DB_ID);
          if (pool) {
            const nextPoolExp = (pool.pengeluaran || []).filter(x => String(x.id) !== String(expId));
            await sb.from('reservasi').update({ pengeluaran: nextPoolExp }).eq('id', RESERVASI_EXP_DB_ID);
            await fetchReservasi();
          }
        }
        renderTables();
        return;
      }
      await deleteReservasiExp(resId, expId);
    }

    async function deleteReservasiCard(resId) {
      if (!confirm('Hapus kartu reservasi ini beserta pengeluarannya?')) return;
      ensureReservasiLoaded();
      if (sb) {
        const res = await sb.from('reservasi').delete().eq('id', resId).select();
        if (res.error) {
          alert('Gagal hapus reservasi: ' + res.error.message);
          return;
        }
        await fetchReservasi();
      } else {
        const next = (state.reservasiList || []).filter(r => String(r.id) !== String(resId));
        saveReservasiLocal(next);
      }
      renderTables();
    }

    async function deleteReservasiExp(resId, expId) {
      ensureReservasiLoaded();
      const target = (state.reservasiList || []).find(r => String(r.id) === String(resId));
      if (!target) return;
      const nextExp = (target.pengeluaran || []).filter(x => String(x.id) !== String(expId));
      if (sb) {
        const res = await sb.from('reservasi').update({ pengeluaran: nextExp }).eq('id', resId).select();
        if (res.error) {
          alert('Gagal hapus pengeluaran: ' + res.error.message);
          return;
        }
        await fetchReservasi();
      } else {
        const next = (state.reservasiList || []).map(r => String(r.id) === String(resId) ? { ...r, pengeluaran: nextExp } : r);
        saveReservasiLocal(next);
      }
      renderTables();
    }

    function onReservasiSearch(val) {
      state.reservasiFilter = val || '';
      const wrap = document.getElementById('reservasiCardsWrap');
      if (wrap) wrap.innerHTML = buildReservasiCardsHtml();
    }

    function buildReservasiCardsHtml() {
      const q = String(state.reservasiFilter || '').trim().toUpperCase();
      const rows = (state.reservasiList || []).filter(r => {
        if (String(r.id) === RESERVASI_EXP_DB_ID) return false;
        if (!q) return true;
        return String(r.nama || '').toUpperCase().includes(q) || String(r.keterangan || '').toUpperCase().includes(q);
      });
      if (!rows.length) {
        return '<div class="card"><div class="empty">Belum ada kartu reservasi. Tambahkan uang masuk reservasi di bawah.</div></div>';
      }
      return rows.map(r => {
        const masuk = Number(r.uang_masuk) || 0;
        const exps = Array.isArray(r.pengeluaran) ? r.pengeluaran : [];
        const totalKeluar = exps.reduce((a, x) => a + (Number(x.nominal) || 0), 0);
        const sisa = masuk - totalKeluar;
        const expHtml = exps.length ? exps.map(x => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;background:#f8fafc;border:1px solid var(--border);border-radius:10px;font-size:13px;">
            <span>${escapeHtml(x.keterangan || 'Pengeluaran')}</span>
            <span style="display:flex;align-items:center;gap:8px;">
              <strong style="color:var(--red);font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">-${fmt(x.nominal)}</strong>
              <button type="button" class="icon-btn del" title="Hapus pengeluaran" onclick="deleteReservasiExp('${escapeHtml(r.id)}','${escapeHtml(x.id)}')"><i class="fa-solid fa-trash"></i></button>
            </span>
          </div>`).join('') : '<div style="font-size:12.5px;color:var(--muted);">Belum ada pengeluaran.</div>';

        return `
          <div class="card" style="display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
              <div>
                <div style="font-size:16px;font-weight:800;color:var(--text-dark);">${escapeHtml(r.nama)}</div>
                <div style="font-size:12px;color:var(--muted);">${escapeHtml(fmtShortIdDate(r.tanggal))}${r.keterangan ? ' • ' + escapeHtml(r.keterangan) : ''}</div>
              </div>
              <button type="button" class="icon-btn del" title="Hapus kartu" onclick="deleteReservasiCard('${escapeHtml(r.id)}')"><i class="fa-solid fa-trash"></i></button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:10px 12px;background:#f8fafc;border-radius:12px;border:1px solid var(--border);">
              <div>
                <div class="label" style="margin-bottom:2px;">Uang Masuk</div>
                <div class="big-num green" style="font-size:16px;font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">${fmt(masuk)}</div>
              </div>
              <div>
                <div class="label" style="margin-bottom:2px;">Pengeluaran</div>
                <div class="big-num red" style="font-size:16px;font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">${fmt(totalKeluar)}</div>
              </div>
              <div>
                <div class="label" style="margin-bottom:2px;">Sisa</div>
                <div class="big-num ${sisa < 0 ? 'red' : 'orange'}" style="font-size:16px;font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">${fmt(sisa)}</div>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              <div class="label" style="margin:0;">Rincian Pengeluaran</div>
              ${expHtml}
            </div>
          </div>`;
      }).join('');
    }

    function buildReservasiSection() {
      ensureReservasiLoaded();
      if (!Array.isArray(state.reservasiExpList) || !state.reservasiExpList.length) {
        const localExp = loadReservasiExpLocal();
        if (localExp.length) state.reservasiExpList = localExp;
      }
      const today = (document.getElementById('datePicker')?.value) || new Date().toLocaleDateString('en-CA');
      const list = state.reservasiList || [];
      const totalMasuk = list.reduce((a, r) => a + (Number(r.uang_masuk) || 0), 0);
      const allExp = getAllReservasiPengeluaran();
      const totalKeluar = allExp.reduce((a, x) => a + (Number(x.nominal) || 0), 0);
      const totalSisa = totalMasuk - totalKeluar;

      const expListHtml = allExp.length ? allExp.map(x => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 12px;background:#f8fafc;border:1px solid var(--border);border-radius:10px;font-size:13px;">
          <div>
            <strong>${escapeHtml(x.keterangan || 'Pengeluaran')}</strong>
            ${x.tanggal ? `<span style="color:var(--muted);font-size:11.5px;margin-left:6px;">${escapeHtml(fmtShortIdDate(x.tanggal))}</span>` : ''}
          </div>
          <span style="display:flex;align-items:center;gap:8px;">
            <strong style="color:var(--red);font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">-${fmt(x.nominal)}</strong>
            <button type="button" class="icon-btn del" title="Hapus pengeluaran" onclick="deleteReservasiExpItem('${escapeHtml(x._source || 'direct')}','${escapeHtml(x._resId || '')}','${escapeHtml(x.id)}')"><i class="fa-solid fa-trash"></i></button>
          </span>
        </div>`).join('') : '<div style="font-size:12.5px;color:var(--muted);">Belum ada pengeluaran reservasi.</div>';

      return `
        <div class="card" style="padding:12px 16px;">
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;">
            <div><div class="label" style="margin-bottom:2px;">Total Uang Masuk</div><div class="big-num green" style="font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">${fmt(totalMasuk)}</div></div>
            <div><div class="label" style="margin-bottom:2px;">Total Pengeluaran</div><div class="big-num red" style="font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">${fmt(totalKeluar)}</div></div>
            <div><div class="label" style="margin-bottom:2px;">Total Sisa</div><div class="big-num ${totalSisa < 0 ? 'red' : 'orange'}" style="font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">${fmt(totalSisa)}</div></div>
          </div>
        </div>

        <div class="card" style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div class="label" style="margin:0;">Daftar Pengeluaran Reservasi</div>
            <strong style="color:var(--red);font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">-${fmt(totalKeluar)}</strong>
          </div>
          ${expListHtml}
        </div>

        ${reservasiSyncError ? `<div class="config-banner">Sinkronisasi Supabase Reservasi: ${escapeHtml(reservasiSyncError)} (menampilkan cache lokal).</div>` : ''}
        <div class="master-toolbar">
          <div class="master-search-wrap" style="max-width:280px;">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="text" value="${escapeHtml(state.reservasiFilter)}" oninput="onReservasiSearch(this.value)" placeholder="Cari reservasi..." />
          </div>
          <button type="button" class="btn-outline" onclick="state._reservasiFetchedOnce=false;fetchReservasi().then(()=>renderTables())"><i class="fa-solid fa-rotate"></i><span>Sinkronkan</span></button>
        </div>

        <div id="reservasiCardsWrap" style="display:flex;flex-direction:column;gap:12px;">
          ${buildReservasiCardsHtml()}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;">
          <div class="card">
            <h3 style="margin:0 0 12px;font-size:15px;font-weight:700;color:var(--text-dark);">Input Uang Masuk Reservasi</h3>
            <form onsubmit="addReservasiMasuk(event)" novalidate>
              <div class="field"><label>Tanggal</label><input type="date" id="resTgl" value="${escapeHtml(today)}" required /></div>
              <div class="field"><label>Nama / Acara Reservasi</label><input type="text" id="resNama" placeholder="Contoh: Rombongan / Keluarga" required /></div>
              <div class="field"><label>Uang Masuk (Rp)</label><input type="number" id="resMasuk" min="0" inputmode="numeric" required /></div>
              <div class="field"><label>Keterangan</label><input type="text" id="resKet" placeholder="DP / Pelunasan" /></div>
              <button type="submit" class="btn-primary" style="width:100%;justify-content:center;"><i class="fa-solid fa-plus"></i><span>Simpan Uang Masuk</span></button>
            </form>
          </div>

          <div class="card">
            <h3 style="margin:0 0 12px;font-size:15px;font-weight:700;color:var(--text-dark);">Input Pengeluaran Reservasi</h3>
            <form onsubmit="addReservasiPengeluaran(event)" novalidate>
              <div class="field"><label>Keterangan Pengeluaran</label><input type="text" id="resExpKet" placeholder="Contoh: Es / Bahan / Dekor" required /></div>
              <div class="field"><label>Nominal Pengeluaran (Rp)</label><input type="number" id="resExpNominal" min="0" inputmode="numeric" required /></div>
              <button type="submit" class="btn-outline" style="width:100%;justify-content:center;color:var(--red);border-color:#fecaca;"><i class="fa-solid fa-minus"></i><span>Simpan Pengeluaran</span></button>
            </form>
          </div>
        </div>`;
    }

    // ==================== MODUL JURNAL, GAJI & KASBON, HUTANG & PEMBAYARAN ====================
    function fmtShortIdDate(str) {
      if (!str) return '-';
      const m = String(str).match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (!m) return String(str);
      const bln = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
      return `${m[3]}-${bln[Number(m[2]) - 1] || m[2]}-${m[1].slice(-2)}`;
    }

    function normalizePeriode(val) {
      const s = String(val || '').trim();
      const m = s.match(/^(\d{4})-(\d{2})/);
      if (m) return `${m[1]}-${m[2]}`;
      return s;
    }

    // ---------- JURNAL ----------
        // ---------- TEMPEL LANGSUNG KE KOLOM JURNAL ----------
    function ensureJurnalPasteModal() {
      if (document.getElementById('jurnalPasteModalBg')) return;
      const bg = document.createElement('div');
      bg.id = 'jurnalPasteModalBg';
      bg.className = 'modal-bg';
      bg.onclick = (e) => { if (e.target === bg) closeJurnalPasteModal(); };
      bg.innerHTML = `
        <div class="modal" style="max-width:620px;">
          <div class="modal-head">
            <h3>Tempel Data Jurnal (Langsung ke Kolom)</h3>
            <button type="button" class="modal-close" onclick="closeJurnalPasteModal()" aria-label="Tutup">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          <div class="modal-body">
            <div class="field">
              <label>Tanggal Default (jika kolom tanggal di baris kosong)</label>
              <input type="date" id="jpDefaultTanggal" />
            </div>
            <div class="field">
              <label>Tempel Baris Data (Spasi / Tab / Titik Koma / Koma: Tanggal | No.Reg | Keterangan | Nama Akun | Jumlah)</label>
              <textarea id="jpRawText" class="kwt-textarea" style="min-height:140px;font-family:monospace;font-size:13px;" oninput="previewJurnalPasteRows()" onpaste="setTimeout(previewJurnalPasteRows, 30)" placeholder="2026-12-27&#9;REG-01&#9;Belanja sayur&#9;Beban Bahan Baku&#9;150000"></textarea>
            </div>
            <div id="jpPreviewWrap" class="table-wrap" style="max-height:220px;border:1px solid var(--border);border-radius:12px;"></div>
            <div class="modal-actions">
              <button type="button" class="btn-outline" onclick="closeJurnalPasteModal()">Batal</button>
              <button type="button" class="btn-primary" id="btnJurnalPasteSave" onclick="submitJurnalPasteRows()">
                <i class="fa-solid fa-floppy-disk"></i><span>Simpan ke Jurnal</span>
              </button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(bg);
    }

        function isAdminJurnalUser() {
      const role = String((currentUser && currentUser.role) || '').toUpperCase();
      return role === 'ADMIN' || role === 'OWNER';
    }

    function openJurnalPasteModal() {
      if (!isAdminJurnalUser()) { alert('Fitur Tempel Jurnal hanya untuk Admin.'); return; }
      ensureJurnalPasteModal();
      const tglInp = document.getElementById('jpDefaultTanggal');
      const rawInp = document.getElementById('jpRawText');
      if (tglInp) tglInp.value = document.getElementById('datePicker')?.value || new Date().toLocaleDateString('en-CA');
      if (rawInp) rawInp.value = '';
      previewJurnalPasteRows();
      const bg = document.getElementById('jurnalPasteModalBg');
      if (bg) { bg.classList.add('open'); bg.scrollTop = 0; }
      setTimeout(() => { if (rawInp) rawInp.focus(); }, 60);
    }

    function closeJurnalPasteModal() {
      const bg = document.getElementById('jurnalPasteModalBg');
      if (bg) bg.classList.remove('open');
    }

    function normalizePasteDate(raw, fallback) {
      const s = String(raw || '').trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
      const m1 = s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
      if (m1) return `${m1[3]}-${m1[2].padStart(2,'0')}-${m1[1].padStart(2,'0')}`;
      return fallback;
    }

    function parsePasteNumber(raw) {
      let s = String(raw ?? '').trim();
      if (!s) return 0;
      s = s.replace(/^(?:Rp|IDR)\s*/i, '').replace(/\s+/g, '');
      const neg = s.startsWith('-') ? -1 : 1;
      s = s.replace(/^[+-]/, '');
      if (!s) return 0;
      if (/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(s)) {
        return neg * (Number(s.replace(/,/g, '')) || 0);
      }
      if (/^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(s)) {
        return neg * (Number(s.replace(/\./g, '').replace(',', '.')) || 0);
      }
      if (/^\d+,\d{1,2}$/.test(s)) {
        return neg * (Number(s.replace(',', '.')) || 0);
      }
      const cleaned = s.replace(/[^0-9.]/g, '');
      return neg * (Number(cleaned) || 0);
    }

    function splitJurnalPasteLine(line) {
      const trimmed = String(line || '').trim();
      if (!trimmed) return [];
      if (trimmed.includes('\t')) {
        return trimmed.split('\t').map(p => p.trim()).filter(Boolean);
      }
      if (trimmed.includes(';')) {
        return trimmed.split(';').map(p => p.trim()).filter(Boolean);
      }
      if (/\s{2,}/.test(trimmed)) {
        const chunks = trimmed.split(/\s{2,}/).map(p => p.trim()).filter(Boolean);
        // Gabungkan kembali pecahan angka berkoma seperti "1," dan "860,000"
        const merged = [];
        for (const ch of chunks) {
          if (merged.length && /^\d{1,3}(?:,\d{3})*,$/.test(merged[merged.length - 1]) && /^\d{3}(?:,\d{3})*$/.test(ch)) {
            merged[merged.length - 1] += ch;
          } else {
            merged.push(ch);
          }
        }
        return merged;
      }
      // Fallback koma / spasi tunggal dengan perlindungan angka berkoma (1,860,000)
      const tokens = trimmed.match(/(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|[^\s,]+(?:\s+&\s+[^\s,]+)*)/g) || [];
      return tokens.map(t => t.trim()).filter(Boolean);
    }

    function parseJurnalPasteRows() {
      const fallbackTgl = document.getElementById('jpDefaultTanggal')?.value || new Date().toLocaleDateString('en-CA');
      const raw = String(document.getElementById('jpRawText')?.value || '');
      const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const akunList = Array.isArray(state.dbAkun) ? state.dbAkun : [];
      const akunMap = new Map(akunList.map(a => [String(a.nama_akun || '').trim().replace(/\s+/g, ' ').toLowerCase(), a]));
      const rows = [];

      const isAmountToken = (tok) => /^(?:Rp\s*)?-?\d{1,3}(?:[,\s]\d{3})*(?:\.\d+)?$|^-?\d+(?:[.,]\d+)?$/i.test(String(tok || '').trim());
      const isDateToken = (tok) => /^(\d{4}-\d{2}-\d{2}|\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})$/.test(String(tok || '').trim());

      lines.forEach(line => {
        let parts = splitJurnalPasteLine(line);
        if (!parts.length) return;

        // Jika masih terpecah menjadi token kata per kata (spasi tunggal), gabungkan nominal di akhir & cocokkan nama akun
        if (parts.length > 5 && !line.includes('\t') && !line.includes(';')) {
          let tanggal = fallbackTgl;
          let idx = 0;
          if (isDateToken(parts[0])) {
            tanggal = normalizePasteDate(parts[0], fallbackTgl);
            idx = 1;
          }
          let jumlah = 0;
          let endIdx = parts.length;
          if (endIdx > idx && isAmountToken(parts[endIdx - 1])) {
            jumlah = parsePasteNumber(parts[endIdx - 1]);
            endIdx -= 1;
          }
          const rest = parts.slice(idx, endIdx);
          const restUpper = rest.join(' ').toUpperCase();
          let matchedAkun = null;
          let bestLen = -1;
          akunList.forEach(a => {
            const akName = String(a.nama_akun || '').trim().replace(/\s+/g, ' ');
            if (!akName) return;
            const akUpper = akName.toUpperCase();
            if (restUpper.endsWith(' ' + akUpper) || restUpper === akUpper) {
              if (akUpper.length > bestLen) {
                bestLen = akUpper.length;
                matchedAkun = a;
              }
            }
          });
          let keterangan = rest.join(' ');
          let nama_akun = '';
          if (matchedAkun) {
            nama_akun = matchedAkun.nama_akun;
            const cutPos = restUpper.lastIndexOf(String(matchedAkun.nama_akun || '').trim().toUpperCase());
            if (cutPos > 0) keterangan = rest.join(' ').slice(0, cutPos).trim();
            else if (cutPos === 0) keterangan = nama_akun;
          } else if (rest.length >= 2) {
            nama_akun = rest[rest.length - 1];
            keterangan = rest.slice(0, -1).join(' ');
          }
          const kodeClean = matchedAkun ? String(matchedAkun.kode_akun || '').trim() : '';
          rows.push({
            tanggal,
            no_reg: '',
            keterangan: keterangan || nama_akun || 'Jurnal',
            kode_akun: kodeClean || null,
            nama_akun: matchedAkun ? matchedAkun.nama_akun : nama_akun,
            pos: matchedAkun ? (matchedAkun.pos || '') : '',
            tipe_arus: matchedAkun ? (matchedAkun.tipe_arus || 'Debet') : 'Debet',
            jumlah
          });
          return;
        }

        let tanggal = fallbackTgl;
        let no_reg = '';
        let keterangan = '';
        let nama_akun = '';
        let jumlah = 0;

        if (isDateToken(parts[0])) {
          tanggal = normalizePasteDate(parts[0], fallbackTgl);
          if (parts.length >= 5) {
            no_reg = parts[1] || '';
            keterangan = parts[2] || '';
            nama_akun = parts[3] || '';
            jumlah = parsePasteNumber(parts[4]);
          } else if (parts.length === 4) {
            keterangan = parts[1] || '';
            nama_akun = parts[2] || '';
            jumlah = parsePasteNumber(parts[3]);
          } else {
            keterangan = parts[1] || '';
            jumlah = parsePasteNumber(parts[2]);
          }
        } else if (parts.length >= 4 && isAmountToken(parts[parts.length - 1])) {
          keterangan = parts[0] || '';
          nama_akun = parts.slice(1, -1).join(' ');
          jumlah = parsePasteNumber(parts[parts.length - 1]);
        } else if (parts.length === 3) {
          keterangan = parts[0] || '';
          nama_akun = parts[1] || '';
          jumlah = parsePasteNumber(parts[2]);
        } else if (parts.length === 2 && isAmountToken(parts[1])) {
          keterangan = parts[0] || '';
          jumlah = parsePasteNumber(parts[1]);
        } else {
          return;
        }

        const normKey = String(nama_akun || '').trim().replace(/\s+/g, ' ').toLowerCase();
        const akunObj = akunMap.get(normKey)
          || akunList.find(a => {
               const k = String(a.nama_akun || '').trim().replace(/\s+/g, ' ').toLowerCase();
               return k && (k === normKey || (normKey.length >= 4 && (k.includes(normKey) || normKey.includes(k))));
             })
          || {};
        const kodeClean = String(akunObj.kode_akun || '').trim();
        rows.push({
          tanggal,
          no_reg,
          keterangan: keterangan || nama_akun || 'Jurnal',
          kode_akun: kodeClean || null,
          nama_akun: akunObj.nama_akun || nama_akun,
          pos: akunObj.pos || '',
          tipe_arus: akunObj.tipe_arus || 'Debet',
          jumlah
        });
      });
      return rows;
    }

    function previewJurnalPasteRows() {
      const wrap = document.getElementById('jpPreviewWrap');
      if (!wrap) return;
      const rows = parseJurnalPasteRows();
      if (!rows.length) {
        wrap.innerHTML = '<div class="empty">Tempel minimal 1 baris data untuk melihat pratinjau kolom.</div>';
        return;
      }
      wrap.innerHTML = `
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Tanggal</th>
              <th>No. Reg</th>
              <th>Keterangan</th>
              <th>Nama Akun</th>
              <th class="right">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((r, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${escapeHtml(r.tanggal)}</td>
                <td>${escapeHtml(r.no_reg || '-')}</td>
                <td>${escapeHtml(r.keterangan)}</td>
                <td>${escapeHtml(r.nama_akun || '-')}</td>
                <td class="num right">${fmt(r.jumlah)}</td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }

    async function submitJurnalPasteRows() {
      if (!isAdminJurnalUser()) { alert('Fitur Tempel Jurnal hanya untuk Admin.'); return; }
      if (!sb || state.saving || state.actionBusy) return;
      const rows = parseJurnalPasteRows();
      if (!rows.length) {
        alert('Tidak ada baris valid untuk disimpan.');
        return;
      }
      state.saving = true;
      const btn = document.getElementById('btnJurnalPasteSave');
      if (btn) btn.disabled = true;
      setLoading(`Menyimpan ${rows.length} baris jurnal...`);
      try {
        const payloadRows = rows.map(r => ({
          ...r,
          kode_akun: (r.kode_akun && String(r.kode_akun).trim()) ? String(r.kode_akun).trim() : null
        }));
        const res = await sb.from('jurnal').insert(payloadRows).select();
        if (res.error) throw res.error;
        window._lastJurnalPasteIds = Array.isArray(res.data) ? res.data.map(r => r.id).filter(Boolean) : [];
        closeJurnalPasteModal();
        await fetchJurnal();
        renderTables();
        setLoading(`${rows.length} baris jurnal tersimpan`);
        window.setTimeout(() => { if (document.getElementById('statusLoading').textContent === `${rows.length} baris jurnal tersimpan`) setLoading(''); }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan tempelan jurnal: ' + (err && err.message ? err.message : err));
      } finally {
        state.saving = false;
        if (btn) btn.disabled = false;
      }
    }

    
    async function undoLastJurnalPaste() {
      if (!isAdminJurnalUser()) { alert('Fitur Batalkan Tempel Jurnal hanya untuk Admin.'); return; }
      if (!sb || state.saving || state.actionBusy) return;
      const ids = Array.isArray(window._lastJurnalPasteIds) ? window._lastJurnalPasteIds : [];
      if (!ids.length) {
        alert('Tidak ada tempelan jurnal terakhir yang bisa dibatalkan.');
        return;
      }
      if (!confirm(`Batalkan & hapus ${ids.length} baris jurnal yang baru ditempel?`)) return;
      state.actionBusy = true;
      setLoading(`Membatalkan ${ids.length} baris jurnal...`);
      try {
        const res = await sb.from('jurnal').delete().in('id', ids).select();
        if (res.error) throw res.error;
        window._lastJurnalPasteIds = [];
        await fetchJurnal();
        renderTables();
        setLoading('Tempelan jurnal dibatalkan');
        window.setTimeout(() => { if (document.getElementById('statusLoading').textContent === 'Tempelan jurnal dibatalkan') setLoading(''); }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal membatalkan tempelan jurnal: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    async function fetchJurnal() {
      if (!sb) return;
      try {
        const res = await sb.from('jurnal').select('*').order('tanggal', { ascending: false }).order('id', { ascending: false });
        if (!res.error && Array.isArray(res.data)) {
          const toNum = (v) => {
            if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
            if (v == null || v === '') return 0;
            const cleaned = String(v).replace(/[^0-9.-]/g, '');
            const n = Number(cleaned);
            return Number.isFinite(n) ? n : 0;
          };
          state.jurnal = res.data.map(r => {
            const rawJumlah = r.jumlah ?? r.nominal ?? r.nilai ?? r.saldo ?? r.debet ?? r.kredit ?? r.piutang ?? r.komplimen ?? 0;
            const tipe = r.tipe_arus || r.arus || (toNum(r.debet) > 0 ? 'Debet' : (toNum(r.kredit) > 0 ? 'Kredit' : (toNum(r.piutang) > 0 ? 'Piutang' : (toNum(r.komplimen) > 0 ? 'Komplimen' : 'Debet'))));
            return {
              id: r.id,
              id_jurnal: r.id_jurnal || '',
              tanggal: r.tanggal || '',
              no_reg: r.no_reg || '',
              keterangan: r.keterangan || '',
              kode_akun: r.kode_akun || '',
              nama_akun: r.nama_akun || '',
              pos: r.pos || '',
              jumlah: toNum(rawJumlah),
              tipe_arus: tipe,
              sumber_ref: r.sumber_ref || ''
            };
          });
        }
      } catch (e) {}
    }

    let lastDbAkunError = '';

    async function fetchDbAkun() {
      if (!sb) return;
      lastDbAkunError = '';
      try {
        let res = await sb.from('db_akun').select('*').order('kode_akun', { ascending: true });
        if (res.error) {
          res = await sb.from('db_akun').select('*');
        }
        if (res.error) {
          lastDbAkunError = res.error.message || 'Gagal membaca db_akun';
          console.warn('fetchDbAkun error:', res.error);
          return;
        }
        if (Array.isArray(res.data)) {
          state.dbAkun = res.data.map((r, idx) => ({
            id: r.id ?? idx + 1,
            has_real_id: Object.prototype.hasOwnProperty.call(r, 'id') && r.id != null,
            kode_akun: String(r.kode_akun || r.kode || r.kodeakun || '').trim(),
            nama_akun: String(r.nama_akun || r.nama || r.namaakun || r.akun || '').trim(),
            pos: String(r.pos || r.pos_akun || r.posakun || '').trim(),
            tipe_arus: String(r.tipe_arus || r.arus || r.tipe || 'Debet').trim()
          })).filter(r => r.nama_akun !== '');
        }
      } catch (e) {
        lastDbAkunError = (e && e.message) ? e.message : String(e);
        console.warn('fetchDbAkun exception:', e);
      }
    }

    const AKUN_MANUAL = '__manual__';

    function populateDbAkunDropdown(selectedNama = '') {
      const sel = document.getElementById('jNamaAkun');
      const manual = document.getElementById('jNamaAkunManual');
      if (!sel || !manual) return;
      const names = Array.from(new Set([...(state.dbAkun || []).map(a => a.nama_akun), selectedNama].filter(Boolean)))
        .sort((a, b) => String(a).localeCompare(String(b), 'id', { sensitivity: 'base' }));
      sel.innerHTML = '<option value="">Pilih Akun</option>' +
        names.map(n => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('') +
        `<option value="${AKUN_MANUAL}">+ Ketik nama akun lain...</option>`;
      sel.value = selectedNama || '';
      manual.value = '';
      manual.style.display = 'none';
    }

    function onJurnalAkunChange() {
      const manual = document.getElementById('jNamaAkunManual');
      const isManual = document.getElementById('jNamaAkun').value === AKUN_MANUAL;
      manual.style.display = isManual ? '' : 'none';
      if (isManual) manual.focus();
    }

    function getJurnalNamaAkun() {
      const v = document.getElementById('jNamaAkun').value;
      return (v === AKUN_MANUAL ? document.getElementById('jNamaAkunManual').value : v).trim();
    }

    function onJurnalFilterChange() {
      const s = document.getElementById('jurnalSearchInp');
      const a = document.getElementById('jurnalAkunSel');
      const p = document.getElementById('jurnalPosSel');
      if (s) state.jurnalSearch = s.value || '';
      if (a) state.jurnalAkunFilter = a.value || 'ALL';
      if (p) state.jurnalPosFilter = p.value || 'ALL';
      const btnReset = document.getElementById('btnResetJurnal');
      const isFiltered = state.jurnalAkunFilter !== 'ALL' || state.jurnalPosFilter !== 'ALL' || String(state.jurnalSearch || '').trim() !== '';
      if (btnReset) btnReset.style.display = isFiltered ? 'inline-flex' : 'none';
      const wrap = document.getElementById('jurnalTableWrap');
      if (wrap) wrap.innerHTML = buildJurnalTableHtml();
    }

    function resetJurnalFilter() {
      state.jurnalSearch = '';
      state.jurnalAkunFilter = 'ALL';
      state.jurnalPosFilter = 'ALL';
      const s = document.getElementById('jurnalSearchInp');
      const a = document.getElementById('jurnalAkunSel');
      const p = document.getElementById('jurnalPosSel');
      if (s) s.value = '';
      if (a) a.value = 'ALL';
      if (p) p.value = 'ALL';
      const btnReset = document.getElementById('btnResetJurnal');
      if (btnReset) btnReset.style.display = 'none';
      const wrap = document.getElementById('jurnalTableWrap');
      if (wrap) wrap.innerHTML = buildJurnalTableHtml();
    }

    function computeJurnalSaldoSummary() {
      const rk = typeof computeRekapSummary === 'function'
        ? computeRekapSummary()
        : { saldo: 0 };
      const totalSaldo = Number(rk.saldo) || 0;
      const qrisSalesRows = (Array.isArray(state.qrisSalesAll) && state.qrisSalesAll.length)
        ? state.qrisSalesAll
        : ((state.data && Array.isArray(state.data.sales)) ? state.data.sales : []);
      const totalQrisMasuk = qrisSalesRows
        .filter(r => String(r.metode || '').trim().toLowerCase() === 'qris')
        .reduce((a, r) => a + (Number(r.nominal) || 0), 0);
      const totalQrisKeluar = Array.isArray(state.qrisList)
        ? state.qrisList.reduce((a, r) => a + (Number(r.nominal) || 0), 0)
        : 0;
      const saldoQris = totalQrisMasuk - totalQrisKeluar;
      const saldoCash = totalSaldo - saldoQris;
      return { totalSaldo, saldoQris, saldoCash };
    }

    
    function onJurnalPosFilterChange(val) {
      state.jurnalPosFilter = val || 'ALL';
      const p = document.getElementById('jurnalPosSel');
      if (p) p.value = state.jurnalPosFilter;
      onJurnalFilterChange();
    }

    function buildJurnalSection() {
      const canAdd = hasPerm('tambah');
      const { totalSaldo, saldoQris, saldoCash } = computeJurnalSaldoSummary();
      return `
        <div class="card" style="padding:10px 14px;border-radius:12px;">
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:center;">
            <div>
              <div class="label" style="font-size:10.5px;margin-bottom:2px;">Total Saldo</div>
              <div class="big-num green" style="font-size:15.5px;line-height:1.15;font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">${fmt(totalSaldo)}</div>
            </div>
            <div>
              <div class="label" style="font-size:10.5px;margin-bottom:2px;">QRIS</div>
              <div class="big-num amber" style="font-size:15.5px;line-height:1.15;font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">${fmt(saldoQris)}</div>
            </div>
            <div>
              <div class="label" style="font-size:10.5px;margin-bottom:2px;">Cash</div>
              <div class="big-num ${saldoCash < 0 ? 'red' : 'dark'}" style="font-size:15.5px;line-height:1.15;font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">${fmt(saldoCash)}</div>
            </div>
          </div>
        </div>
        <style>
          @media (max-width: 767px) {
            .jurnal-toolbar-row { flex-wrap: nowrap !important; gap: 6px !important; padding: 8px 10px !important; align-items: center !important; }
            .jurnal-toolbar-row .master-search-wrap { flex: 0.9 1 0 !important; min-width: 0 !important; max-width: 110px !important; }
            .jurnal-toolbar-row .master-search-wrap input { padding: 7px 6px 7px 26px !important; font-size: 12px !important; }
            .jurnal-toolbar-row .master-search-wrap i { left: 8px !important; font-size: 11px !important; }
            .jurnal-toolbar-row .jurnal-filter-group { flex: 1.2 1 0 !important; min-width: 0 !important; display: flex !important; align-items: center !important; gap: 5px !important; flex-wrap: nowrap !important; }
            .jurnal-toolbar-row .jurnal-filter-group select { flex: 1 1 0 !important; min-width: 0 !important; padding: 7px 6px !important; font-size: 11.5px !important; }
            .jurnal-toolbar-row #btnResetJurnal { padding: 7px 9px !important; min-width: 32px !important; justify-content: center !important; flex-shrink: 0 !important; }
            .jurnal-toolbar-row .btn-primary { padding: 7px 9px !important; font-size: 11.5px !important; gap: 4px !important; flex-shrink: 0 !important; white-space: nowrap !important; }
            #jurnalTableWrap th, #jurnalTableWrap td { padding: 8px 7px !important; font-size: 11.5px !important; }
          }
        </style>
        <div class="master-toolbar jurnal-toolbar-row">
          <div class="master-search-wrap" style="max-width:170px;">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="text" id="jurnalSearchInp" value="${escapeHtml(state.jurnalSearch)}" oninput="onJurnalFilterChange()" placeholder="Cari" />
          </div>
          <div class="jurnal-filter-group" style="display:flex;align-items:center;gap:6px;">
            <select id="jurnalAkunSel" onchange="onJurnalFilterChange()" style="padding:8px 12px;border:1px solid var(--border);border-radius:10px;font-size:13px;background:#f8fafc;color:var(--text-dark);">
              <option value="ALL" ${state.jurnalAkunFilter === 'ALL' ? 'selected' : ''}>Semua Akun</option>
              ${Array.from(new Set([...(state.dbAkun || []).map(x => x.nama_akun), ...(state.jurnal || []).map(x => x.nama_akun)].filter(Boolean))).sort((a, b) => String(a).localeCompare(String(b), 'id', { sensitivity: 'base' })).map(n => `<option value="${escapeHtml(n)}" ${state.jurnalAkunFilter === n ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
            </select>
            <select id="jurnalPosSel" onchange="onJurnalFilterChange()" aria-label="Filter POS" title="Filter POS" style="padding:8px 12px;border:1px solid var(--border);border-radius:10px;font-size:13px;background:#f8fafc;color:var(--text-dark);">
              <option value="ALL" ${state.jurnalPosFilter === 'ALL' ? 'selected' : ''}>Semua POS</option>
              ${Array.from(new Set([...(state.dbAkun || []).map(x => x.pos), ...(state.jurnal || []).map(x => x.pos)].filter(Boolean).map(x => String(x).trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' })).map(n => `<option value="${escapeHtml(n)}" ${String(state.jurnalPosFilter || 'ALL').toUpperCase() === n.toUpperCase() ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
            </select>
            <button type="button" id="btnResetJurnal" class="btn-outline" onclick="resetJurnalFilter()" style="display:${(state.jurnalAkunFilter !== 'ALL' || state.jurnalPosFilter !== 'ALL' || String(state.jurnalSearch || '').trim() !== '') ? 'inline-flex' : 'none'};padding:8px 10px;font-size:13px;align-items:center;justify-content:center;" title="Reset Filter" aria-label="Reset Filter">
              <i class="fa-solid fa-rotate-left"></i>
            </button>
          </div>
          ${canAdd ? `
            ${isAdminJurnalUser() ? `<button type="button" class="btn-outline" onclick="openJurnalPasteModal()" title="Tempel data baris (TSV/CSV/spasi) langsung ke kolom Jurnal">
              <i class="fa-solid fa-paste"></i><span>Tempel</span>
            </button>` : ''}
            ${(isAdminJurnalUser() && Array.isArray(window._lastJurnalPasteIds) && window._lastJurnalPasteIds.length) ? `<button type="button" class="btn-outline" id="btnUndoJurnalPaste" onclick="undoLastJurnalPaste()" style="display:inline-flex;color:var(--red);border-color:#fecaca;" title="Batalkan tempelan jurnal terakhir">
              <i class="fa-solid fa-rotate-left"></i><span>Batalkan Tempel</span>
            </button>` : ''}
            <button type="button" class="btn-primary" onclick="openJurnalModal()"><i class="fa-solid fa-plus"></i><span>Tambah</span></button>
          ` : ''}
        </div>
        <div id="jurnalTableWrap">${buildJurnalTableHtml()}</div>`;
    }

    function buildJurnalTableHtml() {
      const list = state.jurnal || [];
      const q = String(state.jurnalSearch || '').trim().toUpperCase();
      const af = String(state.jurnalAkunFilter || 'ALL');
      const pf = String(state.jurnalPosFilter || 'ALL');
      const akunPosMap = new Map((state.dbAkun || []).map(a => [String(a.nama_akun || '').trim().toUpperCase(), String(a.pos || '').trim()]));
      const filtered = list.filter(r => {
        const matchQ = !q ||
          String(r.keterangan || '').toUpperCase().includes(q) ||
          String(r.nama_akun || '').toUpperCase().includes(q) ||
          String(r.kode_akun || '').toUpperCase().includes(q) ||
          String(r.no_reg || '').toUpperCase().includes(q);
        const matchA = af === 'ALL' || String(r.nama_akun || '').trim().toUpperCase() === af.trim().toUpperCase();
        const posRow = String(akunPosMap.get(String(r.nama_akun || '').trim().toUpperCase()) || r.pos || '').trim();
        const matchP = pf === 'ALL' || posRow.toUpperCase() === pf.trim().toUpperCase();
        return matchQ && matchA && matchP;
      });
      const total = filtered.reduce((acc, r) => acc + (Number(r.jumlah) || 0), 0);
      const canEdit = hasPerm('edit');
      const canDel = hasPerm('hapus');

      const body = filtered.length ? filtered.map((r, i) => {
        const rawIdx = list.indexOf(r);
        const tu = String(r.tipe_arus || '').toUpperCase();
        let col = 'var(--text-dark)';
        if (tu === 'DEBET') col = 'var(--green)';
        else if (tu === 'KREDIT') col = 'var(--red)';
        else if (tu === 'PIUTANG') col = 'var(--purple)';
        else if (tu === 'KOMPLIMEN') col = 'var(--amber)';

        return `
          <tr>
            <td>${i + 1}</td>
            <td>${escapeHtml(fmtShortIdDate(r.tanggal))}</td>
            <td style="font-weight:600;color:var(--text-dark);">${escapeHtml(r.keterangan)}</td>
            <td class="num right" style="color:${col};">${fmt(r.jumlah)}</td>
            <td class="center">${escapeHtml(r.pos || '-')}</td>
            <td class="center">
              ${canEdit ? `<button type="button" class="icon-btn edit" title="Edit" onclick="openJurnalModal(${rawIdx})"><i class="fa-solid fa-pen"></i></button>` : ''}
              ${canDel ? `<button type="button" class="icon-btn del" title="Hapus" onclick="deleteJurnal(${rawIdx})"><i class="fa-solid fa-trash"></i></button>` : ''}
            </td>
          </tr>`;
      }).join('') : `<tr><td colspan="6" class="empty">Belum ada data jurnal. Pastikan tabel <b>jurnal</b> sudah dibuat di Supabase SQL Editor.</td></tr>`;

      const isFiltered = (af !== 'ALL' || pf !== 'ALL' || q !== '');
      return `
        <div class="table-card">
          <div class="table-head" style="display:flex;align-items:center;justify-content:space-between;width:100%;">
            <span>Jurnal</span>
            ${isFiltered ? `<span class="badge" style="margin-left:auto;font-family:'Roboto',sans-serif;font-variant-numeric:tabular-nums;">${fmt(total)}</span>` : ''}
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Tanggal</th>
                  <th>Keterangan</th>
                  <th class="right">Jumlah</th>
                  <th class="center">POS</th>
                  <th class="center">Aksi</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    // ==================== REKAP JURNAL PER NAMA AKUN ====================
    function switchRekapSubTab(sub) {
      state.rekapSubTab = sub === 'piutang' ? 'piutang' : 'komplimen';
      const wrap = document.getElementById('rekapTableWrap');
      if (wrap) wrap.innerHTML = buildRekapContentHtml();
      document.querySelectorAll('[data-rekap-subtab]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.rekapSubtab === state.rekapSubTab);
      });
    }

    function getFilteredJurnalByJenis(jenis) {
      const norm = v => String(v || '').trim().toUpperCase();
      const akunDb = new Map((state.dbAkun || []).map(a => [norm(a.nama_akun), a.pos]));
      const rows = [];
      (state.jurnal || []).forEach((r, rawIdx) => {
        const key = norm(r.nama_akun);
        const pos = akunDb.get(key) || r.pos;
        const ciri = norm(pos) + ' ' + key + ' ' + norm(r.tipe_arus);
        const isKomplimen = /KOMPLIM|COMPLIM|BU DIMA/.test(ciri);
        const isPiutang = !isKomplimen && ciri.includes('PIUTANG');
        if (jenis === 'komplimen' && isKomplimen) rows.push({ r, rawIdx });
        if (jenis === 'piutang' && isPiutang) rows.push({ r, rawIdx });
      });
      return rows;
    }

    function buildRekapJenisTableHtml(jenis) {
      const isKomp = jenis === 'komplimen';
      const label = isKomp ? 'Data Komplimen' : 'Data Piutang';
      const items = getFilteredJurnalByJenis(jenis);
      const total = items.reduce((acc, x) => acc + (Number(x.r.jumlah) || 0), 0);

      const body = items.length ? items.map(({ r }, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${escapeHtml(fmtShortIdDate(r.tanggal))}</td>
          <td>${escapeHtml(r.nama_akun || '-')}</td>
          <td style="font-weight:600;color:var(--text-dark);">${escapeHtml(r.keterangan || '-')}</td>
          <td class="center">${escapeHtml(r.pos || '-')}</td>
          <td class="num right" style="color:${isKomp ? 'var(--amber)' : 'var(--purple)'};">${fmt(r.jumlah)}</td>
        </tr>`).join('') : `<tr><td colspan="6" class="empty">Belum ada ${label.toLowerCase()}.</td></tr>`;

      return `
        <div class="table-card">
          <div class="table-head">
            <span>${label}</span>
            <span class="badge">${items.length} data • Total ${fmt(total)}</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Tanggal</th>
                  <th>Nama Akun</th>
                  <th>Keterangan</th>
                  <th class="center">POS</th>
                  <th class="right">Jumlah</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    function buildRekapContentHtml() {
      return buildRekapJenisTableHtml(state.rekapSubTab === 'piutang' ? 'piutang' : 'komplimen');
    }

    function computeRekapSummary() {
      const norm = v => String(v || '').trim().toUpperCase();
      const akunDb = new Map((state.dbAkun || []).map((a, i) => [norm(a.nama_akun), { pos: a.pos, urut: i }]));
      const kartu = REKAP_KATEGORI.map(k => ({ judul: k.judul, rows: new Map() }));
      const lainnya = { judul: 'Lainnya', rows: new Map() };
      const omset = { sales: 0, piutang: 0, komplimen: 0 };

      (state.jurnal || []).forEach(r => {
        const nama = String(r.nama_akun || '').trim() || '(Tanpa Nama Akun)';
        const key = norm(nama);
        const db = akunDb.get(key);
        const pos = (db && db.pos) || r.pos;
        const ciri = norm(pos) + ' ' + key + ' ' + norm(r.tipe_arus);
        const nilai = Number(r.jumlah) || 0;
        const isKomplimen = /KOMPLIM|COMPLIM|BU DIMA/.test(ciri);
        const isPiutang = !isKomplimen && ciri.includes('PIUTANG');
        const isSales = !isKomplimen && !isPiutang && /PENDAPATAN|PENJUALAN|SALES|OMSET|OMZET/.test(norm(pos) + ' ' + key);
        if (isSales) { omset.sales += nilai; return; }
        if (isKomplimen) omset.komplimen += nilai;
        if (isPiutang) omset.piutang += nilai;
        let idx = key === 'BU DIMA' ? 7 : rekapIndexDariPos(pos);
        if (idx < 0) idx = REKAP_KATEGORI.findIndex(k => k.akun.some(a => norm(a) === key));
        if (idx < 0 && isKomplimen) idx = 7;
        if (idx < 0 && isPiutang) idx = 6;
        const target = idx < 0 ? lainnya : kartu[idx];
        const bawaan = idx < 0 ? -1 : REKAP_KATEGORI[idx].akun.findIndex(a => norm(a) === key);
        const row = target.rows.get(key) || { nama, total: 0, urut: db ? db.urut : (bawaan >= 0 ? bawaan : 9999) };
        row.total += nilai;
        target.rows.set(key, row);
      });

      const jumlahKartu = k => Array.from(k.rows.values()).reduce((t, x) => t + x.total, 0);
      const totalOmset = omset.sales + omset.piutang + omset.komplimen;
      const totalKeluar = kartu.reduce((t, k) => t + jumlahKartu(k), 0) + jumlahKartu(lainnya);
      const saldo = totalOmset - totalKeluar;
      return {
        totalOmset,
        piutang: omset.piutang,
        komplimen: omset.komplimen,
        totalKeluar,
        saldo
      };
    }

    function buildRekapSection() {
      const sub = state.rekapSubTab === 'piutang' ? 'piutang' : 'komplimen';
      return `
        <div class="master-toolbar">
          <div class="master-subtabs">
            <button type="button" class="master-subtab ${sub === 'komplimen' ? 'active' : ''}" data-rekap-subtab="komplimen" onclick="switchRekapSubTab('komplimen')">
              <i class="fa-solid fa-gift"></i><span>Data Komplimen</span>
            </button>
            <button type="button" class="master-subtab ${sub === 'piutang' ? 'active' : ''}" data-rekap-subtab="piutang" onclick="switchRekapSubTab('piutang')">
              <i class="fa-solid fa-file-invoice-dollar"></i><span>Data Piutang</span>
            </button>
          </div>
        </div>
        <div id="rekapTableWrap">${buildRekapContentHtml()}</div>`;
    }

    const REKAP_KATEGORI = [
      { judul: 'A. Belanja & Bahan Baku', akun: ['Belanja', 'Gurame', 'Nila', 'Ayam', 'Beras', 'Cumi', 'Udang', 'Galon', 'Es Kristal', 'Bahan Baku Lain'] },
      { judul: 'B. Penunjang', akun: ['Gas', 'Tisu', 'Sabun', 'Daun', 'Peralatan', 'ATK', 'Dus & Pembungkus', 'Penunjang Lain'] },
      { judul: 'C. Operasional', akun: ['Bensin & Transport', 'Perawatan', 'Listrik', 'Makan Karyawan', 'Laundry', 'Operasional Lain', 'Lemburan'] },
      { judul: 'D. Gaji', akun: ['Kasbon'] },
      { judul: 'E. Beban Bulan Lalu', akun: ['Beban Bulan Lalu', 'Gaji Bulan Lalu', 'Gaji Oktober'] },
      { judul: 'F. Hutang', akun: [] },
      { judul: 'G. Piutang', akun: ['Piutang BCA'] },
      { judul: 'H. Owner', akun: ['Pak Haji', 'Tamu Pak Haji', 'Ma Haji', 'Bu Dima'] }
    ];

    // Kategori dari kolom POS di db_akun; -1 kalau POS tidak dikenali
    function rekapIndexDariPos(pos) {
      const p = String(pos || '').toUpperCase();
      if (p.includes('BULAN LALU')) return 4;
      if (p.includes('PIUTANG')) return 6;
      if (p.includes('HUTANG')) return 5;
      if (p.includes('OWNER')) return 7;
      if (p.includes('PENUNJANG')) return 1;
      if (p.includes('BAHAN BAKU') || p.includes('BELANJA')) return 0;
      if (p.includes('OPERASIONAL')) return 2;
      if (p.includes('GAJI')) return 3;
      return -1;
    }

    function kelompokkanRekap(dari, sampai) {
      const norm = v => String(v || '').trim().toUpperCase();
      const akunDb = new Map((state.dbAkun || []).map((a, i) => [norm(a.nama_akun), { pos: a.pos, urut: i }]));
      const kartu = REKAP_KATEGORI.map(k => ({ judul: k.judul, rows: new Map() }));
      const lainnya = { judul: 'Lainnya', rows: new Map() };
      const omset = { sales: 0, piutang: 0, komplimen: 0 };

      (state.jurnal || []).forEach(r => {
        const tgl = String(r.tanggal || '').slice(0, 10);
        if (dari && tgl < dari) return;
        if (sampai && tgl > sampai) return;
        const nama = String(r.nama_akun || '').trim() || '(Tanpa Nama Akun)';
        const key = norm(nama);
        const db = akunDb.get(key);
        const pos = (db && db.pos) || r.pos;
        const ciri = norm(pos) + ' ' + key + ' ' + norm(r.tipe_arus);
        const nilai = Number(r.jumlah) || 0;
        const isKomplimen = /KOMPLIM|COMPLIM|BU DIMA/.test(ciri);
        const isPiutang = !isKomplimen && ciri.includes('PIUTANG');
        const isSales = !isKomplimen && !isPiutang && /PENDAPATAN|PENJUALAN|SALES|OMSET|OMZET/.test(norm(pos) + ' ' + key);
        if (isSales) { omset.sales += nilai; return; } // masuk Total Omset, bukan kartu
        if (isKomplimen) omset.komplimen += nilai;
        if (isPiutang) omset.piutang += nilai;
        // Bu Dima selalu masuk Owner
        let idx = key === 'BU DIMA' ? 7 : rekapIndexDariPos(pos);
        if (idx < 0) idx = REKAP_KATEGORI.findIndex(k => k.akun.some(a => norm(a) === key));
        if (idx < 0 && isKomplimen) idx = 7;
        if (idx < 0 && isPiutang) idx = 6;
        const target = idx < 0 ? lainnya : kartu[idx];
        const bawaan = idx < 0 ? -1 : REKAP_KATEGORI[idx].akun.findIndex(a => norm(a) === key);
        const row = target.rows.get(key) || { nama, total: 0, urut: db ? db.urut : (bawaan >= 0 ? bawaan : 9999) };
        row.total += Number(r.jumlah) || 0;
        target.rows.set(key, row);
      });
      return { kartu, lainnya, omset };
    }

    function buildRekapTableHtml() {
      const { kartu, lainnya, omset } = kelompokkanRekap(laporan.dari, laporan.sampai);

      const jumlahKartu = k => Array.from(k.rows.values()).reduce((t, x) => t + x.total, 0);
      // Total Omset = pendapatan/sales + piutang + komplimen; persentase dihitung dari omset
      const totalOmset = omset.sales + omset.piutang + omset.komplimen;
      const totalKeluar = kartu.reduce((t, k) => t + jumlahKartu(k), 0) + jumlahKartu(lainnya);
      const saldo = totalOmset - totalKeluar;
      const persen = v => totalOmset ? (v / totalOmset * 100).toFixed(1) + '%' : '0.0%';
      const baris = (label, v) => `
            <div class="rekap-row"><span class="rekap-nama">${label}</span><span class="rekap-nilai">${fmt(v)}</span></div>`;

      const render = (k, pakaiPersen) => {
        const rows = Array.from(k.rows.values()).sort((a, b) => a.urut - b.urut || a.nama.localeCompare(b.nama, 'id'));
        const total = jumlahKartu(k);
        const isi = rows.length ? rows.map(x => `
            <div class="rekap-row">
              <span class="rekap-nama">${escapeHtml(x.nama)}</span>
              <span class="rekap-nilai">${fmt(x.total)}</span>
              ${pakaiPersen ? `<span class="rekap-persen">${persen(x.total)}</span>` : ''}
            </div>`).join('') : '<div class="rekap-kosong">Belum ada entry data</div>';
        return `
          <section class="rekap-card">
            <h3>${escapeHtml(k.judul)}</h3>
            <div class="rekap-isi">${isi}</div>
            ${rows.length ? `<div class="rekap-total">
              <span>${fmt(total)}</span>
              ${pakaiPersen ? `<span class="rekap-persen">${persen(total)}</span>` : ''}
            </div>` : ''}
          </section>`;
      };

      const kartuOmset = `
          <section class="rekap-card rekap-lebar">
            <h3>Total Omset</h3>
            <div class="rekap-isi">${baris('Pendapatan / Sales', omset.sales)}${baris('Piutang', omset.piutang)}${baris('Komplimen', omset.komplimen)}
            </div>
            <div class="rekap-total"><span>${fmt(totalOmset)}</span></div>
          </section>`;
      // sama dengan kartu Saldo di Dashboard (seluruh data, tidak mengikuti filter tanggal)
      const sisa = computeJurnalSaldoSummary();
      // persentase Total Saldo terhadap Total Omset (seluruh data, sama dengan Dashboard)
      const omsetSemua = computeRekapSummary().totalOmset;
      const persenSaldo = omsetSemua ? (sisa.totalSaldo / omsetSemua * 100).toFixed(1) + '%' : '0.0%';
      const barisSaldo = (label, v) => `
            <div class="rekap-row"><span class="rekap-nama">${label}</span><span class="rekap-nilai" style="font-weight:700;color:${v < 0 ? 'var(--red)' : 'var(--green)'};">${fmt(v)}</span><span class="rekap-persen" style="visibility:hidden;" aria-hidden="true">${persenSaldo}</span></div>`;
      const kartuSaldo = `
          <section class="rekap-card rekap-lebar">
            <h3>Sisa Saldo</h3>
            <div class="rekap-isi">${barisSaldo('QRIS', sisa.saldoQris)}${barisSaldo('Cash', sisa.saldoCash)}
            </div>
            <div class="rekap-total" style="justify-content:space-between;color:${sisa.totalSaldo < 0 ? 'var(--red)' : 'var(--green)'};">
              <span style="color:var(--text-dark);">Total Saldo</span>
              <span style="display:inline-flex;align-items:center;gap:8px;"><span>${fmt(sisa.totalSaldo)}</span><span class="rekap-persen">${persenSaldo}</span></span>
            </div>
          </section>`;

      return `<div class="rekap-grid">${kartuOmset}${kartu.map(k => render(k, true)).join('')}${lainnya.rows.size ? render(lainnya, true) : ''}${kartuSaldo}</div>`;
    }

    // ==================== LAPORAN (KHUSUS ADMIN) ====================
    const laporan = { sub: 'kategori', dari: null, sampai: '' };

    // jenis file PDF di database: tab Rekap Kategori memakai 'periode'
    const jenisPdfLaporan = () => laporan.sub === 'reservasi' ? 'reservasi' : 'periode';
    // true kalau Rekap Kategori menampilkan data Jurnal (bukan salah satu PDF)
    const pakaiDataJurnal = () => laporan.sub === 'kategori' && !lapView.id;

    function bolehLaporan() {
      const role = String((currentUser && currentUser.role) || '').toUpperCase();
      return role === 'ADMIN' || role === 'OWNER';
    }

    function initLaporanPeriode() {
      if (laporan.dari !== null) return;
      const picker = document.getElementById('datePicker');
      const tgl = (picker && picker.value) || new Date().toLocaleDateString('en-CA');
      const [y, m] = tgl.split('-').map(Number);
      laporan.dari = tgl.slice(0, 7) + '-01';
      laporan.sampai = tgl.slice(0, 7) + '-' + String(new Date(y, m, 0).getDate()).padStart(2, '0');
    }

    function labelPeriodeLaporan() {
      if (!laporan.dari && !laporan.sampai) return 'Semua Tanggal';
      const awal = laporan.dari ? fmtShortIdDate(laporan.dari) : 'Awal';
      const akhir = laporan.sampai ? fmtShortIdDate(laporan.sampai) : 'Sekarang';
      return awal + ' s/d ' + akhir;
    }

    // isi yang dicetak (data Jurnal)
    function buildLaporanIsiHtml() {
      return `<div id="rekapTableWrap">${buildRekapTableHtml()}</div>`;
    }

    function buildLaporanSection() {
      initLaporanPeriode();
      setTimeout(() => { laporan.animReset = false; }, 0); // animasi hanya sekali setelah reset
      const tab = (sub, ikon, nama) => `
            <button type="button" class="master-subtab ${laporan.sub === sub ? 'active' : ''}" onclick="switchLaporanSubTab('${sub}')">
              <i class="fa-solid ${ikon}"></i><span>${nama}</span>
            </button>`;
      return `
        <div class="master-toolbar">
          <div class="master-subtabs">
            ${tab('kategori', 'fa-table-list', 'Rekap Kategori')}${tab('reservasi', 'fa-calendar-check', 'Rekap Reservasi')}
          </div>
          ${laporan.sub === 'kategori' ? `<div class="lap-filter">
            <input type="date" id="lapDari" value="${escapeHtml(laporan.dari)}" onchange="onLaporanFilterChange()" aria-label="Dari tanggal" />
            <span class="lap-sd">s/d</span>
            <input type="date" id="lapSampai" value="${escapeHtml(laporan.sampai)}" onchange="onLaporanFilterChange()" aria-label="Sampai tanggal" />
            <button type="button" class="lap-reset${laporan.animReset ? ' putar' : ''}" onclick="onLaporanFilterChange(true)" title="Reset tanggal" aria-label="Reset tanggal"><i class="fa-solid fa-rotate-left"></i></button>
          </div>` : ''}
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">${buildLaporanPdfSection()}</div>`;
    }

    function switchLaporanSubTab(sub) {
      laporan.sub = sub === 'reservasi' ? 'reservasi' : 'kategori';
      renderTables();
    }

    function onLaporanFilterChange(semua) {
      laporan.dari = semua ? '' : document.getElementById('lapDari').value;
      laporan.sampai = semua ? '' : document.getElementById('lapSampai').value;
      laporan.animReset = !!semua;
      lapView.manual = true; // filter tanggal selalu memakai data Jurnal
      renderTables();
    }

    // ---------- PILIHAN PERIODE (BULAN) ----------
    const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

    const labelBulan = ym => NAMA_BULAN[Number(ym.slice(5, 7)) - 1] + ' ' + ym.slice(0, 4);

    function rentangBulan(ym) {
      const [y, m] = ym.split('-').map(Number);
      return { dari: ym + '-01', sampai: ym + '-' + String(new Date(y, m, 0).getDate()).padStart(2, '0') };
    }

    // bulan milik sebuah PDF: dibaca dari keterangan / nama file, kalau tidak ada pakai tanggal upload
    function bulanPdf(r) {
      const tgl = String(r.tanggal || '').slice(0, 10);
      const teks = String((r.keterangan || '') + ' ' + (r.nama_file || '')).toLowerCase();
      const i = NAMA_BULAN.findIndex(n => teks.includes(n.toLowerCase()));
      if (i < 0) return tgl.slice(0, 7);
      const tahun = teks.match(/(?<!\d)20\d{2}(?!\d)/);
      const y = tahun ? Number(tahun[0]) : Number(tgl.slice(0, 4)) - (i + 1 > Number(tgl.slice(5, 7)) ? 1 : 0);
      return y + '-' + String(i + 1).padStart(2, '0');
    }

    // bulan yang sedang dipilih: '' = semua, null = rentang tanggal bebas
    function bulanTerpilih() {
      if (!laporan.dari && !laporan.sampai) return '';
      const ym = String(laporan.dari || '').slice(0, 7);
      if (!ym) return null;
      const r = rentangBulan(ym);
      return r.dari === laporan.dari && r.sampai === laporan.sampai ? ym : null;
    }

    function daftarBulanLaporan() {
      const set = new Set((state.jurnal || []).map(r => String(r.tanggal || '').slice(0, 7)));
      (lapPdf.periode || []).forEach(r => set.add(bulanPdf(r)));
      set.add(new Date().toLocaleDateString('en-CA').slice(0, 7));
      if (bulanTerpilih()) set.add(bulanTerpilih());
      return Array.from(set).filter(v => /^\d{4}-\d{2}$/.test(v)).sort().reverse();
    }

    // Cetak di jendela terpisah agar tidak terkena ukuran kertas struk 58mm
    function cetakLaporan() {
      if (!bolehLaporan() || laporan.sub !== 'kategori') return;
      const judul = 'Laporan Rekap Kategori';
      const data = lapView.id ? (lapView.cache[lapView.id] || {}).data : null;
      const isiCetak = document.getElementById('rekapTableWrap');
      if (lapView.id && (!data || !isiCetak)) return;
      const periodeCetak = data ? (data.periode || labelBulan(bulanTerpilih())) : labelPeriodeLaporan();
      const w = window.open('', '_blank');
      if (!w) { alert('Jendela cetak diblokir browser. Izinkan pop-up lalu coba lagi.'); return; }
      w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${judul} ${escapeHtml(periodeCetak)}</title>
        <style>
          @page{size:A4;margin:14mm}
          body{font-family:Arial,sans-serif;color:#000;font-size:11pt;margin:0}
          h1{font-size:15pt;text-align:center;margin:0 0 4px}
          p{text-align:center;margin:0 0 16px}
          .table-head{font-weight:700;margin:14px 0 5px}
          table{width:100%;border-collapse:collapse}
          th,td{border:1px solid #555;padding:4px 7px;text-align:left}
          th{background:#eee}
          .right{text-align:right}
          tr{break-inside:avoid}
          .empty{text-align:center}
          .rekap-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
          .rekap-card{border:1px solid #555;padding:8px 10px;break-inside:avoid}
          .rekap-lebar{grid-column:1/-1}
          .rekap-card h3{font-size:11pt;margin:0 0 6px;border-bottom:1px solid #999;padding-bottom:4px}
          .rekap-row{display:flex;gap:8px;padding:2px 0}
          .rekap-nama{flex:1}
          .rekap-persen{min-width:48px;text-align:right}
          .rekap-total{display:flex;justify-content:flex-end;gap:8px;border-top:1px solid #999;padding-top:4px;font-weight:700}
        </style></head><body>
        <h1>${judul.toUpperCase()}</h1>
        <p>Periode: ${escapeHtml(periodeCetak)}</p>
        ${data ? isiCetak.outerHTML : buildLaporanIsiHtml()}
        </body></html>`);
      w.document.close();
      w.focus();
      setTimeout(() => w.print(), 300);
    }

    // ---------- DATA REKAP PERIODE DIBACA DARI PDF ----------
    const lapView = { id: 0, manual: false, kategori: 'semua', cache: {} };

    const angkaPdfLaporan = v => Number(String(v).replace(/,/g, ''));

    // halaman: daftar { lebar, items: [{ x, y, teks }] }. PDF memakai dua kolom: kiri dibaca dulu, lalu kanan
    function uraiRekapPeriode(halaman) {
      const hasil = { periode: '', sales: null, pengeluaran: null, saldo: null, kategori: [], rincianSaldo: [] };
      const semua = (halaman[0] && halaman[0].items) || [];
      const judul = semua.find(i => i.teks.includes('|'));
      if (judul) hasil.periode = judul.teks.split('|')[1].trim();
      const nilaiDiBawah = awalan => {
        const label = semua.find(i => i.teks.startsWith(awalan));
        if (!label) return null;
        const v = semua.filter(i => Math.abs(i.x - label.x) < 8 && i.y < label.y && /^-?[\d,]+$/.test(i.teks)).sort((a, b) => b.y - a.y)[0];
        return v ? angkaPdfLaporan(v.teks) : null;
      };
      hasil.sales = nilaiDiBawah('Total sales');
      hasil.pengeluaran = nilaiDiBawah('Total pengeluaran');
      hasil.saldo = nilaiDiBawah('Saldo (');

      let aktif = null, diSaldo = false;
      halaman.forEach(h => {
        [h.items.filter(i => i.x < h.lebar / 2), h.items.filter(i => i.x >= h.lebar / 2)].forEach(kolom => {
          const baris = [];
          kolom.slice().sort((a, b) => b.y - a.y).forEach(i => {
            const akhir = baris[baris.length - 1];
            if (akhir && Math.abs(akhir.y - i.y) < 4) akhir.items.push(i);
            else baris.push({ y: i.y, items: [i] });
          });
          baris.forEach(b => {
            const teks = b.items.sort((a, c) => a.x - c.x).map(i => i.teks).join(' ');
            const m = teks.match(/^(.+?)\s+(-?\d[\d,]*)\s+(-?[\d.]+%)$/);
            if (!m) return;
            const data = { nama: m[1], total: angkaPdfLaporan(m[2]), persen: m[3] };
            const kat = data.nama.match(/^[A-Z]\.\s*(.+)$/);
            if (kat) { aktif = { judul: data.nama, nama: kat[1], total: data.total, persen: data.persen, rows: [] }; hasil.kategori.push(aktif); diSaldo = false; }
            else if (data.nama === 'Saldo') { diSaldo = true; aktif = null; }
            else if (diSaldo) hasil.rincianSaldo.push(data);
            else if (aktif) aktif.rows.push(data);
          });
        });
      });
      return hasil;
    }

    // Angka yang tidak cocok dilaporkan, supaya salah baca tidak lolos diam-diam
    function cekRekapPeriode(d) {
      const jumlah = list => list.reduce((t, x) => t + x.total, 0);
      const masalah = d.kategori.filter(k => jumlah(k.rows) !== k.total)
        .map(k => `${k.nama}: rincian ${fmt(jumlah(k.rows))}, total tertulis ${fmt(k.total)}`);
      if (jumlah(d.kategori) !== d.pengeluaran) masalah.push(`Jumlah semua kategori ${fmt(jumlah(d.kategori))}, total pengeluaran tertulis ${fmt(d.pengeluaran || 0)}`);
      return masalah;
    }

    async function muatRekapPeriode(id) {
      lapView.cache[id] = { memuat: true };
      let hasil;
      try {
        const res = await sb.from('laporan_pdf').select('nama_file, pdf').eq('id', id).maybeSingle();
        if (res.error) throw res.error;
        if (!res.data) throw new Error('File tidak ditemukan.');
        await muatPdfJs();
        const bytes = Uint8Array.from(atob(res.data.pdf), c => c.charCodeAt(0));
        const pdf = await window.pdfjsLib.getDocument({ data: bytes }).promise;
        const halaman = [];
        for (let n = 1; n <= pdf.numPages; n++) {
          const page = await pdf.getPage(n);
          const isi = await page.getTextContent();
          halaman.push({
            lebar: page.view[2],
            items: isi.items.filter(i => i.str.trim()).map(i => ({ x: i.transform[4], y: i.transform[5], teks: i.str.trim() }))
          });
        }
        const data = uraiRekapPeriode(halaman);
        hasil = data.kategori.length ? { data } : { error: 'Isi PDF ini tidak dikenali sebagai Laporan Rekap Periode. File tetap bisa dibuka lewat tombol Lihat.' };
      } catch (err) {
        hasil = { error: 'Gagal membaca PDF: ' + (err && err.message ? err.message : err) };
      }
      lapView.cache[id] = hasil;
      renderRekapPeriodeData();
    }

    function buildRekapPeriodeDataHtml() {
      const list = lapPdf.periode || [];
      const pesan = teks => `<div class="table-card" style="padding:20px;">${escapeHtml(teks)}</div>`;
      const bulan = bulanTerpilih();
      const pdfBulan = !lapView.manual && bulan ? list.find(r => bulanPdf(r) === bulan) : null;
      lapView.id = pdfBulan ? Number(pdfBulan.id) : 0;
      const isi = lapView.cache[lapView.id];
      if (lapView.id && !isi) muatRekapPeriode(lapView.id);
      const data = isi && isi.data;
      if (data && lapView.kategori !== 'semua' && lapView.kategori !== 'saldo' && !data.kategori.some(k => k.nama === lapView.kategori)) lapView.kategori = 'semua';

      const gaya = 'width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:10px;font-size:13px;background:#f8fafc;color:var(--text-dark);';
      const opsi = (nilai, teks, dipilih) => `<option value="${escapeHtml(nilai)}" ${String(nilai) === String(dipilih) ? 'selected' : ''}>${escapeHtml(teks)}</option>`;
      const siapCetak = !lapView.id || !!data;
      const pilihan = `
        <div class="table-card lap-periode">
          <div class="lap-periode-baris">
            <div class="field" style="margin:0;"><label for="lapPilihBulan">Periode</label>
              <select id="lapPilihBulan" style="${gaya}" onchange="pilihPeriodeBulan()">${bulan === null ? '<option value="-" selected disabled>Rentang tanggal</option>' : ''}${opsi('', 'Semua Bulan', bulan)}${daftarBulanLaporan().map(ym => opsi(ym, labelBulan(ym), bulan)).join('')}</select></div>
            <button type="button" class="btn-primary" onclick="cetakLaporan()" ${siapCetak ? '' : 'disabled'}><i class="fa-solid fa-file-pdf"></i><span>Cetak / PDF</span></button>
          </div>
          ${lapView.id ? `<div class="field" style="margin:0;"><label>Kategori</label>
            <select id="lapPilihKategori" style="${gaya}" onchange="pilihRekapPeriode()">${opsi('semua', 'Semua Kategori', lapView.kategori)}${data ? data.kategori.map(k => opsi(k.nama, k.nama, lapView.kategori)).join('') + opsi('saldo', 'Saldo', lapView.kategori) : ''}</select></div>` : ''}
        </div>`;
      if (!lapView.id) return pilihan + `<div id="rekapTableWrap">${buildRekapTableHtml()}</div>`;
      if (!data) return pilihan + pesan(isi && isi.error ? isi.error : 'Membaca PDF...');

      const baris = x => `
            <div class="rekap-row"><span class="rekap-nama">${escapeHtml(x.nama)}</span><span class="rekap-nilai">${fmt(x.total)}</span>${x.persen ? `<span class="rekap-persen">${escapeHtml(x.persen)}</span>` : ''}</div>`;
      const kartu = (judul, rows, total, persen, lebar) => `
          <section class="rekap-card${lebar ? ' rekap-lebar' : ''}">
            <h3>${escapeHtml(judul)}</h3>
            <div class="rekap-isi">${rows.map(baris).join('')}</div>
            ${total === null ? '' : `<div class="rekap-total"><span>${fmt(total)}</span>${persen ? `<span class="rekap-persen">${escapeHtml(persen)}</span>` : ''}</div>`}
          </section>`;
      const semua = lapView.kategori === 'semua';
      let html = '';
      if (semua) html += kartu('Ringkasan', [
        { nama: 'Total Sales', total: data.sales || 0 },
        { nama: 'Total Pengeluaran', total: data.pengeluaran || 0 },
        { nama: 'Saldo', total: data.saldo || 0 }], null, '', true);
      html += data.kategori.map(k => semua || lapView.kategori === k.nama
        ? kartu(k.judul, k.rows, k.total, k.persen, !semua) : '').join('');
      if (semua || lapView.kategori === 'saldo') html += kartu('Saldo', data.rincianSaldo, data.saldo || 0, '', true);

      const masalah = cekRekapPeriode(data);
      return pilihan
        + (masalah.length ? `<div class="config-banner">Periksa PDF, angkanya tidak cocok: ${masalah.map(escapeHtml).join('; ')}</div>` : '')
        + (data.periode ? `<div style="font-weight:700;color:var(--text-dark);">Periode: ${escapeHtml(data.periode)}</div>` : '')
        + `<div id="rekapTableWrap"><div class="rekap-grid">${html}</div></div>`;
    }

    function renderRekapPeriodeData() {
      const el = document.getElementById('lapPeriodeData');
      if (el && laporan.sub === 'kategori') el.innerHTML = buildRekapPeriodeDataHtml();
    }

    function pilihRekapPeriode() {
      lapView.kategori = document.getElementById('lapPilihKategori').value;
      renderRekapPeriodeData();
    }

    function pilihPeriodeBulan() {
      const ym = document.getElementById('lapPilihBulan').value;
      const r = ym ? rentangBulan(ym) : { dari: '', sampai: '' };
      laporan.dari = r.dari;
      laporan.sampai = r.sampai;
      lapView.manual = false;
      renderTables();
    }

    // ---------- UPLOAD PDF (Rekap Periode & Rekap Reservasi) ----------
    const LAPORAN_PDF_MAKS_BYTE = 5 * 1024 * 1024;
    const lapPdf = { periode: null, reservasi: null, pesan: '' }; // null = belum dimuat

    async function fetchLaporanPdf(jenis) {
      lapPdf[jenis] = [];
      if (jenis === 'periode') lapView.cache = {};
      if (!sb) { lapPdf.pesan = 'Supabase belum dikonfigurasi.'; renderLaporanPdfDaftar(); return; }
      // kolom pdf tidak diambil di daftar supaya cepat
      const res = await sb.from('laporan_pdf').select('id, tanggal, keterangan, nama_file')
        .eq('jenis', jenis).order('tanggal', { ascending: false }).order('id', { ascending: false });
      lapPdf.pesan = res.error ? 'Gagal membaca data: ' + res.error.message + '. Pastikan SQL-LAPORAN-PDF.sql sudah dijalankan.' : '';
      lapPdf[jenis] = res.error ? [] : (res.data || []);
      renderLaporanPdfDaftar();
    }

    function buildLaporanPdfTableHtml() {
      const list = lapPdf[jenisPdfLaporan()];
      const kosong = list === null ? 'Memuat...' : (lapPdf.pesan || 'Belum ada file PDF.');
      const body = list && list.length ? list.map((r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td style="white-space:nowrap;">${escapeHtml(fmtShortIdDate(r.tanggal))}</td>
          <td>${escapeHtml(r.keterangan || '-')}</td>
          <td>${escapeHtml(r.nama_file)}</td>
          <td class="center" style="white-space:nowrap;">
            <button type="button" class="btn-outline" style="padding:6px 10px;font-size:13px;" title="Lihat" aria-label="Lihat" onclick="bukaLaporanPdf(${Number(r.id)})"><i class="fa-solid fa-eye"></i> Lihat</button>
            <button type="button" class="icon-btn del" title="Hapus" aria-label="Hapus" onclick="hapusLaporanPdf(${Number(r.id)})"><i class="fa-solid fa-trash"></i></button>
          </td>
        </tr>`).join('') : `<tr><td colspan="5" class="empty">${escapeHtml(kosong)}</td></tr>`;
      return `
        <div class="table-card">
          <div class="table-head"><span>File PDF</span><span class="badge">${list ? list.length : 0} file</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>No</th><th>Tanggal</th><th>Keterangan</th><th>Nama File</th><th class="center">Aksi</th></tr></thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    function buildLaporanPdfSection() {
      const jenis = jenisPdfLaporan();
      if (lapPdf[jenis] === null) setTimeout(() => fetchLaporanPdf(jenis), 0);
      const dataPeriode = jenis === 'periode'
        ? `<div id="lapPeriodeData" style="display:flex;flex-direction:column;gap:12px;">${buildRekapPeriodeDataHtml()}</div>` : '';
      return `${dataPeriode}
        <div class="table-card" style="padding:16px;">
          <form onsubmit="uploadLaporanPdf(event)" novalidate style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;align-items:end;">
            <div class="field" style="margin:0;"><label>Tanggal</label><input type="date" id="lpTanggal" value="${new Date().toLocaleDateString('en-CA')}" /></div>
            <div class="field" style="margin:0;"><label>Keterangan</label><input type="text" id="lpKet" placeholder="Contoh: Rekap Desember" /></div>
            <div class="field" style="margin:0;"><label>File PDF (maks. 5 MB)</label><input type="file" id="lpFile" accept="application/pdf,.pdf" /></div>
            <button type="submit" class="btn-primary" id="lpSimpan" style="justify-content:center;"><i class="fa-solid fa-upload"></i><span>Upload PDF</span></button>
          </form>
        </div>
        <div id="lapPdfDaftar">${buildLaporanPdfTableHtml()}</div>
        <div id="lapPdfViewer"></div>`;
    }

    function renderLaporanPdfDaftar() {
      const el = document.getElementById('lapPdfDaftar');
      if (el) el.innerHTML = buildLaporanPdfTableHtml();
      renderRekapPeriodeData();
    }

    async function uploadLaporanPdf(e) {
      e.preventDefault();
      if (!sb || !bolehLaporan() || state.actionBusy) return;
      const jenis = jenisPdfLaporan();
      const file = document.getElementById('lpFile').files[0];
      const tanggal = document.getElementById('lpTanggal').value;
      if (!tanggal) { alert('Tanggal wajib diisi.'); return; }
      if (!file) { alert('Pilih file PDF terlebih dahulu.'); return; }
      if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) { alert('File harus berformat PDF.'); return; }
      if (file.size > LAPORAN_PDF_MAKS_BYTE) { alert('Ukuran file maksimal 5 MB.'); return; }

      state.actionBusy = true;
      const btn = document.getElementById('lpSimpan');
      btn.disabled = true;
      setLoading('Mengunggah PDF...');
      try {
        const dataUrl = await new Promise((ok, gagal) => {
          const reader = new FileReader();
          reader.onload = () => ok(String(reader.result));
          reader.onerror = () => gagal(new Error('File tidak bisa dibaca.'));
          reader.readAsDataURL(file);
        });
        const res = await sb.from('laporan_pdf').insert({
          jenis,
          tanggal,
          keterangan: document.getElementById('lpKet').value.trim(),
          nama_file: file.name,
          pdf: dataUrl.slice(dataUrl.indexOf(',') + 1),
          dibuat_oleh: (currentUser && currentUser.username) || ''
        });
        if (res.error) throw res.error;
        document.getElementById('lpKet').value = '';
        document.getElementById('lpFile').value = '';
        await fetchLaporanPdf(jenis);
        // tampilkan file yang baru diupload
        if (jenis === 'periode' && lapPdf.periode.length) {
          const baru = lapPdf.periode.reduce((a, b) => Number(b.id) > Number(a.id) ? b : a);
          Object.assign(laporan, rentangBulan(bulanPdf(baru)));
          lapView.manual = false;
          renderTables();
        }
      } catch (err) {
        alert('Gagal mengunggah: ' + (err && err.message ? err.message : err));
      } finally {
        setLoading('');
        btn.disabled = false;
        state.actionBusy = false;
      }
    }

    // Digambar per halaman supaya tampil juga di HP
    async function bukaLaporanPdf(id) {
      const box = document.getElementById('lapPdfViewer');
      if (!box || !sb) return;
      box.innerHTML = '<div class="table-card" style="padding:20px;">Memuat PDF...</div>';
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      try {
        const res = await sb.from('laporan_pdf').select('nama_file, pdf').eq('id', id).maybeSingle();
        if (res.error) throw res.error;
        if (!res.data) throw new Error('File tidak ditemukan.');
        const bytes = Uint8Array.from(atob(res.data.pdf), c => c.charCodeAt(0));
        const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        box.innerHTML = `
          <div class="table-card">
            <div class="table-head" style="gap:8px;flex-wrap:wrap;">
              <span>${escapeHtml(res.data.nama_file)}</span>
              <span style="display:flex;gap:8px;">
                <a class="btn-outline" href="${url}" download="${escapeHtml(res.data.nama_file)}"><i class="fa-solid fa-download"></i><span>Unduh</span></a>
                <button type="button" class="btn-outline" onclick="document.getElementById('lapPdfViewer').innerHTML=''"><i class="fa-solid fa-xmark"></i><span>Tutup</span></button>
              </span>
            </div>
            <div id="lapPdfHalaman" style="padding:12px;background:#e2e8f0;max-height:75vh;overflow:auto;text-align:center;"></div>
          </div>`;
        const wadah = document.getElementById('lapPdfHalaman');
        await muatPdfJs();
        const pdf = await window.pdfjsLib.getDocument({ data: bytes.slice() }).promise;
        for (let n = 1; n <= pdf.numPages && wadah.isConnected; n++) {
          const halaman = await pdf.getPage(n);
          const viewport = halaman.getViewport({ scale: 1.6 });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.style.cssText = 'max-width:100%;height:auto;background:#fff;display:block;margin:0 auto 10px;';
          wadah.appendChild(canvas);
          await halaman.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        }
      } catch (err) {
        box.innerHTML = `<div class="table-card" style="padding:20px;">Gagal membuka PDF: ${escapeHtml(err && err.message ? err.message : err)}</div>`;
      }
    }

    async function hapusLaporanPdf(id) {
      if (!sb || !bolehLaporan() || !confirm('Hapus file PDF ini?')) return;
      const jenis = jenisPdfLaporan();
      const res = await sb.from('laporan_pdf').delete().eq('id', id).select('id');
      if (res.error || !res.data.length) { alert('Gagal menghapus: ' + (res.error ? res.error.message : 'tidak ada baris yang terhapus.')); return; }
      document.getElementById('lapPdfViewer').innerHTML = '';
      await fetchLaporanPdf(jenis);
    }

    // ==================== DATA BELANJA (PDF) ====================
    const BELANJA_MAKS_BYTE = 5 * 1024 * 1024;
    const PDFJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    const PDFJS_WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    let belanjaList = [];
    let belanjaDimuat = false;
    let belanjaPesan = '';
    let belanjaDibuka = null; // { id, nama, url, data }

    async function fetchDataBelanja() {
      if (!sb) return;
      belanjaDimuat = true;
      // kolom pdf tidak diambil di daftar supaya cepat
      const res = await sb.from('data_belanja').select('id, tanggal, keterangan, nominal, nama_file')
        .order('tanggal', { ascending: false }).order('id', { ascending: false });
      belanjaPesan = res.error ? 'Gagal membaca data: ' + res.error.message + '. Pastikan SQL-DATA-BELANJA.sql sudah dijalankan.' : '';
      belanjaList = res.error ? [] : (res.data || []);
      if (state.tab === 'belanja') renderBelanjaDaftar();
    }

    function isBelanjaUserOnly() {
      const role = String((currentUser && currentUser.role) || '').toUpperCase();
      return role === 'USER';
    }

    function buildBelanjaSection() {
      const hariIni = new Date().toLocaleDateString('en-CA');
      const formHtml = isBelanjaUserOnly() ? '' : `
        <div class="table-card" style="padding:16px;margin-bottom:14px;">
          <form onsubmit="simpanDataBelanja(event)" novalidate style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;align-items:end;">
            <div class="field" style="margin:0;"><label>Tanggal</label><input type="date" id="blTanggal" value="${hariIni}" /></div>
            <div class="field" style="margin:0;"><label>Keterangan</label><input type="text" id="blKet" placeholder="Contoh: Belanja pasar" /></div>
            <div class="field" style="margin:0;"><label>Nominal (Rp)</label><input type="number" id="blNominal" min="0" inputmode="numeric" /></div>
            <div class="field" style="margin:0;"><label>File PDF / Gambar (JPG, PNG — maks. 5 MB)</label><input type="file" id="blFile" accept="application/pdf,.pdf,image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" /></div>
            <div class="field" style="margin:0;grid-column:1/-1;">
              <label>Tempel Data (Otomatis Jadi PDF)</label>
              <div style="border:1px solid var(--border);border-radius:10px;overflow:hidden;background:#fff;">
                <div style="display:grid;grid-template-columns:44px 1fr 90px 120px;gap:8px;padding:8px 12px;background:#f8fafc;border-bottom:1px solid var(--border);font-size:11.5px;font-weight:700;color:var(--muted);text-transform:uppercase;">
                  <span>No</span><span>Item</span><span style="text-align:center;">Qty</span><span style="text-align:right;">Jumlah</span>
                </div>
                <textarea id="blTempel" rows="7" wrap="off" oninput="updateBelanjaTempelTotal()" placeholder="Satu item per baris: Nama Item, Qty, Jumlah&#10;Beras 5 kg 75000" style="width:100%;box-sizing:border-box;padding:10px 12px;border:0;outline:none;font:13px/1.5 monospace;background:#fff;resize:vertical;"></textarea>
                <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:#f8fafc;border-top:1px solid var(--border);font-size:12.5px;font-weight:700;color:var(--text-dark);">
                  <span>Total</span>
                  <span id="blTempelTotal">Rp 0</span>
                </div>
              </div>
            </div>
            <button type="submit" class="btn-primary" id="blSimpan" style="justify-content:center;"><i class="fa-solid fa-floppy-disk"></i><span>Simpan</span></button>
          </form>
        </div>`;
      return `
        ${formHtml}
        <div id="belanjaDaftar">${buildBelanjaTableHtml()}</div>
        <div id="belanjaViewer"></div>`;
    }

    function buildBelanjaTableHtml() {
      const bisaHapus = canManageSales();
      const body = belanjaList.length ? belanjaList.map((r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td style="white-space:nowrap;">${escapeHtml(fmtShortIdDate(r.tanggal))}</td>
          <td style="font-weight:600;color:var(--text-dark);">${escapeHtml(r.keterangan || '-')}</td>
          <td class="num right">${fmt(Number(r.nominal) || 0)}</td>
          <td class="center" style="white-space:nowrap;">
            <button type="button" class="btn-outline" style="padding:6px 10px;font-size:13px;" title="Lihat" aria-label="Lihat" onclick="bukaPdfBelanja(${Number(r.id)})"><i class="fa-solid fa-eye"></i></button>
            ${bisaHapus ? `<button type="button" class="icon-btn del" title="Hapus" onclick="hapusDataBelanja(${Number(r.id)})"><i class="fa-solid fa-trash"></i></button>` : ''}
          </td>
        </tr>`).join('') : `<tr><td colspan="6" class="empty">${escapeHtml(belanjaPesan || 'Belum ada data belanja.')}</td></tr>`;
      return `
        <div class="table-card">
          <div class="table-head"><span>Data Belanja</span><span class="badge">${belanjaList.length} file</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>No</th><th>Tanggal</th><th>Keterangan</th><th class="right">Nominal</th><th class="center">Aksi</th></tr></thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    function renderBelanjaDaftar() {
      const el = document.getElementById('belanjaDaftar');
      if (el) el.innerHTML = buildBelanjaTableHtml();
    }

    async function simpanDataBelanja(e) {
      e.preventDefault();
      if (!sb || state.actionBusy) return;
      let file = document.getElementById('blFile').files[0];
      const tempel = document.getElementById('blTempel').value;
      const adaTempel = tempel.trim() !== '';
      const tanggal = document.getElementById('blTanggal').value;
      if (!tanggal) { alert('Tanggal wajib diisi.'); return; }
      if (file && adaTempel) { alert('Pilih salah satu saja: tempel data ATAU file PDF/Gambar.'); return; }
      const isFilePdf = file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name));
      const isFileImg = file && (['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name));
      if (file && !isFilePdf && !isFileImg) { alert('File harus berformat PDF, JPG, PNG, atau WEBP.'); return; }
      if (file && file.size > BELANJA_MAKS_BYTE) { alert('Ukuran file maksimal 5 MB.'); return; }

      let data = null;
      const buatPdfOtomatis = !file;
      if (adaTempel) {
        data = bacaDataBelanja(tempel);
        if (data.gagal.length) { alert('Baris ini belum terbaca. Pastikan diakhiri harga, contoh: Beras 5 kg 75000\n\n' + data.gagal.slice(0, 8).join('\n')); return; }
        if (!data.items.length) { alert('Tidak ada item yang terbaca.'); return; }
        if (!confirm(`${data.items.length} item, total Rp ${fmt(data.total)}. Simpan sebagai PDF?`)) return;
      } else if (buatPdfOtomatis) {
        data = { items: [], gagal: [], total: Number(document.getElementById('blNominal').value) || 0 };
      }

      state.actionBusy = true;
      const btn = document.getElementById('blSimpan');
      btn.disabled = true;
      setLoading('Menyimpan PDF...');
      try {
        if (buatPdfOtomatis) {
          file = await buatPdfTempel(data, tanggal, document.getElementById('blKet').value.trim());
          if (file.size > BELANJA_MAKS_BYTE) throw new Error('Data terlalu panjang, PDF melebihi 5 MB.');
        }
        const dataUrl = await new Promise((ok, gagal) => {
          const reader = new FileReader();
          reader.onload = () => ok(String(reader.result));
          reader.onerror = () => gagal(new Error('File tidak bisa dibaca.'));
          reader.readAsDataURL(file);
        });
        const res = await sb.from('data_belanja').insert({
          tanggal,
          keterangan: document.getElementById('blKet').value.trim(),
          nominal: Number(document.getElementById('blNominal').value) || (data ? data.total : 0),
          nama_file: file.name,
          pdf: dataUrl.slice(dataUrl.indexOf(',') + 1),
          dibuat_oleh: (currentUser && currentUser.username) || ''
        }).select('id');
        if (res.error) throw res.error;
        ['blTempel', 'blKet', 'blNominal', 'blFile'].forEach(id => { document.getElementById(id).value = ''; });
        updateBelanjaTempelTotal();
        await fetchDataBelanja();
        if (buatPdfOtomatis && res.data && res.data[0]) bukaPdfBelanja(Number(res.data[0].id));
      } catch (err) {
        alert('Gagal menyimpan: ' + (err && err.message ? err.message : err));
      } finally {
        setLoading('');
        btn.disabled = false;
        state.actionBusy = false;
      }
    }

    function muatScript(src) {
      return new Promise((ok, gagal) => {
        const sc = document.createElement('script');
        sc.src = src;
        sc.onload = ok;
        sc.onerror = () => { sc.remove(); gagal(new Error('Pembuat PDF gagal dimuat. Cek koneksi internet.')); };
        document.head.appendChild(sc);
      });
    }

    // Angka rupiah: "75.000", "75,000", "Rp75.000,00", "75rb", "1,5jt". null kalau bukan angka
    function angkaBelanja(v) {
      const m = String(v).trim().match(/^(?:rp\.?\s*)?(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)?(?:,-)?$/i);
      if (!m) return null;
      let n = m[1];
      if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(n)) n = n.replace(/\./g, '').replace(',', '.');
      else if (/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(n)) n = n.replace(/,/g, '');
      else n = n.replace(',', '.');
      const kali = !m[2] ? 1 : /^j/i.test(m[2]) ? 1000000 : 1000;
      const hasil = Number(n) * kali;
      return Number.isFinite(hasil) ? Math.round(hasil) : null;
    }

    // Satu baris tempelan menjadi { nama, qty, jumlah }
    function bacaBarisBelanja(baris) {
      const satuan = '(?:kg|gr|gram|ons|ltr|liter|ml|pcs|pc|bh|buah|ikat|iket|pak|pack|bks|bungkus|dus|karung|ekor|butir|tabung|galon|botol|rim|roll|lusin|porsi|sak|krat|kaleng|sisir|papan)';
      let sel = baris.split('\t').map(x => x.trim()).filter(x => x !== '' && !/^rp\.?$/i.test(x));
      let nama = '', qty = '', jumlah = null;
      if (sel.length > 1) {
        if (/^\d{1,3}[.)]?$/.test(sel[0]) && sel.length > 2) sel = sel.slice(1);
        jumlah = angkaBelanja(sel[sel.length - 1]);
        if (jumlah === null) return null;
        sel = sel.slice(0, -1);
        nama = sel.shift() || '';
        const i = sel.findIndex(x => new RegExp('^\\d+(?:[.,]\\d+)?\\s*' + satuan + '?$', 'i').test(x));
        if (i >= 0) qty = sel[i] + (new RegExp('^' + satuan + '$', 'i').test(sel[i + 1] || '') ? ' ' + sel[i + 1] : '');
      } else {
        const teks = (sel[0] || '').replace(/^(?:\d{1,3}[.)]|[-*•])\s+/, '');
        const m = teks.match(/^(.*?)[\s:=]+((?:rp\.?\s*)?\d[\d.,]*\s*(?:rb|ribu|k|jt|juta)?(?:,-)?)$/i);
        if (!m) return null;
        jumlah = angkaBelanja(m[2]);
        nama = m[1].replace(/[\s:=\-]+$/, '');
        const q = nama.match(new RegExp('^(.*?)\\s+(?:x\\s*)?(\\d+(?:[.,]\\d+)?(?:\\s*' + satuan + ')?)(?:\\s*x)?$', 'i'));
        if (q) { nama = q[1]; qty = q[2]; }
      }
      return nama && jumlah !== null ? { nama, qty, jumlah } : null;
    }

    function bacaDataBelanja(teks) {
      const items = [], gagal = [];
      teks.replace(/\r/g, '').split('\n').forEach(b => {
        const t = b.trim();
        // Lewati baris judul kolom dan baris total
        if (!t || /^(no\b.*(nama|item|barang)|nama (item|barang))/i.test(t) || /^(grand\s*)?(sub\s*)?(total|jumlah)\b/i.test(t)) return;
        const item = bacaBarisBelanja(t);
        if (item) items.push(item); else gagal.push(t);
      });
      return { items, gagal, total: items.reduce((a, x) => a + x.jumlah, 0) };
    }

    function updateBelanjaTempelTotal() {
      const el = document.getElementById('blTempelTotal');
      const inp = document.getElementById('blTempel');
      if (!el || !inp) return;
      const raw = inp.value.trim();
      if (!raw) {
        const nom = Number(document.getElementById('blNominal')?.value) || 0;
        el.textContent = 'Rp ' + fmt(nom);
        return;
      }
      const parsed = bacaDataBelanja(raw);
      el.textContent = 'Rp ' + fmt(parsed.total);
    }

    // PDF satu halaman, tanpa garis kolom; lebar dan panjang mengikuti isi
    async function buatPdfTempel(data, tanggal, keterangan) {
      if (!window.jspdf) await muatScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      const { jsPDF } = window.jspdf;
      // Huruf bawaan PDF tidak mendukung emoji
      const bersih = v => String(v).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
      const ukur = new jsPDF({ unit: 'mm', format: 'a4' });
      ukur.setFontSize(10);
      const lebarMaks = (arr, min) => Math.max(min, ...arr.map(v => ukur.getTextWidth(v)));
      const rows = data.items.map((x, i) => ({ no: String(i + 1), nama: bersih(x.nama), qty: bersih(x.qty || '-'), jumlah: fmt(x.jumlah) }));
      const tepi = 7, jeda = 4;
      const wNo = lebarMaks(rows.map(r => r.no), 6);
      const wQty = lebarMaks(rows.map(r => r.qty), 9);
      const wJml = lebarMaks([...rows.map(r => r.jumlah), 'Rp ' + fmt(data.total)], 18) + 2;
      const wNama = Math.min(75, lebarMaks(rows.map(r => r.nama), 35));
      const lebar = Math.max(90, Math.ceil(tepi * 2 + wNo + wNama + wQty + wJml + jeda * 3));
      const namaW = lebar - tepi * 2 - wNo - wQty - wJml - jeda * 3;
      rows.forEach(r => { r.baris = ukur.splitTextToSize(r.nama, namaW); });
      const info = ['Tanggal: ' + tanggal.split('-').reverse().join('-')];
      if (keterangan) info.push(...ukur.splitTextToSize('Keterangan: ' + bersih(keterangan), lebar - tepi * 2));
      const tinggi = Math.ceil(36 + info.length * 5 + rows.reduce((a, r) => a + r.baris.length * 4.5 + 1.5, 0));
      const doc = new jsPDF({ unit: 'mm', format: [lebar, tinggi], orientation: lebar > tinggi ? 'landscape' : 'portrait' });
      const xNama = tepi + wNo + jeda, xQty = xNama + namaW + jeda + wQty / 2, xKanan = lebar - tepi;
      let y = 11;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
      doc.text('DATA BELANJA', lebar / 2, y, { align: 'center' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
      y += 7;
      info.forEach(t => { doc.text(t, tepi, y); y += 5; });
      doc.line(tepi, y - 2, xKanan, y - 2);
      y += 3;
      doc.setFont('helvetica', 'bold');
      doc.text('No', tepi, y);
      doc.text('Item', xNama, y);
      doc.text('Qty', xQty, y, { align: 'center' });
      doc.text('Jumlah', xKanan, y, { align: 'right' });
      doc.line(tepi, y + 2, xKanan, y + 2);
      doc.setFont('helvetica', 'normal');
      y += 7;
      rows.forEach(r => {
        doc.text(r.no, tepi, y);
        doc.text(r.baris, xNama, y, { lineHeightFactor: 1.28 });
        doc.text(r.qty, xQty, y, { align: 'center' });
        doc.text(r.jumlah, xKanan, y, { align: 'right' });
        y += r.baris.length * 4.5 + 1.5;
      });
      doc.line(tepi, y - 3, xKanan, y - 3);
      doc.setFont('helvetica', 'bold');
      doc.text('TOTAL', xNama, y + 2);
      doc.text('Rp ' + fmt(data.total), xKanan, y + 2, { align: 'right' });
            const parts = String(tanggal || '').split('-');
      const bln = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const labelTgl = parts.length === 3
        ? `${String(parts[2]).padStart(2, '0')}-${bln[Number(parts[1]) - 1] || parts[1]}`
        : String(tanggal || 'file');
      const prefix = `${labelTgl}.pdf`;
      const existing = (belanjaList || []).filter(r => {
        if (String(r.tanggal || '').slice(0, 10) !== tanggal) return false;
        const nf = String(r.nama_file || '').trim();
        return nf === prefix || /^\d{2}-[A-Za-z]{3}(-v\d+)?\.pdf$/i.test(nf);
      });
      const namaFile = existing.length ? `${labelTgl}-v${existing.length + 1}.pdf` : prefix;
      return new File([doc.output('blob')], namaFile, { type: 'application/pdf' });
    }

    function muatPdfJs() {
      if (window.pdfjsLib) return Promise.resolve();
      return new Promise((ok, gagal) => {
        const sc = document.createElement('script');
        sc.src = PDFJS_URL;
        sc.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL; ok(); };
        sc.onerror = () => { sc.remove(); gagal(new Error('Penampil PDF gagal dimuat. Cek koneksi internet.')); };
        document.head.appendChild(sc);
      });
    }

    // PDF digambar halaman per halaman supaya tampil juga di HP
    async function bukaPdfBelanja(id) {
      const box = document.getElementById('belanjaViewer');
      if (!box || !sb) return;
      box.innerHTML = '<div class="table-card" style="padding:20px;margin-top:14px;">Memuat PDF...</div>';
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      belanjaDibuka = id;
      try {
        const res = await sb.from('data_belanja').select('nama_file, pdf').eq('id', id).maybeSingle();
        if (res.error) throw res.error;
        if (!res.data) throw new Error('File tidak ditemukan.');
        const namaFile = String(res.data.nama_file || 'belanja.pdf');
        const extMatch = namaFile.match(/\.(jpe?g|png|webp)$/i);
        const isImg = Boolean(extMatch);
        const mimeType = isImg
          ? (extMatch[1].toLowerCase() === 'png' ? 'image/png' : (extMatch[1].toLowerCase() === 'webp' ? 'image/webp' : 'image/jpeg'))
          : 'application/pdf';
        const bytes = Uint8Array.from(atob(res.data.pdf), c => c.charCodeAt(0));
        const url = URL.createObjectURL(new Blob([bytes], { type: mimeType }));
        if (belanjaDibuka !== id) return;
        box.innerHTML = `
          <div class="table-card" style="margin-top:14px;">
            <div class="table-head" style="gap:8px;flex-wrap:wrap;">
              <span>${escapeHtml(namaFile)}</span>
              <span style="display:flex;gap:8px;">
                <a class="btn-outline" href="${url}" download="${escapeHtml(namaFile)}"><i class="fa-solid fa-download"></i><span>Unduh</span></a>
                <button type="button" class="btn-outline" onclick="tutupPdfBelanja()"><i class="fa-solid fa-xmark"></i><span>Tutup</span></button>
              </span>
            </div>
            <div id="belanjaHalaman" style="padding:12px;background:#e2e8f0;max-height:75vh;overflow:auto;text-align:center;"></div>
          </div>`;
        const wadah = document.getElementById('belanjaHalaman');
        if (isImg) {
          wadah.innerHTML = `<img src="${url}" alt="${escapeHtml(namaFile)}" style="max-width:100%;height:auto;border-radius:8px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,0.12);display:inline-block;" />`;
        } else {
          await muatPdfJs();
          const pdf = await window.pdfjsLib.getDocument({ data: bytes, isEvalSupported: false }).promise;
          for (let n = 1; n <= pdf.numPages; n++) {
            if (belanjaDibuka !== id || !wadah.isConnected) return;
            const page = await pdf.getPage(n);
            const viewport = page.getViewport({ scale: 1.6 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            canvas.style.cssText = 'display:block;width:100%;max-width:820px;margin:0 auto 12px;background:#fff;';
            wadah.appendChild(canvas);
            await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
          }
        }
      } catch (err) {
        const wadah = document.getElementById('belanjaHalaman') || box;
        wadah.innerHTML = `<div style="padding:16px;color:var(--red);">Gagal menampilkan PDF: ${escapeHtml(err && err.message ? err.message : String(err))}</div>`;
      }
    }

    function tutupPdfBelanja() {
      belanjaDibuka = null;
      const box = document.getElementById('belanjaViewer');
      if (box) box.innerHTML = '';
    }

    async function hapusDataBelanja(id) {
      if (!sb || state.actionBusy || !canManageSales()) return;
      const r = belanjaList.find(x => Number(x.id) === id);
      if (!r || !confirm(`Hapus file "${r.nama_file}"?`)) return;
      state.actionBusy = true;
      try {
        const res = await sb.from('data_belanja').delete().eq('id', id);
        if (res.error) throw res.error;
        if (belanjaDibuka === id) tutupPdfBelanja();
        await fetchDataBelanja();
      } catch (err) {
        alert('Gagal menghapus: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    function openJurnalModal(rawIdx = null) {
      const form = document.getElementById('jurnalForm');
      if (form) form.reset();
      const item = (rawIdx !== null && state.jurnal[rawIdx]) ? state.jurnal[rawIdx] : null;
      if (item) {
        document.getElementById('jurnalModalTitle').textContent = 'Edit Jurnal';
        document.getElementById('jId').value = item.id;
        document.getElementById('jTanggal').value = item.tanggal || '';
        document.getElementById('jNoReg').value = item.no_reg || '';
        document.getElementById('jKeterangan').value = item.keterangan || '';
        populateDbAkunDropdown(item.nama_akun || '');
        document.getElementById('jJumlah').value = item.jumlah || '';
      } else {
        document.getElementById('jurnalModalTitle').textContent = 'Catat Jurnal';
        document.getElementById('jId').value = '';
        document.getElementById('jTanggal').value = document.getElementById('datePicker').value || '';
        populateDbAkunDropdown('');
      }
      const bg = document.getElementById('jurnalModalBg');
      bg.classList.add('open');
      bg.scrollTop = 0;
      if (!(state.dbAkun && state.dbAkun.length)) {
        fetchDbAkun().then(() => populateDbAkunDropdown(getJurnalNamaAkun() || (item ? (item.nama_akun || '') : '')));
      }
    }

    function closeJurnalModal() {
      const bg = document.getElementById('jurnalModalBg');
      if (bg) bg.classList.remove('open');
    }

    async function submitJurnalForm(e) {
      e.preventDefault();
      if (!sb || state.saving || state.actionBusy) return;
      const id = document.getElementById('jId').value;
      const tanggal = document.getElementById('jTanggal').value;
      const keterangan = document.getElementById('jKeterangan').value.trim();
      const jumlah = Number(document.getElementById('jJumlah').value) || 0;
      if (!tanggal || !keterangan) {
        alert('Tanggal dan keterangan wajib diisi.');
        return;
      }
      const namaAkun = getJurnalNamaAkun();
      const akunObj = (state.dbAkun || []).find(a => String(a.nama_akun || '').trim().toLowerCase() === namaAkun.toLowerCase()) || {};
      const existingItem = id ? (state.jurnal || []).find(r => String(r.id) === String(id)) : null;
      const payload = {
        tanggal,
        no_reg: document.getElementById('jNoReg').value.trim(),
        keterangan,
        kode_akun: akunObj.kode_akun || (existingItem ? existingItem.kode_akun : ''),
        nama_akun: namaAkun,
        pos: akunObj.pos || (existingItem ? existingItem.pos : ''),
        tipe_arus: akunObj.tipe_arus || (existingItem ? existingItem.tipe_arus : 'Debet'),
        jumlah,
        sumber_ref: existingItem ? (existingItem.sumber_ref || '') : ''
      };
      state.saving = true;
      document.getElementById('btnJurnalSave').disabled = true;
      setLoading('Menyimpan jurnal...');
      try {
        const targetId = (id && /^\d+$/.test(String(id).trim())) ? Number(id) : id;
        const res = id
          ? await sb.from('jurnal').update(payload).eq('id', targetId).select()
          : await sb.from('jurnal').insert({ ...payload, id_jurnal: 'JRN-' + Date.now() }).select();
        if (res.error) throw res.error;
        if (id && (!Array.isArray(res.data) || res.data.length === 0)) {
          throw new Error('0 baris berubah di database. Kemungkinan policy RLS UPDATE pada tabel "jurnal" belum mengizinkan perubahan atau ID tidak cocok.');
        }
        if (id && res.data && res.data[0]) {
          const updated = res.data[0];
          const idxLocal = (state.jurnal || []).findIndex(r => String(r.id) === String(id));
          if (idxLocal !== -1) {
            state.jurnal[idxLocal] = { ...state.jurnal[idxLocal], ...updated };
          }
        }
        closeJurnalModal();
        await fetchJurnal();
        renderTables();
        setLoading('Berhasil disimpan');
        window.setTimeout(() => { if (document.getElementById('statusLoading').textContent === 'Berhasil disimpan') setLoading(''); }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan jurnal: ' + (err && err.message ? err.message : err) + '\n\nPastikan tabel "jurnal" sudah dibuat di Supabase SQL Editor.');
      } finally {
        state.saving = false;
        document.getElementById('btnJurnalSave').disabled = false;
      }
    }

        function normalizeDbId(id) {
      if (id == null) return id;
      const s = String(id).trim();
      return /^\d+$/.test(s) ? Number(s) : s;
    }

    async function deleteJurnal(rawIdx) {
      if (!sb || state.actionBusy) return;
      const item = state.jurnal[rawIdx];
      if (!item || !confirm(`Hapus jurnal "${item.keterangan}"?`)) return;
      state.actionBusy = true;
      setLoading('Menghapus...');
      try {
        const res = await sb.from('jurnal').delete().eq('id', normalizeDbId(item.id)).select();
        if (!res.error && (!Array.isArray(res.data) || res.data.length === 0)) throw new Error('0 baris jurnal terhapus (cek RLS policy DELETE tabel jurnal).');
        if (res.error) throw res.error;
        await fetchJurnal();
        renderTables();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    // ---------- GAJI & KASBON ----------

    async function seedGajiNovember() {
      if (!sb) { alert('Supabase belum dikonfigurasi.'); return; }
      const periode = '2026-11';
      const existing = (state.gaji || []).filter(r => normalizePeriode(r.periode) === periode);
      const existingNames = new Set(existing.map(r => String(r.nama_karyawan || '').trim().toUpperCase()));
      const masterList = Array.isArray(state.karyawanList) ? state.karyawanList : [];
      const candidates = masterList.length
        ? masterList
        : [...new Set((state.gaji || []).map(r => r.nama_karyawan).filter(Boolean))].map(nama => ({ nama, gaji_pokok: 0 }));

      const toInsert = [];
      candidates.forEach((k, i) => {
        const nama = String(k.nama || '').trim();
        if (!nama) return;
        const key = nama.toUpperCase();
        if (existingNames.has(key)) return;
        const isJeje = key === 'JEJE';
        const gajiPokok = Number(k.gaji_pokok) || 0;
        const kasbon = 0;
        const sisaGaji = isJeje ? Math.max(0, gajiPokok - kasbon) : 0;
        toInsert.push({
          id_gaji: 'GJ-' + periode.replace('-', '') + '-' + String(i + 1).padStart(3, '0'),
          periode,
          nama_karyawan: nama,
          gaji_pokok: gajiPokok,
          tanggal_kasbon: null,
          nominal_kasbon: kasbon,
          sisa_gaji: sisaGaji,
          status_lunas: isJeje ? 'Belum' : 'Lunas'
        });
      });

      if (!toInsert.length) {
        alert('Data Gaji Periode November (2026-11) sudah terisi semua.');
        return;
      }
      if (!confirm(`Tambahkan ${toInsert.length} data Gaji Periode 2026-11 (semua Lunas kecuali Jeje = Belum)?`)) return;

      const btn = document.getElementById('btnSeedGajiNov');
      if (btn) btn.disabled = true;
      try {
        const res = await sb.from('gaji_kasbon').insert(toInsert);
        if (res.error) throw res.error;
        await fetchGajiKasbon();
        state.gajiPeriodeFilter = periode;
        renderTables();
        alert(`Berhasil menambahkan ${toInsert.length} data Gaji Periode 2026-11.`);
      } catch (err) {
        alert('Gagal menambahkan data Gaji November: ' + (err && err.message ? err.message : err));
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    async function fetchGajiKasbon() {
      if (!sb) return;
      try {
        const res = await sb.from('gaji_kasbon').select('*').order('periode', { ascending: false }).order('id', { ascending: true });
        if (!res.error && Array.isArray(res.data)) {
          state.gaji = res.data.map(r => ({
            id: r.id,
            id_gaji: r.id_gaji || '',
            periode: normalizePeriode(r.periode),
            nama_karyawan: r.nama_karyawan || '',
            gaji_pokok: Number(r.gaji_pokok) || 0,
            tanggal_kasbon: r.tanggal_kasbon || '',
            nominal_kasbon: Number(r.nominal_kasbon) || 0,
            sisa_gaji: Number(r.sisa_gaji) || 0,
            status_lunas: r.status_lunas || 'Belum'
          }));
          syncMasterKaryawanFromGaji(state.tab === 'master' && state.masterTab === 'karyawan');
        }
      } catch (e) {}
    }

    function onGajiFilterChange() {
      const s = document.getElementById('gajiSearchInp');
      const p = document.getElementById('gajiPeriodeSel');
      if (s) state.gajiSearch = s.value || '';
      if (p) state.gajiPeriodeFilter = p.value || '2026-12';
      const wrap = document.getElementById('gajiTableWrap');
      if (wrap) wrap.innerHTML = buildGajiTableHtml();
    }

    function buildGajiSection() {
      const allowedPeriods = [
        { val: '2026-11', label: 'November 2026' },
        { val: '2026-12', label: 'Desember 2026' }
      ];
      if (!allowedPeriods.some(p => p.val === state.gajiPeriodeFilter)) {
        state.gajiPeriodeFilter = '2026-12';
      }
      const canAdd = hasPerm('tambah');
      return `
        <div class="master-toolbar">
          <select id="gajiPeriodeSel" onchange="onGajiFilterChange()" style="padding:8px 12px;border:1px solid var(--border);border-radius:10px;font-size:13px;background:#f8fafc;color:var(--text-dark);">
            ${allowedPeriods.map(p => `<option value="${escapeHtml(p.val)}" ${state.gajiPeriodeFilter === p.val ? 'selected' : ''}>${escapeHtml(p.label)}</option>`).join('')}
          </select>
          ${canAdd ? `<button type="button" class="btn-primary" onclick="openGajiModal()"><i class="fa-solid fa-plus"></i><span>Tambah</span></button>` : ''}
        </div>
        <div id="gajiTableWrap">${buildGajiTableHtml()}</div>`;
    }

    function buildGajiTableHtml() {
      const list = state.gaji || [];
      const q = String(state.gajiSearch || '').trim().toUpperCase();
      const pf = (state.gajiPeriodeFilter === '2026-11' || state.gajiPeriodeFilter === '2026-12') ? state.gajiPeriodeFilter : '2026-12';
      const filtered = list.filter(r => {
        const matchQ = !q || String(r.nama_karyawan).toUpperCase().includes(q);
        const matchP = pf === 'ALL' || r.periode === pf;
        return matchQ && matchP;
      });
      const canEdit = hasPerm('edit');

      // Satu baris per karyawan per periode
      const groups = new Map();
      filtered.forEach(r => {
        const key = r.periode + '|' + String(r.nama_karyawan).trim().toUpperCase();
        if (!groups.has(key)) groups.set(key, { periode: r.periode, nama: r.nama_karyawan, gaji: 0, kasbon: 0, rows: [], base: r });
        const g = groups.get(key);
        g.gaji += Number(r.gaji_pokok) || 0;
        g.kasbon += Number(r.nominal_kasbon) || 0;
        if ((Number(r.gaji_pokok) || 0) > 0 && !(Number(g.base.gaji_pokok) > 0)) { g.base = r; g.nama = r.nama_karyawan; }
        g.rows.push(r);
      });

      const tglPendek = str => {
        const m = String(str || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (!m) return '-';
        return m[3] + '-' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(m[2]) - 1];
      };
      const chipStyle = 'padding:1px 4px;border:1px solid #fecaca;border-radius:4px;background:#fee2e2;color:#991b1b;font:11px/1.35 monospace;letter-spacing:-0.3px;white-space:nowrap;';

      // Sertakan karyawan dari Master Karyawan yang belum ada di data Gaji & Kasbon
      const defaultPeriode = (pf !== 'ALL')
        ? pf
        : ((filtered[0] && filtered[0].periode) || (document.getElementById('datePicker')?.value || new Date().toLocaleDateString('en-CA')).slice(0, 7));
      (state.karyawanList || []).forEach(k => {
        const namaK = String(k.nama || '').trim();
        if (!namaK) return;
        const nameKey = namaK.toUpperCase();
        if (q && !nameKey.includes(q)) return;
        const alreadyExists = Array.from(groups.values()).some(g => String(g.nama || '').trim().toUpperCase() === nameKey);
        const gpMaster = Number(k.gaji_pokok) || 0;
        if (!alreadyExists) {
          groups.set(defaultPeriode + '|' + nameKey, {
            periode: defaultPeriode,
            nama: namaK,
            gaji: gpMaster,
            kasbon: 0,
            rows: [],
            base: { id: '', periode: defaultPeriode, nama_karyawan: namaK, gaji_pokok: gpMaster, status_lunas: 'Belum' }
          });
        } else if (gpMaster > 0) {
          groups.forEach(g => {
            if (String(g.nama || '').trim().toUpperCase() === nameKey && !(Number(g.gaji) > 0)) {
              g.gaji = gpMaster;
            }
          });
        }
      });

      const orderMap = new Map();
      (state.karyawanList || []).forEach((k, idx) => orderMap.set(String(k.nama || '').trim().toUpperCase(), idx));
      const sortedGroups = Array.from(groups.values()).sort((a, b) => {
        const ia = orderMap.has(String(a.nama || '').trim().toUpperCase()) ? orderMap.get(String(a.nama || '').trim().toUpperCase()) : 99999;
        const ib = orderMap.has(String(b.nama || '').trim().toUpperCase()) ? orderMap.get(String(b.nama || '').trim().toUpperCase()) : 99999;
        return ia - ib;
      });
      const totalGaji = sortedGroups.reduce((acc, g) => acc + (Number(g.gaji) || 0), 0);
      const totalKasbon = sortedGroups.reduce((acc, g) => acc + (Number(g.kasbon) || 0), 0);
      const body = sortedGroups.length ? sortedGroups.map((g, i) => {
        const chips = g.rows.filter(r => Number(r.nominal_kasbon) > 0)
          .sort((a, b) => String(a.tanggal_kasbon).localeCompare(String(b.tanggal_kasbon)))
          .map(r => `<span style="${chipStyle}">${tglPendek(r.tanggal_kasbon)}·${fmt(r.nominal_kasbon)}</span>`)
          .join('');
        const sisa = g.gaji - g.kasbon;
        return `
          <tr>
            <td>${i + 1}</td>
            <td style="font-weight:600;color:var(--text-dark);${canEdit ? 'cursor:pointer;' : ''}" ${canEdit ? `title="Klik untuk edit gaji" onclick="openGajiModal(${list.indexOf(g.base)})"` : ''}>${escapeHtml(g.nama)}</td>
            <td class="num right">${fmt(g.gaji)}</td>
            <td style="padding-left:6px;padding-right:6px;"><div style="display:flex;flex-wrap:wrap;gap:2px;">${chips || '—'}</div></td>
            <td class="num right" style="color:${g.kasbon > 0 ? 'var(--red)' : 'var(--muted)'};">${fmt(g.kasbon)}</td>
            <td class="num right" style="font-weight:700;color:${sisa < 0 ? 'var(--red)' : 'var(--green)'};">${fmt(sisa)}</td>
            ${canEdit ? `<td style="text-align:center;">${g.rows.some(r => Number(r.nominal_kasbon) > 0) ? `<button type="button" style="border:0;background:none;cursor:pointer;padding:6px 10px;font-size:14px;color:#1d4ed8;" title="Edit kasbon" aria-label="Edit kasbon ${escapeHtml(g.nama)}" onclick="openEditKasbon(${list.indexOf(g.rows[0])})"><i class="fa-solid fa-pen"></i></button>` : '—'}</td>` : ''}
          </tr>`;
      }).join('') : `<tr><td colspan="7" class="empty">Belum ada data gaji &amp; kasbon.</td></tr>`;

      return `
        <div class="table-card">
          <div class="table-head">
            <span>Gaji &amp; Kasbon</span>
                      </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Karyawan</th>
                  <th class="right">Gaji</th>
                  <th>Rincian Kasbon</th>
                  <th class="right">Jumlah Kasbon</th>
                  <th class="right">Sisa Gaji</th>
                  ${canEdit ? '<th style="text-align:center;">Edit</th>' : ''}
                </tr>
              </thead>
              <tbody>${body}</tbody>
              ${groups.size ? `<tfoot><tr style="font-weight:700;background:var(--surface-soft);border-top:2px solid var(--border);">
                <td></td>
                <td>Total</td>
                <td class="num right">${fmt(totalGaji)}</td>
                <td></td>
                <td class="num right" style="color:var(--red);">${fmt(totalKasbon)}</td>
                <td class="num right" style="color:${totalGaji - totalKasbon < 0 ? 'var(--red)' : 'var(--green)'};">${fmt(totalGaji - totalKasbon)}</td>
                ${canEdit ? '<td></td>' : ''}
              </tr></tfoot>` : ''}
            </table>
          </div>
        </div>`;
    }

    function openGajiModal(rawIdx = null) {
      const form = document.getElementById('gajiForm');
      if (form) form.reset();
      const item = (rawIdx !== null && state.gaji[rawIdx]) ? state.gaji[rawIdx] : null;
      populateKaryawanDatalist(item ? (item.nama_karyawan || '') : '');
      if (item) {
        document.getElementById('gajiModalTitle').textContent = 'Edit Gaji & Kasbon';
        document.getElementById('gId').value = item.id;
        document.getElementById('gPeriode').value = item.periode || '';
        document.getElementById('gNamaKaryawan').value = item.nama_karyawan || '';
        document.getElementById('gGajiPokok').value = item.gaji_pokok || '';
        document.getElementById('gTanggalKasbon').value = item.tanggal_kasbon || '';
        document.getElementById('gNominalKasbon').value = item.nominal_kasbon || '';
        document.getElementById('gStatusLunas').value = String(item.status_lunas || '').toUpperCase() === 'LUNAS' ? 'Lunas' : 'Belum';
      } else {
        document.getElementById('gajiModalTitle').textContent = 'Tambah Gaji & Kasbon';
        document.getElementById('gId').value = '';
        const tgl = document.getElementById('datePicker').value || '';
        document.getElementById('gPeriode').value = tgl ? tgl.slice(0, 7) : '';
        document.getElementById('gStatusLunas').value = 'Belum';
      }
      // Popup Tambah: Status Lunas & Gaji Pokok disembunyikan (tetap tampil saat Edit)
      ['gStatusLunas', 'gGajiPokok'].forEach(fid => {
        const field = document.getElementById(fid).closest('.field');
        if (field) field.style.display = item ? '' : 'none';
      });
      const del = document.getElementById('btnGajiDelete');
      del.style.display = item && hasPerm('hapus') ? '' : 'none';
      const adaKasbon = item && Number(item.nominal_kasbon) > 0;
      del.textContent = adaKasbon ? 'Hapus Kasbon' : 'Hapus';
      del.onclick = () => { closeGajiModal(); adaKasbon ? hapusKasbon(rawIdx) : deleteGaji(rawIdx); };
      const bg = document.getElementById('gajiModalBg');
      bg.classList.add('open');
      bg.scrollTop = 0;
    }

    function closeGajiModal() {
      const bg = document.getElementById('gajiModalBg');
      if (bg) bg.classList.remove('open');
    }

    async function submitGajiForm(e) {
      e.preventDefault();
      if (!sb || state.saving || state.actionBusy) return;
      const id = document.getElementById('gId').value;
      const periode = document.getElementById('gPeriode').value;
      const nama_karyawan = document.getElementById('gNamaKaryawan').value.trim();
      const gaji_pokok = Number(document.getElementById('gGajiPokok').value) || 0;
      const tanggal_kasbon = document.getElementById('gTanggalKasbon').value || null;
      const nominal_kasbon = Number(document.getElementById('gNominalKasbon').value) || 0;
      const status_lunas = document.getElementById('gStatusLunas').value;
      if (!periode || !nama_karyawan) {
        alert('Periode dan nama karyawan wajib diisi.');
        return;
      }
      const payload = {
        periode,
        nama_karyawan,
        gaji_pokok,
        tanggal_kasbon,
        nominal_kasbon,
        sisa_gaji: gaji_pokok - nominal_kasbon,
        status_lunas
      };
      state.saving = true;
      document.getElementById('btnGajiSave').disabled = true;
      setLoading('Menyimpan gaji...');
      try {
        const res = id
          ? await sb.from('gaji_kasbon').update(payload).eq('id', id)
          : await sb.from('gaji_kasbon').insert({ ...payload, id_gaji: 'GJ-' + Date.now() });
        if (res.error) throw res.error;
        closeGajiModal();
        await fetchGajiKasbon();
        renderTables();
        setLoading('Berhasil disimpan');
        window.setTimeout(() => { if (document.getElementById('statusLoading').textContent === 'Berhasil disimpan') setLoading(''); }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan gaji: ' + (err && err.message ? err.message : err) + '\n\nPastikan tabel "gaji_kasbon" sudah dibuat di Supabase SQL Editor.');
      } finally {
        state.saving = false;
        document.getElementById('btnGajiSave').disabled = false;
      }
    }

    async function toggleGajiLunas(rawIdx) {
      if (!sb || state.actionBusy) return;
      const item = state.gaji[rawIdx];
      if (!item) return;
      const nextStatus = String(item.status_lunas || '').toUpperCase() === 'LUNAS' ? 'Belum' : 'Lunas';
      state.actionBusy = true;
      setLoading('Memperbarui status...');
      try {
        const res = await sb.from('gaji_kasbon').update({ status_lunas: nextStatus }).eq('id', item.id);
        if (res.error) throw res.error;
        await fetchGajiKasbon();
        renderTables();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal memperbarui status: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    // Popup edit semua kasbon tercatat milik satu karyawan dalam satu periode
    function openEditKasbon(rawIdx) {
      const item = state.gaji[rawIdx];
      if (!item || !hasPerm('edit')) return;
      const nama = String(item.nama_karyawan).trim().toUpperCase();
      const rows = state.gaji.filter(r => r.periode === item.periode && String(r.nama_karyawan).trim().toUpperCase() === nama && Number(r.nominal_kasbon) > 0)
        .sort((a, b) => String(a.tanggal_kasbon).localeCompare(String(b.tanggal_kasbon)));
      closeEditKasbon();
      const inp = 'width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:10px;font-size:13px;';
      const bg = document.createElement('div');
      bg.className = 'modal-bg open';
      bg.id = 'kasbonModalBg';
      bg.innerHTML = `
        <div class="modal" style="max-width:460px;">
          <div class="modal-head">
            <h3>Edit Kasbon ${escapeHtml(item.nama_karyawan)}</h3>
            <button type="button" class="modal-close" onclick="closeEditKasbon()" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="modal-body">
            <form onsubmit="simpanEditKasbon(event)" novalidate>
              ${rows.map(r => `
                <div class="kb-row" data-id="${escapeHtml(String(r.id))}" style="display:grid;grid-template-columns:1fr 1fr${hasPerm('hapus') ? ' auto' : ''};gap:10px;margin-bottom:8px;align-items:center;">
                  <input type="date" class="kb-tgl" value="${escapeHtml(r.tanggal_kasbon)}" aria-label="Tanggal kasbon" style="${inp}" />
                  <input type="number" class="kb-nom" value="${r.nominal_kasbon}" min="0" inputmode="numeric" aria-label="Nominal kasbon" style="${inp}" oninput="hitungKasbon()" />
                  ${hasPerm('hapus') ? `<button type="button" style="border:0;background:none;cursor:pointer;padding:8px;font-size:15px;color:#be123c;" title="Hapus kasbon" aria-label="Hapus kasbon" onclick="hapusDariEdit(this)"><i class="fa-solid fa-trash"></i></button>` : ''}
                </div>`).join('')}
              <div style="display:flex;justify-content:space-between;font-weight:700;margin:12px 0;"><span>Jumlah Kasbon</span><span id="kbTotal"></span></div>
              <div class="modal-actions">
                <button type="button" class="btn-outline" onclick="closeEditKasbon()">Batal</button>
                <button type="submit" class="btn-primary" id="btnKasbonSave">Simpan</button>
              </div>
            </form>
          </div>
        </div>`;
      document.body.appendChild(bg);
      hitungKasbon();
    }

    async function hapusDariEdit(tombol) {
      const baris = tombol.closest('.kb-row');
      const idx = state.gaji.findIndex(r => String(r.id) === baris.dataset.id);
      if (idx < 0 || !(await hapusKasbon(idx))) return;
      // Baris lain tetap di popup supaya perubahan yang belum disimpan tidak hilang
      baris.remove();
      if (document.querySelector('#kasbonModalBg .kb-row')) hitungKasbon();
      else closeEditKasbon();
    }

    function hitungKasbon() {
      const total = [...document.querySelectorAll('#kasbonModalBg .kb-nom')].reduce((a, el) => a + (Number(el.value) || 0), 0);
      document.getElementById('kbTotal').textContent = fmt(total);
    }

    function closeEditKasbon() {
      const bg = document.getElementById('kasbonModalBg');
      if (bg) bg.remove();
    }

    async function simpanEditKasbon(e) {
      e.preventDefault();
      if (!sb || state.saving || state.actionBusy || !hasPerm('edit')) return;
      const ubah = [];
      for (const el of document.querySelectorAll('#kasbonModalBg .kb-row')) {
        const item = state.gaji.find(r => String(r.id) === el.dataset.id);
        const isi = el.querySelector('.kb-nom').value;
        const nominal = Number(isi);
        const tgl = el.querySelector('.kb-tgl').value || null;
        if (isi === '' || !(nominal >= 0)) { alert('Nominal wajib diisi, minimal 0.'); return; }
        if (item && (nominal !== item.nominal_kasbon || (tgl || '') !== item.tanggal_kasbon)) {
          ubah.push({ id: item.id, data: { nominal_kasbon: nominal, tanggal_kasbon: tgl, sisa_gaji: item.gaji_pokok - nominal } });
        }
      }
      state.saving = true;
      document.getElementById('btnKasbonSave').disabled = true;
      setLoading('Menyimpan kasbon...');
      try {
        for (const u of ubah) {
          const res = await sb.from('gaji_kasbon').update(u.data).eq('id', normalizeDbId(u.id)).select();
          if (res.error) throw res.error;
          if (!res.data || !res.data.length) throw new Error('0 baris berubah (cek RLS policy UPDATE tabel gaji_kasbon).');
        }
        closeEditKasbon();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan kasbon: ' + (err && err.message ? err.message : err));
      } finally {
        await fetchGajiKasbon();
        renderTables();
        state.saving = false;
        const btn = document.getElementById('btnKasbonSave');
        if (btn) btn.disabled = false;
      }
    }

    // Hapus satu rincian kasbon tanpa menghilangkan data gaji karyawan
    async function hapusKasbon(rawIdx) {
      if (!sb || state.actionBusy || !hasPerm('hapus')) return;
      const item = state.gaji[rawIdx];
      if (!item || !confirm(`Hapus kasbon ${fmt(item.nominal_kasbon)} milik "${item.nama_karyawan}"?`)) return;
      const nama = String(item.nama_karyawan).trim().toUpperCase();
      const barisLain = state.gaji.some(r => r.id !== item.id && r.periode === item.periode && String(r.nama_karyawan).trim().toUpperCase() === nama);
      // Baris yang menyimpan gaji pokok, atau satu-satunya baris, hanya dikosongkan kasbonnya
      const kosongkan = Number(item.gaji_pokok) > 0 || !barisLain;
      state.actionBusy = true;
      setLoading('Menghapus kasbon...');
      try {
        const tabel = sb.from('gaji_kasbon');
        const aksi = kosongkan
          ? tabel.update({ nominal_kasbon: 0, tanggal_kasbon: null, sisa_gaji: Number(item.gaji_pokok) || 0 })
          : tabel.delete();
        const res = await aksi.eq('id', normalizeDbId(item.id)).select();
        if (res.error) throw res.error;
        if (!res.data || !res.data.length) throw new Error('0 baris berubah (cek RLS policy tabel gaji_kasbon).');
        await fetchGajiKasbon();
        renderTables();
        setLoading('');
        return true;
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus kasbon: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    async function deleteGaji(rawIdx) {
      if (!sb || state.actionBusy) return;
      const item = state.gaji[rawIdx];
      if (!item || !confirm(`Hapus data gaji/kasbon "${item.nama_karyawan}"?`)) return;
      state.actionBusy = true;
      setLoading('Menghapus...');
      try {
        const res = await sb.from('gaji_kasbon').delete().eq('id', normalizeDbId(item.id)).select();
        if (!res.error && (!Array.isArray(res.data) || res.data.length === 0)) throw new Error('0 baris terhapus (cek RLS policy DELETE tabel gaji_kasbon).');
        if (res.error) throw res.error;
        await fetchGajiKasbon();
        renderTables();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    // ---------- HUTANG LAMA & PEMBAYARAN ----------
    const DEFAULT_HUTANG_LAMA = [
      { nama: 'Sayuran', total_hutang: 11300000 },
      { nama: 'Ustadz Away', total_hutang: 7000000 },
      { nama: 'Pa Bambang', total_hutang: 1700000 }
    ];

    async function fetchHutangPembayaran() {
      if (!sb) return;
      try {
        const res = await sb
          .from('hutang_pembayaran')
          .select('*')
          .order('tanggal', { ascending: false })
          .order('id', { ascending: false });
        if (!res.error && Array.isArray(res.data)) {
          state.hutang = res.data.map(r => ({
            id: r.id,
            id_catatan: r.id_catatan || '',
            tanggal: r.tanggal || '',
            jenis: String(r.jenis || 'HUTANG_SUPPLIER').toUpperCase(),
            nama_pihak_item: r.nama_pihak_item || '',
            qty: Number(r.qty) || 1,
            nominal: Number(r.nominal) || 0,
            cost_40: Number(r.cost_40) || 0,
            status: String(r.status || 'BELUM').toUpperCase(),
            keterangan: r.keterangan || '',
            bukti_transfer: r.bukti_transfer || ''
          }));
        }
      } catch (e) {}
    }

    function getHutangLamaGroups() {
      const list = state.hutang || [];
      const map = new Map();

      // Seed default Hutang Lama entries so they always appear
      DEFAULT_HUTANG_LAMA.forEach(d => {
        const key = d.nama.trim().toLowerCase();
        map.set(key, {
          key: encodeURIComponent(key).replace(/'/g, '%27'),
          nama: d.nama,
          totalHutang: Number(d.total_hutang) || 0,
          hasDbMaster: false,
          payments: []
        });
      });

      list.forEach((r, idx) => {
        const nama = String(r.nama_pihak_item || '').trim();
        if (!nama) return;
        const key = nama.toLowerCase();
        const encodedKey = encodeURIComponent(key).replace(/'/g, '%27');
        const jenis = String(r.jenis || '').toUpperCase();

        if (jenis === 'PEMBAYARAN_HUTANG_LAMA') {
          if (!map.has(key)) {
            map.set(key, {
              key: encodedKey,
              nama,
              totalHutang: 0,
              hasDbMaster: false,
              payments: []
            });
          }
          map.get(key).payments.push({ r, idx });
        } else if (jenis === 'HUTANG_LAMA') {
          if (!map.has(key)) {
            map.set(key, {
              key: encodedKey,
              nama,
              totalHutang: Number(r.nominal) || 0,
              hasDbMaster: true,
              payments: []
            });
          } else {
            const g = map.get(key);
            if (!g.hasDbMaster) {
              g.totalHutang = Number(r.nominal) || 0;
              g.hasDbMaster = true;
            } else {
              g.totalHutang += Number(r.nominal) || 0;
            }
          }
        }
      });

      return Array.from(map.values())
        .map(g => {
          const terbayar = g.payments.reduce((acc, p) => acc + (Number(p.r.nominal) || 0), 0);
          const sisa = Math.max(0, g.totalHutang - terbayar);
          return { ...g, terbayar, sisa };
        });
    }

    function toggleHutangLamaRinci(key) {
      if (!state.hlOpen) state.hlOpen = new Set();
      if (state.hlOpen.has(key)) state.hlOpen.delete(key);
      else state.hlOpen.add(key);
      const wrap = document.getElementById('hutangTableWrap');
      if (wrap) wrap.innerHTML = buildHutangTableHtml();
    }

    function onHutangFilterChange() {
      const s = document.getElementById('hutangSearchInp');
      if (s) state.hutangSearch = s.value || '';
      const wrap = document.getElementById('hutangTableWrap');
      if (wrap) wrap.innerHTML = buildHutangTableHtml();
    }

    function populateHutangLamaDropdown(selected = '') {
      const sel = document.getElementById('hNamaPihak');
      if (!sel) return;
      const names = Array.from(new Set([
        ...DEFAULT_HUTANG_LAMA.map(d => d.nama),
        ...(state.hutang || []).filter(r => r.jenis === 'HUTANG_LAMA').map(r => r.nama_pihak_item),
        selected
      ].filter(Boolean)));
      sel.innerHTML = '<option value="">-- Pilih Nama Hutang --</option>' +
        names.map(n => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
      sel.value = selected || '';
    }

    function buildHutangSection() {
      const canAdd = hasPerm('tambah');
      return `
        ${canAdd ? `<div class="master-toolbar" style="justify-content:flex-end;">
          <button type="button" class="btn-primary" onclick="openHutangModal()"><i class="fa-solid fa-plus"></i><span>Input Pembayaran</span></button>
        </div>` : ''}
        <div id="hutangTableWrap">${buildHutangTableHtml()}</div>`;
    }

    function buildHutangRinci(g) {
      const canEdit = hasPerm('edit');
      const canDel = hasPerm('hapus');
      const rows = g.payments.length ? g.payments.map(({ r, idx }) => `
        <tr>
          <td>${escapeHtml(fmtShortIdDate(r.tanggal))}</td>
          <td class="num right" style="color:var(--green);font-weight:700;">${fmt(r.nominal)}</td>
          <td>${escapeHtml(r.keterangan || '-')}</td>
          <td class="center">
            ${r.bukti_transfer ? `<button type="button" class="btn-outline" style="padding:4px 10px;font-size:12px;color:var(--accent);border-color:#fed7aa;" onclick="openBuktiPreviewModal(${idx})"><i class="fa-solid fa-image"></i> Lihat</button>` : '-'}
          </td>
          <td class="center" style="white-space:nowrap;">
            ${canEdit ? `<button type="button" class="icon-btn edit" title="Edit" onclick="openHutangModal(${idx})"><i class="fa-solid fa-pen"></i></button>` : ''}
            ${canDel ? `<button type="button" class="icon-btn del" title="Hapus" onclick="deleteHutang(${idx})"><i class="fa-solid fa-trash"></i></button>` : ''}
          </td>
        </tr>`).join('') : `<tr><td colspan="5" class="empty" style="padding:12px;">Belum ada rincian pembayaran.</td></tr>`;

      return `
        <tr>
          <td colspan="4" style="background:var(--surface-soft);padding:8px 12px 12px;">
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th class="right">Nominal Bayar</th>
                    <th>Keterangan</th>
                    <th class="center">Bukti</th>
                    <th class="center">Aksi</th>
                  </tr>
                </thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </td>
        </tr>`;
    }

    function buildHutangTableHtml() {
      const groups = getHutangLamaGroups();
      const open = state.hlOpen || new Set();
      const grandTotal = groups.reduce((a, g) => a + g.totalHutang, 0);
      const grandTerbayar = groups.reduce((a, g) => a + g.terbayar, 0);
      const grandSisa = groups.reduce((a, g) => a + g.sisa, 0);

      const body = groups.length ? groups.map(g => `
        <tr>
          <td>
            <button type="button" aria-expanded="${open.has(g.key)}" onclick="toggleHutangLamaRinci('${g.key}')"
              style="background:none;border:0;padding:4px 0;cursor:pointer;font:inherit;font-weight:600;color:var(--text-dark);text-align:left;">
              <i class="fa-solid fa-chevron-${open.has(g.key) ? 'down' : 'right'}" style="width:16px;"></i> ${escapeHtml(g.nama)}
            </button>
          </td>
          <td class="num right">${fmt(g.totalHutang)}</td>
          <td class="num right" style="color:var(--green);">${fmt(g.terbayar)}</td>
          <td class="num right" style="color:${g.sisa > 0 ? 'var(--red)' : 'var(--green)'};font-weight:700;">${fmt(g.sisa)}</td>
        </tr>${open.has(g.key) ? buildHutangRinci(g) : ''}`).join('') : `<tr><td colspan="4" class="empty">Data hutang lama tidak ditemukan.</td></tr>`;

      return `
        <div class="table-card">
          <div class="table-head">
            <span>Daftar Hutang Lama</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th class="right">Total Hutang</th>
                  <th class="right">Terbayar</th>
                  <th class="right">Sisa Hutang</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
              ${groups.length ? `<tfoot><tr style="font-weight:700;font-size:14px;background:var(--surface-soft);border-top:2px solid var(--border);">
                <td style="font-size:14px;">Total</td>
                <td class="num right" style="font-size:14px;">${fmt(grandTotal)}</td>
                <td class="num right" style="font-size:14px;color:var(--green);">${fmt(grandTerbayar)}</td>
                <td class="num right" style="font-size:14px;color:${grandSisa > 0 ? 'var(--red)' : 'var(--green)'};">${fmt(grandSisa)}</td>
              </tr></tfoot>` : ''}
            </table>
          </div>
        </div>`;
    }

    let pendingHutangBukti = '';

    function renderHutangBuktiPreview() {
      const wrap = document.getElementById('hBuktiPreviewWrap');
      const btnDel = document.getElementById('btnHutangHapusBukti');
      if (btnDel) btnDel.style.display = pendingHutangBukti ? 'inline-flex' : 'none';
      if (!wrap) return;
      wrap.innerHTML = pendingHutangBukti
        ? `<img src="${pendingHutangBukti}" alt="Preview Bukti Transfer" style="max-width:100%;max-height:180px;object-fit:contain;border-radius:8px;border:1px solid var(--border);display:block;" />`
        : '';
    }

    function onHutangBuktiChange(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(ev) {
        const img = new Image();
        img.onload = function() {
          const maxDim = 1200;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          pendingHutangBukti = canvas.toDataURL('image/jpeg', 0.82);
          renderHutangBuktiPreview();
        };
        img.onerror = function() {
          pendingHutangBukti = ev.target.result || '';
          renderHutangBuktiPreview();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    function removeHutangBukti() {
      pendingHutangBukti = '';
      const inp = document.getElementById('hBuktiFile');
      if (inp) inp.value = '';
      renderHutangBuktiPreview();
    }

    function openBuktiPreviewModal(rawIdx) {
      const item = (state.hutang || [])[rawIdx];
      if (!item || !item.bukti_transfer) return;
      const title = document.getElementById('buktiPreviewTitle');
      const meta = document.getElementById('buktiPreviewMeta');
      const img = document.getElementById('buktiPreviewImg');
      if (title) title.textContent = 'Bukti Transfer - ' + (item.nama_pihak_item || '');
      if (meta) meta.textContent = `${fmtShortIdDate(item.tanggal)} • Rp ${fmt(item.nominal)}${item.keterangan ? ' • ' + item.keterangan : ''}`;
      if (img) img.src = item.bukti_transfer;
      const bg = document.getElementById('buktiPreviewModalBg');
      if (bg) bg.classList.add('open');
    }

    function closeBuktiPreviewModal() {
      const bg = document.getElementById('buktiPreviewModalBg');
      if (bg) bg.classList.remove('open');
    }

    function openHutangModal(rawIdx = null) {
      const form = document.getElementById('hutangForm');
      if (form) form.reset();
      const item = (rawIdx !== null && state.hutang[rawIdx]) ? state.hutang[rawIdx] : null;
      if (item) {
        document.getElementById('hutangModalTitle').textContent = 'Edit Data Pembayaran';
        document.getElementById('hId').value = item.id;
        document.getElementById('hTanggal').value = item.tanggal || '';
        populateHutangLamaDropdown(item.nama_pihak_item || '');
        document.getElementById('hNominal').value = item.nominal || '';
        document.getElementById('hKeterangan').value = item.keterangan || '';
        pendingHutangBukti = item.bukti_transfer || '';
      } else {
        document.getElementById('hutangModalTitle').textContent = 'Input Data Pembayaran';
        document.getElementById('hId').value = '';
        document.getElementById('hTanggal').value = document.getElementById('datePicker').value || '';
        populateHutangLamaDropdown('');
        pendingHutangBukti = '';
      }
      renderHutangBuktiPreview();
      const bg = document.getElementById('hutangModalBg');
      bg.classList.add('open');
      bg.scrollTop = 0;
    }

    function closeHutangModal() {
      const bg = document.getElementById('hutangModalBg');
      if (bg) bg.classList.remove('open');
    }

    async function submitHutangForm(e) {
      e.preventDefault();
      if (!sb || state.saving || state.actionBusy) return;
      const id = document.getElementById('hId').value;
      const tanggal = document.getElementById('hTanggal').value;
      const nama_pihak_item = document.getElementById('hNamaPihak').value.trim();
      const nominal = Number(document.getElementById('hNominal').value) || 0;
      const keterangan = document.getElementById('hKeterangan').value.trim();

      if (!tanggal || !nama_pihak_item || nominal <= 0) {
        alert('Tanggal, Nama Hutang, dan Nominal Pembayaran (> 0) wajib diisi.');
        return;
      }
      const payload = {
        tanggal,
        jenis: 'PEMBAYARAN_HUTANG_LAMA',
        nama_pihak_item,
        qty: 1,
        nominal,
        cost_40: 0,
        status: 'LUNAS',
        keterangan,
        bukti_transfer: pendingHutangBukti || ''
      };
      state.saving = true;
      document.getElementById('btnHutangSave').disabled = true;
      setLoading('Menyimpan pembayaran...');
      try {
        const res = id
          ? await sb.from('hutang_pembayaran').update(payload).eq('id', id)
          : await sb.from('hutang_pembayaran').insert({ ...payload, id_catatan: 'BYR-' + Date.now() });
        if (res.error) throw res.error;
        closeHutangModal();
        await fetchHutangPembayaran();
        renderTables();
        setLoading('Berhasil disimpan');
        window.setTimeout(() => { if (document.getElementById('statusLoading').textContent === 'Berhasil disimpan') setLoading(''); }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan pembayaran: ' + (err && err.message ? err.message : err) + '\n\nPastikan tabel "hutang_pembayaran" sudah dibuat di Supabase SQL Editor.');
      } finally {
        state.saving = false;
        document.getElementById('btnHutangSave').disabled = false;
      }
    }

    async function deleteHutang(rawIdx) {
      if (!sb || state.actionBusy) return;
      const item = state.hutang[rawIdx];
      if (!item || !confirm(`Hapus pembayaran "${item.nama_pihak_item}" sebesar ${fmt(item.nominal)}?`)) return;
      state.actionBusy = true;
      setLoading('Menghapus...');
      try {
        const res = await sb.from('hutang_pembayaran').delete().eq('id', normalizeDbId(item.id)).select();
        if (!res.error && (!Array.isArray(res.data) || res.data.length === 0)) throw new Error('0 baris terhapus (cek RLS policy DELETE tabel hutang_pembayaran).');
        if (res.error) throw res.error;
        await fetchHutangPembayaran();
        renderTables();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    
    // ---------- STOK HARIAN ----------
    const STOK_FIELDS = [
      { key: 'gurame_hidup', label: 'Gurame Hidup', group: 'Gurame', short: 'Hidup' },
      { key: 'gurame_mati', label: 'Gurame Mati', group: 'Gurame', short: 'Mati' },
      { key: 'nila_hidup', label: 'Nila Hidup', group: 'Nila', short: 'Hidup' },
      { key: 'nila_mati', label: 'Nila Mati', group: 'Nila', short: 'Mati' },
      { key: 'ayam', label: 'Ayam' },
      { key: 'bakakak', label: 'Bakakak' },
      { key: 'cumi', label: 'Cumi' },
      { key: 'udang', label: 'Udang' },
      { key: 'beras', label: 'Beras' }
    ];
    const STOK_LOCAL_KEY = 'kasir_stok_harian';

    function loadStokLocal() {
      try {
        const raw = localStorage.getItem(STOK_LOCAL_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) { return []; }
    }

    function saveStokLocal(rows) {
      try { localStorage.setItem(STOK_LOCAL_KEY, JSON.stringify(rows || [])); } catch (e) {}
    }

    async function fetchStokHarian() {
      if (!sb) {
        state.stokHarian = loadStokLocal();
        return;
      }
      try {
        const [stokRes, pesRes, konsRes] = await Promise.all([
          sb.from('stok_harian').select('*').order('tanggal', { ascending: false }).order('id', { ascending: true }),
          sb.from('pesanan').select('menu,qty'),
          sb.from('konsinyasi').select('item,qty')
        ]);
        if (!pesRes.error && Array.isArray(pesRes.data)) state.stokPesananAll = pesRes.data;
        if (!konsRes.error && Array.isArray(konsRes.data)) state.stokKonsAll = konsRes.data;
        await fetchStokAwal();
        if (!stokRes.error && Array.isArray(stokRes.data)) {
          state.stokHarian = stokRes.data;
          saveStokLocal(stokRes.data);
          return;
        }
      } catch (e) {}
      state.stokHarian = loadStokLocal();
    }

    function computeStokFromPengiriman() {
      const totals = {
        gurame: 0,
        nila: 0,
        ayam: 0,
        bakakak: 0,
        cumi: 0,
        udang: 0,
        beras: 0
      };
      const rows = Array.isArray(state.pengirimanBahan) ? state.pengirimanBahan : [];
      rows.forEach(r => {
        const nama = String(r.nama_bahan || '').trim().toLowerCase();
        const qty = Number(r.qty) || 0;
        if (!nama || qty <= 0) return;
        if (nama.includes('gurame')) totals.gurame += qty;
        else if (nama.includes('nila')) totals.nila += qty;
        else if (nama.includes('bakakak')) totals.bakakak += qty;
        else if (nama.includes('ayam')) totals.ayam += qty;
        else if (nama.includes('cumi')) totals.cumi += qty;
        else if (nama.includes('udang')) totals.udang += qty;
        else if (nama.includes('beras')) totals.beras += qty;
      });
      return totals;
    }

    function computeTerjualForStok() {
      const totals = {
        gurame: 0,
        nila: 0,
        ayam: 0,
        bakakak: 0,
        cumi: 0,
        udang: 0,
        beras: 0
      };
      const addRow = (namaRaw, qtyRaw) => {
        const nama = String(namaRaw || '').trim().toLowerCase();
        const qty = Number(qtyRaw) || 0;
        if (!nama || qty <= 0) return;
        if (nama.includes('gurame')) totals.gurame += qty;
        else if (nama.includes('nila')) totals.nila += qty;
        else if (nama.includes('bakakak')) totals.bakakak += qty;
        else if (nama.includes('ayam')) totals.ayam += qty;
        else if (nama.includes('cumi')) totals.cumi += qty;
        else if (nama.includes('udang')) totals.udang += qty;
        else if (nama.includes('beras')) totals.beras += qty;
      };
      const pesRows = Array.isArray(state.stokPesananAll)
        ? state.stokPesananAll
        : ((state.data && Array.isArray(state.data.pesanan)) ? state.data.pesanan : []);
      const konsRows = Array.isArray(state.stokKonsAll)
        ? state.stokKonsAll
        : ((state.data && Array.isArray(state.data.konsinyasi)) ? state.data.konsinyasi : []);
      pesRows.forEach(r => addRow(r.menu, r.qty));
      konsRows.forEach(r => addRow(r.item, r.qty));
      return totals;
    }

    function buildStokCardsHtml(rowToday) {
      const kirim = computeStokFromPengiriman();
      const laku = computeTerjualForStok();
      const base = rowToday || {};
      const fmtStok = (n) => Number(n || 0).toLocaleString('id-ID', { maximumFractionDigits: 3 });

      const gurameHidup = Number(base.gurame_hidup) || 0;
      const gurameMati = Number(base.gurame_mati) || 0;
      const gurameTotal = gurameHidup + gurameMati + kirim.gurame - laku.gurame;

      const nilaHidup = Number(base.nila_hidup) || 0;
      const nilaMati = Number(base.nila_mati) || 0;
      const nilaTotal = nilaHidup + nilaMati + kirim.nila - laku.nila;

      const items = [
        {
          label: 'Gurame',
          total: gurameTotal,
          kirim: kirim.gurame,
          laku: laku.gurame,
          extra: `Hidup: ${fmtStok(gurameHidup)} • Mati: ${fmtStok(gurameMati)}`
        },
        {
          label: 'Nila',
          total: nilaTotal,
          kirim: kirim.nila,
          laku: laku.nila,
          extra: `Hidup: ${fmtStok(nilaHidup)} • Mati: ${fmtStok(nilaMati)}`
        },
        { label: 'Ayam', total: (Number(base.ayam) || 0) + kirim.ayam - laku.ayam, kirim: kirim.ayam, laku: laku.ayam, extra: '' },
        { label: 'Bakakak', total: (Number(base.bakakak) || 0) + kirim.bakakak - laku.bakakak, kirim: kirim.bakakak, laku: laku.bakakak, extra: '' },
        { label: 'Cumi', total: (Number(base.cumi) || 0) + kirim.cumi - laku.cumi, kirim: kirim.cumi, laku: laku.cumi, extra: '' },
        { label: 'Udang', total: (Number(base.udang) || 0) + kirim.udang - laku.udang, kirim: kirim.udang, laku: laku.udang, extra: '' },
        { label: 'Beras', total: (Number(base.beras) || 0) + kirim.beras - laku.beras, kirim: kirim.beras, laku: laku.beras, extra: '' }
      ];

      const cardsHtml = items.map(it => `
        <div class="dash-kpi" style="padding:14px;">
          <div class="dash-kpi-lbl">${it.label}</div>
          <div class="dash-kpi-val ${it.total < 0 ? 'red' : 'orange'}" style="font-size:20px;">${fmtStok(it.total)}</div>
          ${it.extra ? `<div class="dash-kpi-sub" style="color:var(--text);font-weight:600;">${it.extra}</div>` : ''}
          <div class="dash-kpi-sub">Pengiriman: <b>+${fmtStok(it.kirim)}</b></div>
          <div class="dash-kpi-sub">Terjual: <b style="color:var(--red);">-${fmtStok(it.laku)}</b></div>
        </div>`).join('');

      return `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;">
          ${cardsHtml}
        </div>`;
    }

    const STOK_AWAL_KEY = 'kasir_stok_awal';

    function isStokAdmin() {
      const role = String((currentUser && currentUser.role) || '').toUpperCase();
      return role === 'ADMIN' || role === 'OWNER';
    }

    function loadStokAwalLocal() {
      try {
        const raw = localStorage.getItem(STOK_AWAL_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) { return {}; }
    }

    function saveStokAwalLocal(obj) {
      try { localStorage.setItem(STOK_AWAL_KEY, JSON.stringify(obj || {})); } catch (e) {}
    }

    function normalizeStokAwalRow(r) {
      const row = r || {};
      const out = {};
      STOK_FIELDS.forEach(f => {
        out[f.key] = Number(row[f.key]) || 0;
      });
      return out;
    }

    function getStokAwalForDate(tgl) {
      const localMap = loadStokAwalLocal();
      const fromState = (state.stokAwal && typeof state.stokAwal === 'object') ? state.stokAwal : {};
      if (tgl && fromState[tgl]) return normalizeStokAwalRow(fromState[tgl]);
      if (tgl && localMap[tgl]) return normalizeStokAwalRow(localMap[tgl]);
      if (fromState._default) return normalizeStokAwalRow(fromState._default);
      if (localMap._default) return normalizeStokAwalRow(localMap._default);
      return normalizeStokAwalRow({});
    }

    async function fetchStokAwal() {
      const localMap = loadStokAwalLocal();
      state.stokAwal = { ...localMap };
      if (!sb) return;
      try {
        const res = await sb.from('stok_awal').select('*').order('tanggal', { ascending: false });
        if (!res.error && Array.isArray(res.data) && res.data.length) {
          const map = { ...localMap };
          res.data.forEach(r => {
            const key = String(r.tanggal || '_default').slice(0, 10) || '_default';
            map[key] = normalizeStokAwalRow(r);
          });
          state.stokAwal = map;
          saveStokAwalLocal(map);
        }
      } catch (e) {}
    }

    function computeStokFromPengiriman() {
      const totals = {
        gurame: 0,
        nila: 0,
        ayam: 0,
        bakakak: 0,
        cumi: 0,
        udang: 0,
        beras: 0
      };
      const rows = Array.isArray(state.pengirimanBahan) ? state.pengirimanBahan : [];
      rows.forEach(r => {
        const nama = String(r.nama_bahan || '').trim().toLowerCase();
        const qty = Number(r.qty) || 0;
        if (!nama || qty <= 0) return;
        if (nama.includes('gurame')) totals.gurame += qty;
        else if (nama.includes('nila')) totals.nila += qty;
        else if (nama.includes('bakakak')) totals.bakakak += qty;
        else if (nama.includes('ayam')) totals.ayam += qty;
        else if (nama.includes('cumi')) totals.cumi += qty;
        else if (nama.includes('udang')) totals.udang += qty;
        else if (nama.includes('beras')) totals.beras += qty;
      });
      return totals;
    }

    function computeTerjualForStok() {
      const totals = {
        gurame: 0,
        nila: 0,
        ayam: 0,
        bakakak: 0,
        cumi: 0,
        udang: 0,
        beras: 0
      };
      const addRow = (namaRaw, qtyRaw) => {
        const nama = String(namaRaw || '').trim().toLowerCase();
        const qty = Number(qtyRaw) || 0;
        if (!nama || qty <= 0) return;
        if (nama.includes('gurame')) totals.gurame += qty;
        else if (nama.includes('nila')) totals.nila += qty;
        else if (nama.includes('bakakak')) totals.bakakak += qty;
        else if (nama.includes('ayam')) totals.ayam += qty;
        else if (nama.includes('cumi')) totals.cumi += qty;
        else if (nama.includes('udang')) totals.udang += qty;
        else if (nama.includes('beras')) totals.beras += qty;
      };
      const pesRows = Array.isArray(state.stokPesananAll)
        ? state.stokPesananAll
        : ((state.data && Array.isArray(state.data.pesanan)) ? state.data.pesanan : []);
      const konsRows = Array.isArray(state.stokKonsAll)
        ? state.stokKonsAll
        : ((state.data && Array.isArray(state.data.konsinyasi)) ? state.data.konsinyasi : []);
      pesRows.forEach(r => addRow(r.menu, r.qty));
      konsRows.forEach(r => addRow(r.item, r.qty));
      return totals;
    }

    const STOK_AWAL_MODE_KEY = 'kasir_stok_awal_mode';

    function loadStokAwalModeLocal() {
      try {
        const raw = localStorage.getItem(STOK_AWAL_MODE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) { return {}; }
    }

    function saveStokAwalModeLocal(obj) {
      try { localStorage.setItem(STOK_AWAL_MODE_KEY, JSON.stringify(obj || {})); } catch (e) {}
    }

    function hasAnyNonZeroStok(row) {
      if (!row || typeof row !== 'object') return false;
      return STOK_FIELDS.some(f => (Number(row[f.key]) || 0) !== 0);
    }

    function buildStokCardsHtml(rowToday, stokAwalRow, tgl = '') {
      const zeroTotals = { gurame: 0, nila: 0, ayam: 0, bakakak: 0, cumi: 0, udang: 0, beras: 0 };
      const isReset = Boolean(tgl && state.stokResetKartu && state.stokResetKartu[tgl]);
      const modeMap = { ...loadStokAwalModeLocal(), ...(state.stokAwalMode || {}) };
      const hasAwal = hasAnyNonZeroStok(stokAwalRow);
      // baris stok_awal untuk tanggal ini (termasuk baris nol hasil Reset) tersimpan, jadi tetap berlaku setelah refresh
      const adaBarisAwal = Boolean(tgl && state.stokAwal && state.stokAwal[tgl]);
      const isAwalOnly = Boolean(hasAwal || adaBarisAwal || (tgl && modeMap[tgl]));

      const kirim = (isReset || isAwalOnly) ? zeroTotals : computeStokFromPengiriman();
      const laku = (isReset || isAwalOnly) ? zeroTotals : computeTerjualForStok();
      const base = isReset ? {} : (rowToday || {});
      const awal = isReset ? {} : (stokAwalRow || {});
      const fmtStok = (n) => Number(n || 0).toLocaleString('id-ID', { maximumFractionDigits: 3 });

      const gurameHidup = (Number(awal.gurame_hidup) || 0) + (Number(base.gurame_hidup) || 0);
      const gurameMati = (Number(awal.gurame_mati) || 0) + (Number(base.gurame_mati) || 0);
      const gurameTotal = gurameHidup + gurameMati + kirim.gurame - laku.gurame;

      const nilaHidup = (Number(awal.nila_hidup) || 0) + (Number(base.nila_hidup) || 0);
      const nilaMati = (Number(awal.nila_mati) || 0) + (Number(base.nila_mati) || 0);
      const nilaTotal = nilaHidup + nilaMati + kirim.nila - laku.nila;

      const items = [
        {
          label: 'Gurame',
          total: gurameTotal,
          awal: (Number(awal.gurame_hidup) || 0) + (Number(awal.gurame_mati) || 0),
          kirim: kirim.gurame,
          laku: laku.gurame,
          extra: `Hidup: ${fmtStok(gurameHidup)} • Mati: ${fmtStok(gurameMati)}`
        },
        {
          label: 'Nila',
          total: nilaTotal,
          awal: (Number(awal.nila_hidup) || 0) + (Number(awal.nila_mati) || 0),
          kirim: kirim.nila,
          laku: laku.nila,
          extra: `Hidup: ${fmtStok(nilaHidup)} • Mati: ${fmtStok(nilaMati)}`
        },
        { label: 'Ayam', total: (Number(awal.ayam) || 0) + (Number(base.ayam) || 0) + kirim.ayam - laku.ayam, awal: Number(awal.ayam) || 0, kirim: kirim.ayam, laku: laku.ayam, extra: '' },
        { label: 'Bakakak', total: (Number(awal.bakakak) || 0) + (Number(base.bakakak) || 0) + kirim.bakakak - laku.bakakak, awal: Number(awal.bakakak) || 0, kirim: kirim.bakakak, laku: laku.bakakak, extra: '' },
        { label: 'Cumi', total: (Number(awal.cumi) || 0) + (Number(base.cumi) || 0) + kirim.cumi - laku.cumi, awal: Number(awal.cumi) || 0, kirim: kirim.cumi, laku: laku.cumi, extra: '' },
        { label: 'Udang', total: (Number(awal.udang) || 0) + (Number(base.udang) || 0) + kirim.udang - laku.udang, awal: Number(awal.udang) || 0, kirim: kirim.udang, laku: laku.udang, extra: '' },
        { label: 'Beras', total: (Number(awal.beras) || 0) + (Number(base.beras) || 0) + kirim.beras - laku.beras, awal: Number(awal.beras) || 0, kirim: kirim.beras, laku: laku.beras, extra: '' }
      ];

      const cardsHtml = items.map(it => `
        <div class="dash-kpi" style="padding:14px;">
          <div class="dash-kpi-lbl">${it.label}</div>
          <div class="dash-kpi-val ${it.total < 0 ? 'red' : 'orange'}" style="font-size:20px;">${fmtStok(it.total)}</div>
          ${it.extra ? `<div class="dash-kpi-sub" style="color:var(--text);font-weight:600;">${it.extra}</div>` : ''}
          <div class="dash-kpi-sub">Stok Awal: <b>${fmtStok(it.awal)}</b></div>
          <div class="dash-kpi-sub">Pengiriman: <b>+${fmtStok(it.kirim)}</b></div>
          <div class="dash-kpi-sub">Terjual: <b style="color:var(--red);">-${fmtStok(it.laku)}</b></div>
        </div>`).join('');

      return `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;">
          ${cardsHtml}
        </div>`;
    }

    function buildStokSection() {
      const today = (document.getElementById('datePicker')?.value) || new Date().toLocaleDateString('en-CA');
      const tgl = state.stokTanggal || today;
      state.stokTanggal = tgl;
      const list = Array.isArray(state.stokHarian) ? state.stokHarian : [];
      const rowToday = list.find(r => String(r.tanggal || '').slice(0, 10) === tgl) || {};
      const stokAwalRow = getStokAwalForDate(tgl);
      const canAdd = hasPerm('tambah') || hasPerm('edit');
      const canDel = hasPerm('hapus');
      const isAdmin = isStokAdmin();

      const bodyHtml = list.length ? list.map((r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td style="white-space:nowrap;font-weight:600;color:var(--text-dark);">${escapeHtml(fmtShortIdDate(r.tanggal))}</td>
          <td class="num right">${fmt(Number(r.gurame_hidup) || 0)}</td>
          <td class="num right">${fmt(Number(r.gurame_mati) || 0)}</td>
          <td class="num right">${fmt(Number(r.nila_hidup) || 0)}</td>
          <td class="num right">${fmt(Number(r.nila_mati) || 0)}</td>
          <td class="num right">${fmt(Number(r.ayam) || 0)}</td>
          <td class="num right">${fmt(Number(r.bakakak) || 0)}</td>
          <td class="num right">${fmt(Number(r.cumi) || 0)}</td>
          <td class="num right">${fmt(Number(r.udang) || 0)}</td>
          <td class="num right">${fmt(Number(r.beras) || 0)}</td>
          <td class="center" style="white-space:nowrap;">
            ${canAdd ? `<button type="button" class="icon-btn edit" title="Edit" onclick="openStokModal('${escapeHtml(String(r.tanggal || '').slice(0, 10))}', 'harian')"><i class="fa-solid fa-pen"></i></button>` : ''}
            ${canDel ? `<button type="button" class="icon-btn del" title="Hapus" onclick="hapusStokHarian(${i})"><i class="fa-solid fa-trash"></i></button>` : ''}
          </td>
        </tr>`).join('') : `<tr><td colspan="12" class="empty">Belum ada data stok harian.</td></tr>`;

      return `
        ${buildStokCardsHtml(rowToday, stokAwalRow, tgl)}
        <div class="master-toolbar" style="justify-content:flex-end;gap:8px;">
          ${isAdmin ? `<button type="button" class="btn-outline" style="color:var(--red);border-color:#fecaca;" onclick="resetStokAwal()"><i class="fa-solid fa-rotate-left"></i><span>Reset Stok</span></button>` : ''}
          ${isAdmin ? `<button type="button" class="btn-outline" onclick="openStokModal(null, 'awal')"><i class="fa-solid fa-boxes-packing"></i><span>Input Stok Awal</span></button>` : ''}
          ${canAdd ? `<button type="button" class="btn-primary" onclick="openStokModal(null, 'harian')"><i class="fa-solid fa-plus"></i><span>Input Stok</span></button>` : ''}
        </div>
        <div class="table-card">
          <div class="table-head">
            <span>Riwayat Stok Harian</span>
            <span class="badge">${list.length} hari</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th rowspan="2">No</th>
                  <th rowspan="2">Tanggal</th>
                  <th colspan="2" class="center">Gurame</th>
                  <th colspan="2" class="center">Nila</th>
                  <th rowspan="2" class="right">Ayam</th>
                  <th rowspan="2" class="right">Bakakak</th>
                  <th rowspan="2" class="right">Cumi</th>
                  <th rowspan="2" class="right">Udang</th>
                  <th rowspan="2" class="right">Beras</th>
                  <th rowspan="2" class="center">Aksi</th>
                </tr>
                <tr>
                  <th class="right">Hidup</th>
                  <th class="right">Mati</th>
                  <th class="right">Hidup</th>
                  <th class="right">Mati</th>
                </tr>
              </thead>
              <tbody>${bodyHtml}</tbody>
            </table>
          </div>
        </div>`;
    }

    async function resetStokAwal() {
      if (!isStokAdmin()) {
        alert('Hanya Admin yang dapat mereset Stok.');
        return;
      }
      if (state.saving || state.actionBusy) return;
      const today = (document.getElementById('datePicker')?.value) || new Date().toLocaleDateString('en-CA');
      const tgl = state.stokTanggal || today;
      if (!confirm('Reset Stok Awal dan kosongkan data pada kartu stok?')) return;

      const zeroRow = normalizeStokAwalRow({});
      const map = { ...loadStokAwalLocal(), ...(state.stokAwal || {}) };
      map[tgl] = zeroRow;
      map._default = zeroRow;
      saveStokAwalLocal(map);
      state.stokAwal = map;

      const list = Array.isArray(state.stokHarian) ? state.stokHarian : [];
      const updatedList = list.map(r => {
        if (String(r.tanggal || '').slice(0, 10) !== tgl) return r;
        const cleared = { ...r };
        STOK_FIELDS.forEach(f => { cleared[f.key] = 0; });
        return cleared;
      });
      state.stokHarian = updatedList;
      saveStokLocal(updatedList);
      state.stokResetKartu = state.stokResetKartu || {};
      state.stokResetKartu[tgl] = true;
      const modeReset = { ...loadStokAwalModeLocal(), ...(state.stokAwalMode || {}) };
      delete modeReset[tgl];
      state.stokAwalMode = modeReset;
      saveStokAwalModeLocal(modeReset);

      state.actionBusy = true;
      setLoading('Mereset stok...');
      try {
        const gagal = [];
        if (sb) {
          try {
            const res = await sb.from('stok_awal').upsert({ tanggal: tgl, ...zeroRow }, { onConflict: 'tanggal' }).select();
            if (res.error || !res.data.length) gagal.push('stok_awal: ' + (res.error ? res.error.message : 'tidak ada baris yang tersimpan'));
          } catch (err) { gagal.push('stok_awal: ' + err.message); }
          try {
            const existing = list.find(r => String(r.tanggal || '').slice(0, 10) === tgl && r.id != null);
            if (existing) {
              const res = await sb.from('stok_harian').update(zeroRow).eq('id', normalizeDbId(existing.id)).select();
              if (res.error || !res.data.length) gagal.push('stok_harian: ' + (res.error ? res.error.message : 'tidak ada baris yang berubah'));
            }
          } catch (err) { gagal.push('stok_harian: ' + err.message); }
        }
        renderTables();
        if (gagal.length) {
          setLoading('');
          alert('Reset belum tersimpan di database, angka lama bisa muncul lagi.\n' + gagal.join('\n'));
          return;
        }
        setLoading('Stok direset');
        window.setTimeout(() => {
          if (document.getElementById('statusLoading')?.textContent === 'Stok direset') setLoading('');
        }, 2500);
      } finally {
        state.actionBusy = false;
      }
    }

    function openStokModal(tgl = null, mode = 'harian') {
      if (mode === 'awal' && !isStokAdmin()) {
        alert('Hanya Admin yang dapat mengisi atau mengubah Stok Awal.');
        return;
      }
      state.stokMode = mode === 'awal' ? 'awal' : 'harian';
      const today = (document.getElementById('datePicker')?.value) || new Date().toLocaleDateString('en-CA');
      const targetTgl = tgl || state.stokTanggal || today;
      state.stokTanggal = targetTgl;

      let rowData = {};
      if (state.stokMode === 'awal') {
        rowData = getStokAwalForDate(targetTgl);
      } else {
        const list = Array.isArray(state.stokHarian) ? state.stokHarian : [];
        rowData = list.find(r => String(r.tanggal || '').slice(0, 10) === targetTgl) || {};
      }

      const titleEl = document.getElementById('stokModalTitle');
      if (titleEl) {
        if (state.stokMode === 'awal') titleEl.textContent = 'Input Stok Awal (Khusus Admin)';
        else titleEl.textContent = rowData.tanggal ? 'Edit Stok Harian' : 'Input Stok Harian';
      }

      const tglInp = document.getElementById('stokTanggalInp');
      if (tglInp) tglInp.value = targetTgl;

      const wrap = document.getElementById('stokModalInputs');
      if (wrap) {
        wrap.innerHTML = STOK_FIELDS.map(f => {
          const val = rowData[f.key] ?? '';
          return `
            <div class="field" style="margin:0;">
              <label for="stok_${f.key}">${f.label}</label>
              <input type="number" id="stok_${f.key}" step="any" min="0" inputmode="decimal" value="${escapeHtml(String(val))}" placeholder="0" />
            </div>`;
        }).join('');
      }

      const bg = document.getElementById('stokModalBg');
      if (bg) {
        bg.classList.add('open');
        bg.scrollTop = 0;
      }
    }

    function closeStokModal() {
      const bg = document.getElementById('stokModalBg');
      if (bg) bg.classList.remove('open');
    }

    function pilihTanggalStok(tgl) {
      openStokModal(tgl, 'harian');
    }

    async function simpanStokHarian(e) {
      e.preventDefault();
      if (state.saving || state.actionBusy) return;
      const mode = state.stokMode === 'awal' ? 'awal' : 'harian';
      if (mode === 'awal' && !isStokAdmin()) {
        alert('Hanya Admin yang dapat menyimpan Stok Awal.');
        return;
      }
      const tanggal = document.getElementById('stokTanggalInp')?.value || '';
      if (!tanggal) { alert('Tanggal wajib diisi.'); return; }
      const payload = { tanggal };
      STOK_FIELDS.forEach(f => {
        const raw = document.getElementById('stok_' + f.key)?.value;
        payload[f.key] = raw === '' || raw == null ? 0 : (Number(raw) || 0);
      });

      state.stokTanggal = tanggal;
      state.saving = true;
      const btn = document.getElementById('btnSimpanStok');
      if (btn) btn.disabled = true;
      setLoading(mode === 'awal' ? 'Menyimpan stok awal...' : 'Menyimpan stok...');

      try {
        if (mode === 'awal') {
          const map = { ...loadStokAwalLocal(), ...(state.stokAwal || {}) };
          const normPayload = normalizeStokAwalRow(payload);
          map[tanggal] = normPayload;
          map._default = normPayload;
          saveStokAwalLocal(map);
          state.stokAwal = map;

          if (sb) {
            try {
              const res = await sb.from('stok_awal').upsert(payload, { onConflict: 'tanggal' }).select();
              if (!res.error) await fetchStokAwal();
            } catch (err) {}
          }
        } else {
          if (sb) {
            const existing = (state.stokHarian || []).find(r => String(r.tanggal || '').slice(0, 10) === tanggal && r.id != null);
            const res = existing
              ? await sb.from('stok_harian').update(payload).eq('id', normalizeDbId(existing.id)).select()
              : await sb.from('stok_harian').upsert(payload, { onConflict: 'tanggal' }).select();
            if (res.error) throw res.error;
            await fetchStokHarian();
          } else {
            const list = loadStokLocal().filter(r => String(r.tanggal || '').slice(0, 10) !== tanggal);
            list.unshift({ id: Date.now(), ...payload });
            list.sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)));
            saveStokLocal(list);
            state.stokHarian = list;
          }
        }
        if (state.stokResetKartu) delete state.stokResetKartu[tanggal];
        if (mode === 'awal') {
          const modeMap = { ...loadStokAwalModeLocal(), ...(state.stokAwalMode || {}) };
          modeMap[tanggal] = true;
          state.stokAwalMode = modeMap;
          saveStokAwalModeLocal(modeMap);
        }
        closeStokModal();
        renderTables();
        setLoading(mode === 'awal' ? 'Stok awal tersimpan' : 'Stok tersimpan');
        window.setTimeout(() => {
          const cur = document.getElementById('statusLoading')?.textContent || '';
          if (cur === 'Stok tersimpan' || cur === 'Stok awal tersimpan') setLoading('');
        }, 2500);
      } catch (err) {
        if (mode === 'awal') {
          const map = { ...loadStokAwalLocal(), ...(state.stokAwal || {}) };
          const normPayload = normalizeStokAwalRow(payload);
          map[tanggal] = normPayload;
          map._default = normPayload;
          saveStokAwalLocal(map);
          state.stokAwal = map;
          closeStokModal();
          renderTables();
          setLoading('');
        } else {
          const list = loadStokLocal().filter(r => String(r.tanggal || '').slice(0, 10) !== tanggal);
          list.unshift({ id: Date.now(), ...payload });
          list.sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)));
          saveStokLocal(list);
          state.stokHarian = list;
          closeStokModal();
          renderTables();
          setLoading('');
          alert('Data disimpan di perangkat ini (lokal). Jika ingin sinkron ke Supabase, jalankan SQL pembuatan tabel stok_harian.');
        }
      } finally {
        state.saving = false;
        if (btn) btn.disabled = false;
      }
    }

    async function hapusStokHarian(idx) {
      if (state.actionBusy) return;
      const item = (state.stokHarian || [])[idx];
      if (!item || !confirm('Hapus data stok tanggal ' + fmtShortIdDate(item.tanggal) + '?')) return;
      state.actionBusy = true;
      setLoading('Menghapus stok...');
      try {
        if (sb && item.id != null) {
          const res = await sb.from('stok_harian').delete().eq('id', normalizeDbId(item.id)).select();
          if (res.error) throw res.error;
          await fetchStokHarian();
        } else {
          const list = loadStokLocal().filter(r => String(r.tanggal || '').slice(0, 10) !== String(item.tanggal || '').slice(0, 10));
          saveStokLocal(list);
          state.stokHarian = list;
        }
        renderTables();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus stok: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    // ---------- PENGIRIMAN BAHAN BAKU & PENUNJANG ----------
    async function fetchPengirimanBahan() {
      if (!sb) return;
      try {
        const res = await sb
          .from('pengiriman_bahan_baku')
          .select('*')
          .order('tanggal', { ascending: false })
          .order('id', { ascending: true });
        if (!res.error && Array.isArray(res.data)) {
          state.pengirimanBahan = res.data;
        }
      } catch (e) {}
    }

    const DEFAULT_BAHAN_LIST = ['Ayam', 'Cumi', 'Gas', 'Gurame', 'Kelapa', 'Nila', 'Tahu', 'Udang'];

    function populateNamaBahanDropdown(selected = '') {
      const sel = document.getElementById('pbNamaBahan');
      if (!sel) return;
      const existing = (state.pengirimanBahan || []).map(r => String(r.nama_bahan || '').trim()).filter(Boolean);
      const unique = Array.from(new Set([...DEFAULT_BAHAN_LIST, ...existing, selected].filter(Boolean)))
        .sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' }));
      sel.innerHTML = '<option value="">-- Pilih Nama Bahan --</option>' +
        unique.map(n => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
      sel.value = selected || '';
    }

    const DEFAULT_SATUAN_LIST = ['Bungkus', 'Butir', 'Ekor', 'Kg', 'Tabung'];
    const BAHAN_SATUAN_MAP = {
      'gurame': 'Kg',
      'nila': 'Kg',
      'gas': 'Tabung',
      'kelapa': 'Butir',
      'tahu': 'Bungkus',
      'cumi': 'Kg',
      'udang': 'Kg',
      'ayam': 'Ekor'
    };

    function getAutoSatuanForBahan(nama) {
      const n = String(nama || '').trim().toLowerCase();
      if (!n) return '';
      if (BAHAN_SATUAN_MAP[n]) return BAHAN_SATUAN_MAP[n];
      for (const key of Object.keys(BAHAN_SATUAN_MAP)) {
        if (n.includes(key)) return BAHAN_SATUAN_MAP[key];
      }
      return '';
    }

    function togglePbSatuanManual() {
      const sel = document.getElementById('pbSatuan');
      const inp = document.getElementById('pbSatuanManual');
      if (!sel || !inp) return;
      const isManual = sel.value === '__MANUAL__';
      inp.style.display = isManual ? 'block' : 'none';
      if (!isManual) inp.value = '';
    }

    function getPbSatuanValue() {
      const sel = document.getElementById('pbSatuan');
      const inp = document.getElementById('pbSatuanManual');
      if (!sel) return '';
      if (sel.value === '__MANUAL__') return String(inp ? inp.value : '').trim();
      return String(sel.value || '').trim();
    }

    function populateSatuanDropdown(selected = '') {
      const sel = document.getElementById('pbSatuan');
      const inp = document.getElementById('pbSatuanManual');
      if (!sel) return;
      const val = String(selected || '').trim();
      const match = DEFAULT_SATUAN_LIST.find(s => s.toLowerCase() === val.toLowerCase());
      sel.innerHTML = '<option value="">-- Pilih --</option>' +
        DEFAULT_SATUAN_LIST.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('') +
        '<option value="__MANUAL__">Lainnya (Ketik Sendiri)</option>';
      if (match) {
        sel.value = match;
        if (inp) { inp.style.display = 'none'; inp.value = ''; }
      } else if (val) {
        sel.value = '__MANUAL__';
        if (inp) { inp.style.display = 'block'; inp.value = val; }
      } else {
        sel.value = '';
        if (inp) { inp.style.display = 'none'; inp.value = ''; }
      }
    }

    function onPbNamaBahanChange() {
      const sel = document.getElementById('pbNamaBahan');
      if (sel) {
        const autoSat = getAutoSatuanForBahan(sel.value);
        if (autoSat) populateSatuanDropdown(autoSat);
      }
      togglePbEkorField();
    }

    function isPbIkanEkor(nama) {
      const n = String(nama || '').trim().toLowerCase();
      return n === 'gurame' || n === 'nila' || n.includes('gurame') || n.includes('nila');
    }

    function togglePbEkorField() {
      const sel = document.getElementById('pbNamaBahan');
      const wrap = document.getElementById('pbEkorWrap');
      const row = document.getElementById('pbNumRow');
      if (!sel || !wrap) return;
      const show = isPbIkanEkor(sel.value);
      wrap.style.display = show ? 'block' : 'none';
      if (row) {
        row.style.gridTemplateColumns = show ? '1fr 1fr 1fr 1.6fr' : '1fr 1fr 1.6fr';
      }
      if (!show) {
        const inp = document.getElementById('pbEkor');
        if (inp) inp.value = '';
      }
    }

    function extractPbEkor(ket) {
      const s = String(ket || '');
      const m = s.match(/\((\d+)\s*ekor\)/i);
      return m ? { ekor: m[1], cleanKet: s.replace(/\s*\(\d+\s*ekor\)/i, '').trim() } : { ekor: '', cleanKet: s };
    }

    function openPengirimanModal(rawIdx = null) {
      const form = document.getElementById('pengirimanForm');
      if (form) form.reset();
      const list = state.pengirimanBahan || [];
      const item = (rawIdx !== null && list[rawIdx]) ? list[rawIdx] : null;
      if (item) {
        document.getElementById('pengirimanModalTitle').textContent = 'Edit Data';
        document.getElementById('pbId').value = item.id;
        document.getElementById('pbTanggal').value = item.tanggal || '';
        populateNamaBahanDropdown(item.nama_bahan || '');
        document.getElementById('pbStatus').value = String(item.status || '').toUpperCase() === 'LUNAS' ? 'Lunas' : 'Hutang';
        document.getElementById('pbQty').value = item.qty ?? '';
        populateSatuanDropdown(item.satuan || '');
        document.getElementById('pbTotal').value = item.total ?? '';
        const parsedKet = extractPbEkor(item.keterangan || '');
        document.getElementById('pbEkor').value = parsedKet.ekor;
        document.getElementById('pbKeterangan').value = parsedKet.cleanKet;
      } else {
        document.getElementById('pengirimanModalTitle').textContent = 'Input Data';
        document.getElementById('pbId').value = '';
        document.getElementById('pbTanggal').value = document.getElementById('datePicker').value || '';
        populateNamaBahanDropdown('');
        populateSatuanDropdown('');
        document.getElementById('pbStatus').value = 'Hutang';
        const ekorInp = document.getElementById('pbEkor');
        if (ekorInp) ekorInp.value = '';
      }
      togglePbEkorField();
      const bg = document.getElementById('pengirimanModalBg');
      bg.classList.add('open');
      bg.scrollTop = 0;
    }

    function closePengirimanModal() {
      const bg = document.getElementById('pengirimanModalBg');
      if (bg) bg.classList.remove('open');
    }

    async function submitPengirimanForm(e) {
      e.preventDefault();
      if (!sb || state.saving || state.actionBusy) return;
      const id = document.getElementById('pbId').value;
      const tanggal = document.getElementById('pbTanggal').value;
      const nama_bahan = document.getElementById('pbNamaBahan').value.trim();
      if (!tanggal || !nama_bahan) {
        alert('Tanggal dan nama bahan wajib diisi.');
        return;
      }
      const satuanVal = getPbSatuanValue();
      const existingItem = id ? (state.pengirimanBahan || []).find(r => String(r.id) === String(id)) : null;
      const qtyRaw = document.getElementById('pbQty').value;
      const totalRaw = document.getElementById('pbTotal').value;
      const payload = {
        tanggal,
        kategori: existingItem ? (existingItem.kategori || '') : '',
        nama_bahan,
        satuan: satuanVal,
        supplier: existingItem ? (existingItem.supplier || '') : '',
        status: document.getElementById('pbStatus').value,
        qty: qtyRaw === '' ? null : Number(qtyRaw),
        satuan: document.getElementById('pbSatuan').value.trim(),
        total: totalRaw === '' ? null : Number(totalRaw),
        keterangan: (function () {
          const baseKet = document.getElementById('pbKeterangan').value.trim().replace(/\s*\(\d+\s*ekor\)/i, '').trim();
          const ekorEl = document.getElementById('pbEkor');
          const ekorVal = ekorEl ? String(ekorEl.value || '').trim() : '';
          if (isPbIkanEkor(nama_bahan) && ekorVal !== '' && Number(ekorVal) > 0) {
            return baseKet ? (baseKet + ' (' + ekorVal + ' ekor)') : (ekorVal + ' ekor');
          }
          return baseKet;
        })()
      };
      state.saving = true;
      document.getElementById('btnPengirimanSave').disabled = true;
      setLoading('Menyimpan pengiriman...');
      try {
        const res = id
          ? await sb.from('pengiriman_bahan_baku').update(payload).eq('id', id)
          : await sb.from('pengiriman_bahan_baku').insert({ ...payload, no_urut: (state.pengirimanBahan || []).length + 1 });
        if (res.error) throw res.error;
        closePengirimanModal();
        await fetchPengirimanBahan();
        renderTables();
        setLoading('Berhasil disimpan');
        window.setTimeout(() => { if (document.getElementById('statusLoading').textContent === 'Berhasil disimpan') setLoading(''); }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan: ' + (err && err.message ? err.message : err) + '\n\nPastikan tabel "pengiriman_bahan_baku" sudah dibuat di Supabase SQL Editor.');
      } finally {
        state.saving = false;
        document.getElementById('btnPengirimanSave').disabled = false;
      }
    }

    async function deletePengirimanBahan(rawIdx) {
      if (!sb || !hasPerm('hapus') || state.saving || state.actionBusy) return;
      const item = (state.pengirimanBahan || [])[rawIdx];
      if (!item || !confirm(`Hapus pengiriman "${item.nama_bahan}" tanggal ${fmtShortIdDate(item.tanggal)}?`)) return;
      state.actionBusy = true;
      setLoading('Menghapus...');
      try {
        const res = await sb.from('pengiriman_bahan_baku').delete().eq('id', normalizeDbId(item.id)).select();
        if (res.error) throw res.error;
        if (!res.data || !res.data.length) throw new Error('Data tidak terhapus. Cek policy DELETE tabel "pengiriman_bahan_baku" di Supabase, atau data sudah dihapus dari perangkat lain.');
        await fetchPengirimanBahan();
        renderTables();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    // Rekap per nama bahan + satuan, supaya qty beda satuan tidak terjumlah
    function groupPengirimanBahan(list) {
      const map = new Map();
      list.forEach((r, idx) => {
        const nama = String(r.nama_bahan || '-').trim();
        const satuan = String(r.satuan || '').trim();
        const key = encodeURIComponent(nama.toLowerCase() + '|' + satuan.toLowerCase()).replace(/'/g, '%27');
        if (!map.has(key)) map.set(key, { key, nama, satuan, kategori: new Set(), rows: [], qty: 0, total: 0, belum: 0 });
        const g = map.get(key);
        const total = Number(r.total) || 0;
        g.kategori.add(r.kategori || '-');
        g.rows.push({ r, idx });
        g.qty += Number(r.qty) || 0;
        g.total += total;
        if (String(r.status || 'BELUM').toUpperCase() !== 'LUNAS') g.belum += total;
      });
      return Array.from(map.values()).sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
    }

    function togglePengirimanRinci(key) {
      if (!state.pbOpen) state.pbOpen = new Set();
      if (state.pbOpen.has(key)) state.pbOpen.delete(key); else state.pbOpen.add(key);
      renderTables();
    }

    function fmtQtyBahan(n) {
      return Number(n).toLocaleString('id-ID', { maximumFractionDigits: 3 });
    }

    function buildPengirimanRinci(g) {
      const rows = g.rows.map(({ r, idx }) => {
        const isLunas = String(r.status || '').toUpperCase() === 'LUNAS';
        const statusLabel = isLunas ? 'Lunas' : 'Hutang';
        const redStyle = isLunas ? '' : 'color:var(--red);';
        return `
        <tr>
          <td style="${redStyle}">${escapeHtml(fmtShortIdDate(r.tanggal))}</td>
          <td class="center" style="${redStyle}">${r.qty != null ? fmtQtyBahan(r.qty) : '-'}</td>
          <td class="center" style="${redStyle}">${escapeHtml(r.satuan || '-')}</td>
          <td class="num right" style="${redStyle}">${r.total != null ? fmt(r.total) : '-'}</td>
          <td class="center" style="${redStyle}font-weight:700;">${escapeHtml(statusLabel)}</td>
          <td style="${redStyle}">${escapeHtml(r.keterangan || '-')}</td>
          <td class="center" style="white-space:nowrap;">
            <button type="button" class="icon-btn edit" title="Edit" onclick="openPengirimanModal(${idx})"><i class="fa-solid fa-pen"></i></button>
            ${hasPerm('hapus') ? `<button type="button" class="icon-btn del" title="Hapus" onclick="deletePengirimanBahan(${idx})"><i class="fa-solid fa-trash"></i></button>` : ''}
          </td>
        </tr>`;
      }).join('');
      return `
        <tr>
          <td colspan="2" style="background:var(--surface-soft);padding:8px 12px 12px;">
            <div class="table-wrap">
              <table>
                <thead><tr>
                  <th>Tanggal</th><th class="center">Qty</th><th class="center">Satuan</th>
                  <th class="right">Total</th><th class="center">Status</th><th>Keterangan</th><th class="center">Aksi</th>
                </tr></thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </td>
        </tr>`;
    }

    function switchPengirimanSubTab(sub) {
      state.pengirimanSubTab = sub === 'hutang' ? 'hutang' : 'pengiriman';
      renderTables();
    }

    function buildPengirimanBahanSection() {
      const sub = state.pengirimanSubTab === 'hutang' ? 'hutang' : 'pengiriman';
      const subTabsHtml = `
        <div class="master-subtabs">
          <button type="button" class="master-subtab ${sub === 'pengiriman' ? 'active' : ''}" onclick="switchPengirimanSubTab('pengiriman')">
            <i class="fa-solid fa-truck-ramp-box"></i><span>Pengiriman Bahan &amp; Pembayaran</span>
          </button>
          <button type="button" class="master-subtab ${sub === 'hutang' ? 'active' : ''}" onclick="switchPengirimanSubTab('hutang')">
            <i class="fa-solid fa-hand-holding-dollar"></i><span>Hutang Lama</span>
          </button>
        </div>`;

      if (sub === 'hutang') {
        return `
          <div class="master-toolbar" style="padding:10px 14px;">
            ${subTabsHtml}
          </div>` + buildHutangSection();
      }

      const groups = groupPengirimanBahan(state.pengirimanBahan || []);
      const open = state.pbOpen || new Set();
      const grandBelum = groups.reduce((a, g) => a + g.belum, 0);
      const body = groups.length ? groups.map(g => `
        <tr>
          <td>
            <button type="button" aria-expanded="${open.has(g.key)}" onclick="togglePengirimanRinci('${g.key}')"
              style="background:none;border:0;padding:4px 0;cursor:pointer;font:inherit;font-weight:600;color:var(--text-dark);text-align:left;">
              <i class="fa-solid fa-chevron-${open.has(g.key) ? 'down' : 'right'}" style="width:16px;"></i> ${escapeHtml(g.nama)}
            </button>
          </td>
          <td class="num right">${fmt(g.belum)}</td>
        </tr>${open.has(g.key) ? buildPengirimanRinci(g) : ''}`).join('') : `<tr><td colspan="2" class="empty">Belum ada data pengiriman bahan.</td></tr>`;

      return `
        <div class="master-toolbar">
          ${subTabsHtml}
          <button type="button" class="btn-primary" onclick="openPengirimanModal()">
            <i class="fa-solid fa-plus"></i><span>Input Bahan</span>
          </button>
        </div>
        <div class="table-card">
          <div class="table-head"><span>Data Pengiriman &amp; Pembayaran</span></div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama Bahan</th>
                  <th class="right">Belum Lunas</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
              ${groups.length ? `<tfoot><tr style="font-weight:700;font-size:14px;background:var(--surface-soft);border-top:2px solid var(--border);">
                <td style="font-size:14px;">Total</td>
                <td class="num right" style="font-size:14px;">${fmt(grandBelum)}</td>
              </tr></tfoot>` : ''}
            </table>
          </div>
        </div>`;
    }


    // ==================== KWITANSI PEMBAYARAN RESERVASI ====================
    function getDefaultKwitansiNo(tgl) {
      const d = String(tgl || new Date().toLocaleDateString('en-CA')).replace(/-/g, '');
      const prefix = `KWT-${d}-`;
      const existing = (state.kwitansiList || [])
        .map(r => String(r.nomor || ''))
        .filter(n => n.startsWith(prefix))
        .map(n => Number(n.slice(prefix.length)) || 0);
      const nextNum = (existing.length ? Math.max(...existing) : 0) + 1;
      return prefix + String(nextNum).padStart(3, '0');
    }

    function initKwitansiState() {
      if (!state.kwitansi) {
        const picker = document.getElementById('datePicker');
        const today = (picker && picker.value) || new Date().toLocaleDateString('en-CA');
        const penerima = (currentUser && (currentUser.nama || currentUser.username)) || '';
        state.kwitansi = {
          id: null,
          nomor: getDefaultKwitansiNo(today),
          tanggal: today,
          terima_dari: '',
          tgl_acara: today,
          jumlah_pax: '',
          keterangan: '',
          nominal: '',
          metode: 'Transfer',
          status: 'DP / Uang Muka',
          penerima: penerima,
          bukti_transfer: '',
          bukti_nama: ''
        };
      }
      return state.kwitansi;
    }

    async function fetchKwitansiReservasi() {
      if (!sb) return;
      try {
        const res = await sb
          .from('kwitansi_reservasi')
          .select('*')
          .order('tanggal', { ascending: false })
          .order('id', { ascending: false });
        if (!res.error && Array.isArray(res.data)) {
          state.kwitansiList = res.data.map(r => ({
            id: r.id,
            nomor: r.nomor || '',
            tanggal: r.tanggal || '',
            terima_dari: r.terima_dari || '',
            tgl_acara: r.tgl_acara || '',
            jumlah_pax: r.jumlah_pax ?? '',
            keterangan: r.keterangan || '',
            nominal: Number(r.nominal) || 0,
            metode: r.metode || 'Transfer',
            status: r.status || 'DP / Uang Muka',
            penerima: r.penerima || '',
            bukti_transfer: r.bukti_transfer || '',
            bukti_nama: r.bukti_nama || '',
            created_at: r.created_at || ''
          }));
        }
      } catch (e) {}
    }

    async function saveKwitansiToSupabase() {
      if (!sb) { alert('Supabase belum dikonfigurasi.'); return; }
      if (state.saving || state.actionBusy) return;
      const k = initKwitansiState();
      if (!String(k.nomor || '').trim() || !String(k.terima_dari || '').trim()) {
        alert('No. Kwitansi dan nama "Telah Terima Dari" wajib diisi sebelum menyimpan riwayat.');
        return;
      }
      const payload = {
        nomor: String(k.nomor || '').trim(),
        tanggal: k.tanggal || null,
        terima_dari: String(k.terima_dari || '').trim(),
        tgl_acara: k.tgl_acara || null,
        jumlah_pax: k.jumlah_pax === '' ? null : (Number(k.jumlah_pax) || 0),
        keterangan: String(k.keterangan || '').trim(),
        nominal: Number(k.nominal) || 0,
        metode: k.metode || 'Transfer',
        status: k.status || 'DP / Uang Muka',
        penerima: String(k.penerima || '').trim(),
        bukti_transfer: k.bukti_transfer || '',
        bukti_nama: k.bukti_nama || ''
      };
      state.saving = true;
      const btn = document.getElementById('btnSaveKwitansi');
      if (btn) btn.disabled = true;
      setLoading('Menyimpan riwayat kwitansi...');
      try {
        const res = k.id
          ? await sb.from('kwitansi_reservasi').update(payload).eq('id', k.id).select().single()
          : await sb.from('kwitansi_reservasi').insert(payload).select().single();
        if (res.error) throw res.error;
        if (res.data && res.data.id) k.id = res.data.id;
        await fetchKwitansiReservasi();
        renderTables();
        setLoading('Riwayat kwitansi tersimpan');
        window.setTimeout(() => {
          if (document.getElementById('statusLoading').textContent === 'Riwayat kwitansi tersimpan') setLoading('');
        }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan riwayat kwitansi: ' + (err && err.message ? err.message : err) + '\n\nPastikan tabel "kwitansi_reservasi" sudah dibuat di Supabase SQL Editor.');
      } finally {
        state.saving = false;
        if (btn) btn.disabled = false;
      }
    }

    function onKwitansiFilterChange() {
      const s = document.getElementById('kwtSearchInp');
      const st = document.getElementById('kwtStatusFilterSel');
      if (s) state.kwitansiSearch = s.value || '';
      if (st) state.kwitansiStatusFilter = st.value || 'ALL';
      const wrap = document.getElementById('kwitansiHistoryWrap');
      if (wrap) wrap.innerHTML = buildKwitansiHistoryHtml();
    }

    function loadKwitansiFromHistory(rawIdx) {
      const item = (state.kwitansiList || [])[rawIdx];
      if (!item) return;
      state.kwitansi = {
        id: item.id,
        nomor: item.nomor || '',
        tanggal: item.tanggal || '',
        terima_dari: item.terima_dari || '',
        tgl_acara: item.tgl_acara || '',
        jumlah_pax: item.jumlah_pax ?? '',
        keterangan: item.keterangan || '',
        nominal: item.nominal || '',
        metode: item.metode || 'Transfer',
        status: item.status || 'DP / Uang Muka',
        penerima: item.penerima || '',
        bukti_transfer: item.bukti_transfer || '',
        bukti_nama: item.bukti_nama || ''
      };
      renderTables();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function printKwitansiFromHistory(rawIdx) {
      const item = (state.kwitansiList || [])[rawIdx];
      if (!item) return;
      const prev = state.kwitansi;
      state.kwitansi = { ...item };
      saveKwitansiPdf();
      state.kwitansi = prev;
    }

    async function deleteKwitansi(rawIdx) {
      if (!sb || state.actionBusy) return;
      if (typeof hasPerm === 'function' && !hasPerm('hapus')) {
        alert('Anda tidak punya akses untuk menghapus data.');
        return;
      }
      const item = (state.kwitansiList || [])[rawIdx];
      if (!item || !confirm(`Hapus riwayat kwitansi "${item.nomor || item.terima_dari}"?`)) return;
      state.actionBusy = true;
      setLoading('Menghapus kwitansi...');
      try {
        const res = await sb.from('kwitansi_reservasi').delete().eq('id', normalizeDbId(item.id)).select();
        if (!res.error && (!Array.isArray(res.data) || res.data.length === 0)) throw new Error('0 baris terhapus (cek RLS policy DELETE tabel kwitansi_reservasi).');
        if (res.error) throw res.error;
        if (state.kwitansi && state.kwitansi.id === item.id) {
          state.kwitansi = null;
        }
        await fetchKwitansiReservasi();
        renderTables();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus kwitansi: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    function buildKwitansiHistoryHtml() {
      const list = state.kwitansiList || [];
      const q = String(state.kwitansiSearch || '').trim().toUpperCase();
      const sf = String(state.kwitansiStatusFilter || 'ALL').toUpperCase();
      const filtered = list.filter(r => {
        const matchQ = !q ||
          String(r.nomor || '').toUpperCase().includes(q) ||
          String(r.terima_dari || '').toUpperCase().includes(q) ||
          String(r.keterangan || '').toUpperCase().includes(q);
        const matchS = sf === 'ALL' || String(r.status || '').toUpperCase() === sf;
        return matchQ && matchS;
      });
      const canDel = hasPerm('hapus');
      const body = filtered.length ? filtered.map((r, i) => {
        const rawIdx = list.indexOf(r);
        const isLunas = String(r.status || '').trim().toUpperCase() === 'LUNAS';
        const pillCls = isLunas ? 'lunas' : 'dp';
        return `
          <tr>
            <td>${i + 1}</td>
            <td style="font-weight:700;color:var(--text-dark);">${escapeHtml(r.nomor || '-')}</td>
            <td>${escapeHtml(fmtShortIdDate(r.tanggal))}</td>
            <td style="font-weight:600;">${escapeHtml(r.terima_dari || '-')}</td>
            <td>${escapeHtml(fmtShortIdDate(r.tgl_acara))}</td>
            <td class="num right">${fmt(r.nominal)}</td>
            <td class="center">${escapeHtml(r.metode || '-')}</td>
            <td class="center"><span class="kwt-status-pill ${pillCls}">${escapeHtml(r.status || '-')}</span></td>
            <td class="center">${r.bukti_transfer ? '<span style="color:var(--green);font-weight:700;">Ada</span>' : '-'}</td>
            <td class="center" style="white-space:nowrap;">
              <button type="button" class="icon-btn edit" title="Muat / Edit" onclick="loadKwitansiFromHistory(${rawIdx})"><i class="fa-solid fa-pen"></i></button>
              <button type="button" class="icon-btn receipt" title="Cetak / Simpan PDF" onclick="printKwitansiFromHistory(${rawIdx})"><i class="fa-solid fa-file-pdf"></i></button>
              ${canDel ? `<button type="button" class="icon-btn del" title="Hapus" onclick="deleteKwitansi(${rawIdx})"><i class="fa-solid fa-trash"></i></button>` : ''}
            </td>
          </tr>`;
      }).join('') : `<tr><td colspan="10" class="empty">Belum ada riwayat kwitansi. Pastikan tabel <b>kwitansi_reservasi</b> sudah dibuat di Supabase SQL Editor.</td></tr>`;

      return `
        <div class="table-card">
          <div class="table-head">
            <span>Riwayat Kwitansi Reservasi</span>
            <span class="badge">${filtered.length} kwitansi</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>No. Kwitansi</th>
                  <th>Tanggal</th>
                  <th>Terima Dari</th>
                  <th>Tgl Acara</th>
                  <th class="right">Nominal</th>
                  <th class="center">Metode</th>
                  <th class="center">Status</th>
                  <th class="center">Bukti</th>
                  <th class="center">Aksi</th>
                </tr>
              </thead>
              <tbody>${body}</tbody>
            </table>
          </div>
        </div>`;
    }

    function terbilangId(n) {
      const angka = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
      n = Math.floor(Math.abs(Number(n) || 0));
      if (n < 12) return angka[n];
      if (n < 20) return terbilangId(n - 10) + ' Belas';
      if (n < 100) return (terbilangId(Math.floor(n / 10)) + ' Puluh ' + terbilangId(n % 10)).trim();
      if (n < 200) return ('Seratus ' + terbilangId(n - 100)).trim();
      if (n < 1000) return (terbilangId(Math.floor(n / 100)) + ' Ratus ' + terbilangId(n % 100)).trim();
      if (n < 2000) return ('Seribu ' + terbilangId(n - 1000)).trim();
      if (n < 1000000) return (terbilangId(Math.floor(n / 1000)) + ' Ribu ' + terbilangId(n % 1000)).trim();
      if (n < 1000000000) return (terbilangId(Math.floor(n / 1000000)) + ' Juta ' + terbilangId(n % 1000000)).trim();
      if (n < 1000000000000) return (terbilangId(Math.floor(n / 1000000000)) + ' Miliar ' + terbilangId(n % 1000000000)).trim();
      return '';
    }

    function fmtTerbilang(n) {
      const v = Math.floor(Number(n) || 0);
      if (v <= 0) return 'Nol Rupiah';
      return terbilangId(v) + ' Rupiah';
    }

    function onKwitansiInput(field, val) {
      const k = initKwitansiState();
      k[field] = val;
      const preview = document.getElementById('kwitansiPreviewWrap');
      if (preview) preview.innerHTML = buildKwitansiPreviewHtml();
    }

    function resetKwitansiForm() {
      state.kwitansi = null;
      initKwitansiState();
      renderTables();
    }

    function buildCode39Svg(rawText) {
      const CODE39 = {
        '0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw',
        '5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn',
        'A':'wnnnnwnnw','B':'nnwnnwnnw','C':'wnwnnwnnn','D':'nnnnwwnnw','E':'wnnnwwnnn',
        'F':'nnwnwwnnn','G':'nnnnnwwnw','H':'wnnnnwwnn','I':'nnwnnwwnn','J':'nnnnwwwnn',
        'K':'wnnnnnnww','L':'nnwnnnnww','M':'wnwnnnnwn','N':'nnnnwnnww','O':'wnnnwnnwn',
        'P':'nnwnwnnwn','Q':'nnnnnnwww','R':'wnnnnnwwn','S':'nnwnnnwwn','T':'nnnnwnwwn',
        'U':'wwnnnnnnw','V':'nwwnnnnnw','W':'wwwnnnnnn','X':'nwnnwnnnw','Y':'wwnnwnnnn',
        'Z':'nwwnwnnnn','-':'nwnnnnwnw','.':'wwnnnnwnn',' ':'nwwnnnwnn','$':'nwnwnwnnn',
        '/':'nwnwnnnwn','+':'nwnnnwnwn','%':'nnnwnwnwn','*':'nwnnwnwnn'
      };
      const clean = String(rawText || 'LUNAS').toUpperCase().replace(/[^0-9A-Z \-.$/+%]/g, '').trim() || 'VALID';
      const data = '*' + clean + '*';
      let x = 6;
      const h = 40;
      const bars = [];
      for (let i = 0; i < data.length; i++) {
        const pat = CODE39[data[i]] || CODE39['-'];
        for (let j = 0; j < 9; j++) {
          const w = pat[j] === 'w' ? 3 : 1;
          if (j % 2 === 0) bars.push(`<rect x="${x}" y="0" width="${w}" height="${h}" fill="#0f172a"/>`);
          x += w;
        }
        x += 1;
      }
      x += 5;
      return `<svg class="kwt-barcode-svg" viewBox="0 0 ${x} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Barcode tanda tangan">${bars.join('')}</svg>`;
    }

    function buildKwitansiPreviewHtml() {
      const k = initKwitansiState();
      const cfg = state.settings || {};
      const restoName = cfg.resto_name || 'Sangkuriang Resto';
      const alamat = cfg.alamat || '';
      const telp = cfg.telp || '';
      const logoHtml = cfg.logo_data ? `<img class="kwt-logo" src="${cfg.logo_data}" alt="Logo" />` : '';
      const nominalNum = Number(k.nominal) || 0;
      const isLunas = String(k.status || '').trim().toUpperCase() === 'LUNAS';
      const statusCls = isLunas ? 'lunas' : 'dp';
      const tglKwitansi = k.tanggal ? fmtShortIdDate(k.tanggal) : '-';
      const tglAcara = k.tgl_acara ? fmtShortIdDate(k.tgl_acara) : '-';
      const ketHtml = k.keterangan ? escapeHtml(k.keterangan).replace(/\n/g, '<br>') : '-';
      const paxText = k.jumlah_pax ? `${escapeHtml(k.jumlah_pax)} Pax` : '-';
      const watermarkHtml = isLunas ? `<img class="kwt-watermark" src="data:image/png;base64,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xhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcYYY4wxxhhjjDHGGGOMMcZ8Mfx/R3UEOpmBKxIAAAAASUVORK5CYII=" alt="LUNAS" />` : '';

      return `
        <div class="kwitansi-sheet" id="kwitansiSheet">
          ${watermarkHtml}
          <div class="kwt-header">
            <div class="kwt-brand">
              ${logoHtml}
              <div>
                <div style="font-size:17px;font-weight:800;color:#0f172a;line-height:1.2;">${escapeHtml(restoName.toUpperCase())}</div>
                ${alamat ? `<div style="font-size:11.5px;color:#475569;margin-top:2px;">${escapeHtml(alamat)}</div>` : ''}
                ${telp ? `<div style="font-size:11.5px;color:#475569;">${escapeHtml(telp)}</div>` : ''}
              </div>
            </div>
            <div class="kwt-title-box">
              <div class="kwt-title">Kwitansi Pembayaran</div>
              <div class="kwt-no">No: ${escapeHtml(k.nomor || '-')}</div>
              <div style="font-size:11.5px;color:#64748b;">Tanggal: ${escapeHtml(tglKwitansi)}</div>
            </div>
          </div>

          <table class="kwt-table">
            <tr><td class="kwt-lbl">Telah Terima Dari</td><td class="kwt-sep">:</td><td style="font-weight:700;">${escapeHtml(k.terima_dari || '-')}</td></tr>
            <tr><td class="kwt-lbl">Tanggal Reservasi</td><td class="kwt-sep">:</td><td>${escapeHtml(tglAcara)}</td></tr>
            <tr><td class="kwt-lbl">Jumlah Tamu</td><td class="kwt-sep">:</td><td>${paxText}</td></tr>
            <tr><td class="kwt-lbl">Untuk Pembayaran</td><td class="kwt-sep">:</td><td>${ketHtml}</td></tr>
            <tr><td class="kwt-lbl">Metode Bayar</td><td class="kwt-sep">:</td><td>${escapeHtml(k.metode || '-')}</td></tr>
          </table>

          <div class="kwt-terbilang">Terbilang: ${escapeHtml(fmtTerbilang(nominalNum))}</div>

          <div class="kwt-amount-row">
            <div class="kwt-amount-box">Rp ${fmt(nominalNum)}</div>
            <span class="kwt-status-pill ${statusCls}">${escapeHtml(k.status || 'DP / Uang Muka')}</span>
          </div>

          <div class="kwt-sign-row">
            <div class="kwt-sign-col">
              <div>Penyetor / Pemesan,</div>
              <div class="kwt-sign-space"></div>
              <div class="kwt-sign-line">${escapeHtml(k.terima_dari || '____________________')}</div>
            </div>
            <div class="kwt-sign-col">
              <div>Penerima,</div>
              <div class="kwt-sign-space">
                <img class="kwt-qr-img" src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCAGkAaQDASIAAhEBAxEB/8QAHQAAAgIDAQEBAAAAAAAAAAAAAAgHCQEFBgQCA//EAGcQAAECBQEEAgcNEA8GBgIDAQECAwAEBQYRBwgSITETQRQiUWF1s9IVGDI3VnGBkZSVstHTCRYXIyU1NkJScnSSk6GxtCQzNENERlNUVVdiY2RlcyYnOEWCwSiDhIXD4qLCR6Ph8P/EABoBAAMBAQEBAAAAAAAAAAAAAAADBAIFAQb/xAA3EQACAgECAwUHAwQCAwEBAAABAgADEQQSEyExFCIyQVEzYXGBkcHwI0KhUrHR4QU0YqLxcrL/2gAMAwEAAhEDEQA/AHLgggghCCCCCEIIIIIQgggghCCCCCEIIIIIQgggghCCCCCEIIIIIQgggghCCCCCEIIIIIQgggghCCCCCEIIIIIQgggghCCCCCEIIIIIQgggghCCCCCEIIIIIQgggghCCCCCEIIIIIQgggghCCCCCEIIxBBCZgggghI71w1Up+ldKp1QqFKnKimemFMJTLrQkpIQVZO8e9EU+e/tr1HVv8uz8cG3/wDYha/hN3xJhQ6XITlTqMvTqdKuzc5MuBphhpO8txZ5JA6zHR0+nrevc0iuudXwI3nnv7a9R1b/AC7Pxwee/tr1G1v8uz8cLl9CLVE//wAf3F7kMH0ItUfUBcPuQwzs+n/DMca78EY3z39teo6t/l2fjg89/bXqOrf5dn44XL6EWqP9X9xe4z8cH0ItUf6v7i9xmDgUfhhxrvwRjfPf216jq3+XZ+ODz39teo6t/l2fjhcvoRao/wBX9xe5D8cYOkeqP9X9x+4zB2fT/hhxrvwRjjtgW16ja3+XZ+OJJ0N1lpmqszVWKfRZ6mmnIaWszLiFb/SFQGN09W7192K/63R6pQqo9S61T5inz7GOll5hG64jIChkd8EH2YZf5n4fqxeA/wAPKfCdhd2nrWsss3Vc7OFMZrUO52LNsqq3PNSrs0zTZcvrZaUAtYBAwCeHXECee/toHjZ1b/Ls/HEqbTHpDXh4NX8JMVzucySeAzmMaWhLEJabvtZGAEcXz39teo2t+6GfjiYtFtRpHU61HrgkKbNU9pqcXKFqYWlSiUpSrOU8Mdv+aELkdK9SpyUZmpWxa+8w8hLjTiZQlK0qGQoHuEHMM7sv1qk6ZaeTVA1CqMra1Weqbs23J1R0MOqZUhtKXAk80koUM91Jj2+isJlOszVa5bvdJLGtOoslpjaTVwz9Nmqg05OIlQ1LrSlQKkqVnKuGO1/PETUjazt2o1aSpyLRrLa5uYbYStT7OElawkE8eXGMbUFwUbUzTuWt3T2pSt01duptTS5Kluh95LKULCnCkfagrSCf7Qhebd0u1Fp1xUuo1Cya5KycrOsPzD7sqUoabQ4lSlqPUAAST3o8pprKZfrPbLXDYXpLFxxgzHBnWDS4Af7f27x5fs5EddQ6rTq3Speq0idYnpGYTvszDCwpDgzjII58QYiKsOolQYHpI81y1jpmlT1JaqNFnqkakl1SDLOITudGUZzvHr3xy7kRr58C2vUdW/y7PxxnbctC6rqnLVNtW7UquJZuaD5lGd8NlRa3c9zOD7ULFXNOL/oVLfqtZs6tSEhLgF6YfliltAJABJ6uJA9mL6KaWQFuvxkltlisQOkZzz4Fteo6t+6GfjjPnwLa9R1b/Ls/HCdDASSeGOJjs2dJtTnm0Os2FcC23EhSFiUOFA8QRDjpqB1/vFC+09I/GjmoEnqTZ4uSRp0zIM9kuS/RPrSpWUYycp4YOY7TMLvs0XDQ9NtNBbd/VaStisiefmOwam8ll7o1kbq909RwcHvGJN+jBpd6v7d93I+OOfZWQ5CjlLUcFRk851dyVRFEt2pVl1lbzchKOzSm0EBSw2gqIGeGTjELqNsC2ikH5za3xGf3Qz8cSPfGp+ntZsuuUakXlRJ+pT9OmJWUlWJtKnH3nG1JQ2kDmpSiAB3TCUp0i1R3U50+uLkP4GYdp6UIPEirrGBGyMf57+2vUdW/y7Pxwee/tr1HVv8ALs/HCi1WQnaVUZim1KVdlJyWWW32HU7q21DmkjqMeWKxpKj5SbtFkcTz39teo6t/l2fjg89/bXqOrf5dn44UqgUaq1+qNUuiU6ZqM+6FFuXl0by1hIycDvAEx1A0i1R/q/uL3Ifjjw6agdf7z0X2npGN89/bXqOrf5dn44PPf216jq3+XZ+OFy+hFqj/AFf3F7kPxwfQh1R/q/uL3Ifjjzs+n/DPeNd+COdojrfStUq1UKXT6FUKcuSlkzClzDjagoFe7gbp5xLMJ3sqyU5pbddYqeo8q7aclOyKJeVfqoDCHnA5vFCSeZ3eOO5DIUvVTTmqVKXptOvahTU5MuJaYZanEqW4snASkdZMRX1BX7g5SqpyV73WdpBGMxxtR1U04p1RmKdPXtQZablnVNPMuTiUrbWk4KSDyIMICk9I0kDrOW1v1ypWltekKRP0GoVFyclTMpXLuNpSkBZTg7x58I1+kO0NRdRr0atiTt2pyD7ku6+HX3W1JAQASMJOeuIm2qadPao3fSatp1KO3XISdPVLTMxSgH22nekKtxRB4K3SDjuGPJsnafXzbus0rU67aVXpsimQmUGYmZcoQFKCcDPdOItFNfB3HrJuI5swOkcuZdDMu48QVBCSogdeBmFp8+BbXqNrnuhn44ZCp/W2a/0V/BMVVniAe9GdJSlmd091FjJjEcQbYFteo6t/l2fjjPnv7a9R1b/Ls/HCw0DTu/a9S2arRLPrVRkHioNzEvLFTa90lJwe8QR7EbH6EWqP9X9xe5D8cU9no/DEca2Mb57+2vUdW/y7Pxwee/tr1HVv8uz8cLl9CLVH+r+4vcZg+hFqj/V/cXuQ/HB2fT/hhxrvwRjfPf216jq3+XZ+ODz39teo6t/l2fjhcvoQ6o/1f3D7kPxwfQi1R/q/uL3IYOz6f8MONd+CMb57+2vUdW/y7Pxx6aVta25P1SUkEWhWUKmZhthKlPs4SVqCQTx78Kpcth3tbVPFRuC1KvS5MuBrp5qXKEb55Jz3Tgx4LRGLro3hGW8ciPey0kZEOPYDgy0scYIwnl7MZjkzoTGYIIIITMEEEEIsu3/9iFr+E3fEmFw0GP8Avsszwyx8KGO2/wD7ELX8Ju+JMLloL6ddmeGZf4UdXT+w+s593tvpLJwBgcBBw7kA9CIrv1Wv6+ZPVC6pWUvO4ZeXZrE02001UXUoQkOqASkBWAAOqIKKTaSAZXbaKxmWIYHcg4dz80VljUbUH1dXN76PeVGDqPqD6ubm99HvKijsLesT2seks1wO5BujuCK06PqJf6qtJpXfFyqSqYaCgam8QQVjI9FFlnUYRfQacZPWOqtFmcSvfazIGv8Ac330v+rtxJvzPzjWrx/B5T4TsRftZHO0FdH30v8Aq7cSj8z9GKzeH4PKfCdi2z/rfIfaSJ7f6ydNpj0hrx8Gr+EmK5nlDccz9yf0RYztNcNBrx8Gr+EmK5lDJIPKDQ+A/Ga1Q7wloGnAH0PLbIH/ACmV8SiE/wButRGsciOX1EZ8a9ETymoN+S0s3Ly96XE0y0gIbbRUnUpQkDAAAVwAHDEaeuVir1ydE7WqrPVOZSgNpdm31OrCQSQkFRJxknh349q0xrfdmZsvDrtxJq2GwDrU/wCBpjxjUOTqBgWLXzjh5mTPilQm2wx6dMx4GmPGNQ8Uyy1My7ku+2h1p1JQtCxlKkkYII6wREusP6uZRph+nKoWVBSGyFD0I6+9Fiuy6CNAbQ/AT4xcdCNONPUDAsW2RgdVLZ8mEq11um57a1cuOhW5cVXo1JkpsNysjITi2GGE9Gg7qEIISkZJOAOsw4v2vujljnFheB3jzj/7o64i7auA875dnD94Z/WG4jrYYuS4LglruNerlSqpYclAz2ZNLe6PIdzu7xOM4HtRIu1hnzvl2Y/kGf1huJRXw7gvvEeW31kyvJ8EtO4+5V+iLTLVGLZpYI49hs9X92mKtj1jGY6VvUG/kIS2i9rkQhICUpTU3gAByAG9HQ1FBtAwZDTaK85kj7bhxrosZx9SZX9LkQln+1+eHY2UKNSb10s827ypclcdU80Zhns2qsJmn+jSU7qN9wE7oycDOBkxz+23atsULTyjTNEt2kUx9yrpbW5KSbbSlJ6Fw7pKQCRkA470YqvCMKscxyjLKtwNmYtGl4J1NtXj/wA6k/Hoizsgbp4CKx9LuGplq+GpPx6Is445hOu6iM0nQytrX7hrdeeSPru91+tHEbyfuk+3Fnc/YtkT869Oz1oUCamX1lbrz1OaWtxR5lSinJPfjz/Q3095/OLbPvWz5MaXWqoAxMtpSTnMSfY9I88Lb/EftM31/wCHXFgXDuCNBSbLs+kT7dQpNq0SQnGwQh+WkGm3EgjBwpIBGRwje9RETX2i1twlFNfDXE+uHc/NBgdyKzpvUXUBE0+gXxcoAdWAPNR7gN4/2odPZFqlUq+ikhPViozdQm1Tk0lT808p1wgOkAFSiTwEau0pqXdmZrvFhxicHt/4Fm2xyGao54lULdoYpI1ossFQz5tyvX/bEWM16gUKvstNVyjU+qNtKK20Tksh4IVjGQFA4OOEayRsKx5OeZnZOzrflpphYcZeapzSFtqHEKSoJyCO6I3VqQlezEzZQWfdmdIAYrR1pUkaw3l2wB83Jvr/AL1UWYRzM/YNizs49OTtm29MzL6y4667TmlLcUTkqUSnJJPWYXp7hUSSJu6o2ACQhsCLC7CuMcDirp8QiGUwOoRraBQKHQGHGKFRqfS2nV77jcnLoZStWMZISBk44ZjZwu197lputdigTyVX62TX+iv4JiqpHIRatVfrZNf6K/gmKqE9UW6Do3yk2r8pYHsfged/t/gPRzX6w5Eu4HciI9j7/h/t/wC/mv1hyOK25rhr9ApdqLoVbqVKU/MzIdMnMrZLgCEYCt0jOMmJSnEuK+8xwbZUDGRwO5BgdyKyvojaherq5vfR7yoz9EfUL1dXN76PeVD+wN6xXax6SzTA7n5oMDuRWUdRtQvV1c3vo95UN/sT1qs13TGpzdbq0/U5hFYcbS7NzCnVpT0TR3QVEnGSTjvwq7SmtdxM3XqA5wBPnblA+go3w/5vLfoXCXWl9llF8Iy3jkQ6O3N6SjfhiW/QuEttH7LaL4SlvHIizR+yiNR7SWlDl7MZjCeXsxmOVL4QRiCCEzBBBBCLJt//AGIWv4Td8SYXLQb067M8My/woY7b/wDsQtbwm74kwuOg3p12Z4Zl/hR1dP7D6zn3e2+ksnHIRWZrF6bV3+G5zxyoszHIRWXrF6bN3+HJzxyon0PiMbq+gnLdUfIj6PKPmOoJEJ66T9dZL8Ja+GmLVOqKqqSfqtJfhTXw0xar1GOd/wAh+2W6Tzle21iP/EFdB/ty/wCrtxJ/zP0/Vm8B/h5T4bsRhtZf8QNz/fS/6u3EnfM/PrzeP4PKfCdhln/W+Qik9v8AMxn7+tmUvGzqpbE++/Ly1RYLDjjGN9IJByMgjPDrEQerZGsgj7JLj/GY+ThjYDHPS10GFMtatW5kSrG5qe3SbkqtLZWtxqTnX5dCl43lJQ4pIJxwzgRr4YC7tmvVCpXVV6jKytGLE3PzD7RVUMHcW4pScjd4HBEawbL2q/8ANaJ75f8A1jrC+vHinONL56T2bDI/30TB/wAmmPGNQ6Vzz7tMtypVNlCFuykm6+hK87qihBUAcdWRClaWWlXNny6FXzqMiXZoz0sunINPd7Jc6ZxSVJBQAOGG1cfW7sSXWdo3Ta4aTN0Cnv1YztTYXJy/SSCkpLjqShOTngMqHGItQpss3KMiV0sETDcjInb2u76LQUbYtvKkg/v/AJcQhfVyzl4XhU7mqEuxLzVRe6ZxpjO4k7oTgZJOMJHOJRRsuarhKR2NROCQPrj/APWPo7L2q/VK0P3x/wDrFStQhypAkzC5uREkX5n1+5b1/wBSS+C9DFajWrJXxZVStWozExLStQQlDjsuU9IndWlYxvAjmkdULhpC+nZraqbOp30ldwqaXIinAzWQwFBe9gDd/bUY7vHuR33npdKufZFb97VfHEdyO1hdBmVVsqoFaaMbI1kBWTctyHP9pj5OE4qbKJapzcs2VFDMw40kq5kJWUgn2oeM7U2lOCTMVrgM/W1fV7MQHN7NuqFUmnqlJy1GMvOOrmGSqoBJ3FqKk5G7wOCOEUUWOueKcfGJtRWxwxNZpPr7c2nFp/O3SKLR5yX7JcmOkmul395eMjtVAY4RI1oXRO7T1Tdsq8ZeXosnTGfNRp6kk9ItwENbqul3hu4cJ4DOQIX/AFEsquWDcRoNwolkT3QIfxLvdIncXnHHA49qY7nZY1AtzTq+KnWLlXNol5immWbMuwXVb5dQriByGEnjDbK1Kl0HOLR2DbWPKTVUtmq1LJp8xechXq5MzlAaVVJdl8tdG44wC6lK91AO6SgA4IOI4Tz3d8lIItm2+Izzf8uJIvfaU0zq9l1ykSj1YMxO06YlmQunKSnfW2pKcnPAZI4wliQd1I7wELprLg8UTdrhCOGYxY2ur5P8Wbb/AP7/AC4nHZj1YreqVNrkzWqbTpFVOmGmmxKb+FBaCok7xPchW7S2etSLmtyQuCly9IVIz7CX2C7PhCilXLI3eB70Mtsmaa3TpzSbglrnak23J6ZZdY7GmOlBCUFJzwGOJEL1C0hDt6zdJtLd7pO113vKoWBpnUrppUpKzc1KLZShqZ3ujVvupQc7pB5KhafPd3wBxti3Pbf8uGP2h7UrN6aT1S3KAiXXUJlxhTYfd6NGEOpUrKsHHAGFQOy9qvukmWomfCQ8mMacU7O/1mrjZu7vSTCnZLsqbbE0q5LjSp0dIQFMYBVx/k+/HHXHqdV9nytPaX2xT5Gq0yRSmZbmakV9OpT46RQPRlKcAnA4cokpjai0tl2UMOP1vebSEKxTVcxwPX3oifUjTy5NdbtmdR7Bbk3aHONty7Sp5/sd3fZG4vKCDgZHDjxjVZYn9bp7544UD9LrPz893fWfsYtv23/LjfaebUF43JftAt+at6gMy9SqDMq64102+hK1AEpyrGfXjg/Ou6r/AM2ofvj/APWNha+h9/ae3LTL6uNiloo1vzTdSnlMTvSuBlo7y91G6N44BwM8YYV05HLGYsG7POPBnh34Um/dqG8revuvUGVt2gPS9NqD8q046Xt9SULKQVYVjPDqiRUbUulSuPT1r3tV8cJpqVVpOvahXFW6cXDJ1CpvzLBcRuqKFrKhkdRweUK01HM8RYy+7AGwx5dmnU+r6oW3VanWKfISTsnOiXQmU391SS2lWTvE8cmJZha9gP7A7j8Lp8QiGUia9QthAj6SWQEzy1X62TX+iv4JiqnqHDqi1Wq/Wya/0V/BMVVjkPWivQfu+Un1flLAdj3/AIfrf+/mv1hyI4+aCfWmzvwqa8W3EkbHv/D/AG/9/NfrDkRv80E+tVnfhU34tuFVf9n5mbf2HyEUbEfOe5H1GMR1pzxMiHX2C/Soq3hxzxLMJRDr7BfpUVfw254lmJNb7KUab2k923P6SjfhiW/QuEutD7LaL4SlvHIh0dub0lG/DEt+hcJdaH2W0XwjLeORGdH7Ka1HtJaSOXsxmMDl7MZjly+YgjMEEIQQQQQiy7f/ANh9r+E3fEmFx0G9OuzPDMv8KGO2/wD7ELX8Ju+JMLjoN6dVmeGZf4UdTT+w+s593tvpLJxyEVr6vUyor1Xu1bdOnVoVWpspUmWWQR0yuIIEWTjkOMZ4d388Q0XcIk4zK7auIMZlVxpdTH/LJ/3K58UY8y6mf+WT/uVz4otS4d388Y4d388UjXn+mI7IPWVcUmlVTzVkiaZP4Ey1zlXPux3otI6jGMju/njJIxwifUX8bHLGI6qrh55yvXay/wCIK6Pv5f8AV24lH5n79eLw/B5T4TsRbtY/8QV0ffy/6u3Eo/M/j9WLw/B5T4TsW2f9b5CSp7f5mNu+80w0p15xDbaRlS1qCQB3yY8QrlHPDzWkPdKPjjiNpgA6DXjkAjzNX8JMVzltveP0tH4oiWjTcVScyi2/hnGJah5t0b+lpD3Sj44PNuj/ANKyPulHxxVeW0AftSPxRGN1vPFtH4oh3YB/VFdrPpHZ24p+QnNHZRErPSz6xWpdRS28lRx0bvHAMJ/Z3G76H4SlfHIjUJSAe0QkesI29m5N40PgfrnK+ORFVdXCTbmIeziPmWjjl7MZMfIIxz64zmOJOpFP2/JaZmZ2zhLysw/hucz0TSl44s88A4hWn6fUJdsuPyE402nmtcutKR65IxFqh9fERbtX8dny7BxP0hnr/wAQ3F1Gp2ha8SW6jJL5leLx+lOfeH9EWnWrxtml/gbPi0xVk+MNOcPtVfoi0y1SPnZpfH+BM+LTDNf0WY0nnEl23PTxWP8AKZX9LkQdE5bbgJ1wWerzJlf0uRBx4RVR7NZPd4zAmBJwoevGMwFJhwExiWJ7PVVpjWiNntO1GTbWmlMhSVPpBBx1jMSJJzknNpUZSaYfCThRacCsevgxVSlCOtCcn+yIbv5n6hKaDd+6AP2bLchj96VHM1GmCAvmXU37iFxGfmZhiWZL0y82y2nmtxQSB7JjxKrNIKT9VZHGP5yj44i/bFAVs/V4KAI6WU4Ef4huEAUhB4dGj8URijS8Vd2Zq2/htjE/aaIVNvY5dIr4Rh8Ni3hoNTh/jZvxxhCwMQ+exaf9xFPB/n0344xTrfZ/OT6XxyZZublJRKVzUyywlRwC44EgnucY4TW+pU6a0fu+Xlp+Veeco8ylDbbyVKWS2cAAHJPeERNt/Desy2OAI81HOrP7yqFs0NCU6zWYdxI+rcrxCR/KCJ6dOGTiZj7LsNsxOZbplSPAUyfz+CufFHncQttwtuIUhaThSVDBB7hB5Razw7p9uK09aiVawXkT/Tk3x/8ANVFVGo4xIxiTXU8MZzGR2D6hIydi3EmbnZaXUqrJKQ68lBI6BHHiYZKWqdPmnQ1LT8q8sjIS28lRx6wMVVrQlZ7ZCTjujMTTsVpSNd5IJQkfU6b5DH2qYVfpgdz5jab8YTEeyq/Wya/0V/BMVVJPAetFqtV+tc1/or+CYqq+1HrR5oP3fKe6vylgWx7/AMP9v/fzX6w5Ee7fkrNTNJtDsaWffKZma3uiaUvHaN88CJB2PTjZ+t/P8pNfrDkS9kd2Ji/DvLe8xwTfUFlVvmZVP6Mn/crnxQeZlT/oyf8AcrnxRaiSO7+eMZ7/AOeKRrz/AExPZPfKr/Muqf0XUPcrnxQ6GwkxMS+llWbmGHmF+bThCXWygkdC1xwRDAg9/wDPGf8A/ucKv1XFXbiMro2NnMgfbn9JRvwxLfochLrQ+y6i+EZbxyIc/bnV/uUa8My36HITCz/suonhKW8ciKdH7KI1HtJaSOXsxmMJ/wC8Zjly+EEHtQQQhBBBBCLLt/8A2H2v4Td8SYUig1Wfodak6xS5gy89JPJel3QkK3Fp5HBBB9kRYDtDaVPaq0alU9mtt0oyE0p8rXLF7fygpxgKTjnmIXOx7PdV+y3vWr5SOjp760rAYyK6p2fIEiw7Qer55Xk97jl/k4x54PWD1Zve4pf5OJT857Pj+Pst71q+Ug857P8Aq9lvetXykb4um930mOHf+GRZ54PWD1Zve45f5OMeeD1h9Wb3uKX+TiU/OeT/AKvpb3rV8pGfOeT/AKvpf3rV8pBxdN7vp/qGy/8ADIrO0HrD6s3vccv8nGRtCawdd5PH/wBFL/JxKR2PJ71fS3vWr5SDznk96vpb3rV8pHvF03u+k92Xfhi33ZcFXumvTNdrs4ZyozRSXnihKSvdSEjgkADAAHAdUMb8z8+vN4/g8p8J2P0Gx5Pdd/S3vWr5SJW2eNF39KZ2szD1wNVYVJtlACJQs9H0ZWc8VKzne73KMX31NWVUz2qp1cEibzaX9Ia8PBq/hJiuhw7qVqHMAmLF9pj0iLx8Gr+EmK6FdtvJ7oIjWh8B+M81fiEfCyNBdJanZlDqM5aDLszNU6XeeWZt8by1NJUo4C8cSTC37Wtn21ZOpUpSLXpiKdJuUpp9bSXFrBWXHATlRJ5JHtRIttbWMnRbbplI+cWZfMjJsyxcFSSkL3EBO9jo+GccohvXrUVrU+85e4mqQ5Sg1IolCyt8Ok7q1q3sgD7vljqjNCXCzLdPjC1qymF6zdbJ1pW9emqD1GuemIqMgmlvPpaU4tAC0rbAOUkHko+3DPXHoZpVRKBUazS7TZl56QlXZqWdE0+ejdbQVoVgrIOFJBweHCF/2GfTomfAsx4xqHHv/wCwWv8AgyZ8UqFal2FuAYzTqpryRENa2hNYlJQTej5yAT+wpfuf6cOtoJXapcukFt1ytTZm6hOSnSPvFCU76t9QzhIAHADkIrXY/am/vR+iLFdl70grQ/AP/kXDdbWqoMDzmdM7MxyZH22RqJeVizdsN2pW10xM63MmYCWW3N8oLe76NJxjePLuxFekuo16anag0mxL6ra6zbtVWtE7JLYbbDyUNqcSN5tKVDCkJPAjlDA7RGjT2q79FdZr7VJ8zEPJIXKl7pOkKD1KTjG53+cRQ1otNaGPp1XfuFqvM2/l5VPblDLqf6QdDgOFSgnHSZ5HliMVNVw8fumrFs358pMa9nvRxSd02VLkHgf2ZMfKQpk5rtqxT5+ZkJO73mpWVfcYZb7EYIQhCilI4oycAARL6tsKRS2SbAmu1Gfronq/8uNYNk6erH1XbviXYTPEzQbNNUooDh393PSccb2MwV9zPH+Wec8c7/Zf4nV6EWnbmstjfPlqVTEXBXjNuyZm3HFsnomyNxO60Up4bx44zxjkdr3S+w7IsWk1G1qA1TZt+qBhxxL7q95HROK3cLURzSD7Ee6R1Bb2aWzprN0ly53MmomeafEqnDxPabhCzw3OeeOeUZnrnTtTBNlyUku1F0k+apmnnBNh0D6V0e6AjH7ZnOTy5cYBvD7/ANn2+EDtK7f3RabHkZao3vQafOtB6VmqnLMPNkkb6FOpSoZHHiCRwh8vO96O4P8AsVL+65j5SIqtfZPn6PctKq6r3lnhITrM0WxTVJ3w24lW7npOGcYzDUY4ERjU35I4bTVFRAO8Ss7WCkyFD1UuajUqXEtISVSdZl2QokNoGMDJJJ9kwx/zP/6w3d+Gy3ilR+2oOy7O3TfVbuRN6S8qipzrkyGDTlLLYV9rvdIM+viNXJVJOyotyjzjCrsNw/stLjKhKdB0WEbpCt/ezvZzw5Q57Ftr2KcmLRDW+5uklDbD46AV3/Vlf1hEIDxB9mGvm9WkbQbZ0olaE7bjtW+mpqDsyJlLfQHpiOjCUk53McxjOeMeZOx/PY437LE+C1fKQUOKF22cjC1Ta25OYkvSuz5o+7LMuKsxgqU2kk9lzHMgf24gPWq9bn0g1BmrI06qiqFb8uwy+1JoaQ6EuOpKlq3nApXFXHn60Oiw2WmG2853EhOfWGIgLWrZ2mtRdQZq6W7rZpyH2GWhLqkS4U7icZ3t8c/Wiei0bv1Dke/nHW1nb3BznBbPdUntc7iqdF1Ue+eSQpsombk2XEhgNOqXuFWWgkntSRgkiJO1A0g05sqx61d1s201Tq3RZJ2ep82mYdWWH20lSFhKllJwQDggjvR+2z7odM6WXFU6o9cjVVTOyiZcNokyyUEL3s5K1Z7mI7XXj0mLy8CzXizA9mbQEPKCJ3MsOcSjzwesIJ/20ex+By/ycM9Y2jum942XRrsuO2Wp+tVmRZn6hNKmXkF991AWtZSlYSMqJOAAO4IRA8QYst0Q9J2zvAkp4pMUasCtQU5fCK053k7ucT/a+sq1rGvOi061KSimy0xTVPOtpdWveWHSnOVknkMR+exZ6e8n4Om/gphh9oXQuZ1TuWm1hi5GaUJOTMsW1yZd38rKt7IWMc8YjV6IbO83p1qAxdDt1sVJDUs8wWESKmid8AZ3is8sdyMi9DTtJ54hwWFuQOUniq/Wua/0F/BMVVj0I9aLWJxkzEo8wFbpcbUjPPGQRClp2PJ8AA39LcP8rV8pC9JaledxjNRWz42iQxaesOo9q0CXoVv3K7I06XKi0yJZlYTvKKjxUgniSTz642vng9YfVm97il/k4lTzns96vpb3rV8pGPOez/q+lvetXykUm3Tk55fSI4dw/wDsizzwesPqze9xS/ycB2g9YfVm97il/k4lLznk/wCr6W961fKRkbHk/wBd/S3vWr5SDi6b3fSe7L/wyKxtB6w+rN73FL/Jx9jaE1g67yd9xS/ycSkdjye9X0t71q+Uj5Ox5UPV9Le9avlIOJpvd9IcO78MhK+dVb/vWjJo9zXC5UJEPJeDJl2kDfTnByhIPWeuOctDhdlF8Iy3jkQyKdj2f67+lvetXykeyj7JE7IVeSnzfMu4JaZafKPMxQ3txYVjPScM4jXaKAMAzPBtJ5iNanl7MZgHCCOROjMGCD2IIITMEEEEIQQQGCExEf1TWfS+l1OaptQvWlS83KPKZfaWpW82tJwpJ7XmCDHfg8eR9qK0NZcjVu8Acj6tznjlRRp6RaSDEXWmsDEej6Ouknq8pH46vJjH0ddI/V5R/wAdXkxXSVhKsKcA9dWIx0iP5VP4wiwaFPUxHam9JY01rhpO66hpu+qQpa1BKQFq4knA+1iRYqsozqPNeRHSpP7Ja+2H3aYtS7vP2ol1NApxjzj6bTZnM4u5NV9OrcrUxRa3dtNkKhLbvTS7qlBSN5IUM4HcIPsx77K1As29HZpm17gkqq5KJSp9MuSejCiQknIHPB9qEd2tlpb2grmBcSkkyxwVY/g7cSb8z93VVq8FBW9+xpQcDn7d2NPplWrfmYW8mzZiTttMekPePg1fwkxXOs4yTyEWL7S/pD3hwP1tX1f2kxXQ76Bz70w/Q+A/GK1fiE76n6NapT8kxOylkVN6WmG0usuAt4WhQykjK+sEGP2OiOrXVYdW9try4frTUA6dW1wH1plfEojf7o7kKOucHGBGDSqeeYpGyJptfVp6pP1S5LZnqZJqpTzKXnijdKytshPBROcA+1DRXnLPzlo1mUlWlOvvyD7bSE81KU2oAD1yY22B3IImstNjbjKErCLgSuJrQ/VtKUA2FVuAAPFvy4ajR3USyLD01odnXhckhRq9S5boZ6RmFHpGF7xVuqwCM4UDz64nJaQQcJ/NFdW0oca8XhjI/Z48U3FaOdV3W5Yk7KKBuWPrZd72neaJpVr12TqolCgTBl1E9HvZ3c5A57p9qOR2rf8Ah9uz8Ha8e3ES/M+iTKXrkn9tkvgvRLO1cQnZ8uwqIA7Ha4n/AF24nKCu8KPURoYvUSZXm9+1Ofeq/RFpdrfYzS/wNnxaYqxfcbLTmHEehP2w7kWnWr9jNLP+DZ8WmKdd0WI0nnFS2sdNb9unVxVVt61qhUpE02Xa6dnc3d9JXkcVA8MiNnscae3xaOolWn7mtuepUo9SVMtuv7mFL6Zs7owo8cAn2IatWD1Z9iMpA6hg+tEx1LGvh45R/AXfvn4VGclqbT5moTryGJWWaU884rkhCQSpR7wAJiPRrvpGcYv2kcf7S/JjpNUyfoZ3V4FnPELisVkHdQcnkOuN6bTraDkzN1xrIxLU6HVKdXaPK1ekzbc3IzbYdYfbPauIPIiFu2zbCvO8LjtyYti3Zyqsy0m+h5TG7hClOJIB3lDqES7s4knQyzSf6JZ/QY79YBHLPsQlWNVmR5RjKLEwYkOhNl3RprqbTrzv2hzNv2/JNPpmZ+bKA00XGy2gHdUTxUoDlzMMv9HPSQH7PaP+OryY0+2CpLez/XlK7UdLK8Tw/hDcIB0qCc9Kj8cRYlY1Q3ty8pMzGg7Vli/0dNJPV5R/x1eTB9HXST1eUf8AHV5MV0dIj+WR+OIC4j+VR+MI32BPUzztTeksX+jppJ6vaP8Ajq8mNBqNqlp9d1hV61rbuunVOtVanvSchJsqPSTDziClCE5AGSSAMmEISoH0LgPrKzHZ6HjOstmcf+eSvjBHh0aIN2ekO0s3LHWbI6H6sgZ+cSqn2WvLh8tJZCdpemFsUyoyy5aclaTLMvsrxvNrS2ApJx1gx02B3IOXLPtRHdqGtGCJRXSKzkTlr01GsmzZ5iRui5JGlTD7RdabfUQVozjIwDwyMRofo6aSeryj/jq8mF42+1JTqJbpUsJ+pC+Zx+/GFxSsK5OA+srMU06NXQMT1irNQysRiWLfR00k9XlH/HV5MH0dNJPV5R/x1eTFdJz1Ex8l1A4dKn8cQzsKepmO1N6Sxf6Ouknq8o/46vJjobKv+zbzfmWLXuGSqrkqhK30sEkoSokAnIHMgxWQk5wQrI7oMM/sBKJua7BxOJKW8Y5CrtItaFgZuvUFmC4jgdcEYB48j7UZPV68QSuR7P61aWSE/MSE3e9KZmZZ1TLzalqyhaSQpJ7XmCCI/L6Oeknq8o/46vJhCdSMjUa5+J+vM549caDePdMdIaJCOpkLapgeksU+jppIP4+Uf8dXkx+kprdpTNTTUtL3zSXHnlpbbQFqypSiAB6HrJEVz5PdMbO0gfnsoxyfrjLeORHp0SDzMBq29JaVB1RhPL2YzHMl0xBBBBCZgggghAxw2vUxMS2jV3TEq+7Lvt0l9TbrSyhaCE8CCOIPfjlNqPU+4NMaFRZ635anPuT04th0TjalgJDZUMbqk8cwuF37Sl+XPa1St6oU+gNylRllyzymZdwLCVDBKSXCAfYimnTu2GHSItuVcqesi9V3XYMgXVX/AHzf8qNQ889MPuPzDrjzziitbjiipS1HiSSeJJ7pj8ye7BHXwJzSSY3mw7QaHVbArr1To1OnnUVbdSuZlUOqSnoWzgFQOBnqhghZloepWhe9zPkwhmkmtV16aUacpNBk6S+xNzPZK1TjK1qCtxKcDdWnhhIidtnnXy9NQNTWLbrUlRGZNyUffKpVhxLm8gAjipZGOPcjm6iizcXHSX02pgL5yc6vaFpNUqbdbteiIWhhakqTT2gUkJJBB3eEVypvG7VNp/2qr/FI/wCZveVFns4yialXZZwqCHUKQojngjB/TECI2TNNUADzTucgDH7sa+TjGmuVM757fUz42zc7MlDo9waI29Vq/SJCq1F9L/TTc9LIfecw+4BvLWCpWAABk8gBEe7bSG7SkbUXayBQVzT80l9VM/YpdCUtlIUW93eAycZ5ZMaO89W7l0QuKa0wtCUpkzRaLuCWdqLS3JhXSpDyt5SVJB7ZxWMAcMRFOrurdz6oM01q4palsJpq3Fs9htLQSVhIO9vKVn0I7kPqpc2b/KLe1dm3znJzly3JOy7ktOXFWZlhwbq2np91aFjuFJVgj141Dx+lL+9P6I+owUhQIPIjEXjAkefWWfaael1bXgiU8SiOhhFqLtQ6g0qjSVKladbqmJOXbl21LlnSopQkJGcOc8CGV2ZdQ65qTYk5XK8xIszLFSclUplG1IQUJQhQJClE5yo9cca3TugLHpOnXcrHaJKkaS+1uNWVXXGVqbcRTphSVJOCkhpWCCORjdx5KxIs1OlTlNfK0tTbC2FlBwoJWkpOO/gwgdY0ysZm77tDKM3VX8lIz9U3u599GrnJiYnJpyam5h6ZfdO84684VrWe6VE5Psw6ydkzTVKQnzTuc4AH7sa+Tj686bpt/Sdz+7Gvk46fa6pAdPYZyfzPn9yXqf72S+C9DR1CTlKhKOSc9KsTUs4MONPNhaFcc8UkEHiIVXUh5WzA7Iy2niROpuMLcnTWfpxSWN0I3Nzcx+2qznPVyj9tEtom+bz1QolsVaQoLcnPuOJdXLy7iXAEtLWMErI5pHVE9tTWE2r0j63CAVt1jGiy7PPA2pQfe5nyY3qEobQlttKUoSAEpAwAO5GSeAxCVVLaq1HlqpOSyKZbZQzMONpzKu5wlZAz9M54EIrqe3pGvYtfWfntlV6v0zWhUvTq7VZKX8y5ZQalp1xpG8S5k4SoDPCNpsP1+u1TU2ssVOtVOeZTRlLSiZm3HUhXTNjICiQDx5x01g2JRdomhHUO+Hp2Uq3TLp/R0pwNMdG0e1O6sLO925yc9zhEoaSaI2lppX5qtUCbrD8xMyplVicfQtIQVpVkBKBxykRU9qLXwz1iERmff5TqtUfSyurwLOeIXFY7PoUesIs51T4aZXV4FnPELisVr0KD3hG9B4WmdX1Ese2cvSMs3wSz+gxBe3VW61SrptdumVioyCHJGYK0y0040FEOIwSEkZidNnHjoZZvgln9Bj8NXtGrW1OqFPnrgmqqw5INLaaEm8hAIUoKOd5KsnIESo4S4s3TnHspavAip7LlTqlxa3UelV6pz1Xp7zMyXZSfmVzDKyllRSShZKTggEZHAw6osy0PUrQve5nyY4HTbZ9sqwrulLno07XHZ2VQ4ltMzMIW2QtBScgIB5HuxLsGotDvlIUoVXDTQfOZZ/qVoXvcz5MHzl2h6laF73M+TG+hYtoPX29LB1OnLaokjRHZNiXYdSuaYcU4StGTkhYGPYjFaPYcKZp2VBkzxbdFDo1JtS2l0qkU+QU5UXUrVLSyGiodCTglIGRC/aIcNZbM8OSvjBG31c1kujU2myMhX5SlMNyT6n2jJsrQSop3TneWrhgxxVq1maty5abX5JDS5qnTTc0yl0EoK0HICgCCRnviOnVWy1bT1kFjhrNw6S0nuRXTrJdFzy2rF3S0vclaZZbrM0lttuoPJShIcOAAFYAHcEdwNrDUnJPmZbOPwV35WJToWz9ZGoVHkr8rc7XGqncLCKnONysyhDKXXkhawgFBITlRwCTw64mqTs/OzzlDtxhhJ4NiuUl7qs2vTV0MN119ippbZdqSRNLbR0KDupU5vEDJzgcMxuNse3bfpmisxM02hUuTmPNCVSHZeUbbWAV8RlIBiTtJdNKBpnSpym2/MVB5mcmBMOGcdStQUEhPApSnhgCOG22B/uNmfCMp8OFB914K9MzZUrVg9cRFpFOJxjIBBdRkH74RZwbLtA8fnVoWfBzPkxWRJn9msf6yPhCLVeqHa4kbce+K0nPMr32r5OTp+u9ek5CUl5SWQ3K7jTDaW0JywgnCQABx4xHFLqtUpK3F0qpzsgtwALVKzC2ioDkCUkZ9mJQ2wMHaBuEf3cp+roj9tlzTC3tTazXZO4X6iy3ISzLrJk3UoJK1qBzvJVn0IilXC1Bm9BEMpawgTXaC3Ncs1rVaMtNXHWZhh2poS407PurQsYVwKSrBHrxYSk5SM96IXs7ZqsK17rptx06oXAubp0wH2UvTLakFQzwUA2CRx7sTTwAAEc7U2pYwKy6hGRcNKxtTfTHufwxOePXHOR0WpXHUa5/DE549cTNsx6JWnqVZM/Wrgm6wzMy9SVKoTKPoQgoDaFZIUg8cqMdNrBWgJkAQu2BF3jbWj9ldF8Iy3jkQ5PnTdNv6Tuf3Y18nH7U/ZW07kahLTrNTuUuS7yHkBU22QVIUFDP0vlkQk6yvEYNM+ZPA5ezGYBwgMcqdGY4QRnEEEIQQQQQkNbU+mVxamUCiyNuu09t2RnFvu9lvKbBSWykYwlXHML/51LU7+eW37tc+Th2KpVKbS0IcqVQlJJDit1Cph9LYUe4CojMeSWua3JmYbl5ev0l551QS223OtqUonqACskxRXqLEXC9Il6Uc5MTPzqepv87tv3a58nEKXHSpqh1+oUWcU0qakJpyVeLat5BWhRScHhkZHci02KzNXfTZu7w3OeOVFmlva0kNJr6lQAib/SbRi7dSqPN1W336S2xKzPYzgm5hSFFe6lXABB4YUIk+wdP67s/3K3qNfTkk/RmWlySkUt1Tz/SPYCSEqSgY4HPGO32B+OnlweGP/gbjpts2TnJ7RV6XkJOZm3jUZUhthpTisBRycJBMYsvY28I9JtKwE3jrNYdrDTEfwK5fcKPlIwNq/TE/wK5fcKPlITb51rnHO2q373PeTGfnWugkAWzXPe57yYZ2SmL7RZJ4vTSa6dbLonNTrPeprNCrRSqVRUH1NPgNJDSt5CUqA7ZtWOJ4YjUnZT1N6py2vdrnycT/ALMtXpNC0Pt2l1qpyVMnmUv9LLTj6WXW8vuEbyFkKGQQeI5EGJI+e21fVLRfd7XlROdRYh2r0EcKUYbj1MTfzqWpv88tr3a58nB51LU3+eW37tc+ThzpS5Ldm5luWla9Sn33DuobanG1KUe4AFZMbbhGTrLRNdmriOedT1O/nlt+7XPk4Y7Zi0+rmm9hTlEuByRcmnqk5NJMo6paNxTbaRklI45SeqJVMa6pVyi014S9RrFPk3lJ3g2/MobUR3cKIOOBhb6h7BtM0lKIciaTVTUCh6b203X6+3OuSjk0iVSmUaDi99QURwKhwwk9cRtTtqXTefqUpIS8ncYemn0MN70kgJ3lqCRk9JyyY1u2VPyVxaUyshb00xWZtNXYdUxIOCYcCAh0FRS3k4BI44xxEKraFuXCzdlFmJi36uyy1UZZbjjkg6lKEh1JKiSnAAAJJMPo06OmW6xdtzK2B0lmGRjJiHL22jbCtK7KjbVUlK+ucp7oaeUxKIU2VboVwJWCRhQ6okg3ZapBxctF4/49ryoQTX7erGut2KpKF1FLk8CgyaS8FDokcRuZhWmpFjENN3WFBlZ021PqrbOp0zb67cYqTYpyJhL3ZjCW8lwt7u7hRz6E/mjhtEbnptmap0S6KuiZXJSDjinUy6AtwhTS0DAJAPFQ640otW6Ofzs1z3te8mD51bo9TNd97XvJjoqiBNnlISzFt3nHHTtX6ZY4yVzD/wBCj5SEqqswiaqk3MtA9G9MOOJ3hg4UskZ7+DHuNq3T6ma572veTALWugfxZrnva95MeVVJV4Z67vZ1jn7Dw/3Jkf5tNf8A6RIWrWpFB0yokrV7gZn3ZeamRLNiTZDit/dUriCocMJMR9sZofpWj3YlTlJySmPNSZV0b8s4hWDuYOCM4jV7cMrN1jTijM0qSnZ51usJWpEvKuOKCehcGSAOWSI55UPeQfWWglagRPHeW09pzWrOrdHlZO4kzE9T5iWaLkmgJC1tqSMnpDgZMJugABOerEbX51roz9jNc97XvJj7Fq3T6ma572veTHSqrrrGFkVjM/MxoNJto7T+1NNbft2pSlfXOU6Rbl3ixKIUgqSOO6SsZHsRNWkWqVt6nylRmbdZqTSKe6hp4TjCWySpJUMYUc8BFehte6APsZrnva95MNTsKyU/RqJdYq1On5EuzkuWxMSrjZUA2rJGRxiTU0VqpZespptcsFPSM5wgJABMebs+V+7X+SV8UfK5+V3T2y+X8kr4o58rkIObVumSVrQZK5cpUUn9go5g4/lIjG+dOrg19uV/UmyHZFiizjaJZtFTdUy+FsgoXlKUqAGeXH2ogKq2/X5Vb8xM0CrsMhxZ33JF1KfRHrKcQ42x1cNCkdEJKXn63TJV4T02S29NtoUAXTjgTmOk9YoG+vrIlY2na/SQ151LU08ezLb92ufJxrrp2bdQLctqo1+oTVAVKU6WXMvBqbWpZQgEnALYycDuw7Ju61B/Gai+72vKjktZa/QanpNdchT63TZybmKTMNsMS802446soOEpSkkqJ6gBkwpdVaSAZttPXiV1jjwhwdPNpjTy3rDoFBnZO4VTVPpzEs8WpNCkFaEBJ3T0gyMiFWVa1zj+LVc97nvJgFrXP6mq573PeTFtlaWDDSWt2TmJYjpLqVb2plJnKlbzVQbZk5gS7gnGQ2oqKQrgAo8MERq9o+yKzqBpo9btBck25xc2w8FTThQjdQrJ4gE59iI+2FabUadZFwt1GnzkktdVSpCZlhbRUOhQMgKAyIYGoz0lT5YzFQnJeUYBCS4+6lCcnkMkgRy7Bw7e75ToL3073nEkTssalS6kzLs5bgbZUHFbs44ThJycfS+4ImcbV+mIH7juX3Cj5SJYql2WsqnTKEXJRlKUysJSJ9rJO6cD0UVuota51JH+zVczj+jnvJiqsdozxPKTv+j4POT3fGl1za53TN6nWW7TmaHVghEuipPKZmAWUhpe8lKVAdsg44nhiNnppKPbMs/N1HUbdmGa+0mXkxRz2QoKZJUrfC9zAwsYxnriTdlqq0u39EaJTK5UpOmTzbkyXJadfSw6gKfWRvIWQoZBBGRxBBjgdt51m56ZaqLacFbXLTMyp5NO/ZJbCkIAKg3ndBIOMx4HZn4R8PT6T0qAvEHWdb57DTEfwK5vcKPlIPPY6Y4J7Dubhx/cKPlITGYt24JeXXMTNBqzDDY3luOyLqEpHdJKcAevGrc4IV6xh40dMV2lxGEq2zlft21ScuylTVCRIVqYcqMql+aWlwNPKLiAoBsgK3VDIBPHrMMDsv6eV/TeyJ+jXC5IuTL9SVMoMo6paNwtoSMkpHHKTG/03um2mdOraaeuGkNuIpEqlaFzrQKSGUgggq4GOvplSp1TYL9Nn5WcaSrcUuXeS4kK54ykkZ4iIbbnYbT0lVdSA7h1nsgjy1KoSFNluyajOy0mzvBPSPupbTk8hlRAzGvauu13FpQ3cdHWtRASlM80SSeAA7aJwDG5m6gggME9hBBBBCEEEEEIsfzQBAVaNrZSFAVN3mM/vJhctB20DWuzD0aRisy/HdH3UWEXvZVrXrKy8rdNFlqqzLOFxlD29hCiMEjBHVEY6naV6fWZp9Xbsti15GlVukyLs3ITrO9vy7yE5StOSRkHugxdTqAtfDxzMlspJffJsQRgcRFZ2r2Bqzd3huc8cqN0dcNWknhflVPsNeRHB1Sem6pUpmpT8wuYnJp1Tz7q8bzi1HKlHHWSSYo02maokkxN1wsAxHG2B+107uDJ/wCcf/A3DH5Sev8APFZVnah3taEi9I2zck7S5Z53pnG2AjCl4Cd47yTxwAPYjefRw1a9XdV9pryIVbo3dywM3XqFVQCJYxw+6/PGCQB6L88Vz/Rw1a9XdW9pryIDrfq0f4+Vb2mvIhfYX9RN9qX0nv2tWwvaCuZSkJV20vxKc/wduIs6NsDi0j8UQ8GiFhWhqRphSL0vqgyleuGopdM5UJoHpHtx1baM7pA4ISlPAcgIi/bOsCz7LkLXdtWgSlKXNvzKZgsb30wJQgpByTyJMU1ahcirzHL6RFlRwX8pF2zk2ga6WcpKED6pp4hI+4XFjyVDdGSOUVY0KrVCh1eWq1Jm3JOelV9Iw+3jebVgjIyCORMdsrW/Vk8r8q3tNeRGdRpmtYEGe0XBBgyxgkd0QkG3alKtYqeVJSfqIzzAP769HDJ1v1ax9nlW9pryI5S8LpuG76m3U7lq0xVJxtkMoee3chAJIT2oAxlRPsx5RpmqfcTPbr1dcCTDsLIQnWabKUJSfMV/ikY/fWYca/wRYlf5n6mTPX/dKhOdhf055of5K/4xmHWriGnqRNS77aXWnmi0tCuSgvtSD7cT6s/q5jtN7OJLsu6ENX+y3dV0NLatxpW4wwjtFzy08FdtzS2DwJHEnIBGCYdW3Lfolu05unUGkyVMlEABLUqyltPs45nvmP1oNIp1Co8pR6TKNSchJtJZYYaGEoQOQEe6FXXta2T0ja6gg5TGB3/bgx6/txmMQmMh7ftxgjvn24j/AFK1ZteySqUfeXUar9rIypBWCeW+rkj2ePcBjh2ZnWvUJBeSWbIoqxvBSsoeKO7x7c8OvtBFlWisdd7kKvqft5mS2atFbao3H0H39JNVUq1LpTfS1OpSkkjnvTL6Wx/+REcvM6s6cy6yhy7qeojn0SlOfBBiKGNOtMETyhWLnrd5VUH6Y3TkrfJPcJaCiPZWI6SRs+020jzL0SqkwnqXPvMtk+w48T+aKeyaZPEWPyCj/wBjEdpvbwgD6n+061GsOmq1YF1sA/2mXQPzpjb0m/LLqywin3TSX1nkjstKVH2FEGOFctWl7p6XQpkp/uZyUKvhiNBWLH0vmEqNXsS7LYx6J9DLjjSfXLanUgeuIOzaVuQ3fVT/AADDj6gdcf8AsP7yfEEKAUlRKTxBB4GPsezC9UWwa1IsKntI9UEzrTfbGRefBA7ygMpB7ykD142lL1lrts1Jqjao2zMU1xXaoqEs3ltff3QSFDvoJ9aFN/x5OeC273dG+h+0YutA9qu339R9RJygjw0OrU2tU5qo0qdYnZR0ZQ8ysKSe93j3jxEe6OeQQcGWAgjInypIPd9uIk1o0Hs2/wCQmJqXkZWj3Buks1CXZCQtXUHkjgtJ7voh1HqiXYwRGkdkOVM8ZQwwZVjc9vVC2rinqBWpBMtUJF4tPt7oIyORB60kEEHrBEdDoe2hGs1mHo0jFcleISP5QQ+t5aZWFdNxM1S4rWp9RnHWehLzqVb5COKRwIzjJjz0fRjS+k1aVqtOsymy07JvJel3kb+82tJyFDtuYMX9tUrgjnJBpSGyDynfD1z7cfQHr+3BGY50thEI7bIB0MmQQD9UZTgRn98ibo094WzQbtoyqPcdMYqUgpxLhYdzulSTlJ4Eco3WwRw3pMuu5SJV5KMpM8xhpGemR9oPuhFrKRgcST7MRwjQvSRCkrTYtKCkkEHC+BH/AFRI8O1N624xFU1GvOZX/tiJQraBr4UhJ+lSnEgH+DojvvmfyEoue7d1ITmSls7ox++ORwW2D/xBXAf7qU/V0R3+wAQbmu38ClvGORZZ/wBb5CTJ7f5mMBtHZ+gXeWCfrU7194RXIRxMWN7RxxoXeJ/yp3/tFcbh4KUOoGM6HwGe6vxCHRIxxaR+KIdTYLShGlNX3QlP1cc4AY/eWo6SwdFdK6lYdvz87ZVMemZmlyzzzigvK1qaSpSj23MkkxDG0fV6po9e8lbemU87a9ImqcmdflJIDcW+pxaC4d8KOSlCBz+1EePaNR+mvWepWae+ZKu3GEr0TSFBKvqvLcCM/dwldptti66MQ2gfVGW+1H8siN3dmpN93XSvMq47on6nJdIl3oXtzd305weCQeGTGmtHjddG8Iy3jkRRTUak2mKtcO+RLSU8vZjMYTy9mMxxZ04AQQQQQhBBBBCEaHUG3U3bZNZtpU2ZNNTk3JYvhvfLe8Mb27kZx3Mx+F/X5aliSkrN3XVk01macLTKlMuOb6gN4jtEnHDuxztC1x0trlZk6PS7ramZ6deSxLtCVfSVrVyGSgAezG1V/EBMll6EyGzsdy/9YL3vSn5WMec7Y/rBe96R8rDV4BiNavrvpRSarN0qoXa0xOSb62H2jKPnccQSFDIRg4IPKHrqL38J/iKNNQ6yHvOdsf1gve9I+Vg852x/WC971D5WJW88Po56s2vcUx8nB54fRz1Zs+4pj5ONcXU+/wCkzw6fwyKfOdsf1gve9SflYBseMDj9EF73pHykSt54fRz1Zte4pj5OMHaH0c5fPm17imPk4OLqff8AT/UOHR+GRA/rI/oO59Cdi32rgRQgEioLmzLl7pfp37WEq3cdJu+iOcZiMNetZntVpOjsPW83SPM1x1YKJsvdJvpSMcUpxjd7/OOo1e07vDVPUOp35YVGVWbcqnRKk51L7bQd3G0tr7VxSVDC0KHEDlEUX9p3ediIk3Lsoi6aidUtMuS+25vlIBV6BRxjI5xVUteQ37vv5yexrMEftnl04tsXfflGthU4ZJNTmQwZgN75byknO7kZ5d0QySdj2X3RnUF73qT8rC+6LVmm27qvbVbrEyJWnyc8HZh4pUrcTuqGcJBJ5jkIdZO0Po7u5N5NDHE/sKY+TjOpe1WGz+01QtZXvxB7jkPMi4KlSul6bsKcelg5u7u/0a1I3sdWcZxHgyYmK5NEtULguGpV6kWq5NU6pTj05KPibYSHGXXFLQrClgjKVA4IB48Y1/ne9YR/E133bL/KRQLU82ETw29JqtENRHNMrvduJukpqinJJyV6FT5aA3lIVvbwSfuOWOuJwpu1hNVmpyNJcsZlkTc4wz0gqZO7vOJGcdHxxmIFvjS2/rJpDdXui3nKdIuPpl0uqmGl5cUCQnCFE8kn2o0dljN50HwpK+ORGXrqt73WbV3Tu9JaODGcxgf94wTHEnSmFrShJUsgADJJOMRCF36jV+9rgcsvS5JUE8JysA4Q2nOCUK+1T/b5n7UdcfWrFyVW97p+hdZju6DkVidSe1bQPRIJH2oz23dJCe7G2tygtSbC7FsNxchTpNe7XK4jHTLdx2zLSuReI9Erk2CAOPLrUULQossGWPMA9APU/Yec511zXMUQ93oSOpPoPuZqrStWg2dUVSFu00XfeaDmbnZhW7LyKjxytZyGz17o3nFd6O4asZVWUJm9qq9XnCd4SSQWZBs9wMg9v67hV7EdLb9HptCpbVNpUo3KyrfEITxJJ5qUTxUo8yo5J642IETXax3bcDz9fP8A18B/MfVpVVcEcvTy/wB/EzzyMpKyMsiWkpZmWYRwQ0y2EIT6wHCP39aPrEER9ZV0nzBH1BBCc7cdmW7XXhNTlPQ3PJ4tz0sosTLZ7odRhXsEkd6OZr1Mr9LpzsjW5JN922sfTEOMJ80GE93dGEv47qd1fczEj4jBGYcmodcA8wPzl5j5RL0q3Mcj+dfWLmi3KrZgVfekFVVVredJVOUtZUspCfRAp9ESnkeAcT3xEmULV60ahYE9d0xN9htU1oLn5ZZCnWlHglKQPR76sJRj0RIHPhGwuW3Z2RqDtz2gGmasrtpyTWrcYqaR9qv7l3HoXeY5KyOULXxQKbUZaS1k05l5aZRKzKZqo01xtK0NutnKllAyApJ4qx3lp7sdIlNYoDHveR+zfYyEB9K2VHLzH3H3En6xKnXKxbUtU7hoqaJOzOXOwOm6VcugntEuKwPpm7gqAGATjjjMb2Od0+umnXja8rXKcSlLo3XWScqZcHokK747vWCD1x0OY5LoyMVYYInSVg4DL0MiraL1Oc0upVFqzVGRVTNTq2OjVMlnd+lFWchJzyiHvPhzfVYDHvqfko7/AGxbJui+LZt+QtelLqMwxUVuuIS6hG6noVDOVkDnC2ed61gHKzXT/wCtl/lIsoSkpl8Z+Mmue0N3ZKh2wpzBPzgMZH+an5KGcsOuquay6LcK5YSqqlItTRZC98N76QrdzgZxnngQh3netYT/ABNd92y/ykM7Y2sGnFmWZRrSuS5ESFao0i1IVCVMs8ssvtICVo3koKThQIyCR348vqrwOEMn3c57TY+f1JN8cLrlfrmm9hO3M1S01NTcyyx0Cn+iB31YzvYPL1o0fniNHfVm17imPk44XXG87Z1jsRyytOKomu196ZZmW5NLS2SptpWVq3nQlPAHlnPchFdTbxuHKNewbTtPOc1LbX846+22bBYG+tKc+aiuGSB/JQ2kV7jQDV2XWh9y0HUttrStZ7Nl+CQQSfR9wQ2KNonR0gf7ZN+4pj5OHaipOXCGfhzi6bG58QzltX9m5rUHUGoXYq8HacZxLSexxTw6EbjaUei3xnO7nlHGTdN86k6irSr3z2quIGWU26nsMMdD2+8CN/ezv4xwxiJe88Po56s2vcUx8nEB7Y2o1mX3TLaatOtoqS5KYmFzASw43uBSEhJ7dIzkg8o1TxWIRwdvwnlnDALKec3Y19f1dKdMnrXao6LlPmeqeTOl4y++D24QUJ3sY5ZHrx6VbHbJz/vBewR/RI+VhfdG6tTaFqrbNaq8yJWQkqgh6YeKSrcQAcnABJ9gQ7SNofR0jHz5Ne4pj5ON3B6iBUOX1mKytgzZJDtiliiW1S6MHi/2BJsyvSlO7v8ARoCd7GTjOM4hONvL02qT4Db8c7DCnaH0dSON5te4pj5OIO1+oFV1xu6TunS6UNw0eUkEyD8yhaWAh9K1rKN10pUe1cQcgY484VpgyWbnGIy4hkwvORFobp+nUy+DbS6qqljsN2Z7ISwHfQFI3d3I573PPVE/0jZGakKtJTwv51zsaZbf3PMoDe3FhWM9JwziNfsq6Uag2ZqqavctuOSEh5mvs9MZlpY31KbIGEqJ47p6obMCNanUMGwjcpmmkFcsOcyOEEEEQyuGYIxBBCZgggghFl2/lBNoWvlQH1Td5nH7yYXHQZSTrVZn0xP15l/th91FkM5Jyk4lKZqVYmAk5SHWwrB72RH4NUmlNOJcapsm24k5SpLCAQe6CBFVepCV7MSd6Nz7sz2g8BFZer+fosXfk/8AO5zxyoszHCKzdX+Oq93+G5zxyoZofEZjV9BOTLiUnClpSe+cRneSeS0n1jmHE2EZCQnNPa8qbkZZ9SaxgF1lKyB0DfWRG9206fT5PRRxyWkJVlfmnKjebZSk4Kj1gRSdVizh4ieBlN+Yj5Jj56VvmXUfjCPZSceaslkZHZLXDu9umLQTRKMc5pFP9zI+KPbtRwccs5maauJnnI52SFb+z3a55jcmOI4/whyIx+aBbqaTZ2SE/smb58PtG4iHalmJqQ14uSVkpmYlJdsy/RssOqbQn9jtk4SkgDjxiSNhNXmtWbsbqhM+lqXlS2Jo9NuEqdzjezjPDlE/D4Z4+ffj4x+/f+l+corinG/5RH4wjDjqAyvDiPQn7YdyLT/MSjf0TIe5kfFGPMWj5H1JkPcyPig7cP6Z52T3zX6b4Vp5bZx/ymV6v7lEdCAD1Yism/Z+fZvu4W2qjOttoqs0lCETK0pSA8sAAA4AHchuNheYmJnSWpOTEw8+sVt4BTrhWcdE1wyTCbtNsXfmNqv3ttxMbdyf9zcjjqrjHi3YTiyzi8qD4TlfHIhytus50akfDjHi3YTWzh/tjQvCkr45EVaT2P1iNR7SWjjl7MR/rveqrLsh1+TX9VZ1XY0ikDJCyOK8de6OPrlI647/ADj24gqY3NQdo4tOqDlFtJveWD6AvJOTnq/bMew1E+hqV7C7+FRk/YfMxursZUCp1bkP8/IT9LEtuesy2JG2qe4UXnc+Zifmz2ypCXHFbh76ArdTn0TiyeqJit+kyNDo8tSqaz0UrLo3UJzknrKlHrUTkkniSSY5vTdrzVcqN7TCD0tZc3ZPeHFuRbJDIHc3u2cP347kdmeAjzWXM7kN18/j/roP9w01SqoI+Xw/31MDw4x55+o0+nt9JPzstKI+6fdS2PbURHANz1cv+5K3TZCrzFCtuizhp0y7J4TOz8ylCVOBLhB6FpO+lOUjfUd7BSAM8rp9pnZtQ1fvK4HKMxUpSmql6PKeaC1TmHktpemHMvFR3suNo3urdVjmYklUk9y/bGaVuu3lbjZ7iqowP/2jbUesUmsy5maRU5KoMA4LkrMIdSD3MpJEDVJpTTSWWqbJttpGEoSwgAesMRxGqNsWfTraqd1OIZtuoU+WW+3WqegMTLKgO14pA6UE4HRqCgrOMHMEJIsEaqzpqpztpUecrUuJapvyLDk6yE7obeU2krTjqwokYjawQhHyTxj85uYYlZZ2amnm2GGUFxxxxQSlCQMlRJ4AAcSTES31cztyW8qe6CdbtN9xEtJyzJLM5cr7hw2w3nCmpZR5r4FaQpXatglZCeC+7gqmqF3S2nNnTSpe3FJU7cdYYc3VuSoUUFhhQ6nFBTfSDnurCchCo6uuUaTsN5m5KDIty1GaZblKzT2G8N9ioG6h9KR9s0OB7reR9qI2ultpG06CpE4qXeq88sTFReYb3Gy5uhKWmk/astISlttPUlA6yY6t9tDzK2nUJcQtJSpKhkKB5g96GV2bGz5efwmLE3jHnIBl3UaQ6vstsOAWfdBBbIVlthZIwQe4kqH/AELH3MMAIg27LWVWNO7ksJ1KnJ62HBOUdauKlyigpTSQevCekZ/6Ex3WhVym6NNqbOvOFybl09iTKjzK28DePfKd1Xsx0NavFrF3Ujkffyyp+YkOkbhuavI8x7vUfIzsJr91ynAkBaur+yY/fPePtQt23vMzMtZltGWmX2CqqOAlpxSCR0Ku4RC46Iz9Qc1is1tyozy0KrUqFJVMrII6QcCCYlr0u9N+ZU9+19uJZABxitLW1xtOsV5DpED6tzfDeH8qYsuz1CPA7R6U46p12mSS1rOVKVLoJJPWTjjGKLuEScZnt1XEAGZVf0jecl1H4wiadi91B14kUhaVfU+b5Kz9oIeXzEo39EyHuZHxR+ktS6bLPB6Xp8oy4AQFtsJSoA98DMPfWBlK4ik021gcz7qYzTZrP8iv4JiqvpGgAOlRy+6EWu8MYIyI13mHRic+ZFP9zI+KE0X8LPLOYy6niY5yrQHIyFAjugxhSh9sQB3zEtbXLLEvr5XmJdptltLUrhDaQlI/Y6OoR3mwXKys1cl1tzUqxMJTJSxSHWwvH0xzlkR0zbtq34kIry+yLR0jeeDiPxhH10rYH7aj8YRab5iUb+iZD3Mj4ox5iUfI+pMh7mR8USduH9Mo7IfWVag7wznIh1dgz0q6wO5W3PEtQpGpIQ3qLcyGkpShNYmwEpGAB0y+AENvsF8dK6uf87c8S1DdXzqzMacYsjDYEZggjlToQgggghMQQezBBCZgggghCOX1XrU9bmmtxV6mFoTtPpz0wwXUbyd9KcjI6xHURzWp1Bm7o09r1uyLzDM1UpB2WacezuJUtOAVYBOPWEaXG4ZnjZwcRNVbUuqiQfplB4f5cfLia6Bs/wCn970Kn3pWkVY1SvSzdSnSxPFtsvPJDi91ODup3lHA6hEXq2Rb7UD/ALR2zx/tP+RHeUvaPtSw6fLWNUqHXJmdt5pNLmXpdLRaccYAbUpG8sHdJSSMgHHVF9mD7Dr7pGmR7WcrqvXqjs5V2VtXTZTLdOqkt5ozIqSDNL6beLXBWU4TuoTw7uY8+mt917Xy6W9PtQDKLorrC50iQZMu70jOCjt948O2ORiPdeNtzu0/VWrus16Xo0nSGfMx5qr5Di3Ml3eT0QUN3CwOJByDHTbP2z9denmpLNy1es0SalW5R5gtypd3yVgYPbJAxw7seFkVO94/5zPQHL8vDN3M7MmmFPlnZ5hut9LLJLze9USRvIG8MjHdEQUjal1VOCXaDxAP1uPlw8tTllTVNmZdshK3WVoBPLJSR/3hM2tkW/AlKVXJbPagD0T/AJEYosRs8U/WauRhjhiSNYOldqaz2hIalXoieVXqwlRmzJzJYZy2tTSd1HHHatpzx4nJ64lHSnSS0tNZmoTNtJnwuoIbQ/2TNF0YQVEYyBj0RiI7b1doWhlDldLLkp1SqNVoiSmYmaelBYc6VReTu76kq4JcAOQOIMSfovrJQdUZyqStGplTk1U5tpbhmw2AoLKgN3dUfuTzjFotwT+37TVZTl/VN1rVcVRtTSy4bipBZE9ISanmC6jfRvAgcRkZHGFCO1LqqEKPS0HIBP1uPlw4ertszl5abV22Ke/Ly81UZQsNOP53EkkHKsAnHDqEKq7si34UKSm5bayoEc3/ACI3pjSFPExPLxZkbJK9G2d9Orno8lc1Ubq5n6uwifmi1PlCOleSHF7qccBvKOB1RHWqd01jZ3uJqydOFy6KRNyyam6Kk0Zl3plqUhWFZThO60nhjnnuw11pU16kWrSaTMrQ49JSLEs4pGd1SkNpSSM8cZEJrt3enDT/AAGz416DTsbbNrHIhaoRMryM4bUvWm+NQ6A1Q7jcpipNqZTMp7GlOjVvpCgOO8eGFHhHJ2Sc3nQc/wBKSvjkRttJtPatqTdC7fo07IykyiVXNFc2VBG6lSQR2oJz2wiYqPssXzR61TqrMXBbi2ZScYfWlCnt4hLqSQMoxnhFjPVV3eklCvYc9Y31enkUuiT1Tc9BKS7j6s9xCSr/ALQvWkrM3L6K1+sBZFVuuqpkGnPtsurDRI9YuOq9iJd1zmjK6SXI6k4KpQt/jqSj/wDaONsWSSmydJ6WAAl6eXPrHd3GX3R+dSYXpO5pi3qw+igtNanvXhfQf3OJMUhKsSUkxJyyA2xLtpaaSOSUpGAPaEfuIwBgAR9HlHKznnOiOU4at2rXpS/pO6LPqMhJszjiG7ikJttRanGk4CXmyn0EwlOU73JQ3QrggR+GgSuydOGKypGHK1PTtUUSMbwfmXFoP4hQPWAjw626q2jaNl3EybopCbgZkXkS1PTOIMyX1IIbHRg747ZSTy5RxFuam1OWtii2nYtk3OJGn09iUFfqVAm1S+G0JRvNsNp6R0nGe2LY7pghJtuu4qPa9LNSrU6iWZKw22MFbjzh9C22hIKnFnqSkEmOSpdCq18VaTuO9JJynUySeTMUi33FAqStPFEzN4JSp0c0tAlLfMlS+KeRo186X21cbc7d9erj92LaA7MrlHmmVsoWQndab6LclmyogcAN7IypR4xMVBrFJr1MbqdDqUpUZJzO4/LOpcQSOYyOsdY5iCE2HKNZc1epVuUpdSq82mXl0qCE9qVLcWrgltCRlS1qPAJSCSeQjVXheUrQ5tijyMm9Wbim0FcpS5UgLUnOOkcUe1ZaB5uK4dSQpWEny2zaEymqt3Rd841VrhSlQY3EkStNSr0Tcsg8RkcFOq7df9lOEghNcaZPXc2a3fjKaTbsv+yGKE+4nBSjtg9PKB3VEY3gyCUIxlRWoDd/OxGH7yuROotTZcbp7SFs2zKOpIKGFcFzqknk48MBIPFLWBwK1CPNdswm/blmbUQ+hu0aK4lVyzJVuomngApNPCjw3QN1b39kob+2Vjcz2rGm8i4Jf576VNPg46CnuGcd/EYC1fmghO34GAxFd0a30G36Z5qTNsXiuRK0oQ6ukmV6VSuQbTMKbU4o9SUpJ70SNb9SFYoknVBIz0gJplLolp1non2sjO6tGTuqHWIITnblSKbqJbdXACW59L1JmSeRykvNe0ptY/6zEfaBk2/qhfVlDKWGpjsuWSepO9jh/wBK2/ajvtXstW1JVFPo5CsSEwk/+oQk/wD4rIjhG0GQ2unNzgKhSeIHXhsfJR1dN39O6/8AifqpB/sZzrhsuVveP5GPtOV2/RmyrY8KueIVCl25WZ237gp9cpxaE5T5hEywXE7yd9ByMjrGeqG12/fsKtnwq54hUKbaNDmLluml2/JutMzFSm25Vpx3O4lS1YBVjJx60GlxwecNR7TlJbG1JqqBku0E/wDtx8uHM01rE5X9PberdQ6PsufprEy/0ad1O+tAJwOoZPKFLXsjX7nCbktn8Z/yI76jbQ9r6eU2VsGrUStTVQtxlNLmn5ZLRZccZAQpSN5YVukgkZAOOqE3IlgApHOOqZkObDPVtVawXnpzd9IpltLpqZabp6ph3smV6U74cKeB3hgYEQ8ral1VzwdoPvcfLjubzoE3tP1Bm6LNfYo0rRmjTn2qtkOLWT0u8not4buFAcSDmNB50a/Cfsjtn8Z/5ON1ilVCvjMy5tZsr0mqk9qHVNyaZbW7Qt1biUnFPPIkD7uHpJhKlbJ19yeJtVxW0UMHpVAKfyQnicdpz4RI6Nrqxzgm27k4j7lj5SF3otmOCPjN1OUzxDIM2wR/4g7gP91Kfq6I5bSvUm5tN52fnLbVJJcnm0Nvdky/SjCCSMcRjioxNNyaVV3XyuTGqds1Gm0ylVYJbZlqkViYQWUhlW90aVJ4qQSME8CI1qtke/SeFyWzj75/yIoW2oIFcxDV2Fiyie/SfaI1HubU23aBUnKOZKfn0MPhqRKV7hBzg75weEOGDvAQqGl+zLedqaiUG5J6vW+/LU2dRMOtsqe31JAPBOUAZ49ZhsE4AHdiHUmssNkroDhe/IXrGzPpnVKxO1SbbrJmJ2YcmHd2oEJ31qKlYGOAyTwju9LNPrf05okxR7cTNiVmJkzK+yXy6rfKUpOCQOGEjhEWVzapsyk12oUiYt64VuyM07LOLQlndUptZSSMrzjIjxna5sYfxcuT8Vj5SNGvUMuDnE8D1Kcid7tN3xXdP9N0V63lSqZ01BmXPZDPSI3FBWeGRx4CFwoG05qfO1ynyb7lD6KYm2Wl7sgQd1TiUnHb88GPZtDa92zqTp+m3aTSKxJzInmZnpJpLYRuoCsjtVk549yIJtUf7VUc/wCYy3jUxTRQBX315ye247+6eUtJEZjCeXsxkxzJfCCMQQQmYIIIITXVyvUShNNO1usU+mNuqKW1zkyhkLIGcAqIycR4JO9bMnptmUkrtoEzMvKCGmWqi0tbijyCUhWSe8IgT5oAAbStbIB+qTvMf3JhcdCClOtdmYSn68y/V/aiyvSh695Mme8q+3EsnBiszWDhqxd3huc8cqLM0lO6OUVmau8dWLv8NznjlRrQeIzOr6CMdsQ3PbdEsKuS9auCk0x5yrb6G5ucbZUpPQtjICiCRkEZhi6Pd1qVedEjSbmotQmikqDMrPNurIHM7qVE4EVelAzkpB9cRNWxUhP0dZZYAGKZNdXeRDNRpgd1mZim88kxHyWtLaFOLUEpSMqJOAAOuOYGoFhL4pve2j/7oz5UbmukKos8nI4yznwDFV7SAlCRuDO6OqJtPQLQcnpH3XGvGBJs2kLeuC6NZq7XLaoVTrdKmugMvPU+UXMS7u6yhKt1xAKVYUCDg8CCI7nY2acsSr3M7e7arYbnGJZMqqrjsMPlKnCoILm7vEBQzjlkd2Jj2SsDZ8tcZ+0mOGf8Q5EYfNAwlVLs3ICsTE33/tG4fxDYeAenTPwitmwcX85xgBqDYXq3tr30Z8qMK1CsEDeN72176M+VFZBSn7hPtRhxtJaWNwehP2vej3sC+sz2s+ktbl3mZmXbmJd1t1lxIW2tCgpK0kZBBHMEdcJHt3AnWKn+BGfGvQ3+m+Bp5bYGPrTK+JRChbdhB1gp/X9RGfGuwnSDFuI3UH9OflsM4+jPMeBZjxjUOvVx+wV/fI+EISXYZBGtUx4FmPGNQ7lSGZJX3yfhCPNb7We6bwTidoVCl6OXCE8w02r2A8gmNDZC0qpOkTuRudjvtZ/tdiL4f/iY7vU+nGraeXBT0jK3qe8EDuqCSR+cCIj06qqX9GbMrCSB5g3A20+r7ltbimiT3t19J9iK9MN2lwP6j/KkCTX8tRk+n9mBk/R9R8J5Y7nCPNWKlI0elTVUqc2zKSUo0p5991W6htCRkqJ7gEcqdGRrqvKUl6/LPpKpaQlm3Z52u1eaLaEfsaRQFpLi+Ha9OuX4qOO1jaM1e4b+SE227MUC2ljjWHGsTc8k9cq2sfS0Efvyxk80JxhccbZ8g1qpq7XLouOlTUpS6JKSkhIUuZOA/wBIOy+kmW/usKZUGjwT2u8CoYTI+oOoln2JLoXcNXZZmXiEy0i0C7NzKicJS2ynKlEngOGO/BCc3dtDoFttW1b9NbakW56uMzs9MOOkuOolEqmlvPurO8s5aQCpZPohEKsa4MuaqVqVtUooVNumotNouOfaCJNliXaUhc22lZCXHXFJcSCrhhtvIUcpGwu+k3LrjdtQnLvmHdPrStCXC35VW67NPJfQl5aZjjuI+lttKU2QrdCgCCScbOyrGolu33YlwXQkomqk1Uplp6tOIU4xhLIk5MEgIQpDSnF7iQkBW/ujCYISQrKn6dTZN1Gntq1u4npxaXZyuVBZlkTq+XSOTDwC3evHRtqSBwSAOEa/UOd1LmJym2xIXTT6XX6ypXQy1JkukElKoKemmnnnskpSCEpCUIKlrQkdZG+vnWzTu02Hg7XG6tPNEJMhSB2ZMbylBKUkIyEEqIA3ykZIHMxyNlWNqlXqjVbkuqtM2e9W3AZlql4fqKZZOQzKh9YKJdCATno0qUpalqKgTgEJ7Z+19FdOJSUp1xOJqc4ta3WJOpvu1ObmXFqKlLRK9tvKUsqJKW+ZMbiVmdQLglUStoW/J2BRiMCdqkshc6U91qTQdxvvF1WePFEdbZdj2vaLbpodLQ1MvnMzOPLU9NTB7rjyyVr9k4HViOkghOMtDTa3qBUxXJgzlduEpKVVirvdkTWDzCCe1aT/AGW0pEdnBAYITjdZRvafzTQ9E7Nybae+TNNYjhamQ7tdUwJPFmknf/Ju+UI7rUlPZk5a9FQcqm62y8tP93LpU+o+2hA9mI+sk+be1JddUTxapcn2MD1b2G0Y9tK46uk7tLE/0sfrgfac7U961R71/jJmq24qHWq5aNuMUWkT9Tdbqa1LblJdbqkp6FQyQkHAhetHbKvSS1atKbm7QuCWl2axLLdedpzyENpDgypRKcADumLA5k/sqU447dXX/ZMfuDxwT+eI69SUTZiVPQGbdmZHKK09asDWG8u75tzfjTFlkVpa1jOsN5Y/pub8aYZofEYvV+ERhNh+5LeolmXCzWq/SqY45VErbRNzjbKlJ6FIyAojIzwzDH0i7rTq84mSpNzUWfmlJKksy08064QOZ3UqJwIq9wDzSD64iZdjBKU69SBCQPqfN9X9gQ2/TA5fMxTeeSYj3VVCl0yaSkFSlMrAAHEndMVpJ09v5ISDZFy5x/Rb3kxZskg9YgVnvxJReac4HWUW0izGTIR2aa5Q7U0bo9Cuis06hVWXXMF6RqMyiWfbCnlqSVNrIUMpIIyOIIMSzQblt2uuOtUSvUuprZAU6mTm0PFAPAE7pOM4MIntf4O0FcOQD9Ller/DoiQtgBCU3JdqgAMyUr4xyHW0A1m3PXn9Yuu0huHiNxUJyTpsk7PVCaYlJVlO+68+4EIbT3VKPADvmNCNQLDPH59ra99GfKjRbSACtCrxBx9a3f8AtFcbyAELCUDkeqMafTC1SSZq681nAEkG/wCy7wn74r9Qp1p16bkpqpzL8vMMU91xt5tbqlJWlQThSSCCCOBBjjqzRqvRZhMtWaXPU19aOkS1Ny6mllOSN4BQBxkHj3oso0sI+hjaozx8xZPr/uEQpW3gSdXKVxJHmG3452KqdSXfZiItp2ruzF9I4Zja2mc3TR8/0jLeNRGswSMYMbG1AU3VRzj/AJjLeNRFh6SYdZaWnl7MZjA5eyYzHz07EIIxBHsJmCCCCEWT5oAcWla3hJ3xJhRaXPTlLqUvUqdMuys5LOB1h9o4W2sclA9Riw3XfSmT1VpVMkJuszNLEhMKfStllLhWVI3cHePCIlGx9RvVzVPcLXxx0dNqK0rCsZHdS7PkRfDrBqmQf9v7gHD+c/8A+Q5On+l+n1wWNQa/XLPo9RqtSpsvNzs3MS4U5MPONpUtxZ61KUSSe6Yjrzn1F9XFU9xNfHGgntpCt2BNO2JJ2xTZ5i3VmlNTLs04hb6WPpYWpIBAJCckA4GYLCLhin/EEBr9pGA+gzpX6gLf9yJiM9pO2aDpnpsq5tPqRJ2zWkzrEuJ6nNBp4NrUd9G93DgZ9aO52ctT57VO2qlVZ+ky1NXJzvYyUMPKcCh0aV5JUB91HPbb3pIOD/NJX4SomQuLQrGNbbwyyxVZLVrU6YnpZh6+6840482hxCpngpJUAQeHIgmHd+gzpVnPzgW/w/wgiueVeMtNMzASFFpxLgB691QOPzQyo2vbgP8AEule7nfJizUVO2OHy/iTU2KM75y+u143TYeq1ZtOy7gqFv0GnlkSlPkXOjYZCmkLVupxwypSlHvkx2Oys47qxUrgltS1m7WaazLuSSKph4S6lqWFlHc3glOfWEbGn6OyevEi1qtUa9NUObrg3nJGWYQ8210R6EYUrBOQ2Dx6yY8dbkl7KqmZ+iu/PQq5MsOpnR2OGAx2wKdzOc9IefcEYLKycNfF9/PnNhWDbz4ZOw0Y0q9QFv8AuRMH0GdKh/EC3+5+5ExDumO05XLs1CodszFqU2VZqU0GFvNzbilIBSTkApweUNATkA+tElgtrOGP8yhNjjIErvurVHUSlXRV6VS7zrUnISU/MS0rLsv7qGWkOKShCRjgAkAAd6J72YaDR9UrCnLh1Fp8vdVXYqbko1OVNAddQylttSWwfuQpajjuqMKnqD9ntx+Fpvx64kTRPXaraYWtMUCRt6RqLT84ubLr8ytCgVJSndwARjtPzx0bqy1eEHOR1uA/ePKOpa2ndkWvUjU7dtalUudU0Wi/LMBCygkEpz3CQPajoamQJJX3yfhCFE899cQ/iXSfdrvkx6KTtWXBWaxIUp2z6U03NzjLKlpnHCUhTiRkDd78QnS3HmR/MqF9fQRuXQFJKVDKTwI7o7kLxpXSEylf1C0in3C01NBb0ipXUMYSod8JU0r/AKTDEgcTmIT2gpGbti5qFqjSGipcg6mXn0J4b7ZJCc94hSkE/wBpMP8A+PbJanPi6fEcx/iJ1q4As/p6/A8jJOsKsOVu05GemU7k6lJYnWzzbmGyUOpP/Uk+wREeah3Tb87cSlXXUES9p0ObS03J7hccrdUThQbQ0nKnUMZSd0AhTp48GuO5pVXladc8vWKfMJVbl4hDjD2O1l5/cwnI6g6kAY+7bxzVHB2jsw02SqL85dV61q40PKWVS6EiUbWla1LW2pQUpzo1KUolCVpBJycxLem18gcj+Y+XSPpfcuD1H5n5zhrQvTU2+qnc9N04ll09NSr81MzU2psJVKpIS0gTEwQpDZCG04QyHHDj0SOZmPR7Qu3LGqC7lqb71x3dMds9Vp0lRbJ5hlKiooHVvElR7vHEdjpdbDVoW/NUSXkpaTlEVOcflWpdIS2ll15TiAEjlhKgnH9mOqxiEx0hKxaVVbnqFRkKlS6lJSDtxzVWrhnZZTQmVId3JOURvD6Y2G2WXFqGU4SlOTvKxMFYpdLrEgqQrFOk6jKKIKmJphLraiOspUCI9sYIyMQQkV0ahUqv6mOy9OpUlI2xZr6Q1LSrCG2pmrKQFFwpSAD0Da0hOft3VHmgRJU9UpGQDaZuYQ0p07rKM5W6e4hI4qPeAMcZLWJWqZVKmqg3pM0ymVOfdqD8uKey68h10gudG6vOATxAUlWM4BxjHRW9atIor65xhD01UXU7r0/OOl+ZcHcK1cQn+ynCR1CCE3iTlIOCM8eMZgHKCCEI+TGTGjvau+YFDVMss9kz760y0hLA8ZiYXwQj1s8SepIJ6o0qlyFHWeMwUZM5ipVmWTeVduWaUDTbSpq5dKieCplwBx0DvhCWk+usiNDsu0uY+diq3XPJPZddn1ulRHNCSePrFanPzRy2q7U41T6Bo9RZnsus1aYE3WJofbrWorUtXeKt5eOpKEiJ7t2lytDoUlR5JG7LSbCGWx3QkYye+efsx07yKtNtH7v/AOR5/M85z6QbL9x/b/c/4HKQbtqXRcVrWrbs1blanaU+7UltuOSrm4pSehUcHvZiB9ItUdR6pqralOn73rczKTNXl2n2XJjKHEKWAUkY4giGu170wldUaZSKVN1eYpiZWbW+HGWUuFR6MpwQo8I4Czdlqk23d1HuFm8KlMuUycam0srlG0pcKFBW6SDkA4iem2patrdfhH2JYXyOkYodyOIqmk+m1SqUzUZ+yaHMzc06p595yVBU4tRyVE9ZJjtgcQqt97Ulft2965QGbSpb7VNn3pVDq5txKlhCykKICcAnET1I7nCR1jIo70mz6DOlXqAt/wByJiNto+1be0300euiwaPJ21W2pthhE/Tmg08lta8LSFDqI4GOCG19cecfOXSfdzvkx6qbqVPbRU+3phVqXLUCWmkmcM7KOqecSWMKCd1YAwYoWq1SGfoOvOJNlbDC9ZDTGsGqJmmEG/q+QXUAgzPMFQ70WPJPAQrr+yNRpZtU2m9qmosDpQkyTWDu8cc+9HPN7Xlx7uTZdIH/AK53yY1covxwh0+U8rY1e084ytx6ZWBcNXeq9ctGj1GffCQ7MTEuFLXugJGT3gAPYiBtqmVY0mp1vzOmrSLTeqT7zc6ulpDKn0oQkoCscwCpRHrmJ00QvSZ1B03p91TkizIvTa3kqYacK0p3HVIGCQDx3cxqdd9JJPVaUpMvN1uapYprrriSyylzpN9KRg7x4Y3YnqfZZhzyEa67kyvWKfpPf163fqVb9s3PdFUq9Fqc6mXnZGbe32ZhspVlC044g45Q3adGdKvUBb/H/CCI5sLZfpVp3rSLmZu+ozTlNmkzCWXJRtKXCARgkHI5wwoA3R3o3qLgSOGZmmsgd+V43nqbqFRbwrNHo951qRp0hUJiVlJZiY3W2WW3FJQhIxwSlIAA7giedmCi0jVSxZ6vajSEvdVVlqkuUZm6mgPOtshttQbBPJIUtRx3VGPu4NlCkVe4alV3LzqTSp6bdmVNpk2yEFxZUQCTxxnESrofppK6XWxN0OUq0xU0TM6qbLrzSWyklCU7uE9Xa59mG3XVmvCdZiutw/e6TH0GNKvUBb/uQR+kvo/pew+2+zYlBbdaWFoWmUSClQOQR6xEd3iMxHxH9ZTsX0gIIIIxNTEEEEEJmCCCCEDyjXXHWJC36DPVyqvKZkZFhT8w4EFZShIyTgcT6wjYxwm0AcaJ3kf8nmPgGNIMsBPGOATOXVtLaQJODcU1w/y2Y8iFyujRDUu8roqt22/Q2Jmj1uddqEg8ufZbLjDyyttRQpQKSUqBweIiElpUQpQSr2osv0bydJLQJ4HzElPEpi+xeyjKefrJEPH5N5SC9D63TdAaDP25qi8aNU6jN9nyzTKFTQWzuJb3t5oKA7ZChg8eEerWi97d1vs75xtNpxdWrzk01OJl3WVyyS00SVnfcATw3hwzkxwm3uT9EygDB+s3UP79cc/sWZb10lVK7VPmbNcTw6kx7wwV4/n1nm8huF5Tx+dt1h67alffNjyo+Ts26xDj87Urjwmx5UP70jZ476PxhH1j1oR22z0EZ2VIu+leplnaSWLTdPL7qLtNuOkpWJ2WblnH0tlxxTqcLbBSrKFpPA9eI53XaYb2gpekSelR82XqGt12fS9mV6NLoSlBBd3d7JQrlnGIiPa1GNoG5iAeJlur/DtxJWwC4E1q7wo7v7GlPRcPt3Ycawi8Ydev1ig5duEek1mjWg+p9u6p23XqxQZdiQkZ5L0w4mfZWUp3VDO6FZPMcoc/GAB60YS4g4AWkk98R9K6vXiK25rTlpVXWKxgSr2/vs9uLwtN+PXHRaf6RX7flFdrFr0hmck2n1S61rnGmiHAEkjCiDyUOMc9f/C/bi8LTfj1w3+wgc6Q1Lw494pqOrdYa69wkNdYd8GQCNmzWEnjbUrjwmx5Ue+g7PerFLuCl1Gbt6WRLy09LuuqFRYOEpdSScBWTwEPgopSMqIA75jyVJxoSau3Se2T1j7oRD22z0EqGmSewD9MeGvUuSrVHm6VUWQ/KTbSmnmz1pI/MesHux74wYkBIORHkAjBi52ilNmVyoaRX0pTtv1NRXS5xR3QkqV2pCvtSVAHI9C4O4rMS5aNcnJOo/Ojc72auygqk5sjdTU2E/vie44kY30dR4jgeH6aoWRTL6t1dNncNTLeVyk0E5UwvHPvpPIp6x3wDEQUO4nZJ9OmmrqHZV6XWldKraXClTZHBtxLvMY6nP8ApWI7B26yssPF5jz/AP0PuJzO9pXCnp5H7H7GMUD1iMxwslclUtVSJG91JekyQmXr7LeGHB1CYSP2lf8Aa9Ae6OUds28060h1lxDja0hSFpUCFA8iCOYjlPUydenr5TopYH+M0dauhim1U0xql1apTKGUvOpkpbpA0lRUE7xJAGShWBx5GMU+6pedEy01Sqqicl2lOrlHJcJdwB2o9Fugr4hIJGcHqGY567ETUvdlQmBL1xrsiSlew52nSipgNutLf3gtKeBGHE9qoYUD3Rw+7IYdlq1UZuVkKyiQRT299U+0ppyamukcU45hXFSiCgZxjkkcBgbevu5A5YBz9pLxrOLt8p5PouSKbaqFxPWhdrVPp8yuWmVKlpfeQtClIc4dNxCVpKT3yMZHEbKnakyM7diLYTb1dYqIQyqYS8JdIlulClJC/p2ScJJO4FY4RoZ2lU+Ysmt2p5nV4ydVmpqZedSlHSoU+90xAG7gDKsAHJwOPGP0TbUu9qwu7kpqMtOvOMNPMrk5Z1GG0FIKHFtlxAIWclCk5wfWhQspOcfebXUKT1/iSkDwgzHyFDHGNJc900qgdEzMrdmJ+Y4S0hKo6SZmD/ZQOOO6o4SOsiBVZztUc5QzBRkzY1ipyNIpkxUqlNNyspLoK3XXDgJH/c9QA4k8BEX3BcjdFlHdSbrYWw4lCmLco7pw4gKHFxY6nVjBV9wgY5k5zeNVYorLN3akvNpcaUXKPbsu4FpQ4OS1nk66Mjtz2jeeGTxOhsC067qRc7V/3+wWqc3hVKpagdwpzkKKT9pnB48Vnie1wD09PQlaGyw93zPr/wCK/cyC65nYInX+3vP2E3mgtpVFTs5qHdQUuuVnK2kuJwWWVYOcfalQAwOpISOsxLsYA7kfUQ6i9r7C5/8Ag9JZTUKkCicfqZftsWAxTahdE+uTl5h9TTSksLdyrcJxhAJHCOaoWv8ApdW67I0am16YenZ+YRLy7Zp76QpajhIyU4HHrMR5t/Y+cu2PCrniVQtOiKgnWWzCeXm3K+MEUVaZHq3nrFWXMr7RLLBx4xWlrV6cV5eG5vxpiysOt9TiPxhFautvpxXlgEg1ua4/+YY80PNjPNX4RP3080rve/6dNT9qUtmdYlXgy8pc220UrKQrGFkZ4EROOzPozqLZerMpXrkojEpT25SYaU6idacIUtICRupUTG+2BB/sPcvPPmsjxCYZZRSkZUQPXMe6jUuGKeUKaFwG855qrwpk1/or+CYquSe1A70Wn1RxBpk126P2lf2w+5MVXA7qR60a0HRvlM6vyj/7HnpAUH/Vmv1hyJfiHdj11A0BoOVpH02a5kfzhyJf6Vr+UR+MIju9o3xlVfgE190Vym2zb89Xqw+piQkWS9MOBBWUoHM4AJPsRGB2ldIBx+eKZ97ZjyI3+0attehl4pC0kmlu8AR3ormUlQUQQefcijTadbVJaJvuZDgR+htK6QK/jHM+9sx5Ed5p3fVtX9SH6ra88uclGJgy7i1sLaIWEhRGFAHkocYrIwRySfah0dgtaUaW1jfUEnzbX6I4/eWo1qNMlabhM03s7YMmrUC9LesShCt3NOLlJEvoYDiWVunfVnAwkE9R4xw0ltGaSzk2zKy9wzCnX3UtNg058ZUohIGdzukRoNuNaHNFWwlaT9WJbkQepyEvtPhdVH8Iy3jUxnT6ZLE3Ge23sj4EtKEEYTy9mMxHKpjjBGYIIQgggghCPlaUqSUqAKTwIIyI+o5TV6tVC3dMbkrtKcQ1PSFNemJdakBYStKcgkHgfWj0DJxPCcDM6MS0uDjsdn8QR+wSEgBIAAGABCCK2l9X8E+blPyP8sa+KHc02qk5WtPbdrFRWlycnqXLzD6kpCQpa20qUQBwHE8odbQ1QBaLrtWzpN46wy4Qpxptau6pIMQbtstIa0RcUy2ltXmpK8UjdON49yOd2stWr60/vek0y16hKysrM03sh1Lsmh0lfSqTnKuXADhHFaTXxcWuV5NWHqLNM1ChOMOTamZdgSy+lawUHfRg4GTw64ZVSygWnp1mLLVJKDrF8pDrvmrJAuuY7Ja+3P3aYtQ6ohtrZp0mbebdRRp8LbWFpPmm9zByPtu6ImPPVHmquW3G3yntFTV5zPzXLsOKK1stqUeZKATCs7fzaGabZpZSGszE3ncG7ntG+5Gu2gtctR7P1crdvUKqyTFOlCz0Lbkg24obzKFHKjxPFRiEdSNTry1EakWrrnpeaTIqWuX6KVQzulYAVnd5+hEO02mdWVz0i7r1IKzYbOzrqtcbOBccI8008Co/cLixn7UexFcezr6eVm+E0/AVFjqfQj1oxr/GJ7pfCZV7f/G/Li8LTfj1w4GweMaQ1Lw494pqOjqOzhpXP1KaqE1SJ5UxNPrfdUKk8AVrUVKOAeHEnhHcab2Jbun9Edo9syz0vJvTCplaXX1OkrKUpJyok8kjhHt+pSyvaJ7VSyPkyK9ukkaMyhSopPm3L8jj7R2E3s6d7EvChzUw8sMsVKWcWSs4CQ6gn80WPajWPb1/0FFEuWWemJJuYTMJQ0+po76QoA5Sc8lHhEVXbs4aUyVr1Wel6RPpelpJ51s+aTxwpLaiDje7ojzT6hETYZ5dSzNuEnpJyPZjMRLsx6myeoGnkm1MzKPngpjDbFRZJ7ZWAAl4DrSsDOepWR3IloRI6lGKmUKwYZEwRGpuG3KHcCZZNapkvOiVeS+x0qclCwc5B7nDiOR68xt4CI8VipyDgz0qGGDODvN26aVcDdUkpZdRo7oal5qTR9MShre7dzo8bynDvFI3SEgAbwVnteRtueo0yyqetSrz1lOhKlzMpNNB2lB1Iy63hRCUqScglCkZAyAQRE0ERztxWPa9fS+qpUllTzycLebJbc5YBynGSOHP7lPcENruK8vz5joYt6g3P8+s17dbvSmdpWbSaqaEeimaLNpVn/yXilQ9YKVGDqNQ2juz9PuKnLHMTNFmOHspQofnjFzWdPTVZ82aLWRITu+wpeWjh1DPFLSlJIO4SVFXA57Uchg6eUouqVOKG0XBKVVLaC20t9zo+HR7oW4OjJUve3VcDjtVcDvRsNU3UfQ4/wAzO2xeh+vP/E3I1JtNXFqZqbx6kt0ibUfa6OPtF7zM6ndo1m3LOqPoVvyok2z66nlJPtAxqxKapuSE+zMVGmocXILRLLaKQpEylLICs7uChRS8rkCnexjGMfhOWpetXbl2Z6vdhtNJmEFbU24p0hwJKF4SlI32yFAHJyDz7p+iPL6n/AEP1D1P8f5JnxX67WlFTdeumj2nL5IXLU1XZk9y5FxSd1s98IPMcY0dMqk3LTT1O09tabTPvlvsurz6kTLq95BWC44VnOO0PMgb4GEnl31PsG32pdpuclxPFroyFOoSkKU2lxCHCEgAr3HCCrr3UngQI6WTkpWSZDEnLMyzIJUG2mwhOSck4HDJMeG/lgDl+fX5z0Vc8nr+fT5TRMWyxVaLSWLwlZGrTtPUl1DpQSOkCcbx3icnu54E4OOWOkA7kAEfQhBYkYMaFA5iAggjBIAJJAA648nsWH5oDMNJta1JQqAdcqLziR/ZS1gn21iFABI5Eg90RY3qFpZZ+plQlalc8rOTSZNtTMolqccaSEk5UrCSOJIHHuARG2qWz5pjQNN7jrdMpU63OyFNfmJdaqg6oJWhBKSQTg8RyMdDT6lEQIesjupZmLCJgHnUj9tc/HMWRaJssOaPWe4tltSlUWVJJQCT9KTFbWO7EqW9tA6o0KiSNFptYkW5GRl0S8uhVOaUUoQAEgk8TwHOKNTS1oAWKosVCSZYMy022D0baEZPHdSBEKbbBUNDJkpUpJ80ZTiDj98j72S9Qro1CtetT10TjEy/KVBLDSmpdLQCC0lWMJ58SY+Ntn0jJrwjKeMjnIhS4KfWWMwaskREy86OHTOfjmPzPGAxiO1OZPtC1pGEuLA7gURH10zv8q5+OY/KCCGZ32z+txzW+zkrcUpJqrYIUokEYVFjQlpYgfsdn8QfFFcez36eFm+Fmv0KiyJPBIjl67xj4S7S+Ez8uxZYfwdn8QfFCWbdaA1qxSg19LSaI2cI7UZ6Z3uR5L12itVabelcpslWZBErKVKYl2UqpzSiEIdUlIJPPgBxiLdRr7uS/wCssVa55pmZm2JcS6FNMJaAbClKAwnmcqPGGafTOjbj0mL7lZdonNla+RWsjuFRMbG1Tm6qN4RlvGojvdmKzaBfepvmDcks7MSPme+/uNvqaO+koAO8nj9seENVI7NelEnOsTjFIn0usOpdbJqTxAUlQUOG93QIdbqErO0xVdLONwkxJ5ezGYIDHInShBBBBCEEEEEJHmt+qlO0spdOn6jSpyopn5hTCEyy0JKSEb2TvGIiqe0DRNUJB/Tqn29U6fOXI2qmMTUw42pplboKQpQSckDvcY/Xb/8AsStbwk74kwueg3HWqzPDMv8ACi+ilDVvI5yO21hZt8pLi9kO6yTu3hQ+P+GejqqdtH0OwJJmxJ62qrOzVutppT0yw60lt5bA6NS0hRyEkpJAPHBhnxyEVnav8NWbv8NznjlQUsdQSLOeIWjgjKSfbjtyZ2opxu77dmWreYpLfmY4xUUFxa156XfBbOMYWBx48DHU6C7Ple061EZuafuGmTzDcq8wWWGHErJWBg5Vw4Yj42BvS7uDwx/8DcMeYXdayE1r0jK61YBz1n4zryZaTemSkqDTalkDmcDP/aFsTtf2yocbProyP5dn44Yytocco86hpClrVLuBKQOJJScCK4kaTanlCc6fXIDujP7AXBpq63zvhe7rjbJsrej1X12qTmqtFrMjSJCuBKmpOcaWt5rogGTvFB3TktkjHUREXa3aPVXSqWpL1TrMjURUnHUNiXaWjcLYSTne7u8IZrQC8LXsTSSiWreVwU2gVySS72VT6hMJZfZ33lrTvIVxGUqSod4iOI2tXG9UZK22dOVpu12nPTC5xFIImTLpWlAQV7voQSlWM88GHV2uLNv7Yp60KbvOLhpjcbNpahUO5pmWdmmabNh9bLSgFLASRgE8OvrholbX1tIbKvnPrZCRn9vZ+OFvGk2p+PS/uT3AqMOaS6oFtQGn9yHKSP3CruRRZXTYcsf5ikaxBgSx2gVFusUKQqrTamkTss3MJQoglIWgKAOOvjHujR2JLvylkUKVmWlsvs02WbcbWMKQpLSQQR3QRiPPcl9Wbbc+mQuC56TS5tbYdSzNTSW1lBJAUATyyDx70cfbk4E6OcDJmq1o1FktMbTauGfps1UGnZxEqGpdaUqBUlRzlXDHa/niGpnait25ZZy3GbWrEu9VkmRbdceaKW1PfSwogHJAKsnEe/ajrdI1I04Yt+wKjK3TV26mzNLkqU6mYeSylDgU4Up47oKkgn+0IXe1NLNSpa6qPMvWHcTbTVQl3FrVJKASkOpJJ7gAGYtoprKZfrJbbH3YXpJetXZg1DtatS1ZoGoVMp9QluDbzMu6DjrSRyUk9aSCDDIWh8/ktJpZuo0CoPJGOyKd0rJX3y2sEA+srHejpwOvvmOTrWpWn9Hqj9Lqt5UOSnZdW69LvziELbOAcEE5HAj24me17evOPVFr6To+yZn+Yr/KJ+ODsiZ/mC/yifjjkfouaYer62/fBv449tE1HsGtVRil0m8KHPT0wSGZdicQtxZAJOADk8AT7EY2N6TW4es6ITEznjIrH/mJ+OF2ntre2ZWcmJZdo1xSmXVtKIeZwSlRSftu9DJEdcVxV/SrUx2uVB1qwbjW2ubeUhSZFRCgXFEEd7EUaWut874q93XG2MGNr61z/E+u/lmPKj6Tte2v6kK7+WY8qFuGkup/9X9ye4VQHSbU8H0v7k9wKivs1H4ZNxrfwRn6DtV25Wa9TqOxadaQ7PTTUshanmcJU4sJBPHlkxPwmJnJBkHPyifjhANOdMNSJPUC3JybsW4WJdiqyrrrrkkoJQhLySpRPUAATFhKhwJiPU1ohGyU0OzA7pAN7bT1AtW7qrbk1atYfepsyqXccbeZCVFPWMnOOMdnorq7I6oydTmaVQZ+TTTnm2nBMOtkqK0lQIwe9Cqa16bah1XV666hTrJr03JTNTdcYfZk1KQ4g4wpJ6xEo7Jr7GmFMuGV1FcRacxUJll2TbqyhLKfQhBClICvRAFQBx3RDrKKxVlOswlr78N0jPdkTP8AMV/lE/HGDMzIGTIuflE/HGhoOoVjV2ptUui3dRahPOhRbl5acQtxQSMnCQcnABMdMoHBPPhEJBHWUgg9Iss9tfURsOJlbJqrrqFFIDs40hJIOOY3j+aNbTtraQflCLgtGe6XpFHopCYR0RRntQpSyFE458AIgma0n1OMw8pOn9yEFxRGJFXEZMfkNJtTzz0/uT3CqOp2ej8Mg412f9Rz9D9bqRqhW5+k06g1CmqkpVMwpcw42pKgVbuBumO61Gob1zWJXbelX25d6pSD0q264CUoK0kAkDjjjCt7KUlOaZXbWanqJKPWnJTkgiXln6snsdDzgc3ihJVzO6CcdyGUpup+ndQqMvT5G9aBNTcy4lphlqdQpbi1HASkA8ST1RFdXsfudJVW+5e91iyHZCuw/wAcaJ7meiALtoz9u3VVbefebfdps47KrdbBCVqQopKgDxAOOuLScccxX/q5pnqJUNU7qn6fY9wTUpMVeZdZeaklKQ4hThIUk9YIirTahnJDmT30hQNomz2ctbaTpZb9VplQoVQqLk7OCYSuWcbSEgNpRg7x58IkS4NSZDaKkBplQ6ZN0OdmVpnEzc8pDjSUsHeIIQd7JB4QsNz23cNsTbMrcVFn6TMPI6RtubZLalpzjeAPMZ4RKOxh6fVO/AJv4AhtlSAG0dZmt25Iek67zod1AfZhRPcr3xxg7Id1nld9D9zPQ461JQgrWoJSkZJPUI4r6Lml54C/rbz4Qb+OIhqrj0/tKDRUOsQDVCzpuwb3nrVnpxicmJMNlTzCVJQrfbSsYCuPAKxG70U0pqeqc/U5OmVaSpy6ey26tUy2tYWFqUABu/e/njstoW1bmvvVqsXRZdAqNxUObSwJeoU5gvMOlDKELCVp4HCkqSe+DHWbJ0u/phXK9N6jMrtJioSrLUmurjsZL6kLWpQQVeiIBBPriLWsIqyD3sSVaxxMHpPPI6DV3SWdY1LqlfptSkrbX5oPyksw4l15KAcpSVdqDx6463z31shJzZ1c7UZ/b2fjjstZ78sy7NLbitu2bopFYrNRkVy8lIyc0l16YcOMIQkHKicchCeHSbU9SVj6H9ycQf4AuEVqLhm7r9I1ya+VcmSa2Z7ivGbeu+TuakyktXXFVNph1hxS2kPkupQojgSAsAkcOERDrTptUNMbllaHUalK1B2YkxNhyXbUlKQVqTghXX2pPsw6llalaf0Wy6HSKteVDkahI06XlpqWfnUIcZdQ2lK0KSTkKSoEEdREQBtS0yp6magSFb09kJm66XL0tEq9N0pHZDTbwccUWypPAKCVJOO4oR7TdYX2t0nltSbcr1mj2IvTvHgiZ+E3D2QkuzPQa1p1qb88V+0qctikeZ78uJ2qN9Az0qyjdRvK4bx3VYHeMNLL6saaTD7bDN926464sIQhM+glSicADjzJMJ1YLWZHON0x2pgztYIIDEkphBGIIITMEEEEIsu3/wDYla3hJ3xJhctCPTqszwzL/Chjdv77EbW8Ju+JMLloP6dVmeGZf4UdTT+w+s593tvpLJhyEVm6vj/exd/huc8cqLMh6ERWbrAr/ezd/huc8cqE6HxGN1fQRo9gf0vLg8Mf/A3DIRV5QLsuq35dyWoNyVelMOr6RxuTm1tJWrAG8QkjJwAM96Jx2Rr3vGt6yS9OrV11upSiqfMrLE1OuOIKgE4OFHGRHuo0xJazM8pvGAmI6Prx8448BHlra1oo86ttRQtMu4UqBwQQk4MVtN6m6jpSk/P9cx7UZ+qbvxxPTpzdnB6R1twrxmdVtbkDaBuXiOct+rtxJfzP5Wa3eCef7GlPhuxJ2zxbVuXlo9Qrjuyg0yvVqbS92TP1GVRMTD268tKd5awVKwlKQMngABHBbYTbencnbL1goTajs+9Mom10cCUMwlCUFAWW8bwBUSM8smKTYHHAHXp9IjZsPF+f1jVY70GO9FaI1O1HH8fbm983fjg+ifqP6vbm983fjjHYW9Zrta+ksu4wkO3ad3WKn8cfUNnxrsRf9E7Uf1e3N75u/HDP7JtJpt/6dTtavunyt0VNqquSzc5VmkzTyGkttqDYWvJCQVKIHLJPdjS1HTHiHnPDYL+4JFmwxx1mmev6izHjGoeLHHiIXTavpdMsDTWVrdjU6UtiqLqjMuqcpLKZV4tKQ4VIK0AHdJSkkcuA7kLhampOocxdFHYevm5HGnahLoWhVSdIUkupBBGeRBgevtP6g5QV+D3DLGV8vYiunaZI+jzd5BGezk9f903Fi47nfMc3VLCsipVB6o1G0KDOTj6t559+ntrccOMZKiMk4AifT3CpsmPurNgwJWMk54xKGythWv8Aauep979XdiQ9uO2rft6atMUCh02lJfRNl4ScshnpN0tY3t0DOMn2zC7Uqo1Ck1Bmo0qemZCdYJLUxLuFDiCQQcKHEcCR7MdQPxasjzkBHDfB8pakM4xGQnvRWe7qZqOGVkX7c4IQf+Zu9z14sgtZ1x62aY884pxxcmypalHJUShJJJ7scu6g1AZPWXVXCzOJsCMdUAGeqEx2wLzvGh6xqkKLdNapkoKZLr6GUnVtI3iXMndScZOBx70bTYqu27Lg1Jq8rXblrFVlm6OpxDU5OLdSlfTNjeAUeBwSM9+NHTNw+Jmeccb9mI3W7Bx78aHUaZmJTTy5JqVecYmGKTNONOtq3VIUllRCgRyIIzmK7fom6kFKT8/tzch/zN344zTpzaCQZ7bcKyAZZeQOeIUDb+OLmtP8CmfGNxCKdTtRwPs9ub3zd+ONNcVxXBcbzL1frdRqrjCSlpU5MKdLYJyQN48ASBFlGlNbhsya3UB124kj7HpztB0D/Qm/1dcWACK/9j3/AIhKD/oTf6uuLABCNb7QfCO0vghgdyBQ4cBAYSjawve86HrZUJCjXXW6dJokpVSWJWdcbbBKMkhIOMkwimo2ttEbZYKxkyQNvshNkW0DwzVV+IVC16H7p1lswk5+rcr4wRMuyRNzmod5VqQv2aeuqTlKel+XYrCzNtsuF0JK0pcyArdyMjqictV7Ks+haZXLWqJatEplTkKY/Myc5KSLbT0u6hBKVoWkZSoEZBHERYLBSOCev+ZMU4p4gkqc4xujuRWkNTtSAOF/XN75u/HB9E7Ujn8/tze+bvxwvsLes12tfSTBt8DGoduk/wBEL8cY5fYx9PqnfgE38ARFlwXDXrjmW5mv1moVV5pHRtuTj6nVITnOAVHgM8YlPYy4a9U78Am/gCKyhSgr7ogNutBj21X62TX+iv4JiqvlgiLVKr9a5r/RX8ExVYnikHvRPoOjfKO1flH92PB/uAoJVx+mzX6w5Ec/NBOFHs7HD9lTXi0QtFGve86LIN06j3bXKfJNEluXlp5xttOTk4SDgZJJhgNkN17USvXBL388u62JGVYclG6wey0sKUtYUpAczukgAEjngR61Jqc3E8p4tosUViQ1s8gHW+zeX11b/QqLIAAEjh3IiPWy0bTtnSe5K/b1s0ek1aQkHH5SdkpJtl+XcGMLQtIBSoZ5iEsc1N1HIURftzjgcfVN3448ZO1d5eWJ6G7PyPPM8WpSs6kXPvEfXmc6/wC/XDa7BagrSqsAccVtzxLUSDYlgWPU7GoNSqdn0Cdnpymy8xMzD9PaW486tpKlrWojKlFRJJPMmO2t+gUS3pRcpQaRIUuXcX0i2pSXS0hS8AbxCQATgAZ70Lv1AdNmJuqkq27MhnbjIToq3nh9WJb9DkJZaygLqo+CPrhLdf8AfIizuv0Sj1+R7BrlKkqnKhYcDM2wl1G8OSsKBGRk8Y0jOmunrTyHWrHtttxtQWhSaa0Ckg5BB3eYMFGpFabSIWUF23ZnVp5eyYzBAYilMxBGYI9hCCCCCEWTb/8AsRtbwm74kwueg3p1WZ4Zl/hQ3e1lpzc+otv0OTtiXlXnpOdceeD8wGgElspGCefGIa0r2fdTbe1LtuuVKn0xEjIVJqYmFIqCVqCEnJIGOJ70dGmxBTgn1kVqMbcgR0B6ERWZq+P97N3+G5zxyosyHIQlGomztqfWL+uGsU+n0xcpPVOYmWCuopSooW4pSSRjgcEcIVo3VSdxjNSpYDAnk2btE6FqfbFSqtVrFTkXZOe7GSiVDZSpPRpVk7ySc5UYn7SfZ8t7Tu8m7np1eq04+iXcYDUyGtzC8ZPapBzwj52TtPrm08tGr066JeWYmJqo9kNBiYDoKOiQniRyOQYmiMX3sWIB5T2qlQoJHOfhOsJmZR6WUopS62pBI5jIxn88LinZDs8AA3VcJAGPQseRDKQQpLXTwmNatX8QifXBq7W9CKs7pZb1Kp1VplECQzNz6lh9zpUh5W8EEJ4FwgYHICPZasy5tTvPyV2BNBTbgS9LqpR3i6X8pUF9LngOjGMd0x+e0BoVqLeOrdauKhyNOdp02WehU7PJbWd1lCTlJHDikx2myTpZeOnVTuJ+6JaTYbnmZdDHQTSXclCllWccvRCK2asV71Pe+/nJlDl9p8M8XnRLP9VVw/iseRGPOh2f6qrh/FY8iJ8vC4Kbalsz9xVZbqJGQZLz5bbK1BIIHBI4nnEUDah0oP8ADav72OQpbdQ47uTGNXSvWc350Oz/AFV3D+Kx5Ec1dV4z2zNPosG1pSXrknONeaq5ipqUl1LiyWygdHgboDQPLOSYkg7UelAP7srHvY5EV6tWxV9oS5GL102ZamqRKyiaa6ued7FWH0KUtQCFAkjdcRx9fuQ2suTi7p75hgoGa+s/e2L2qO0vUzp9dUlK0SRYbNUTM0xSlOlxohASekyndIdJ5Z4COyo+yfaVOqknUG7or61ysw2+lKks4JQoKAOEcuEarZe0avuwdSHq3cknIMyS6a7LhTM4l1W+pbZHADlhJ4wy1TnGKdTpqoTJUGJZlbzhSMkJSkqOB18BC7rNjbajym603DLjnPQTgHuwrWrW0rdVn6kVy2JK3qLMy1OmA0268t0LWChKsnBx9t1R2/notKFIBE7V+I4fUxyIQvnSa99V7uqWolnSck/QK48JiRcmZtLDikBKUdsgjKTlBgoqCtm0YHvha5I/TPOdbaDfnp0TT13ZoKraKUS4pR3g8JgEq3+lCuXRDGMczmNdrLs42zYumdZuqRuCszczINoWhp8Nbit5xCOO6kHkoxJOyPpndmnUvcqLqlZRhVQXLGX6CZDuQgOBWccvRCO/17tmq3fpJX7cojbTlQnWm0sJdcCEkh1CjlR5cEmPTcUt2oe7PBVuTLDnK23s9E596f0RaVaH2KUn8BY8WmEdc2YtWlNKAptIyUkfXNHxRPlK2lNMKTTZalTk5VhMyTSJZ4Ipy1JC2wEKwesZSeMN1X6oGzn8IvTjh53cpttXNAKBqPeBuSpV2ryT5lm5fopZLW5hBVg9sknPbRG912uxswSbV52pMv12bqjnmW6xVN0NobILu+nogDvZbA48MEww+m97UHUC3BXrecmHJLp1sZeZLSt9GM8D64jgtq6wrk1BsimUm2JeWfmpepJmHA/MBoBAacTzPM5UOET12MGCOeUc6DBZRzkB3HtT3fWqBUaM9bVBaZn5R2VcWhb28lLiCkkZOMgGIBbHoR7ETL52PVs86bSPfNHxRkbMmrYPCmUj3zR8UXo9KeEiRulr9RO+0w2ZbYu7T2hXNNXHW5Z+oyaJhxplLO4gq6hlJOPXjphsiWeP41XD+Kx5ETLo1QqjbWltuUCrNttz8hINsPpbcC0hY54UOca7VLVqz9OJ2Rk7mfnW3Z1tbjIl5RToKUkA5I5cSIgN9rOQplYprCgsJyOl+zrblg3vJXXT6/WJuZlEOpS1MJa3Fb6Cg53Ug8jE18uMRbYGvGn17XTK23QpqorqE0lam0vSK20kISVKyo8BwBiUVehPrQq0uT3+sbWFA7sTaZ2uLyQ+42m1rfIQtSQS491Ejux0Nr6aU7aHpv0TrkqM9RqjNrVKLlacEKZCWDuJILgKskc+MKlNjE4+f71fwjDPbN2uFh2LpfLW9cEzUG55ubmHVJZkluJ3Vrynthw5R0bqti5qHOR12bziw8p7LrobGy/LsXParztdma0vzPeaqmEobQkFzeT0QBzkAceEaembQlyak1KW0+qlBpElI3I6mlzExLLdLrSHu0UpG8SN4A5GRiNzrHW5PaJpshb2mJcm5+kzBnptM8gyqQ0pBbBClczvEcI5fTDZ61PoGo1t1uo0+mJk5CpsTL6kVBKlBCFgqIGOJx1Rhdm3Nvi/MTR3BsJ4ZIQ2Q7PH8arh/FY8iDzodn+qq4fxWPIhkecRBcO0bppQa9P0SozdUTNyEwuWfCKctSQtBKVYI5jI5xMt17eE5jmqqXqIq20lppStL7opdIpNRnZ5uckVTK1zQQFJIcKcDdAGOEcrpVe0/p5eTFz06TlZyZZZcZS1MlQQQsYJ7XjHcbVeoNt6i3fSKpbL0y7LylPVLul+XU0QsuFXAHmMGI8sK0a1fNxtW9b7TDs+62t1CXng2ndQMq7Yx0Uya/1PnIn5P3JNcztbXo8y4yq1re3VoKSQt7OCMfdQuvDqiZ/Ox6tYx5m0n3zR8UY87Hq1/RtI980fFHiNQnhImmW1/EJDMd/oxqpWNLZ+pTlIpkhPrqDTbTgm1LASEKUQRukfddcdP52PVv8Aoyk++aPijkdS9K7w06l5GYuiWk2ETy1oY6CaDuSkAnOBw4ERovXZ3cgzGx072JL1M12uLVmoS+mtYolKp8hcbgp8xMyi3C80hYOVI3iU54dYIjtBsh2fg5uu4TkY9Cx5EK7pNXZG2dTbdr9UU4iRkJ9D8wptBWoIAOcJHE84cZO1DpRu57Nq/D/LHImuSysgUjlKKyrjNhkTTu0tdNnzj9oSFvUWZlKG6qmsvPrdDjiGCWkqVg43iEAnHDMTxs3ak1TU6zZ6t1anyUi9LVBUqlEqVFJSG0Kyd4k5yows9f0C1JumuT90UWQprlNrE07PyanZ9La1MvLLiCpJHandUMjqiRNH7opmz1QJmz9Si9K1aemzUmESLZmkFhSUtglSeAO82vh6x64xdXWyYrHentbOG73SS5tE6g1PTWwUXFSZCUnZhU+1LdHMlQRurCiT2pBz2oiBqLtYXhO1iQkXbYoKUTM00ypSXHsgLWEkjj34+tp7Wuxr/wBNkUK3ZifcnRUWXyH5NTSdxIVnieviOELpahzdVG8Iy3jUQzT6ZeH315zy247+6eUtKBzGYwnl7MZMcyWwgggghCCCCCE/J99lgAvPNtg8BvqAz7cfgahIfz2W/LJ+OFv+aAfYlax/zN3xJhPQArmke1FlOk4iBsyazUbGxiWpeaMh/PpX8sn44z5oyH89lvyyfjiqwtp+5HtRjCfuR7UM7CP6v4i+1+6WqeaVP/nsr+WT8cHmlIfz6V/LJ+OKqwlP3I9qPoJT9yn2oOwj+qHa/dLUvNKn/wA9lvyyfjjHmjIfz6V/LJ+OKrcD7lPtRjcB+1HtQdhH9UO1+6WpmoSB/hsr+WT8cftLzEu/kMPtOkc9xYOPaiqcJA6h7UNF8z9P1bu/gP3NKcvv3Yxbo+GhbdGV6jewGJO20ohatCrvQhClqNOUAlIJJ7ZPUIrwXJTxJIkZvGf5BfxRaoRGOXWecYo1PCUjGZq2jiHOZVKOsEEEHBBHEQ7WweP90NS8OPeKahQL+AF+XER/S0345cN/sIHOkNR8OPeKaivVnNUl03KyMDiNJfoJsevAAk+ZszgAZz9KVG8jBHCOUORzOgecqoZk54pbHYU36EfvC+560WC7MsxLS2hNpsTD7TLqJMhSHFhKknpF8weIiUFcEnifbiuraYO9rzd+QD+zk+KbjocTtfcPLHOSFez97rLEZeYYf3ugfad3ee4sKx7UfbrjbTZcdcShA5qUcAezCr/M+wBL3rgAHpJL9D0SxtX8dny7Rz/Y7Xj24kerbZw8yhbNyb5I/mhIH+HSvP8Alk/HFY1w0+cNwVNSJKaUkzr5BDCiCOkV3o0zgSllztR6FXV3otJtE5tWkcT+4WPFpivHZOfXMmz2j3YkNbFb7MlowWZt1Es55qzJ3HlBCsHc44ODE5y83KzCiliZZdUBkhDgUfzGEa230JVrflQB+pEtz++cjabBKAnVatEJAHmGrx7UYto3Kbs9ec2lu1uHiOxiDBgGIFcjEMqnmdnpNpZQubl0KScEKdSCPzwo+3gezrmtYyQM0EyUwFFkdIE5cRz3c4iHNfsHW288gH6rvdXrQwPzP1G7RLw3RgGcluX+muOgtXAAtzn/AHIzZxTw+kibZEk5traBoK3JWYbSGZvKltKSB9IX1kQ/R5exH0OXGDnEt9vFbdjEoqr4a4lV83Jzpm3/ANhTf7av94X90e9H5GRnf5jN+51/FFqmD34z7cVdu/8AH+ZP2T3xNtguXfZv+4i9LvNA0lABW2pOfpw7ohx3FIQgrWoJSkZJJwBH1iOL1zIGjV455eYs14sxNZZxrM9MyhF4aYnUio08fw6V/LJ+OK29aVJXq7eCkKSpKq3NkEHII6VXXHIFKVdSfaj6xw5R0adPwSTnMhuu4gHKY6omXYx9PqnH/ATfwBENHlEy7GB/39U78Am/gCGXezb4TFXjEffhzPCPKajTx/DpX8sn44Kt9bJr/QX8ExVW2lJAJSD7EczT6fjZ54xL7ruHjlLXGXG3mw4y4hxB5KSoEH2RCvfNAeFGs/8AC5rxaIkfY8SE6AUEAYHSzX6w5Ec/NAvrPZ/4XNeLRGqF2XgemZm1t1OYoyELdcCG0qUonglIJJ9gR+rslPJbUOwpvO6f3hfxR3Gz5j6N9m+FW/0Kix1PEDj1d2Lb9VwiBjMmpp4gzmc7peFDTW1woEEUaUyCMEfSUQpW3lw1ZpPgNvxzsOyeEJNt5gnVqk+A2/HOxHpOd2fjKdRyri/MtOvq3GmnHFc91CSo+0I3FqSM8i6qOVSU0AKhLnJYX/Kp70SzsQcNbT4ImfhNQ9MV36rhttxJ6ad43Zgnl7MZMEEcmdCYgggghMwQQQQiybf4/wBkbX8Ju+JMLHpLSZGu6n2zRqox08jPVNliYa3infQo8RkEEexDO7f32I2v4Td8SYXLQf06rM8MsfCjq6f2H1nPu9r9I5nnc9Hin7E1e+Ex5cY87ho76k1e+Ex5cS0BwELjdm1VTqBdNWoS7LnphVOnXpQupn0JDhbWU7wG7wzjOIhrN1nhJ+sqYVJ1Anaedx0dH8VFe+Ex5cHnctHvUor3wmPLiNjthUv1B1D3xb8mMefDpnqCqHvi35MN4ep9/wBZjfR7vpJJ87ho96k1e+Ex5cZTs5aPJH2Jq98Jjy4j2T2u6ZMTTLHzjT6S64lGfNBs4yQM+h78M4rlC3N1fiJ+s2gqfwgSuTaJt2j2nq/XKBQJTsSnSpZ6FnpFL3d5lCjxUSTxJPExMHzPz6+Xh+DSnw3YjHaz/wCIK5/vpf8AV24k/wCZ/fXu7/waU+G7F1pJ02T6D7SWsYu+sbyDEc7qRc7dmWNV7odk1zqKbLl9TCFhCnACBgEggc4Xw7YlMSFE2HUO1BP1xb8mOalL2DKiWtYqciZKE/s+aTTtQmZ+bthTkxMvLedX2fMDeWtRUo4C8DJJiDtdLlrWhl3S9o6XzYoVGmZJM+7LFpMxvPrWtCl7zoUoZS2gYzjhDb29UU1mgU6rJaLKZ2VamQ2TkoC0BWM9eMxCe0BoLUdTr2lrglbllaa2zIIlSy7KKdJKVrVvZCh93y70Oos72LDy98Xandyg5zjdlXVzUC99UXaNc1dE9IJpjz4aEo0326VtgHKEg8lH24Zi75t+QtSrzso50cxLyL7rS8A7qktqIODwPECFdkrHmNmSYGotRn27mZfBpYk5Zoyy0qd7cL31FQwOiIxjr70fVw7WlOqlBqFMFjz7SpuVdYCzUGyElaCnON3jjMasq4j7qxymUs2LhzzkVp2i9Y1ISTdwyUgn6ny/c+8iO7mrlTuSvTldrMz2TUZ1zpJh3cSjfVgDOEgAcAOQjWJyEJT3AB+aMg5jprWinKjEiLM3UxsvmfXGWvX/AFJL9D0MvdtvUi67dnLfrsr2VTpxIS+z0ikbwCgocUkEcQORhaPmfP7nvT/Ukv0PQwuqV3NWJYVVut6Rcnm6e2lZl0OBCl7y0o4KIIHos+xHJ1OTecdeUvpxwhmcUvZw0dUCk2mogjB+qEx5cStJyzMnJsykujcZZbS22nOcJSAAOPeELArbDpaW1L+cOodqCceaLfV/0wzdKm01Clys+EFsTDKHQgnJTvJCsfnjFq2rjiTVZQ+CI9tv+nf/AO0S3wnIjGwL3uaxKo/VLWqIkJt9jsd1wsocy3vBWMLBHNI4w3OvWz/UdSr7+eSVuaUprfYbUt0Lsmpw5QVHOQoc9780cB5z+tD+PNP97nPLi6u+oVhWMkemzeSBI5O0XrEP42p975fyI+htFawkY+e1PH/L5fyI7a49lKq0W3alWXL0kXkyEo7NKbTILSVhtBVu53+GcYhcEk5Se7gwxFpfwgH5TDG1PEY72m2kNgag2LR73u6hqqFfrcqmdqE0Jt1rpnl+iVuIUEp5cgAIlTTzT20tP5ecYtSlmQbnVpW+DMOO7ykggHt1HHAnlGo2cTnQyzs/0U1/3jS69a2SulVTpUjMW7M1Y1Blx0KamUtbm4pIwcg5zvRzm3u5QH5S4bVUMZtNpO5q3aWj9Xr1uznYdRl1y4ae6NK90KeQlXBQIPAkcoUIbResKQc3Yk/+3y/kR1+s20fIX/p3ULVZtOcp7k4ppQfcnELSjccSvikJBOd3Hswu+TkmLtNpwE7685Ldblu6ZavIOLdkmHHDlSm0qUe+QI/eFVldr+mtMNs/OHPncQE580W+OBj7iJ40cvtnUax2LnYprtOQ88610DjocI3FbucgAcY570Ogyw5StbVY4BnAbXt+XVYdsUKdtSqCnvzU+tl5RYbc3kBpSgMLBxxHVCvV/XjVKuUado1UuVL8jOsLYmGxIsJ30KGFDIQCOHWIb7aK0tnNU6HSqbKVlilqkZtUwpbrCnQsFBTjAIxzzEJq2P6yeV9U/wB7l/KRVp3pVBuxn4RFy2lu70iwDtYd7SzQbSuvabW1WqlbKnp2dpcu/MOdnPp31qQCo4C8Dj3I4FOx/WcYVfNP97l+XDQ2DQ12zZNEt1yYTMrpsizKqeSjdDhQkJ3gCTjOOUe6rUKwHDaeUUkE7xEo2urGtixL0o1OtWm9gSszTVPuoLy3N5YdKc5WSRwEfnsY8Ne6d+ATfwBHU7fPpjW74IV45URTohfDGneoEvdMxTXaihmXeZ6Bt0Nk76QM5II4Q9Nz6f1JEUxCW+6WROtIeZW04MpWkpUO8RgxEvnb9HR/FRXvhMeXEbnbDpgP2BVD3xb8mAbYdM9QdQ98W/JiJaL16DHzlRtqbrGMsu2aLZ9uy9At+TMnTpcrLTXSKc3SpRUriokniSecLt80A+s9n/hc14tEfPnwqb6gqh74t+TEUbRGtMtqtJ0WXl7fmKSaa864pTsyl3pN9KRgYAxjdhlFFq2hmExbahQhTItoFXqNv12SrdJmOx5+SeD0u7uBW4scjggg8+uJJXtGawhpRF2JyEnH1Pl/Ijg7Ct9y7b0pFtNTSJRdSmUy6XlIKw2SCckAjPLuxP7mx/WlpIF804AjH1uc8uLLWpU/qSatbCO7GlsKfm6rYtAqU870s1N0yWffXugby1tJUo4HAZJPKNJf2lFh33VmardFEM/OMsCXQ52U63hsKKgMIUBzUePfiDpHabkLMlmrPes+dnHKEgUxcyidQhLxY+lFYSU5AO5nBPDMTVodqXL6o2xN1yXpD1LTLTqpQtOvJcKiEIVvZAH3eMd6OY1dlff6S5XR+71hYuj2n1k17zctqhGSn+hUx0pm3XO0URkYUoj7UR3/ACjhtbNQ2dMrNTcb9KdqaFTbct0LbwbOVhR3skHlu/niHaTtcU2fqspICx59szMw2yFmoNkJ31hOcbvVmPBXbaN3WBdEO3pGbggHGCExsIIII8hCCCCPYRZNv/7EbX8Ju+JMLnoL6dVmeGWP0wxm399iVreEnfEmFz0G9OuzPDLH6Y6tHsPrOfd7b6SyUchFZmr/AKa93+G5zxyoszHIRWbq/wCmxd/huc8cqEaHxGN1fQTlYMQQR08yHM9VJOKrJfhLXwxFqZ5RVXSvrpJ/hLXwxFqh5GObr+q/OW6Tzle+1oP/ABA3Mf7Ut+rtxJnzP4/Vu8PwaU+G7EabWp/8QNzevL/q7cSX8z++vl4fg0p8N2HW/wDW+Q+0WntvmZO20x6Q94eDVfCTFcz/AKBz70/oixnaY9Ie8PBqvhJiuh4jcc+9P6I80HgPxnur8Qln2m/pe254JlfEojx3dqNY1pVJFMuS56bS5xbQeSzMO7qigkgKxjlkH2o9enHpe25wP1pler+5TCf7dqwnWOnhSgn6hs8zj99eiKqsWWFTKbHKJkTudr/Uax7r0tlaZblz02qTqasy8pmXd3lBAQ4CrGOQJHtwpCsQKWk/vifxo+d5Gf2xH4wjq01ipdonPd+IdxmYOUG8jHo0/jCAcRkEH1obmZzGS2K73tK0GLrFzXBIUkza5UsCZc3ekCQ7vY9bI9uJJ2jNU9Orh0WuSjUe76TP1CZZbSzLsvZWsh5CiAMdwE+xCR7+5zWE+ucRkrSePSJ/GETtpVZ9+eccLyqbYO56NYAzlJA9qLDbZ1l0sYt6nMO31REONSjSFpMxxSoIAI5RXmFoPDfT7Yj7BKRzMe3Ui3AJ6TNdpr6S0W1bloN1Us1O3arK1OTDqmi9Lr3k76cZGe6MiPyu+7LctGQan7mrEpSpV53oW3Zle6lS8E7oPdwCfYiI9hvJ0VcJ/piZ/QiNZt7eljRPDafEOxzOEONw/KX8Q8PfOxvTVbTquWdWqLRrxpE9U6jT35STlmX8rfecbUhCEjrKlEAd8wnDejOq4SnNgVvgBn6Wnyo0empJ1HtcZP15k/HoizkpTg8B1xQ7dl5LzzEKO0c28pC+k2otjWZprQLXui6KZSK1S5FuWnpKZe3XZd1I7ZCh1EZiLNqBmZ1drVEndMmTdktTZZ5qdcppCwwta0qSlWSMEhJPsRDWvxJ1tvIE8PNd7H5oYD5n/wAaJd4PECclvFrjTViocYdf8zwPxDwz0i6XFpjf9vUd6sVy0apT5Bjd6WYeQkIRvKCRnBPMkD2Y5CH+2wcI2f6+eAHSSvP8Ibiv8uNkcFp/GEU6e02puMRdWK2wJ9cocTZT1LsO2dHpOk3BddLps+icmVqYfe3VhKnCUnGOscYToHjgxneCftwPZxGrqxau0zyuw1nIlmtnag2Vd84/JWzclOqsww30rrcs7vFCM4ye9nhG+qtQkqTTJmp1KZblZOVaU8+84cJbQkZKie4BCd7ApCtQriIVn6ko5HP78IZrXLJ0bvLq+os1x/8AKVHKtqCWbBOhXYWTdPAdbNJyMi/qFj8I/wD8juaTUJKrUuWqdOmW5mTmmkvMPNnKXEKGQoHuERVWHE8ukT+NFleh/DRyzuf1klOr+6TDNRp1qAImKbjYSDFj2+vTGt3wQrxyogO2aFWrlq6KRQKZMVKeWhS0MMAFZSkZUeJHKJ62+lpGo1u7ygn6jq58P35UcvsYhKteqdhQP7Am+AOftBFlTFdOGHkJNYoa3BnMnRbVY/xBrf5NHlQDRbVfPGwa1+TR5UWOgAcN380ZIGOQiXt7+gj+yr6yrW46HV7cq71IrlPfp9QZCS7LvABaN4BSc4J5gg+zHrtKzrnu52ZatmhzlWclkpU8mXSCUBRIBOSOeD7Ud7te8NoK4vvJX9XbiQtgLJua7RjI7Cler+8ci1riKd8lWsGzZOS0P0p1Ho+rlrVSq2ZV5OSlaihx99xCQltIB4nCuXGHtAwB7EYAHUMexH0Y5V1xtIJE6FdYrGBKw9STnUW5vDE549cMXsdahWVaOnlUkLluenUqadqy3m2pl3dUpHRNjeHDlkEexC6akemLc/hic8euOeJPdjqtULU2mc9XKPkRu9rfUexrs0oRTLcummVOdFTYdLMu7vK3EheVY7gyIVi1Bi6qP4RlvGojWpOBxVw75jY2q4j566MN9P1xluv+9THtdQqTAnj2F3yZaUnl7MZjCeXsxmOJOrCCDMEEIQQQQQiy7f32JWt4Sd8SYXLQX067M8MsfphjNv8A+xK1vCTviTC56DenVZnhmX+FHV0/sPrOfd7b6SyUchFZmr3psXf4bnPHKizQehEQTcmy9YleuGpVybq9xImKhNOTTqWn2ghKlqKiEgtk4ye7EeltWsktKNRWzgARGIDDr+dJ08/pu5/dDPycHnSdPP6bub3Qz8nFvbKvWTdmeJnR+NVkvwlr4Yi1E8jC/S2ydp9LzDT6K1c282tKxmYZxkEEfvfehgeqJNXctuNsporZM5le21oT54O5/vpf9XbiT/mfv15vD8GlPhuxGW1qnG0Fcx7pl/1duJN+Z/fXu7x/hpT4bsVW/wDW+Q+0QntvmZOm0z6Q14eDlfCTFdCxkkEcItDvu2ZK8LRqVtVF2YZlKiyWXVsKAcSkkHtSQRnh3IhReyVp6o582rnHH+cM/JxPpdQlakNG31M7AiKNK3peUuyhpi7rgaabSENoRU3glKQMAABXAAdUNpsgU2n3hpnO1W7pGWuGfRVnWUTVVaTNOpbDbZCAtwKISConGcZJ7sJ/c8g1SrlqtMYWtbUnOvy6FL9EUocUkE9/AiQdJNdLr01tx6g0Sm0aalnptU0pU224VhakpSQClYGMJHV3YrvrLphOsmqfa/ejzixLIP8AE63fexnyYPnDsf1G2771s+TEJ7OOu126kagvW/WqZRpaVRT3ZoLlG3Er3kqQAO2WRjtj1RPtzz7tMtup1FhKFPSsm8+hK/QlSEFQBx1ZEcx1sRtrGXqysMiaw2LZIBxZ1u+9bPkwg+0XJykhrbdUnISrEpLNTiUtssNhCEDokHASOA5mJCZ2t9QihJXQbY7YA/tL3X/5kSFaui9r6y29Kam3HP1aSq9wJMzNMyDqEsIUCW8IC0KUBhA5k8cxXUrac7rOknsIuGEnN7ClBoNclrv82aLTakWXJPojNyqHtzIdzu7wOM4HLuQzIsSyOXzm2771s+TC3384rZbclGbDSKom5Atc2ayekLZYwEbnR7mM9KrOc8hyjmhtb6hY40K2PyL3ykZeqy5t6dDPVdKxtbrG1NiWQCCLNtzn/RbPkxWnWwkVuoJQlKEpm3kpAGAAHFYAidvPb6hFQHmFbGM/yL3ykQHNvqmZx+aWlKVvOrdUByBUoqOPbh+mqevO+KvsVsbY7+w16SjnhiZ/QiNZt7jOl9F8No8Q7Gz2GvSVc8MTP6ERIerunNE1MoMrRq7NT8tLy00JpCpNaUqKglScEqSoYwoxGWC6gsfWUhS1OBK99MyBqRa4/wA5k/Hoizo8j7MLlVNmyybOp01d9OqtfenaGyupSzUw80WluMAupCwGwSklIzgg46xEa+e31CUgYoVscRk/SXvlIdcO04NflFVngcn85GmvxzrdeYH9Lvf9oYH5n6MUS7z/AIuW8WuFbvCuTVz3VVLjnmmWpqpTKpl5DIIQlSuYTkk49cx1+j+sVy6XytSlqDT6VNIqDrbjpnELUUlCSBu7qh3euKba2arYOvKJrcCzd5Sw2qU+QqsmuSqclKzsqvG+zMNJcQrByMpUCDggGNKqw7HAJ+c23OX9FseTEC6EbQt439qfS7WqtJoUvKTaH1OOSzbocBQ0pYwVLI5gdUM6RkY7scyxHqO0y9GWwZEqomQOyngnAAcVjHrmHV2QLXtmq6KSc3VLco8/MqnZpJemZFt1ZAcIA3lJJwIHNkvT1TilmtXMCpRUR2Qz1nP8nHBXhqVWtnyvO6aWfJU+oUqUQiabfqiVrfKnsrUCW1JTgHlw9uLbLBeu2vrJEQ1Hc/SdHtlsS9lWrQJuz5dq3JmZqK2n3qUgSi3UBpSglSm90kZ44PDMQTpLddz1jVK1qXV7krNQkJurS7MzKzU866082pYCkLQpRCkkcCCCDEtWHXJvadqr9tX2yzTJSjM+aEuuj5bcW4o9GQouFYKcE8gDnriRrU2YbGt26KZcElV7hcmabNtzTKHXmihSkK3gFANg44d2PBYtSbH6zRQ2NuXpJQFiWQk8LNt33rZ8mEP1buy56VqfdNKpNyVmQkJSrTDEtKy08600y2lZCUIQlQCUgcAAMCLFOqIKunZhsa4bnqdwTtYuFuZqM25NPIaeaCEqWoqITlsnHHrMT6a5UJ3xt1ZYDbOX2NJOWvG0K7OXfLM3HMy9SS0w/VUCbcbb6FKilKnd4hOSTgcMmOi2raVSbU0imKxa9MkqFUkTss2mbprCZZ5KVLwpIW2AoAjmM8Y4S+q/M7MdTYtexmGKnJ1hk1B9dYy44lwHosJLZQN3CRzBOeuPDaWo9Z2hLga00vGSkKfSZpC5xT9LStD4WwApIBcUpOCefD2ocUYvxR4YsMAvDPikFsXze65tgfPjcZy6gEeaj/Hth/aizZPoePcheVbKGn8q0qZRWrlUtodIkKmGcZTxH733oi9W1tqDukCg2x+Re+UgtUanBq8oVk0+PznKbXv/ABBXF95K/q7cRrR61WKOt1dHq1Qpq3QEuKlJlbJWByBKSMw1lm6U0DXmgs6o3ZOVOQrFWUtD7FNcQiXSGVFlO6FpUoZSgE5J45iNdp7R63NLafQZihT9VmlVF95t0TjiFBIQlJG7upT3Tzh9Vycqj16fSJsrbm46TS6CXhds5rNaUnOXTXZmWeqSEuMvVF1aFjdVwKSrBHrxYKPQj2Ire2eeOuVm+FG/gqix8HtRE2uADD4SjSklTmVi6k+mLc3hic8euOf3YeOvbLdhVisz9WmKxcaH52ZcmXAh9oJClrKiAC3yyTiFs2k9PKPpnfElQqJNT8zLzFOTNKXOLSpYWXFpwN1IGMJHVFdWoRztHWS2UsvMzb7HNNptW1kTJ1Wnyk/L+ZcyvopllLqN4FvB3VAjPE8e/DqN2NZLbiXUWfbyVoUFJUmmMggjiCDu84TTYj9PFPgma/S3D2xFrCeJKtMBshBBBEkpmIIzBBCEEEEEIsm399iVreEnfEmFg0xrcnbeo1u3BUA6ZOnVFqZf6JO8vcScnA6zDUbeEhUJ+1LZTISM3NqRUXSpMuwtwpHQniQkHEKSLbuL1PVn3ve8mOrpcGkAznajIsyI542rNLwOLVw+948uA7Vml/8AJXD73jy4TA25cXqerPve95MY+dy4/U9WPe97yYOx1fhnvabI5/nrNLv5O4fe8eXGRtWaXfyVw+948uEv+dy4vU7Wfe97yYPnduL1PVn3ve8mDsdX4Ydosjoees0u/krh97x5cY89Zpd/J3D73jy4S/53Li9T1Z973vJg+du4vU9Wfe97yYOx0w7RZOl12uulXvqpWLmoomRIThZ6LshvcX2rSEHKcnHFJiafmfv18u8/4aU+G7C5C27j9T1Z973vJhmtg2mVKQrF2Kn6bOyYXLyoQZiXW3vYU7nG8BmPdRgUkDynlOTaCY18YIjMEcmdGJPdmzNqbU7pq9RljQegm5999vfnlBW6txShkdHwOCI1nnWNU+7b3vgr5OHrjGIq7ZZJ+zJE702tGs7O9xLvvUISyqO/LqpqPMx0zDvTOKStOUkJ7XDauOe5Eh1TaR05uKlzVAkEVwTlTZVJS/SyISjpHQW07x3uAyoZMevbekZye0flGZGTmZp0VphRQwypxWA27xwkE4hQLPt+4E3dRVKoNXQlNSliVKkHQAA8jJJ3YorRb14j9YpmNR2L0kkjZX1TSlABt44AB+qCvk4bfQ62alZ+lNAtqsdB2fIS6m3ugc30ZLilcDgZ4EdUdqB+mAxHbqHtGGlCUqhyIpXzQP8Adlm/6c5+lmFwsm2aleN0yNtUYy/Z88pSWenc3EZShSjk4OOCT1QzW3rTKlUJq0OwKdOzgbROb/Y8ut3dyWsZ3QccoirZgodalNdrXmJqi1OXaQ+7vOOybiEp+kODiSnAi+httGfjJLVzbNoNlfVPu2974K+TgOyxqn3be98FfJw9YHAQGJe22yjsyRXdL75ouz3by9P9QEzaqyZhdQBprXZDPRO4Ce3JT23aKyMdyOpO1Xpdn9ruH3vHlxDW2lRqvO60dkSVJqE00aVLJ32JVxxOQpzIykEZiFBblxY+x6s+973kxSmnrtAdupiWtdDtHQRw69tGafXfRZ20qSitio1uXcp0oXpIIb6Z9JbRvK3jup3lDJwcCIaRsr6ppQkb1vEgAfXBXycR/pzbtfb1Dtp1yg1ZCEVeUUpSpF0JSA8jJJKeAiysDhCrW7McV+c2i8fm/lEVOyxqmeu3vfBXyccDqppncmms3ISlyGQLs82txnsV8uDCCAc5SMcVCLKIUjbxptUn7mtZVPpk9OJRJTIWZeWW4EkuIwDug4jWn1Tu4Vpm3TqqZEhTQC7aXY2rFKuetdkmQlW30udjt768raUgYTkZ4kQ1Z2q9LgM7lwe948uEt+du4vU9Wfe97yYPncuLrt6s48HveTFFlFdpyxiq7XQYEtFZWl5lDqc7q0hQz3CMwrm0VoTfd96ozlx0I0jsF6WYaT2RNlteUJweAQevvw0FOGJCXBGCGk/oEfviOVXa1ZysvdA4wYoeltFntm2szVyajdEqSq8uJCWFLUZlfSpV0h3gQnA3UnjxiVba2k9OrguOnUGQRXBN1GZblmC5IhKN9ZwMne4DJjmNu6nz8/ZluIkJGbm1Iqi1KTLsKcKR0KuJCQcQuWi9BrrOr1nvPUOqtNt1qVUtbki6lKQHBkklOAItFa3JxH6yYs1TbF6SxvriGLl2k9OqDcNRoU+iuGbp0y5LPlqRCkb6FFJwd7iMjnEzYiuXWWg113Vy73WaHVXWnK1NKQtEk6pKgXDgghOCIm01S2Eho2+xkA2yXNUqJP7SNZlbm04DKZGkS5p8yKqsyy+lKukG6kBWRuqHHPOPLp7p9cGgt0Mai34ZJVFlmlyjgpzxfe33gEowgpTkZ5nMd5sJ0+ekLJuJE9IzUotdVSpKX2FNkjoUjICgMiOl2y5SbnNEppiSlZiadNQlT0bDSnFYDnE4SCYdxCr8H9vSL2ArxPOauZ2pNMZhlcu2i4At1JbSTTxjKhgfb9+IQb2WNU+RVb2PCCvk4iiUty4TNsZt+sDDqDnzPe+6H9mLQQCBHtp7Njh+c8Qcfx+UWqwNT7Z0OtaV00vVM+qu0srXMmQl+nYw8suo3VkpJ7Vac8Bg5ERhtWat2rqbIW+xbaakldPffcf7LluiGFpSBjic8jHi2taNWpzXmvzEnR6nMsqRKhLjMm4tBxLoBwQkgxFHzt3F6nqz73veTFFVKEizzPOLexuaeU2Wk1ekbX1Kt64amHjJU+eS++GUby90AjgOGTxhvhtV6X4H0u4fe8eXCX/O3cXqerPve95MHzt3H6nqz73veTG7aa7TlphLXQYEdDz1ml38lcPvePLiO9T7Xqe0bXJe9NO+x00yRlhTHvNNZl3emSpThwkBWU7rqeOeee5C5/O3cXqerPve95MOXsNSU7I6X1VmekpqUcNacUETDKm1EdC1xAUAcRPZWlC706xyO1p2t0nP7Neh186f6mC4K/5k9hCQel/2NNlxe8soxwKBw7U9cM/BBEFljWHcZUiBBgQgggjE3AwQQQQhBBBBCBjGB3/bjMEEJjA7/twY9f24zBBCGPX9uDHr+3BBBCYx6/twY9f24zBBCYwO/wC3GYIIIQgggghCCCCCEIxgd/24zBBCEEEEEJjHr+3Gcev7cEEEIQQQQQmCPX9uDA7p9uMwQQmMev7cZggghCMYjMEEJjd759uDHr+3GYIIQgggghAjMYx6/txmCCEIMev7cEEEIYxBBBBCGPX9uCCCCEwRnu+3Bu98+3GYIITG73z7cGO+fbjMEEJgAd/24zBBBCEEEEEIQQQQQhBBBBCEEEEEJjMGYIIITMYzBBBCZgJggghDMBMEEEIRjMEEEIZgggghM5gggghMZgzwggghMxjMEEEIZjMEEEIQQQQQhAIIIIQEHXBBBCEEEEEIQQQQQhBBBBCGYxmCCCEzGMwQR5CZjEEEEJmMZggj2EzBBBBCEYzBBBCZzwjGYIIITOYxmCCCEMxmCCCEIIII8hP/2Q==" alt="QR Tanda Tangan Penerima" />
              </div>
              <div class="kwt-sign-line">${escapeHtml(k.penerima || restoName)}</div>
            </div>
          </div>
        </div>`;
    }

    function onKwitansiBuktiChange(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(ev) {
        const img = new Image();
        img.onload = function() {
          const maxDim = 1400;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const k = initKwitansiState();
          k.bukti_transfer = canvas.toDataURL('image/jpeg', 0.86);
          k.bukti_nama = file.name || 'bukti-transfer.jpg';
          renderTables();
        };
        img.onerror = function() {
          const k = initKwitansiState();
          k.bukti_transfer = ev.target.result || '';
          k.bukti_nama = file.name || 'bukti-transfer';
          renderTables();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    function removeKwitansiBukti() {
      const k = initKwitansiState();
      k.bukti_transfer = '';
      k.bukti_nama = '';
      renderTables();
    }

    function buildKwitansiBuktiHtml() {
      const k = initKwitansiState();
      if (!k.bukti_transfer) return '';
      const nominalNum = Number(k.nominal) || 0;
      const tglKwitansi = k.tanggal ? fmtShortIdDate(k.tanggal) : '-';
      return `
        <div class="kwt-bukti-sheet" id="kwitansiBuktiSheet">
          <div class="kwt-bukti-head">
            <div class="kwt-bukti-title">Bukti Transfer Pembayaran</div>
            <div class="kwt-bukti-meta">No: ${escapeHtml(k.nomor || '-')} &bull; ${escapeHtml(tglKwitansi)}</div>
          </div>
          <div style="font-size:12px;color:#334155;margin-bottom:8px;">
            <strong>${escapeHtml(k.terima_dari || '-')}</strong> &mdash; Rp ${fmt(nominalNum)} (${escapeHtml(k.metode || '-')})
          </div>
          <div class="kwt-bukti-img-wrap">
            <img class="kwt-bukti-img" src="${k.bukti_transfer}" alt="Bukti Transfer" />
          </div>
        </div>`;
    }

    function saveKwitansiPdf() {
      const k = initKwitansiState();
      const sheetHtml = buildKwitansiPreviewHtml();
      const buktiHtml = buildKwitansiBuktiHtml();
      const hasBukti = Boolean(k.bukti_transfer);
      const safeNo = String(k.nomor || 'kwitansi-reservasi').replace(/[^a-zA-Z0-9_-]/g, '_');
      const win = window.open('', '_blank', 'width=900,height=700');
      if (!win) {
        alert('Izinkan pop-up browser agar fitur Simpan PDF dapat dibuka.');
        return;
      }
      const docHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(safeNo)}</title>
  <style>
    @page { size: A5 landscape; margin: 6mm; }
    * { box-sizing: border-box; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    html, body { margin: 0; padding: 0; background: #fff; color: #0f172a; ${hasBukti ? '' : 'height: 100%; overflow: hidden;'} }
    .kwt-page-break { page-break-before: always; break-before: page; }
    .kwt-bukti-sheet { border: 1.5px solid #0f172a; border-radius: 8px; padding: 12px 16px; page-break-inside: avoid; break-inside: avoid; }
    .kwt-bukti-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f172a; padding-bottom: 6px; margin-bottom: 8px; }
    .kwt-bukti-title { font-size: 14px; font-weight: 800; letter-spacing: 0.04em; color: #ea580c; text-transform: uppercase; }
    .kwt-bukti-meta { font-size: 11px; color: #334155; font-weight: 700; }
    .kwt-bukti-img-wrap { display: flex; align-items: center; justify-content: center; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 8px; height: 104mm; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .kwt-bukti-img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
    .kwitansi-sheet { position: relative; overflow: hidden; border: 1.5px solid #0f172a; border-radius: 8px; padding: 14px 18px; page-break-inside: avoid; break-inside: avoid; }
    .kwitansi-sheet > *:not(.kwt-watermark) { position: relative; z-index: 1; }
    .kwt-watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 250px; max-width: 60%; height: auto; opacity: 0.22; pointer-events: none; z-index: 5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .kwt-sign-col { display: flex; flex-direction: column; align-items: center; }
    .kwt-sign-space { height: 64px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; margin-top: 2px; }
    .kwt-qr-img { width: 60px; height: 60px; object-fit: contain; display: block; }
    .kwt-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 8px; }
    .kwt-brand { display: flex; align-items: center; gap: 10px; }
    .kwt-logo { width: 44px; height: 44px; border-radius: 8px; object-fit: cover; border: 1px solid #cbd5e1; }
    .kwt-title-box { text-align: right; }
    .kwt-title { font-size: 15px; font-weight: 800; letter-spacing: 0.04em; color: #ea580c; text-transform: uppercase; margin: 0; }
    .kwt-no { font-size: 11.5px; color: #334155; margin-top: 2px; font-weight: 700; }
    .kwt-table { width: 100%; border-collapse: collapse; margin: 4px 0 8px; font-size: 12.5px; line-height: 1.3; }
    .kwt-table td { border: none; padding: 3px 4px; vertical-align: top; }
    .kwt-table td.kwt-lbl { width: 145px; color: #475569; font-weight: 600; }
    .kwt-table td.kwt-sep { width: 12px; text-align: center; }
    .kwt-terbilang { background: #fff7ed; border: 1px dashed #fdba74; border-radius: 6px; padding: 5px 10px; font-size: 11.5px; font-style: italic; font-weight: 600; color: #9a3412; margin-bottom: 8px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .kwt-amount-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 8px; }
    .kwt-amount-box { display: inline-block; background: #0f172a; color: #fff; font-size: 16px; font-weight: 800; padding: 5px 14px; border-radius: 6px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .kwt-status-pill { display: inline-block; padding: 3px 12px; border-radius: 999px; font-size: 10.5px; font-weight: 700; text-transform: uppercase; border: 1px solid #cbd5e1; background: #f1f5f9; color: #0f172a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .kwt-status-pill.lunas { background: #d1fae5; border-color: #6ee7b7; color: #065f46; }
    .kwt-status-pill.dp { background: #fef3c7; border-color: #fcd34d; color: #92400e; }
    .kwt-sign-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 8px; text-align: center; font-size: 11.5px; }
    .kwt-sign-line { margin-top: 4px; border-top: 1px solid #475569; padding-top: 3px; font-weight: 700; display: inline-block; min-width: 150px; }
  </style>
</head>
<body>
  ${sheetHtml}
  ${hasBukti ? `<div class="kwt-page-break">${buktiHtml}</div>` : ''}
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  <\/script>

  <div id="dashDetailModalBg" class="modal-bg hidden" onclick="if(event.target===this) closeDashDetailModal()">
    <div class="modal-box" style="max-width:760px;width:95%;">
      <div class="modal-head">
        <h3 id="dashDetailModalTitle" style="margin:0;font-size:17px;">Rincian</h3>
        <button type="button" class="icon-btn" onclick="closeDashDetailModal()" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="modal-body" id="dashDetailModalBody" style="max-height:70vh;overflow:auto;"></div>
    </div>
  </div>

</body>
</html>`;
      win.document.open();
      win.document.write(docHtml);
      win.document.close();
    }

    
    // ==================== FORM INVOICE TAGIHAN (TERPISAH DARI KWITANSI) ====================
    function initInvoiceState() {
      if (!state.invoiceForm) {
        const today = (document.getElementById('datePicker')?.value || new Date().toLocaleDateString('en-CA'));
        const ymd = today.replace(/-/g, '');
        state.invoiceForm = {
          no_invoice: 'INV-' + ymd + '-001',
          tanggal: today,
          jatuh_tempo: today,
          nama_klien: '',
          kontak_klien: '',
          tanggal_acara: today,
          keterangan: 'Paket Prasmanan / Reservasi',
          qty: 1,
          harga_satuan: 0,
          dp_dibayar: 0,
          catatan: 'Pembayaran dapat dilakukan via Transfer / Cash / QRIS.'
        };
      }
      return state.invoiceForm;
    }

    function switchKwitansiSubTab(sub) {
      state.kwitansiSubTab = sub === 'invoice' ? 'invoice' : 'kwitansi';
      renderTables();
    }

    function resetInvoiceForm() {
      state.invoiceForm = null;
      initInvoiceState();
      renderTables();
    }

    function onInvoiceFieldChange(field, val) {
      const inv = initInvoiceState();
      if (field === 'qty' || field === 'harga_satuan' || field === 'dp_dibayar') {
        inv[field] = Math.max(0, Number(String(val || '0').replace(/[^0-9.]/g, '')) || 0);
      } else {
        inv[field] = val;
      }
      const prev = document.getElementById('invoicePreviewCard');
      if (prev) prev.innerHTML = buildInvoicePreviewInnerHtml(inv);
    }

    function buildInvoicePreviewInnerHtml(inv) {
      const cfg = state.settings || {};
      const restoName = cfg.app_name || 'SANGKURIANG RESTO';
      const restoAddr = cfg.receipt_address || 'Jl. Raya Cijambe-Subang KM 11';
      const restoPhone = cfg.receipt_phone || '0813-6429-9777';
      const logoSrc = cfg.logo_url || '';
      const qty = Number(inv.qty) || 0;
      const harga = Number(inv.harga_satuan) || 0;
      const total = qty * harga;
      const dp = Number(inv.dp_dibayar) || 0;
      const sisa = Math.max(0, total - dp);
      const tglStr = inv.tanggal || '-';
      const jtStr = inv.jatuh_tempo || '-';
      const acaraStr = inv.tanggal_acara || '-';
      const fmtRp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

      return `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:2px solid #f97316;padding-bottom:12px;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:10px;">
            ${logoSrc ? `<img src="${escapeHtml(logoSrc)}" alt="Logo" style="width:44px;height:44px;border-radius:10px;object-fit:cover;" />` : ''}
            <div>
              <div style="font-weight:800;font-size:16px;color:#0f172a;">${escapeHtml(restoName.toUpperCase())}</div>
              <div style="font-size:11px;color:#64748b;">${escapeHtml(restoAddr)}</div>
              <div style="font-size:11px;color:#64748b;">Telp: ${escapeHtml(restoPhone)}</div>
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:800;font-size:18px;color:#f97316;letter-spacing:0.5px;">INVOICE</div>
            <div style="font-size:12px;color:#334155;">No: <b>${escapeHtml(inv.no_invoice || '-')}</b></div>
            <div style="font-size:11px;color:#64748b;">Tanggal: ${escapeHtml(tglStr)}</div>
            <div style="font-size:11px;color:#dc2626;">Jatuh Tempo: ${escapeHtml(jtStr)}</div>
          </div>
        </div>
        <div style="margin-bottom:14px;font-size:12.5px;color:#334155;line-height:1.5;">
          <div><span style="color:#64748b;">Kepada Yth:</span> <b>${escapeHtml(inv.nama_klien || '-')}</b></div>
          ${inv.kontak_klien ? `<div><span style="color:#64748b;">Kontak:</span> ${escapeHtml(inv.kontak_klien)}</div>` : ''}
          <div><span style="color:#64748b;">Tanggal Acara:</span> ${escapeHtml(acaraStr)}</div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-bottom:14px;">
          <thead>
            <tr style="background:#f8fafc;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;">
              <th style="text-align:left;padding:8px 6px;color:#334155;">Keterangan</th>
              <th style="text-align:center;padding:8px 6px;color:#334155;">Qty</th>
              <th style="text-align:right;padding:8px 6px;color:#334155;">Harga</th>
              <th style="text-align:right;padding:8px 6px;color:#334155;">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td style="padding:10px 6px;color:#0f172a;">${escapeHtml(inv.keterangan || '-')}</td>
              <td style="padding:10px 6px;text-align:center;color:#0f172a;">${qty}</td>
              <td style="padding:10px 6px;text-align:right;color:#0f172a;">${fmtRp(harga)}</td>
              <td style="padding:10px 6px;text-align:right;font-weight:700;color:#0f172a;">${fmtRp(total)}</td>
            </tr>
          </tbody>
        </table>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;font-size:13px;margin-bottom:14px;">
          <div>Total Tagihan: <b>${fmtRp(total)}</b></div>
          ${dp > 0 ? `<div>DP / Uang Muka: <b style="color:#059669;">- ${fmtRp(dp)}</b></div>` : ''}
          <div style="margin-top:4px;padding:6px 12px;border-radius:8px;background:#0f172a;color:#ffffff;font-weight:800;font-size:14px;">
            Sisa Tagihan: ${fmtRp(sisa)}
          </div>
        </div>
        <div style="font-size:11.5px;color:#64748b;border-top:1px dashed #cbd5e1;padding-top:10px;">
          <b>Catatan:</b> ${escapeHtml(inv.catatan || '-')}
        </div>
      `;
    }

    function printInvoicePdf() {
      const inv = initInvoiceState();
      const bodyHtml = buildInvoicePreviewInnerHtml(inv);
      const win = window.open('', '_blank', 'width=800,height=650');
      if (!win) { alert('Popup diblokir browser. Izinkan popup untuk mencetak PDF Invoice.'); return; }
      win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(inv.no_invoice || 'Invoice')}</title>
        <style>body{font-family:Arial,sans-serif;padding:24px;color:#0f172a;max-width:720px;margin:0 auto;} @media print{body{padding:0;}}</style>
        </head><body>${bodyHtml}</body></html>`);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 250);
    }

    function buildInvoiceSection() {
      const inv = initInvoiceState();
      return `
        <div class="master-toolbar">
          <div class="master-subtabs">
            <button type="button" class="master-subtab" onclick="switchKwitansiSubTab('kwitansi')">
              <i class="fa-solid fa-receipt"></i><span>Form Kwitansi Pembayaran</span>
            </button>
            <button type="button" class="master-subtab active" onclick="switchKwitansiSubTab('invoice')">
              <i class="fa-solid fa-file-invoice-dollar"></i><span>Form Invoice</span>
            </button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-outline" onclick="resetInvoiceForm()">
              <i class="fa-solid fa-rotate-left"></i><span>Baru / Reset</span>
            </button>
            <button type="button" class="btn-primary" onclick="printInvoicePdf()">
              <i class="fa-solid fa-file-pdf"></i><span>Cetak / PDF Invoice</span>
            </button>
          </div>
        </div>
        <div class="kwitansi-grid">
          <div class="card">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="field">
                <label>No. Invoice</label>
                <input type="text" value="${escapeHtml(inv.no_invoice)}" oninput="onInvoiceFieldChange('no_invoice', this.value)" />
              </div>
              <div class="field">
                <label>Tanggal Invoice</label>
                <input type="date" value="${escapeHtml(inv.tanggal)}" onchange="onInvoiceFieldChange('tanggal', this.value)" />
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="field">
                <label>Jatuh Tempo</label>
                <input type="date" value="${escapeHtml(inv.jatuh_tempo)}" onchange="onInvoiceFieldChange('jatuh_tempo', this.value)" />
              </div>
              <div class="field">
                <label>Tanggal Acara</label>
                <input type="date" value="${escapeHtml(inv.tanggal_acara)}" onchange="onInvoiceFieldChange('tanggal_acara', this.value)" />
              </div>
            </div>
            <div class="field">
              <label>Ditagihkan Kepada (Nama / Instansi)</label>
              <input type="text" value="${escapeHtml(inv.nama_klien)}" placeholder="Contoh: Ibu Rina / PT Maju Jaya" oninput="onInvoiceFieldChange('nama_klien', this.value)" />
            </div>
            <div class="field">
              <label>Kontak / No. HP Klien</label>
              <input type="text" value="${escapeHtml(inv.kontak_klien)}" placeholder="08xxxxxxxxxx" oninput="onInvoiceFieldChange('kontak_klien', this.value)" />
            </div>
            <div class="field">
              <label>Keterangan / Paket Tagihan</label>
              <textarea rows="2" oninput="onInvoiceFieldChange('keterangan', this.value)" placeholder="Contoh: Paket Prasmanan Reservasi">${escapeHtml(inv.keterangan)}</textarea>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="field">
                <label>Jumlah (Qty / Pax)</label>
                <input type="number" min="0" value="${inv.qty}" oninput="onInvoiceFieldChange('qty', this.value)" />
              </div>
              <div class="field">
                <label>Harga Satuan (Rp)</label>
                <input type="number" min="0" value="${inv.harga_satuan || ''}" placeholder="0" oninput="onInvoiceFieldChange('harga_satuan', this.value)" />
              </div>
            </div>
            <div class="field">
              <label>DP / Sudah Dibayar (Rp)</label>
              <input type="number" min="0" value="${inv.dp_dibayar || ''}" placeholder="0" oninput="onInvoiceFieldChange('dp_dibayar', this.value)" />
            </div>
            <div class="field">
              <label>Catatan Pembayaran</label>
              <textarea rows="2" oninput="onInvoiceFieldChange('catatan', this.value)">${escapeHtml(inv.catatan)}</textarea>
            </div>
          </div>
          <div class="card" id="invoicePreviewCard" style="background:#ffffff;color:#0f172a;">
            ${buildInvoicePreviewInnerHtml(inv)}
          </div>
        </div>`;
    }

    function buildKwitansiSection() {
      const k = initKwitansiState();
      const metodeList = ['Transfer', 'Cash', 'QRIS'];
      const statusList = ['DP / Uang Muka', 'Pelunasan', 'Lunas'];
      if (state.kwitansiSubTab === 'invoice') return buildInvoiceSection();
      return `
        <div class="master-toolbar">
          <div class="master-subtabs">
            <button type="button" class="master-subtab active" onclick="switchKwitansiSubTab('kwitansi')">
              <i class="fa-solid fa-receipt"></i><span>Form Kwitansi Pembayaran</span>
            </button>
            <button type="button" class="master-subtab" onclick="switchKwitansiSubTab('invoice')">
              <i class="fa-solid fa-file-invoice-dollar"></i><span>Form Invoice</span>
            </button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-outline" onclick="resetKwitansiForm()">
              <i class="fa-solid fa-rotate-left"></i><span>Baru / Reset</span>
            </button>
            <button type="button" class="btn-outline" id="btnSaveKwitansi" onclick="saveKwitansiToSupabase()" style="border-color:var(--accent);color:var(--accent);">
              <i class="fa-solid fa-floppy-disk"></i><span>${k.id ? 'Update Riwayat' : 'Simpan Riwayat'}</span>
            </button>
            <button type="button" class="btn-primary" onclick="saveKwitansiPdf()">
              <i class="fa-solid fa-file-pdf"></i><span>Simpan PDF</span>
            </button>
          </div>
        </div>
        <div class="kwitansi-grid">
          <div class="card">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="field">
                <label>No. Kwitansi</label>
                <input type="text" value="${escapeHtml(k.nomor)}" oninput="onKwitansiInput('nomor', this.value)" />
              </div>
              <div class="field">
                <label>Tanggal Kwitansi</label>
                <input type="date" value="${escapeHtml(k.tanggal)}" onchange="onKwitansiInput('tanggal', this.value)" />
              </div>
            </div>
            <div class="field">
              <label>Telah Terima Dari (Nama / Instansi)</label>
              <input type="text" value="${escapeHtml(k.terima_dari)}" oninput="onKwitansiInput('terima_dari', this.value)" placeholder="Contoh: Ibu Rina / PT Maju Jaya" />
            </div>
            <div style="display:grid;grid-template-columns:1.3fr 0.7fr;gap:10px;">
              <div class="field">
                <label>Tanggal Acara Reservasi</label>
                <input type="date" value="${escapeHtml(k.tgl_acara)}" onchange="onKwitansiInput('tgl_acara', this.value)" />
              </div>
              <div class="field">
                <label>Jumlah Pax</label>
                <input type="number" min="0" value="${escapeHtml(k.jumlah_pax)}" oninput="onKwitansiInput('jumlah_pax', this.value)" placeholder="50" />
              </div>
            </div>
            <div class="field">
              <label>Keterangan / Paket Reservasi</label>
              <textarea class="kwt-textarea" oninput="onKwitansiInput('keterangan', this.value)" placeholder="Contoh: DP Reservasi Prasmanan / Paket Nasi Liwet...">${escapeHtml(k.keterangan)}</textarea>
            </div>
            <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:10px;">
              <div class="field">
                <label>Nominal Pembayaran (Rp)</label>
                <input type="number" min="0" inputmode="numeric" value="${escapeHtml(k.nominal)}" oninput="onKwitansiInput('nominal', this.value)" placeholder="500000" />
              </div>
              <div class="field">
                <label>Metode Pembayaran</label>
                <select onchange="onKwitansiInput('metode', this.value)">
                  ${metodeList.map(m => `<option value="${escapeHtml(m)}" ${k.metode === m ? 'selected' : ''}>${escapeHtml(m)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="field">
                <label>Status Pembayaran</label>
                <select onchange="onKwitansiInput('status', this.value)">
                  ${statusList.map(s => `<option value="${s}" ${k.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label>Nama Penerima</label>
                <input type="text" value="${escapeHtml(k.penerima)}" oninput="onKwitansiInput('penerima', this.value)" />
              </div>
            </div>
            <div class="field" style="margin-bottom:0;padding-top:8px;border-top:1px dashed var(--border);">
              <label>Bukti Transfer (Halaman ke-2 PDF)</label>
              <div class="kwt-upload-row">
                <input type="file" id="kwtBuktiFile" accept="image/*" onchange="onKwitansiBuktiChange(event)" style="font-size:12.5px;flex:1;min-width:180px;" />
                ${k.bukti_transfer ? `<button type="button" class="btn-outline" style="padding:6px 10px;font-size:12px;color:var(--red);" onclick="removeKwitansiBukti()"><i class="fa-solid fa-trash"></i> Hapus</button>` : ''}
              </div>
              ${k.bukti_nama ? `<div style="font-size:11.5px;color:var(--muted);margin-top:5px;">Terunggah: <strong>${escapeHtml(k.bukti_nama)}</strong></div>` : `<div style="font-size:11.5px;color:var(--muted);margin-top:5px;">Opsional. Jika diunggah, akan dicetak di halaman ke-2 PDF.</div>`}
            </div>
          </div>
          <div>
            <div id="kwitansiPreviewWrap">${buildKwitansiPreviewHtml()}</div>
            <div id="kwitansiBuktiPreviewWrap">${buildKwitansiBuktiHtml()}</div>
          </div>
        </div>
        <div class="master-toolbar" style="margin-top:6px;">
          <div class="master-search-wrap" style="max-width:300px;">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="text" id="kwtSearchInp" value="${escapeHtml(state.kwitansiSearch || '')}" oninput="onKwitansiFilterChange()" placeholder="Cari nomor / nama / keterangan..." />
          </div>
          <select id="kwtStatusFilterSel" onchange="onKwitansiFilterChange()" style="padding:8px 12px;border:1px solid var(--border);border-radius:10px;font-size:13px;background:#f8fafc;color:var(--text-dark);">
            <option value="ALL" ${(state.kwitansiStatusFilter || 'ALL') === 'ALL' ? 'selected' : ''}>Semua Status</option>
            <option value="DP / Uang Muka" ${state.kwitansiStatusFilter === 'DP / Uang Muka' ? 'selected' : ''}>DP / Uang Muka</option>
            <option value="Pelunasan" ${state.kwitansiStatusFilter === 'Pelunasan' ? 'selected' : ''}>Pelunasan</option>
            <option value="Lunas" ${state.kwitansiStatusFilter === 'Lunas' ? 'selected' : ''}>Lunas</option>
          </select>
        </div>
        <div id="kwitansiHistoryWrap">${buildKwitansiHistoryHtml()}</div>`;
    }

    // ==================== MODUL DATA QRIS & PENGELUARAN QRIS ====================
    async function fetchQrisData() {
      if (!sb) return;
      try {
        const [expRes, salesRes] = await Promise.all([
          sb.from('qris_pengeluaran').select('*').order('tanggal', { ascending: false }).order('id', { ascending: false }),
          sb.from('sales').select('*').ilike('metode', 'qris').order('tanggal', { ascending: false }).order('id', { ascending: false })
        ]);
        if (!expRes.error && Array.isArray(expRes.data)) {
          state.qrisList = expRes.data.map(r => ({
            id: r.id,
            tanggal: r.tanggal || '',
            keterangan: r.keterangan || '',
            nominal: Number(r.nominal) || 0
          }));
        }
        if (!salesRes.error && Array.isArray(salesRes.data)) {
          state.qrisSalesAll = salesRes.data.map(r => ({
            rowIndex: r.id,
            tanggal: r.tanggal || '',
            kasir: r.kasir || '',
            ket: r.ket || '',
            metode: r.metode || 'QRIS',
            nominal: Number(r.nominal) || 0
          }));
        }
      } catch (e) {}
    }

    let qrisModalMode = 'masuk';

    function setQrisModalMode(mode) {
      qrisModalMode = mode === 'pengeluaran' ? 'pengeluaran' : 'masuk';
      document.querySelectorAll('#qrisModalTabs button').forEach(b => {
        b.classList.toggle('active', b.dataset.qmode === qrisModalMode);
      });
      const lblNom = document.getElementById('labelNominalQris');
      const lblKet = document.getElementById('labelKetQris');
      const inpKet = document.getElementById('fKetQris');
      if (lblNom) lblNom.textContent = qrisModalMode === 'pengeluaran' ? 'Nominal Pengeluaran' : 'Nominal QRIS';
      if (lblKet) lblKet.textContent = qrisModalMode === 'pengeluaran' ? 'Keterangan Pengeluaran' : 'Keterangan';
      if (inpKet) inpKet.placeholder = qrisModalMode === 'pengeluaran' ? 'Contoh: MDR / Biaya Admin QRIS' : 'Contoh: Meja 04 / Reservasi QRIS';
    }

    function openQrisMasukModal() {
      document.getElementById('entryForm').reset();
      document.getElementById('fRowIndex').value = '';
      document.getElementById('fOrderId').value = '';
      document.getElementById('fTanggal').value = document.getElementById('datePicker').value;
      document.getElementById('modalTitle').textContent = 'Tambah Data QRIS';
      document.getElementById('modalTabs').style.display = 'none';
      setModalType('qris');
      setQrisModalMode('masuk');
      const bg = document.getElementById('modalBg');
      bg.classList.add('open');
      bg.scrollTop = 0;
    }

    function openQrisModal(rawIdx = null) {
      const form = document.getElementById('qrisForm');
      if (form) form.reset();
      const item = (rawIdx !== null && state.qrisList[rawIdx]) ? state.qrisList[rawIdx] : null;
      if (item) {
        document.getElementById('qrisModalTitle').textContent = 'Edit Pengeluaran QRIS';
        document.getElementById('qId').value = item.id;
        document.getElementById('qTanggal').value = item.tanggal || '';
        document.getElementById('qKeterangan').value = item.keterangan || '';
        document.getElementById('qNominal').value = item.nominal || '';
      } else {
        document.getElementById('qrisModalTitle').textContent = 'Input Data';
        document.getElementById('qId').value = '';
        document.getElementById('qTanggal').value = document.getElementById('datePicker').value || '';
      }
      const bg = document.getElementById('qrisModalBg');
      if (bg) bg.classList.add('open');
    }

    function closeQrisModal() {
      const bg = document.getElementById('qrisModalBg');
      if (bg) bg.classList.remove('open');
    }

    async function submitQrisForm(e) {
      e.preventDefault();
      if (!sb || state.saving || state.actionBusy) return;
      const id = document.getElementById('qId').value;
      const tanggal = document.getElementById('qTanggal').value;
      const keterangan = document.getElementById('qKeterangan').value.trim();
      const nominal = Number(document.getElementById('qNominal').value) || 0;
      if (!tanggal || !keterangan || nominal < 0) {
        alert('Tanggal, keterangan, dan nominal pengeluaran QRIS wajib diisi.');
        return;
      }
      const payload = { tanggal, keterangan, nominal };
      state.saving = true;
      const btn = document.getElementById('btnQrisSave');
      if (btn) btn.disabled = true;
      setLoading('Menyimpan pengeluaran QRIS...');
      try {
        const res = id
          ? await sb.from('qris_pengeluaran').update(payload).eq('id', id)
          : await sb.from('qris_pengeluaran').insert(payload);
        if (res.error) throw res.error;
        closeQrisModal();
        await fetchQrisData();
        renderTables();
        setLoading('Berhasil disimpan');
        window.setTimeout(() => { if (document.getElementById('statusLoading').textContent === 'Berhasil disimpan') setLoading(''); }, 2500);
      } catch (err) {
        setLoading('');
        alert('Gagal menyimpan pengeluaran QRIS: ' + (err && err.message ? err.message : err) + '\n\nPastikan tabel "qris_pengeluaran" sudah dibuat di Supabase SQL Editor.');
      } finally {
        state.saving = false;
        if (btn) btn.disabled = false;
      }
    }

    async function deleteQrisPengeluaran(rawIdx) {
      if (!sb || state.actionBusy) return;
      if (typeof hasPerm === 'function' && !hasPerm('hapus')) {
        alert('Anda tidak punya akses untuk menghapus data.');
        return;
      }
      const item = (state.qrisList || [])[rawIdx];
      if (!item || !confirm(`Hapus pengeluaran QRIS "${item.keterangan}"?`)) return;
      state.actionBusy = true;
      setLoading('Menghapus...');
      try {
        const res = await sb.from('qris_pengeluaran').delete().eq('id', item.id);
        if (res.error) throw res.error;
        await fetchQrisData();
        renderTables();
        setLoading('');
      } catch (err) {
        setLoading('');
        alert('Gagal menghapus: ' + (err && err.message ? err.message : err));
      } finally {
        state.actionBusy = false;
      }
    }

    function buildQrisSection() {
      const salesRows = (Array.isArray(state.qrisSalesAll) && state.qrisSalesAll.length)
        ? state.qrisSalesAll
        : ((state.data && Array.isArray(state.data.sales)) ? state.data.sales : []);
      const qrisSales = salesRows.filter(r => String(r.metode || '').trim().toLowerCase() === 'qris');

      // Data QRIS dirinci per transaksi, tanggal terbaru di atas
      const qrisRows = qrisSales.slice().sort((a, b) => String(b.tanggal || '').localeCompare(String(a.tanggal || '')));
      const totalQris = qrisRows.reduce((acc, r) => acc + (Number(r.nominal) || 0), 0);

      const qrisExpList = state.qrisList || [];
      const totalExpQris = qrisExpList.reduce((acc, r) => acc + (Number(r.nominal) || 0), 0);
      const bersihQris = totalQris - totalExpQris;

      const qrisBody = qrisRows.length ? qrisRows.map((r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${escapeHtml(fmtShortIdDate(r.tanggal))}</td>
          <td>${escapeHtml(r.kasir || '-')}</td>
          <td>${escapeHtml(r.ket || r.keterangan || '-')}</td>
          <td class="num right">${fmt(r.nominal)}</td>
        </tr>`).join('') : `<tr><td colspan="5" class="empty">Belum ada transaksi QRIS.</td></tr>`;

      const expRows = qrisExpList.length ? qrisExpList.map((r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${escapeHtml(fmtShortIdDate(r.tanggal))}</td>
          <td>${escapeHtml(r.keterangan || '-')}</td>
          <td class="num right" style="color:var(--red);">${fmt(r.nominal)}</td>
          <td class="center" style="white-space:nowrap;">
            <button type="button" class="icon-btn edit" title="Edit" onclick="openQrisModal(${i})"><i class="fa-solid fa-pen"></i></button>
            ${hasPerm('hapus') ? `<button type="button" class="icon-btn del" title="Hapus" onclick="deleteQrisPengeluaran(${i})"><i class="fa-solid fa-trash"></i></button>` : ''}
          </td>
        </tr>`).join('') : `<tr><td colspan="5" class="empty">Belum ada pengeluaran QRIS.</td></tr>`;

      const canAdd = hasPerm('tambah');

      return `
        <div class="card stats-3">
          <div>
            <div class="label">Total QRIS</div>
            <div class="big-num amber">${fmt(totalQris)}</div>
          </div>
          <div>
            <div class="label">Pengeluaran QRIS</div>
            <div class="big-num red">${fmt(totalExpQris)}</div>
          </div>
          <div>
            <div class="label">Saldo QRIS</div>
            <div class="big-num green">${fmt(bersihQris)}</div>
          </div>
        </div>

        <div class="table-card">
          <div class="table-head">
            <span>Data QRIS</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Tanggal</th>
                  <th>Kasir</th>
                  <th>Keterangan</th>
                  <th class="right">Nominal QRIS</th>
                </tr>
              </thead>
              <tbody>${qrisBody}</tbody>
              ${qrisRows.length ? `<tfoot><tr style="font-weight:700;font-size:14px;background:var(--surface-soft);border-top:2px solid var(--border);">
                <td colspan="4" style="font-size:14px;">Total QRIS</td>
                <td class="num right" style="font-size:14px;">${fmt(totalQris)}</td>
              </tr></tfoot>` : ''}
            </table>
          </div>
        </div>

        <div class="table-card">
          <div class="table-head">
            <span>Pengeluaran QRIS</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Tanggal</th>
                  <th>Keterangan</th>
                  <th class="right">Nominal</th>
                  <th class="center">Aksi</th>
                </tr>
              </thead>
              <tbody>${expRows}</tbody>
              ${qrisExpList.length ? `<tfoot><tr style="font-weight:700;font-size:14px;background:var(--surface-soft);border-top:2px solid var(--border);">
                <td colspan="3" style="font-size:14px;">Total Pengeluaran QRIS</td>
                <td class="num right" style="font-size:14px;color:var(--red);">${fmt(totalExpQris)}</td>
                <td></td>
              </tr></tfoot>` : ''}
            </table>
          </div>
        </div>`;
    }

    bootApp();
  