(function () {
  function init() {
    const nav = document.querySelector('nav');
    if (!nav || document.getElementById('hv-drawer')) return;
    const grup = nav.lastElementChild;
    if (!grup || !grup.querySelector('a, button')) return;
    grup.classList.add('hv-menu-asli');

    const gaya = document.createElement('style');
    gaya.textContent = `
      /* Transisi halus saat sidebar dibuka/tutup */
      nav.hv-top-nav {
        transition: padding-left .22s ease;
      }
      body.hv-has-sidebar > main,
      body.hv-has-sidebar > div:not(#hv-overlay):not(#hv-drawer) {
        transition: margin-left .22s ease;
      }

      /* Di Laptop (>= 768px): saat sidebar terbuka (hv-sidebar-open), konten bergeser memberi ruang */
      @media (min-width: 768px) {
        body.hv-sidebar-open nav.hv-top-nav { padding-left: 17.5rem !important; }
        body.hv-sidebar-open > main,
        body.hv-sidebar-open > div:not(#hv-overlay):not(#hv-drawer) {
          margin-left: 16rem;
        }
        #hv-overlay { display: none !important; }
      }

      /* Sembunyikan link navigasi lama di header atas, sisakan tombol Dark Mode di luar list */
      nav .hv-menu-asli > a,
      nav .hv-menu-asli > button:not(#theme-toggle) {
        display: none !important;
      }

      /* Tombol Hamburger (Muncul di HP maupun Laptop untuk buka/tutup menu) */
      #hv-burger {
        display: inline-flex; align-items: center; justify-content: center;
        width: 2.4rem; height: 2.4rem; margin-right: 0.75rem;
        border-radius: .5rem; border: 1px solid #334155; background: #1e293b; color: #fff; cursor: pointer;
        flex-shrink: 0;
      }
      #hv-burger:hover { background: #334155; }

      /* Overlay gelap khusus HP saat menu dibuka */
      #hv-overlay {
        position: fixed; inset: 0; background: rgba(2,6,23,.6); opacity: 0;
        pointer-events: none; transition: opacity .2s; z-index: 2000;
      }
      body.hv-sidebar-open #hv-overlay { opacity: 1; pointer-events: auto; }

      /* Sidebar List Kiri (Bisa dibuka/tutup di HP & Laptop) */
      #hv-drawer {
        position: fixed; top: 0; bottom: 0; left: 0; width: 16rem; background: #0f172a;
        color: #fff; border-right: 1px solid #1e293b;
        transform: translateX(-100%); transition: transform .22s ease; z-index: 2001;
        display: flex; flex-direction: column; box-shadow: 4px 0 24px rgba(0,0,0,.3); overflow-y: auto;
      }
      body.hv-sidebar-open #hv-drawer { transform: translateX(0); }

      #hv-drawer .hv-kepala {
        display: flex; align-items: center; justify-content: space-between;
        padding: 1.05rem 1rem; border-bottom: 1px solid #1e293b;
      }
      #hv-drawer .hv-brand {
        display: flex; align-items: center; gap: .65rem;
      }
      #hv-drawer .hv-brand img { height: 2rem; width: auto; }
      #hv-drawer .hv-brand span { font-weight: 700; font-size: 1rem; letter-spacing: .02em; }
      #hv-drawer .hv-tutup {
        background: transparent; border: 0; color: #94a3b8; font-size: 1.35rem; line-height: 1;
        padding: .25rem .45rem; border-radius: .375rem; cursor: pointer;
      }
      #hv-drawer .hv-tutup:hover { background: #1e293b; color: #fff; }

      #hv-drawer .hv-label {
        font-size: .7rem; text-transform: uppercase; letter-spacing: .06em;
        color: #64748b; font-weight: 700; padding: .9rem 1rem .4rem;
      }
      #hv-drawer .hv-item {
        display: flex; align-items: center; gap: .6rem; width: calc(100% - 1rem); margin: .15rem .5rem;
        text-align: left; padding: .7rem .85rem; font-size: .9rem; border-radius: .5rem;
        color: #cbd5e1; background: transparent; border: 0; cursor: pointer; text-decoration: none;
      }
      #hv-drawer .hv-item:hover { background: #1e293b; color: #fff; }
      #hv-drawer .hv-item[aria-current="page"] { background: #d97706; color: #fff; font-weight: 600; }
      #hv-drawer .hv-bahaya { color: #fca5a5; margin-top: auto; }
      #hv-drawer .hv-bahaya:hover { background: #991b1b; color: #fff; }
      #hv-drawer .hv-pemisah { height: 1px; background: #1e293b; margin: .6rem .75rem; }
    `;
    document.head.appendChild(gaya);

    nav.classList.add('hv-top-nav');
    document.body.classList.add('hv-has-sidebar');

    // Default: terbuka di laptop (>= 768px) kecuali user pernah menutupnya, tertutup di HP
    const savedState = localStorage.getItem('hv_sidebar_state');
    const isDesktop = window.innerWidth >= 768;
    if ((isDesktop && savedState !== 'closed') || (!isDesktop && savedState === 'open')) {
      document.body.classList.add('hv-sidebar-open');
    }

    // Tombol burger di sebelah kiri judul header (aktif di HP & Laptop)
    const burger = document.createElement('button');
    burger.id = 'hv-burger';
    burger.type = 'button';
    burger.title = 'Buka / Tutup Menu Navigasi';
    burger.setAttribute('aria-label', 'Buka atau tutup menu');
    burger.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    nav.firstElementChild.prepend(burger);

    const overlay = document.createElement('div');
    overlay.id = 'hv-overlay';
    const drawer = document.createElement('aside');
    drawer.id = 'hv-drawer';
    drawer.setAttribute('aria-label', 'Menu utama');

    const kepala = document.createElement('div');
    kepala.className = 'hv-kepala';

    const brand = document.createElement('div');
    brand.className = 'hv-brand';
    const logo = nav.querySelector('img');
    if (logo) {
      const l = document.createElement('img');
      l.src = logo.getAttribute('src');
      l.alt = 'AgniVision';
      brand.appendChild(l);
    }
    const judul = document.createElement('span');
    judul.textContent = 'AgniVision';
    brand.appendChild(judul);

    const btnTutup = document.createElement('button');
    btnTutup.className = 'hv-tutup';
    btnTutup.type = 'button';
    btnTutup.title = 'Tutup Menu';
    btnTutup.innerHTML = '&times;';

    kepala.append(brand, btnTutup);

    const label = document.createElement('div');
    label.className = 'hv-label';
    label.textContent = 'Menu Navigasi';

    const daftar = document.createElement('div');
    daftar.style.display = 'flex';
    daftar.style.flexDirection = 'column';
    daftar.style.flex = '1';
    daftar.style.paddingBottom = '1rem';

    drawer.append(kepala, label, daftar);
    document.body.append(overlay, drawer);

    const normal = (p) => (p === '/' || p === '' ? '/index.html' : p);

    function isi() {
      daftar.innerHTML = '';
      grup.querySelectorAll('a, button').forEach((asli) => {
        // Biarkan tombol Dark Mode tetap di luar list
        if (asli.id === 'theme-toggle') return;

        const teks = asli.textContent.trim().replace(/\s+/g, ' ');
        if (asli.tagName === 'A') {
          const item = document.createElement('a');
          item.className = 'hv-item';
          item.textContent = teks;
          item.href = asli.getAttribute('href');
          if (normal(asli.pathname) === normal(location.pathname)) {
            item.setAttribute('aria-current', 'page');
          }
          // Di HP, otomatis tutup menu saat link diklik
          item.addEventListener('click', () => {
            if (window.innerWidth < 768) tutup();
          });
          daftar.appendChild(item);
        } else {
          if (asli.className.includes('bg-red')) {
            const p = document.createElement('div');
            p.className = 'hv-pemisah';
            daftar.appendChild(p);
          }
          const item = document.createElement('button');
          item.type = 'button';
          item.className = 'hv-item' + (asli.className.includes('bg-red') ? ' hv-bahaya' : '');
          item.textContent = teks;
          item.addEventListener('click', () => {
            if (window.innerWidth < 768) tutup();
            asli.click();
          });
          daftar.appendChild(item);
        }
      });
    }

    function buka() {
      document.body.classList.add('hv-sidebar-open');
      localStorage.setItem('hv_sidebar_state', 'open');
      // Sesuaikan ukuran peta Leaflet jika ada di halaman
      setTimeout(() => { if (typeof map !== 'undefined' && map.invalidateSize) map.invalidateSize(); }, 240);
    }

    function tutup() {
      document.body.classList.remove('hv-sidebar-open');
      localStorage.setItem('hv_sidebar_state', 'closed');
      setTimeout(() => { if (typeof map !== 'undefined' && map.invalidateSize) map.invalidateSize(); }, 240);
    }

    function toggle() {
      if (document.body.classList.contains('hv-sidebar-open')) tutup();
      else buka();
    }

    isi();
    burger.addEventListener('click', toggle);
    btnTutup.addEventListener('click', tutup);
    overlay.addEventListener('click', tutup);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('hv-sidebar-open')) tutup();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();