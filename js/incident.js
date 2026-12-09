'use strict';

(() => {
  const STORAGE_KEY = (window.NETDESK && window.NETDESK.storageKeys.incidents) || 'netdesk-incidents';
  const form = document.getElementById('incidentForm');
  const tableBody = document.getElementById('incidentTableBody');
  const description = document.getElementById('description');
  const descriptionCount = document.getElementById('descriptionCount');
  const dateInput = document.getElementById('incidentDate');
  const alertBox = document.getElementById('incidentAlert');
  const clearButton = document.getElementById('clearIncidents');

  if (!form || !tableBody) return;

  // Neutralise les caractères spéciaux HTML : un texte saisi par l'utilisateur
  // s'affiche tel quel au lieu d'être exécuté comme du code (protection contre l'injection XSS).
  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getIncidents() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (error) { console.warn('Impossible de lire le stockage local', error); return []; }
  }

  function saveIncidents(incidents) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(incidents));
  }

  function createReference() {
    const date = new Date();
    const stamp = `${String(date.getFullYear()).slice(-2)}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const random = Math.floor(100 + Math.random() * 900);
    return `INC-${stamp}-${random}`;
  }

  function priorityClass(priority) {
    const classes = { 'Faible': 'text-bg-secondary', 'Moyenne': 'text-bg-info', 'Élevée': 'text-bg-warning', 'Critique': 'text-bg-danger' };
    return classes[priority] || 'text-bg-secondary';
  }

  function renderIncidents() {
    const incidents = getIncidents();
    clearButton.disabled = incidents.length === 0;
    if (!incidents.length) {
      tableBody.innerHTML = '<tr><td colspan="6" class="text-center py-5 text-body-secondary">Aucun incident enregistré sur cet appareil.</td></tr>';
      return;
    }

    tableBody.innerHTML = incidents.slice().reverse().map(item => {
      const id = escapeHTML(item.id);
      const shortDescription = escapeHTML(item.description.slice(0, 55)) + (item.description.length > 55 ? '…' : '');
      return `
      <tr>
        <td><strong>${id}</strong><br><small class="text-body-secondary">${escapeHTML(item.date)}</small></td>
        <td>${escapeHTML(item.firstName)} ${escapeHTML(item.lastName)}<br><small class="text-body-secondary">${escapeHTML(item.service)}</small></td>
        <td>${escapeHTML(item.type)}<br><small class="text-body-secondary">${shortDescription}</small></td>
        <td><span class="badge ${priorityClass(item.priority)}">${escapeHTML(item.priority)}</span></td>
        <td><span class="badge ${item.status === 'Résolu' ? 'text-bg-success' : 'text-bg-primary'}">${escapeHTML(item.status)}</span></td>
        <td><div class="btn-group btn-group-sm" role="group" aria-label="Actions pour ${id}"><button class="btn btn-outline-success" type="button" data-action="toggle" data-id="${id}">${item.status === 'Résolu' ? 'Rouvrir' : 'Résoudre'}</button><button class="btn btn-outline-danger" type="button" data-action="delete" data-id="${id}">Supprimer</button></div></td>
      </tr>`;
    }).join('');
  }

  function showSuccess() {
    alertBox.classList.remove('d-none');
    requestAnimationFrame(() => alertBox.classList.add('show'));
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function localISODate() {
    const date = new Date();
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 10);
  }

  dateInput.value = localISODate();
  description.addEventListener('input', () => { descriptionCount.textContent = String(description.value.length); });
  alertBox.querySelector('.btn-close').addEventListener('click', () => { alertBox.classList.remove('show'); window.setTimeout(() => alertBox.classList.add('d-none'), 150); });

  form.addEventListener('submit', event => {
    event.preventDefault();
    event.stopPropagation();
    form.classList.add('was-validated');
    if (!form.checkValidity()) return;

    const incident = {
      id: createReference(),
      lastName: document.getElementById('lastName').value.trim(),
      firstName: document.getElementById('firstName').value.trim(),
      email: document.getElementById('email').value.trim(),
      service: document.getElementById('service').value,
      type: document.getElementById('incidentType').value,
      priority: document.getElementById('priority').value,
      date: dateInput.value,
      description: description.value.trim(),
      status: 'Ouvert',
      createdAt: new Date().toISOString()
    };

    const incidents = getIncidents();
    incidents.push(incident);
    saveIncidents(incidents);
    renderIncidents();
    showSuccess();
    form.reset();
    form.classList.remove('was-validated');
    dateInput.value = localISODate();
    descriptionCount.textContent = '0';
  });

  form.addEventListener('reset', () => window.setTimeout(() => { form.classList.remove('was-validated'); dateInput.value = localISODate(); descriptionCount.textContent = '0'; }, 0));

  tableBody.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const incidents = getIncidents();
    const id = button.dataset.id;

    if (button.dataset.action === 'delete') {
      saveIncidents(incidents.filter(item => item.id !== id));
    } else if (button.dataset.action === 'toggle') {
      const incident = incidents.find(item => item.id === id);
      if (incident) incident.status = incident.status === 'Résolu' ? 'Ouvert' : 'Résolu';
      saveIncidents(incidents);
    }
    renderIncidents();
  });

  clearButton.addEventListener('click', () => {
    if (window.confirm('Supprimer tous les incidents enregistrés sur cet appareil ?')) {
      localStorage.removeItem(STORAGE_KEY);
      renderIncidents();
    }
  });

  renderIncidents();
})();
