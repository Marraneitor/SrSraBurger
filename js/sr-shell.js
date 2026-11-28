// Shell de navegación compartido para todas las páginas internas (admin).
// - Barra superior fija de una sola línea + menú lateral agrupado por secciones.
// - Misma navegación en todas las pestañas para que se sienta como una sola plataforma.
// - Expone window.srAdminKey: la clave del servidor (ADMIN_KEY) se pide UNA sola vez
//   por dispositivo y se recuerda, en lugar de pedir contraseña en cada página.
(function () {
  // ── Clave del servidor (recordada en este dispositivo) ──────────────────────
  const ADMIN_KEY_STORAGE = 'sr_admin_key';
  function readKey() {
    try {
      const stored = localStorage.getItem(ADMIN_KEY_STORAGE) || '';
      if (stored) return stored;
      // Migrar claves viejas guardadas solo por sesión
      const legacy = sessionStorage.getItem(ADMIN_KEY_STORAGE) || '';
      if (legacy) localStorage.setItem(ADMIN_KEY_STORAGE, legacy);
      return legacy;
    } catch (_) {
      return '';
    }
  }
  window.srAdminKey = {
    get: () => readKey().trim(),
    has: () => !!readKey().trim(),
    set(value) {
      try { localStorage.setItem(ADMIN_KEY_STORAGE, String(value || '').trim()); } catch (_) {}
    },
    clear() {
      try { localStorage.removeItem(ADMIN_KEY_STORAGE); sessionStorage.removeItem(ADMIN_KEY_STORAGE); } catch (_) {}
    },
    // Devuelve la clave guardada o la pide una sola vez (queda guardada en el dispositivo)
    ensure(message) {
      let key = readKey().trim();
      if (key) return key;
      key = String(window.prompt(message || 'Clave del servidor (ADMIN_KEY). Se pedirá solo una vez en este dispositivo:') || '').trim();
      if (key) window.srAdminKey.set(key);
      return key;
    },
    headers(extra) {
      const key = readKey().trim();
      return Object.assign({}, extra || {}, key ? { 'x-admin-key': key } : {});
    }
  };

  try {
    const current = (location.pathname.split('/').pop() || '').toLowerCase();

    // Nunca mostrar la navegación interna en páginas de clientes.
    const blockedPages = new Set(['', 'index.html', 'paginaburger.html', 'tuenvio.html', 'cliente.html']);
    if (blockedPages.has(current)) return;

    const html = document.documentElement;
    const body = document.body;
    if (
      (html && html.getAttribute('data-sr-shell') === '0') ||
      (body && body.getAttribute('data-sr-shell') === '0')
    ) {
      return;
    }

    html.classList.add('sr-dark');
    if (body) body.classList.add('sr-app', 'sr-has-shell');

    // Navegación agrupada (mismo orden y nombres que el Centro de Control)
    const groups = [
      {
        title: 'Operación',
        links: [
          { href: 'pedido-manual.html', label: 'Pedidos', icon: 'fa-clipboard-check' },
          { href: 'controldeenvios.html', label: 'Control de envíos', icon: 'fa-motorcycle' },
          { href: 'repartidor.html', label: 'Repartidor', icon: 'fa-route' },
          { href: 'notifi.html', label: 'WhatsApp', icon: 'fa-comments' },
          { href: 'botconf.html', label: 'Bot / IA', icon: 'fa-robot' }
        ]
      },
      {
        title: 'Clientes',
        links: [
          { href: 'clientes.html', label: 'Clientes y puntos', icon: 'fa-users', also: ['clientes-admin.html'] },
          { href: 'Codigos.html', label: 'Códigos de descuento', icon: 'fa-ticket' },
          { href: 'Publicidad.html', label: 'Publicidad', icon: 'fa-bullhorn' }
        ]
      },
      {
        title: 'Menú, costos e inventario',
        links: [
          { href: 'admin.html', label: 'Menú y servicio', icon: 'fa-sliders' },
          { href: 'Productos.html', label: 'Productos y costos', icon: 'fa-burger' },
          { href: 'ingredientes.html', label: 'Ingredientes', icon: 'fa-carrot' },
          { href: 'inventario.html', label: 'Inventario', icon: 'fa-boxes-stacked' },
          { href: 'admin-burger-images.html', label: 'Imágenes del menú', icon: 'fa-images' }
        ]
      },
      {
        title: 'Reportes',
        links: [
          { href: 'data.html', label: 'Estadísticas', icon: 'fa-chart-line' },
          { href: 'Ganancias.html', label: 'Ganancias', icon: 'fa-sack-dollar' },
          { href: 'itemsvendidos.html', label: 'Ítems vendidos', icon: 'fa-ranking-star' },
          { href: 'insumosgastados.html', label: 'Insumos gastados', icon: 'fa-fire' },
          { href: 'Historialdepedidos.html', label: 'Historial', icon: 'fa-clock-rotate-left' }
        ]
      },
      {
        title: 'Ajustes',
        links: [
          { href: 'configuracion.html', label: 'Configuración', icon: 'fa-gear' },
          { href: 'paginaburger.html', label: 'Ver página web', icon: 'fa-store', external: true }
        ]
      }
    ];

    const quickLinks = [
      { href: 'pedido-manual.html', label: 'Pedidos', icon: 'fa-clipboard-check' },
      { href: 'controldeenvios.html', label: 'Envíos', icon: 'fa-motorcycle' },
      { href: 'clientes.html', label: 'Clientes', icon: 'fa-users' }
    ];

    function escapeHtml(s) {
      return String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    const isActive = (l) => [l.href].concat(l.also || []).some((h) => String(h).toLowerCase() === current);

    let pageLabel = '';
    groups.forEach((g) => g.links.forEach((l) => { if (!pageLabel && isActive(l)) pageLabel = l.label; }));
    if (!pageLabel) pageLabel = String(document.title || '').replace(/\s+[-–—|].*$/, '').trim();

    const brandName = (window.RESTAURANT_CONFIG && window.RESTAURANT_CONFIG.name) || 'SR & SRA BURGER';

    const header = document.createElement('header');
    header.className = 'sr-shell';
    header.setAttribute('data-sr-shell-bar', '1');
    header.innerHTML = `
      <div class="sr-shell__bar">
        <button class="sr-shell__menu-btn" type="button" aria-label="Abrir menú" aria-controls="sr-shell-drawer" aria-expanded="false">
          <i class="fa-solid fa-bars" aria-hidden="true"></i>
        </button>
        <a class="sr-shell__brand" href="master.html" aria-label="Ir al Centro de Control">
          <span class="sr-shell__logo" aria-hidden="true"><i class="fa-solid fa-burger"></i></span>
          <span class="sr-shell__brand-name">${escapeHtml(brandName)}</span>
        </a>
        <span class="sr-shell__sep" aria-hidden="true">/</span>
        <span class="sr-shell__page" title="${escapeHtml(pageLabel)}">${escapeHtml(pageLabel)}</span>
        <nav class="sr-shell__quick" aria-label="Accesos rápidos">
          ${quickLinks
            .map((l) => `<a class="sr-shell__quick-link${isActive(l) ? ' is-active' : ''}" href="${l.href}" title="${escapeHtml(l.label)}"><i class="fa-solid ${l.icon}" aria-hidden="true"></i><span>${escapeHtml(l.label)}</span></a>`)
            .join('')}
        </nav>
      </div>
    `;

    // El menú lateral va fuera de la barra: un ancestro con backdrop-filter rompería position: fixed
    const drawerWrap = document.createElement('div');
    drawerWrap.className = 'sr-shell-layer';
    drawerWrap.innerHTML = `
      <div class="sr-shell__overlay" aria-hidden="true"></div>
      <aside class="sr-shell__drawer" id="sr-shell-drawer" aria-label="Navegación principal" aria-hidden="true">
        <div class="sr-shell__drawer-head">
          <a class="sr-shell__home${current === 'master.html' ? ' is-active' : ''}" href="master.html">
            <i class="fa-solid fa-house" aria-hidden="true"></i><span>Centro de Control</span>
          </a>
          <button class="sr-shell__close" type="button" aria-label="Cerrar menú"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>
        <div class="sr-shell__groups">
          ${groups
            .map((g) => `
              <div class="sr-shell__group">
                <div class="sr-shell__group-title">${escapeHtml(g.title)}</div>
                ${g.links
                  .map((l) => `<a class="sr-shell__link${isActive(l) ? ' is-active' : ''}" href="${l.href}"${l.external ? ' target="_blank" rel="noopener"' : ''}${isActive(l) ? ' aria-current="page"' : ''}><i class="fa-solid ${l.icon}" aria-hidden="true"></i><span>${escapeHtml(l.label)}</span>${l.external ? '<i class="fa-solid fa-arrow-up-right-from-square sr-shell__ext" aria-hidden="true"></i>' : ''}</a>`)
                  .join('')}
              </div>`)
            .join('')}
        </div>
        <div class="sr-shell__drawer-foot">
          <button class="sr-shell__key-btn" type="button">
            <i class="fa-solid fa-key" aria-hidden="true"></i>
            <span class="sr-shell__key-label"></span>
          </button>
        </div>
      </aside>
    `;

    function mount() {
      if (!document.body || document.querySelector('[data-sr-shell-bar]')) return;
      document.body.classList.add('sr-app', 'sr-has-shell');
      document.body.prepend(header);
      document.body.appendChild(drawerWrap);

      const menuBtn = header.querySelector('.sr-shell__menu-btn');
      const closeBtn = drawerWrap.querySelector('.sr-shell__close');
      const overlay = drawerWrap.querySelector('.sr-shell__overlay');
      const drawer = drawerWrap.querySelector('.sr-shell__drawer');
      const keyBtn = drawerWrap.querySelector('.sr-shell__key-btn');
      const keyLabel = drawerWrap.querySelector('.sr-shell__key-label');

      const setOpen = (open) => {
        document.body.classList.toggle('sr-shell-open', open);
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
        if (open) {
          const active = drawer.querySelector('.sr-shell__link.is-active') || drawer.querySelector('.sr-shell__link');
          if (active) setTimeout(() => active.focus({ preventScroll: false }), 50);
        }
      };

      const renderKey = () => {
        keyLabel.textContent = window.srAdminKey.has()
          ? 'Clave del servidor guardada'
          : 'Guardar clave del servidor';
        keyBtn.classList.toggle('is-set', window.srAdminKey.has());
      };

      menuBtn.addEventListener('click', () => setOpen(!document.body.classList.contains('sr-shell-open')));
      closeBtn.addEventListener('click', () => setOpen(false));
      overlay.addEventListener('click', () => setOpen(false));
      drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && document.body.classList.contains('sr-shell-open')) {
          setOpen(false);
          menuBtn.focus();
        }
      });

      keyBtn.addEventListener('click', () => {
        const hasKey = window.srAdminKey.has();
        const msg = hasKey
          ? 'Clave del servidor guardada en este dispositivo.\nEscribe una nueva para reemplazarla, o deja vacío y acepta para borrarla:'
          : 'Clave del servidor (ADMIN_KEY). Se usa para WhatsApp, marcar pagado y publicidad. Se guarda en este dispositivo:';
        const value = window.prompt(msg, '');
        if (value === null) return;
        if (String(value).trim()) window.srAdminKey.set(value);
        else window.srAdminKey.clear();
        renderKey();
      });

      renderKey();
    }

    if (document.body) mount();
    else document.addEventListener('DOMContentLoaded', mount);
  } catch (_) {
    // noop
  }
})();
