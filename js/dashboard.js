'use strict';

(() => {
  const counters = document.querySelectorAll('.counter');
  const clock = document.getElementById('digitalClock');
  const table = document.getElementById('dashboardIncidentTable');

  const STORAGE_KEY = (window.NETDESK && window.NETDESK.storageKeys.incidents) || 'netdesk-incidents';

  // Neutralise les caractères spéciaux HTML avant affichage (protection contre l'injection XSS).
  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function readIncidents() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (error) { console.warn('Données incidents invalides', error); return []; }
  }

  function animateCounter(element) {
    const target = Number(element.dataset.target || 0);
    const duration = 1100;
    const startTime = performance.now();
    function update(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.round(target * eased).toLocaleString('fr-FR');
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  function updateIncidentCounters(incidents) {
    const open = incidents.filter(item => item.status !== 'Résolu').length;
    const resolved = incidents.filter(item => item.status === 'Résolu').length;
    const openElement = document.getElementById('openIncidents');
    const resolvedElement = document.getElementById('resolvedIncidents');
    if (openElement) openElement.dataset.target = String(6 + open);
    if (resolvedElement) resolvedElement.dataset.target = String(42 + resolved);
  }

  function renderIncidents(incidents) {
    if (!table) return;
    const fallback = [
      { id: 'INC-2401', service: 'Commercial', priority: 'Élevée', status: 'En cours' },
      { id: 'INC-2398', service: 'Direction', priority: 'Moyenne', status: 'Ouvert' },
      { id: 'INC-2394', service: 'Comptabilité', priority: 'Faible', status: 'Résolu' }
    ];
    const data = incidents.length ? incidents.slice(-4).reverse() : fallback;
    table.innerHTML = data.map(item => {
      const priorityClass = item.priority === 'Critique' ? 'text-bg-danger' : item.priority === 'Élevée' ? 'text-bg-warning' : item.priority === 'Moyenne' ? 'text-bg-info' : 'text-bg-secondary';
      const statusClass = item.status === 'Résolu' ? 'text-bg-success' : 'text-bg-primary';
      return `<tr><td><strong>${escapeHTML(item.id)}</strong></td><td>${escapeHTML(item.service)}</td><td><span class="badge ${priorityClass}">${escapeHTML(item.priority)}</span></td><td><span class="badge ${statusClass}">${escapeHTML(item.status)}</span></td></tr>`;
    }).join('');
  }

  function updateClock() {
    if (clock) clock.textContent = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date());
  }

  const incidents = readIncidents();
  updateIncidentCounters(incidents);
  counters.forEach(animateCounter);
  document.querySelectorAll('[data-progress]').forEach(bar => window.setTimeout(() => { bar.style.width = `${bar.dataset.progress}%`; }, 150));
  renderIncidents(incidents);
  updateClock();
  window.setInterval(updateClock, 1000);
})();
