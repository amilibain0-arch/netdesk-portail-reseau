'use strict';

(() => {
  const equipment = window.NETWORK_EQUIPMENT || [];
  const grid = document.getElementById('catalogueGrid');
  const pagination = document.getElementById('cataloguePagination');
  const searchInput = document.getElementById('searchEquipment');
  const categoryFilter = document.getElementById('categoryFilter');
  const statusFilter = document.getElementById('statusFilter');
  const resultText = document.getElementById('catalogueResultText');
  const filtersForm = document.getElementById('catalogueFilters');
  const modalBody = document.getElementById('catalogueModalBody');
  const cardTemplate = document.getElementById('catalogueCardTemplate');
  const root = document.body.dataset.root || '';
  const pageSize = 6;
  let currentPage = 1;

  if (!grid || !pagination) return;

  function normalize(value) {
    return value.toLocaleLowerCase('fr-FR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function populateCategories() {
    const categories = [...new Set(equipment.map(item => item.category))].sort((a, b) => a.localeCompare(b, 'fr'));
    categoryFilter.insertAdjacentHTML('beforeend', categories.map(category => `<option value="${category}">${category}</option>`).join(''));
  }

  function getFilteredEquipment() {
    const query = normalize(searchInput.value.trim());
    const category = categoryFilter.value;
    const status = statusFilter.value;

    return equipment.filter(item => {
      const searchable = normalize([item.name, item.category, item.description, item.role, ...item.specs].join(' '));
      const matchesSearch = !query || searchable.includes(query);
      const matchesCategory = !category || item.category === category;
      const matchesStatus = !status || item.status === status;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }

  function createCard(item) {
    const statusClass = item.status === 'Actif' ? 'text-bg-success' : 'text-bg-warning';

    if (cardTemplate) {
      const fragment = cardTemplate.content.firstElementChild.cloneNode(true);
      const statusBadge = fragment.querySelector('.status-badge');
      const image = fragment.querySelector('img');
      const categoryBadge = fragment.querySelector('.category-badge');
      const title = fragment.querySelector('.card-title');
      const description = fragment.querySelector('.card-description');
      const button = fragment.querySelector('button[data-catalogue-id]');

      if (statusBadge) {
        statusBadge.className = `badge ${statusClass} status-badge`;
        statusBadge.textContent = item.status;
      }
      if (image) {
        image.src = `${root}images/${encodeURIComponent(item.image)}`;
        image.alt = `Illustration : ${item.name}`;
      }
      if (categoryBadge) categoryBadge.textContent = item.category;
      if (title) title.textContent = item.name;
      if (description) description.textContent = item.description;
      if (button) button.dataset.catalogueId = item.id;

      return fragment.outerHTML;
    }

    return `
      <div class="col-md-6 col-xl-4">
        <article class="card equipment-card h-100 position-relative">
          <span class="badge ${statusClass} status-badge">${item.status}</span>
          <img src="${root}images/${encodeURIComponent(item.image)}" class="card-img-top" alt="Illustration : ${item.name}">
          <div class="card-body p-4"><span class="badge text-bg-primary align-self-start mb-3">${item.category}</span><h2 class="h5">${item.name}</h2><p class="text-body-secondary">${item.description}</p><button type="button" class="btn btn-primary mt-auto" data-catalogue-id="${item.id}" data-bs-toggle="modal" data-bs-target="#catalogueModal">Consulter la fiche</button></div>
        </article>
      </div>`;
  }

  function renderPagination(totalItems) {
    const pageCount = Math.ceil(totalItems / pageSize);
    if (pageCount <= 1) { pagination.innerHTML = ''; return; }

    const items = [];
    items.push(`<li class="page-item ${currentPage === 1 ? 'disabled' : ''}"><button class="page-link" data-page="${currentPage - 1}" aria-label="Page précédente">‹</button></li>`);
    for (let page = 1; page <= pageCount; page += 1) {
      items.push(`<li class="page-item ${page === currentPage ? 'active' : ''}"><button class="page-link" data-page="${page}" ${page === currentPage ? 'aria-current="page"' : ''}>${page}</button></li>`);
    }
    items.push(`<li class="page-item ${currentPage === pageCount ? 'disabled' : ''}"><button class="page-link" data-page="${currentPage + 1}" aria-label="Page suivante">›</button></li>`);
    pagination.innerHTML = items.join('');
  }

  function render() {
    const filtered = getFilteredEquipment();
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (currentPage > pageCount) currentPage = pageCount;
    const start = (currentPage - 1) * pageSize;
    const visible = filtered.slice(start, start + pageSize);

    resultText.textContent = `${filtered.length} résultat${filtered.length > 1 ? 's' : ''} sur ${equipment.length}`;
    grid.innerHTML = visible.length ? visible.map(createCard).join('') : '<div class="catalogue-empty"><h2 class="h4">Aucun équipement trouvé</h2><p class="text-body-secondary mb-0">Modifiez la recherche ou réinitialisez les filtres.</p></div>';
    renderPagination(filtered.length);
  }

  function showDetails(id) {
    const item = equipment.find(entry => entry.id === id);
    if (!item || !modalBody) return;
    modalBody.innerHTML = `<div class="row g-4"><div class="col-md-5"><img src="${root}images/${encodeURIComponent(item.image)}" class="rounded-4" alt="Illustration : ${item.name}"></div><div class="col-md-7"><div class="d-flex flex-wrap gap-2 mb-2"><span class="badge text-bg-primary">${item.category}</span><span class="badge ${item.status === 'Actif' ? 'text-bg-success' : 'text-bg-warning'}">${item.status}</span></div><h3>${item.name}</h3><p>${item.description}</p><p><strong>Rôle :</strong> ${item.role}</p><ul>${item.specs.map(spec => `<li>${spec}</li>`).join('')}</ul></div></div>`;
  }

  populateCategories();
  render();

  [searchInput, categoryFilter, statusFilter].forEach(control => {
    const eventName = control === searchInput ? 'input' : 'change';
    control.addEventListener(eventName, () => { currentPage = 1; render(); });
  });

  filtersForm.addEventListener('reset', () => window.setTimeout(() => { currentPage = 1; render(); }, 0));
  pagination.addEventListener('click', event => {
    const button = event.target.closest('[data-page]');
    if (!button || button.closest('.disabled')) return;
    currentPage = Number(button.dataset.page);
    render();
    grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  grid.addEventListener('click', event => {
    const button = event.target.closest('[data-catalogue-id]');
    if (button) showDetails(Number(button.dataset.catalogueId));
  });
})();