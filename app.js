const storageKey = 'daymark-work-log';
const seededEntries = [
  { text: 'Reviewed sprint priorities and aligned next steps with the team.', kra: 'Delivery & execution', hours: 2.5, time: 'Today, 10:42 AM' },
  { text: 'Mapped the first draft of the customer onboarding journey.', kra: 'Customer experience', hours: 1.75, time: 'Yesterday, 4:18 PM' },
  { text: 'Blocked 30 minutes for a course on better stakeholder updates.', kra: 'Learning & growth', hours: 0.5, time: 'Yesterday, 11:06 AM' }
];
let entries = JSON.parse(localStorage.getItem(storageKey) || 'null') || seededEntries;
const list = document.getElementById('activityList');
const form = document.getElementById('workForm');
const workInput = document.getElementById('workInput');
const hoursInput = document.getElementById('hoursInput');

function renderEntries() {
  list.innerHTML = entries.slice(0, 3).map((entry) => `<div class="activity-item"><i class="activity-dot"></i><div><p>${escapeHtml(entry.text)}</p><small>${entry.time} · <strong>${escapeHtml(entry.kra)}</strong> · ${entry.hours}h</small></div></div>`).join('') || '<p class="empty-state">Your saved work will appear here.</p>';
}

function escapeHtml(value) {
  return value.replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
}

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 2600);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = workInput.value.trim();
  const hours = Number(hoursInput.value);
  if (!text || !hours) return;
  entries.unshift({ text, kra: document.getElementById('kraInput').value, hours, time: 'Just now' });
  localStorage.setItem(storageKey, JSON.stringify(entries));
  renderEntries();
  const currentHours = entries.reduce((total, entry) => total + Number(entry.hours), 0);
  document.getElementById('hoursMetric').innerHTML = `${currentHours.toFixed(1)}<span>h</span>`;
  workInput.value = '';
  hoursInput.value = '';
  showToast('Work added to your daily log');
});

document.getElementById('focusLogButton').addEventListener('click', () => {
  document.getElementById('logPanel').scrollIntoView({ behavior: 'smooth', block: 'center' });
  window.setTimeout(() => workInput.focus(), 350);
});
document.getElementById('historyButton').addEventListener('click', () => showToast(`${entries.length} work entries in your log`));
document.getElementById('filterButton').addEventListener('click', () => showToast('Showing all activity'));
document.getElementById('todayButton').addEventListener('click', () => showToast('You are viewing today'));
workInput.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') form.requestSubmit();
});
renderEntries();
