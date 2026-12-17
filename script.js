document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('record-form');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const exportBtn = document.getElementById('export-btn');

  let savedRecords = JSON.parse(localStorage.getItem('simbaoniRecords')) || [];
  savedRecords.forEach(renderRecord);

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const record = {
      id: Date.now(),
      category: document.getElementById('record-category').value,
      status: document.getElementById('record-status').value,
      date: document.getElementById('record-date').value.trim(),
      title: document.getElementById('record-title').value.trim(),
      description: document.getElementById('record-desc').value.trim()
    };

    savedRecords.push(record);
    persistRecords();
    renderRecord(record);
    form.reset();
    applyActiveFilter();
  });

  function persistRecords() {
    localStorage.setItem('simbaoniRecords', JSON.stringify(savedRecords));
  }

  function deleteRecord(id, element) {
    savedRecords = savedRecords.filter((item) => item.id !== id);
    persistRecords();
    element.remove();
  }

  function renderRecord(record) {
    const badgeClass =
      record.status === 'Completed'
        ? 'badge-completed'
        : record.status === 'Planned'
        ? 'badge-planned'
        : 'badge-active';

    if (record.category === 'activity') {
      const list = document.getElementById('activities-list');
      const item = document.createElement('div');
      item.className = 'activity-item record-card custom-record';
      item.dataset.status = record.status.toLowerCase();
      item.innerHTML = `
        <div class="activity-date">${escapeHTML(record.date)}</div>
        <div class="activity-details">
          <h3>${escapeHTML(record.title)}</h3>
          <p>${escapeHTML(record.description)}</p>
        </div>
        <button type="button" class="btn-delete" aria-label="Delete record">Remove</button>
      `;
      item.querySelector('.btn-delete').addEventListener('click', () => deleteRecord(record.id, item));
      list.prepend(item);
    } else {
      const gridId = record.category === 'event' ? 'events-grid' : 'projects-grid';
      const grid = document.getElementById(gridId);
      const card = document.createElement('article');
      card.className = 'card record-card custom-record';
      card.dataset.status = record.status.toLowerCase();
      card.innerHTML = `
        <div class="card-top">
          <span class="badge ${badgeClass}">${escapeHTML(record.status)}</span>
          <span class="date">${escapeHTML(record.date)}</span>
        </div>
        <h3>${escapeHTML(record.title)}</h3>
        <p>${escapeHTML(record.description)}</p>
        <div class="card-footer">
          <button type="button" class="btn-delete">Remove</button>
        </div>
      `;
      card.querySelector('.btn-delete').addEventListener('click', () => deleteRecord(record.id, card));
      grid.prepend(card);
    }
  }

  function applyActiveFilter() {
    const activeBtn = document.querySelector('.filter-btn.active');
    const filter = activeBtn ? activeBtn.dataset.filter : 'all';

    document.querySelectorAll('.record-card').forEach((card) => {
      if (filter === 'all' || card.dataset.status === filter) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyActiveFilter();
    });
  });

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const dataStr = JSON.stringify(savedRecords, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'simbaoni-family-records.json';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  function escapeHTML(str) {
    return str.replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]));
  }
});// --- Photo Lightbox ---
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");

document.querySelectorAll(".gallery-card img").forEach((img) => {
  img.addEventListener("click", () => {
    const caption = img.closest("figure")?.querySelector("figcaption")?.textContent || img.alt;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = caption;
    lightbox.classList.add("active");
  });
});

function closeLightbox(event) {
  if (event.target === lightbox || event.target.classList.contains("lightbox-close")) {
    lightbox.classList.remove("active");
    lightboxImg.src = "";
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lightbox.classList.contains("active")) {
    lightbox.classList.remove("active");
    lightboxImg.src = "";
  }
});
