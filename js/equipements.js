'use strict';

(() => {
  const equipment = window.NETWORK_EQUIPMENT || [];
  const grid = document.getElementById('equipmentGrid');
  const count = document.getElementById('equipmentCount');
  const modalBody = document.getElementById('equipmentModalBody');
  const cardTemplate = document.getElementById('equipmentCardTemplate');
  const root = document.body.dataset.root || '';

  if (!grid) return;

  function badgeClass(status) {
    return status === 'Actif' ? 'text-bg-success' : 'text-bg-warning';
  }

  function createCard(item) {
    const specs = item.specs.slice(0, 3).map(spec => `<li>${spec}</li>`).join('');

    if (cardTemplate) {
      const fragment = cardTemplate.content.firstElementChild.cloneNode(true);
      const statusBadge = fragment.querySelector('.status-badge');
      const image = fragment.querySelector('img');
      const categoryBadge = fragment.querySelector('.category-badge');
      const title = fragment.querySelector('.card-title');
      const description = fragment.querySelector('.card-description');
      const specList = fragment.querySelector('.spec-list');
      const button = fragment.querySelector('button[data-equipment-id]');

      if (statusBadge) {
        statusBadge.className = `badge ${badgeClass(item.status)} status-badge`;
        statusBadge.textContent = item.status;
      }
      if (image) {
        image.src = `${root}images/${encodeURIComponent(item.image)}`;
        image.alt = `Illustration : ${item.name}`;
      }
      if (categoryBadge) categoryBadge.textContent = item.category;
      if (title) title.textContent = item.name;
      if (description) description.textContent = item.description;
      if (specList) specList.innerHTML = specs;
      if (button) button.dataset.equipmentId = item.id;

      return fragment.outerHTML;
    }

    return `
      <div class="col-md-6 col-xl-4">
        <article class="card equipment-card h-100 position-relative">
          <span class="badge ${badgeClass(item.status)} status-badge">${item.status}</span>
          <img src="${root}images/${encodeURIComponent(item.image)}" class="card-img-top" alt="Illustration : ${item.name}">
          <div class="card-body p-4">
            <span class="badge text-bg-primary align-self-start mb-3">${item.category}</span>
            <h2 class="h4">${item.name}</h2>
            <p>${item.description}</p>
            <ul class="spec-list mb-4">${specs}</ul>
            <button class="btn btn-outline-primary mt-auto" type="button" data-equipment-id="${item.id}" data-bs-toggle="modal" data-bs-target="#equipmentModal">Voir les détails</button>
          </div>
        </article>
      </div>`;
  }

  function openDetails(id) {
    const item = equipment.find(entry => entry.id === id);
    if (!item || !modalBody) return;
    modalBody.innerHTML = `
      <div class="row g-4 align-items-center">
        <div class="col-md-5"><img src="${root}images/${encodeURIComponent(item.image)}" class="rounded-4" alt="Illustration : ${item.name}"></div>
        <div class="col-md-7"><span class="badge text-bg-primary mb-2">${item.category}</span><h3>${item.name}</h3><p>${item.description}</p><h4 class="h6 text-uppercase text-body-secondary">Rôle</h4><p>${item.role}</p><h4 class="h6 text-uppercase text-body-secondary">Caractéristiques techniques</h4><ul>${item.specs.map(spec => `<li>${spec}</li>`).join('')}</ul></div>
      </div>`;
  }

  grid.innerHTML = equipment.map(createCard).join('');
  count.textContent = `${equipment.length} équipements`;

  grid.addEventListener('click', event => {
    const button = event.target.closest('[data-equipment-id]');
    if (button) openDetails(Number(button.dataset.equipmentId));
  });
})();
