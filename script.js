/* ===== State ===== */
let entries = [];
let editId = null; // Track which entry is being edited

/* ===== DOM References ===== */
const form = document.getElementById('entryForm');
const nameInput = document.getElementById('name');
const typeSelect = document.getElementById('type');
const messageInput = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');
const entriesContainer = document.getElementById('entriesContainer');

/* ===== Load entries from localStorage on page load ===== */
document.addEventListener('DOMContentLoaded', () => {
  loadEntries();
  renderEntries();
});

/* ===== Load entries from localStorage ===== */
function loadEntries() {
  const stored = localStorage.getItem('prayerWallEntries');
  if (stored) {
    try {
      entries = JSON.parse(stored);
    } catch (e) {
      entries = [];
    }
  }
}

/* ===== Save entries to localStorage ===== */
function saveEntries() {
  localStorage.setItem('prayerWallEntries', JSON.stringify(entries));
}

/* ===== Format date for display ===== */
function formatDate(dateString) {
  const date = new Date(dateString);
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return date.toLocaleDateString('en-US', options);
}

/* ===== Render all entries ===== */
function renderEntries() {
  if (entries.length === 0) {
    entriesContainer.innerHTML = '<p class="empty-message">No entries yet. Be the first to share!</p>';
    return;
  }

  // Sort newest first
  const sorted = [...entries].reverse();

  entriesContainer.innerHTML = sorted.map(entry => {
    const typeClass = entry.type === 'Testimony' ? 'testimony' : '';
    return `
      <div class="entry-card ${typeClass}" data-id="${entry.id}">
        <div class="entry-header">
          <span class="entry-name">${escapeHtml(entry.name)}</span>
          <span class="entry-type">${escapeHtml(entry.type)}</span>
        </div>
        <div class="entry-message">${escapeHtml(entry.message)}</div>
        <div class="entry-date">${formatDate(entry.date)}</div>
        <div class="entry-actions">
          <button class="btn-edit" onclick="editEntry('${entry.id}')">Edit</button>
          <button class="btn-delete" onclick="deleteEntry('${entry.id}')">Delete</button>
        </div>
      </div>
    `;
  }).join('');
}

/* ===== Escape HTML to prevent XSS ===== */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/* ===== Handle form submit (add or update) ===== */
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const type = typeSelect.value;
  const message = messageInput.value.trim();

  if (!name || !type || !message) return;

  if (editId) {
    // Update existing entry
    entries = entries.map(entry => {
      if (entry.id === editId) {
        return { ...entry, name, type, message, date: new Date().toISOString() };
      }
      return entry;
    });
    editId = null;
    submitBtn.textContent = 'Submit';
  } else {
    // Create new entry
    const newEntry = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2),
      name,
      type,
      message,
      date: new Date().toISOString()
    };
    entries.push(newEntry);
  }

  saveEntries();
  renderEntries();
  form.reset();
});

/* ===== Edit an entry - load it back into the form ===== */
function editEntry(id) {
  const entry = entries.find(e => e.id === id);
  if (!entry) return;

  editId = entry.id;
  nameInput.value = entry.name;
  typeSelect.value = entry.type;
  messageInput.value = entry.message;
  submitBtn.textContent = 'Update Entry';

  // Scroll to form
  form.scrollIntoView({ behavior: 'smooth' });
  nameInput.focus();
}

/* ===== Delete an entry with confirmation ===== */
function deleteEntry(id) {
  if (!confirm('Are you sure you want to delete this entry?')) return;

  entries = entries.filter(e => e.id !== id);
  saveEntries();
  renderEntries();

  // If the deleted entry was being edited, reset the form
  if (editId === id) {
    editId = null;
    submitBtn.textContent = 'Submit';
    form.reset();
  }
}
