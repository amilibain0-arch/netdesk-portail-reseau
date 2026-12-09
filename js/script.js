'use strict';

// Configuration centrale du projet.
// Pour renommer le site ou changer les clés de stockage, il suffit de modifier ce bloc.
window.NETDESK = Object.freeze({
  name: 'NetDesk',
  initials: 'ND',
  storageKeys: Object.freeze({ theme: 'netdesk-theme', incidents: 'netdesk-incidents' })
});

(() => {
  const { name: appName, initials, storageKeys } = window.NETDESK;
  const body = document.body;
  const root = body.dataset.root || '';
  const currentPage = body.dataset.page || 'accueil';

  const navItems = [
    { id: 'accueil', label: 'Accueil', href: 'index.html' },
    { id: 'equipements', label: 'Équipements', href: 'pages/equipements.html' },
    { id: 'services', label: 'Services', href: 'pages/services.html' },
    { id: 'dashboard', label: 'Tableau de bord', href: 'pages/dashboard.html' },
    { id: 'catalogue', label: 'Catalogue', href: 'pages/catalogue.html' },
    { id: 'incident', label: 'Incident', href: 'pages/incident.html' },
    { id: 'faq', label: 'FAQ', href: 'pages/faq.html' },
    { id: 'apropos', label: 'À propos', href: 'pages/apropos.html' }
  ];

  function resolveLink(href) {
    if (root === '') return href;
    return href === 'index.html' ? '../index.html' : href.replace('pages/', '');
  }

  function renderHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const links = navItems.map(item => {
      const active = item.id === currentPage ? ' active' : '';
      const aria = item.id === currentPage ? ' aria-current="page"' : '';
      return `<li class="nav-item"><a class="nav-link${active}"${aria} href="${resolveLink(item.href)}">${item.label}</a></li>`;
    }).join('');

    header.innerHTML = `
      <nav class="navbar navbar-expand-xl site-navbar sticky-top" aria-label="Navigation principale">
        <div class="container">
          <a class="navbar-brand" href="${resolveLink('index.html')}"><span class="brand-mark">${initials}</span><span>${appName}</span></a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-controls="mainNavbar" aria-expanded="false" aria-label="Afficher la navigation"><span class="navbar-toggler-icon"></span></button>
          <div class="collapse navbar-collapse" id="mainNavbar">
            <ul class="navbar-nav ms-auto align-items-xl-center gap-xl-1">${links}</ul>
            <button class="btn btn-outline-primary theme-toggle ms-xl-2 mt-3 mt-xl-0" id="themeToggle" type="button" aria-label="Activer le mode sombre" title="Changer de thème">☾</button>
          </div>
        </div>
      </nav>`;
  }

  function renderFooter() {
    const footer = document.getElementById('site-footer');
    if (!footer) return;
    footer.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="row g-4">
            <div class="col-lg-5"><a class="navbar-brand text-white mb-3" href="${resolveLink('index.html')}"><span class="brand-mark">${initials}</span><span>${appName}</span></a><p>Portail de présentation, de gestion visuelle et de supervision d’une infrastructure réseau d’entreprise.</p><p class="mb-0">Date et heure : <strong id="footerDateTime">--</strong></p></div>
            <div class="col-6 col-lg-2"><h2 class="footer-title">Explorer</h2><ul class="footer-links"><li><a href="${resolveLink('pages/equipements.html')}">Équipements</a></li><li><a href="${resolveLink('pages/services.html')}">Services</a></li><li><a href="${resolveLink('pages/catalogue.html')}">Catalogue</a></li></ul></div>
            <div class="col-6 col-lg-2"><h2 class="footer-title">Assistance</h2><ul class="footer-links"><li><a href="${resolveLink('pages/incident.html')}">Signaler un incident</a></li><li><a href="${resolveLink('pages/faq.html')}">FAQ</a></li><li><a href="${resolveLink('pages/dashboard.html')}">État du réseau</a></li></ul></div>
            <div class="col-lg-3"><h2 class="footer-title">Disponibilité</h2><p><span class="badge text-bg-success">Services opérationnels</span></p><p class="small mb-0">Assistance : lundi–vendredi, 8 h–18 h<br>Urgences critiques : 24 h/24</p></div>
          </div>
          <div class="footer-bottom d-flex flex-column flex-md-row justify-content-between gap-2"><span>© <span id="currentYear"></span> ${appName}</span><span>HTML5 · CSS3 · Bootstrap 5 local · JavaScript natif</span></div>
        </div>
      </footer>
      <button class="back-to-top" id="backToTop" type="button" aria-label="Retour en haut">↑</button>`;
  }

  function initTheme() {
    const button = document.getElementById('themeToggle');
    if (!button) return;

    const saved = localStorage.getItem(storageKeys.theme);
    const systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    let theme = saved || (systemDark ? 'dark' : 'light');

    const apply = value => {
      theme = value;
      document.documentElement.setAttribute('data-bs-theme', value);
      button.textContent = value === 'dark' ? '☀' : '☾';
      button.setAttribute('aria-label', value === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre');
      localStorage.setItem(storageKeys.theme, value);
    };

    apply(theme);
    button.addEventListener('click', () => apply(theme === 'dark' ? 'light' : 'dark'));
  }

  function initBackToTop() {
    const button = document.getElementById('backToTop');
    if (!button) return;
    const updateVisibility = () => button.classList.toggle('show', window.scrollY > 450);
    window.addEventListener('scroll', updateVisibility, { passive: true });
    button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    updateVisibility();
  }

  function initDateTime() {
    const year = document.getElementById('currentYear');
    const dateTime = document.getElementById('footerDateTime');
    if (year) year.textContent = new Date().getFullYear();

    const update = () => {
      if (dateTime) dateTime.textContent = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'medium' }).format(new Date());
    };
    update();
    window.setInterval(update, 1000);
  }

  renderHeader();
  renderFooter();
  initTheme();
  initBackToTop();
  initDateTime();
})();
