import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js';
import { getFirestore, collection, addDoc, getDocs, query, orderBy, serverTimestamp, doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyA5hO2m4Jt3jMUp34hQsAlxQr2mqylhUQI', authDomain: 'kra-management-tool.firebaseapp.com', projectId: 'kra-management-tool',
  storageBucket: 'kra-management-tool.firebasestorage.app', messagingSenderId: '1050335037602', appId: '1:1050335037602:web:17298f766b4b49e31a2ffb', measurementId: 'G-5YW32QGCSG'
};
const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
let entries = [];
let kras = [];
let currentUser;
let isRegisterMode = false;
const weeklyTargetHours = 45;
const adminEmail = 'dinesh@cashinvoice.in';
const list = document.getElementById('activityList');
const form = document.getElementById('workForm');
const workInput = document.getElementById('workInput');
const hoursInput = document.getElementById('hoursInput');
const authForm = document.getElementById('authForm');
const authError = document.getElementById('authError');
const kraSelect = document.getElementById('kraInput');
const attendanceStatus = document.getElementById('attendanceStatus');
const attendanceTimer = document.getElementById('attendanceTimer');
const clockInButton = document.getElementById('clockInButton');
const clockOutButton = document.getElementById('clockOutButton');
const attendanceTimeZone = 'Asia/Kolkata';
const attendanceDateKey = (date = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: attendanceTimeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
document.getElementById('attendanceDateLabel').textContent = new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', timeZone: attendanceTimeZone });
let todayAttendance;
let attendanceTimerId;
document.getElementById('authSwitch').style.display = 'none';
const dynamicView = document.getElementById('dynamicView');
const navItems = document.querySelectorAll('.nav-item[id$="Nav"]');
const mobileMenuButton = document.createElement('button');
mobileMenuButton.className = 'mobile-menu-button';
mobileMenuButton.type = 'button';
mobileMenuButton.setAttribute('aria-label', 'Open navigation menu');
mobileMenuButton.setAttribute('aria-expanded', 'false');
mobileMenuButton.innerHTML = '<span></span><span></span><span></span>';
document.querySelector('.topbar').prepend(mobileMenuButton);
const mobileMenuOverlay = document.createElement('div');
mobileMenuOverlay.className = 'mobile-menu-overlay';
mobileMenuOverlay.hidden = true;
document.body.appendChild(mobileMenuOverlay);
const setMobileMenu = (isOpen) => {
  document.body.classList.toggle('mobile-menu-open', isOpen);
  mobileMenuOverlay.hidden = !isOpen;
  mobileMenuButton.setAttribute('aria-expanded', String(isOpen));
  mobileMenuButton.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
};
mobileMenuButton.addEventListener('click', () => setMobileMenu(!document.body.classList.contains('mobile-menu-open')));
mobileMenuOverlay.addEventListener('click', () => setMobileMenu(false));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMobileMenu(false); });
const todayISO = new Date().toISOString().slice(0, 10);
document.getElementById('workDateInput').value = todayISO;
document.getElementById('kraDateInput').value = todayISO;

function formatTime(entry) {
  if (entry.time) return entry.time;
  if (entry.createdAt?.toDate) return entry.createdAt.toDate().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  return 'Just now';
}

function formatWorkDate(entry) {
  if (!entry.workDate) return formatTime(entry);
  return new Date(`${entry.workDate}T00:00:00`).toLocaleDateString([], { dateStyle: 'medium' });
}

function renderEntries() {
  list.innerHTML = entries.slice(0, 3).map((entry) => `<div class="activity-item"><i class="activity-dot"></i><div><p>${escapeHtml(entry.text)}</p><small>${formatWorkDate(entry)} · <strong>${escapeHtml(entry.kra || 'General work')}</strong> · ${entry.hours}h ${entry.status === 'pending' ? '· PENDING APPROVAL' : ''}</small></div></div>`).join('') || '<p class="empty-state">Your saved work will appear here.</p>';
}

function renderKras() {
  const kraList = document.getElementById('kraList');
  kraSelect.innerHTML = '<option value="">No KRA - general work</option>' + kras.map((kra) => `<option value="${escapeHtml(kra.name)}">${escapeHtml(kra.name)}</option>`).join('');
  document.getElementById('kraCount').textContent = kras.length;
  kraList.innerHTML = kras.map((kra) => `<div class="kra-row"><div class="kra-title"><span class="kra-dot ${kra.color || 'coral'}"></span><span>${escapeHtml(kra.name)}<small>Work logged against this KRA</small></span><strong>${entries.filter((entry) => entry.kra === kra.name).length} logs</strong></div><div class="progress"><i style="width:${Math.min(100, entries.filter((entry) => entry.kra === kra.name).length * 20)}%"></i></div></div>`).join('') || '<p class="empty-state">Create your first KRA to start tracking outcomes.</p>';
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

async function loadEntries() {
  const workQuery = query(collection(db, 'users', currentUser.uid, 'workLogs'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(workQuery);
  entries = snapshot.docs.map((work) => ({ id: work.id, ...work.data() }));
  renderEntries();
  updateHours();
}

async function loadKras() {
  const snapshot = await getDocs(query(collection(db, 'users', currentUser.uid, 'kras'), orderBy('createdAt', 'asc')));
  kras = snapshot.docs.map((kra) => ({ id: kra.id, ...kra.data() }));
  renderKras();
}

function updateHours() {
  const currentHours = entries.reduce((total, entry) => total + Number(entry.hours), 0);
  document.getElementById('hoursMetric').innerHTML = `${currentHours.toFixed(1)}<span>h</span>`;
  document.getElementById('completionMetric').textContent = `${Math.min(100, Math.round((currentHours / weeklyTargetHours) * 100))}%`;
}

function showView(view) {
  document.getElementById('pageIntro').hidden = view !== 'overview';
  document.getElementById('overviewMetrics').hidden = view !== 'overview';
  document.getElementById('overviewDashboard').hidden = view !== 'overview';
  document.getElementById('overviewLower').hidden = view !== 'overview';
  dynamicView.hidden = view === 'overview';
  navItems.forEach((item) => item.classList.toggle('active', item.id === `${view}Nav`));
  if (view === 'overview') return;
  if (view === 'daily') {
    const todayEntries = entries.filter((entry) => entry.workDate === todayISO || (!entry.workDate && entry.createdAt?.toDate && entry.createdAt.toDate().toDateString() === new Date().toDateString()));
    const todayHours = todayEntries.reduce((total, entry) => total + Number(entry.hours), 0);
    dynamicView.innerHTML = `<div class="view-toolbar"><div><button class="back-link" id="backToOverview">← Overview</button><p class="eyebrow">YOUR RECORD</p><h2>Daily logs</h2></div><button class="primary-button" id="viewLogButton">＋ Log work</button></div><div class="daily-summary"><div class="daily-stat"><span>TODAY'S HOURS</span><strong>${todayHours.toFixed(1)}h</strong><span>of 9h target</span></div><div class="daily-stat"><span>TOTAL ENTRIES</span><strong>${entries.length}</strong><span>saved updates</span></div><div class="daily-stat"><span>KRA LINKED</span><strong>${entries.filter((entry) => entry.kra).length}</strong><span>organized entries</span></div></div><div class="daily-table-wrap">${entries.length ? `<table class="data-table"><thead><tr><th>WORK DONE</th><th>KRA</th><th>HOURS</th><th>WORK DATE</th></tr></thead><tbody>${entries.map((entry) => `<tr><td>${escapeHtml(entry.text)}</td><td>${escapeHtml(entry.kra || 'General work')}</td><td>${entry.hours}h</td><td>${formatWorkDate(entry)}</td></tr>`).join('')}</tbody></table>` : '<p class="empty-state">No work logged yet. Capture your first update today.</p>'}</div>`;
    document.getElementById('backToOverview').addEventListener('click', () => showView('overview'));
    document.getElementById('viewLogButton').addEventListener('click', () => { showView('overview'); document.getElementById('logPanel').scrollIntoView({ behavior: 'smooth' }); workInput.focus(); });
  }
  if (view === 'kras') {
    dynamicView.innerHTML = `<div class="view-toolbar"><div><button class="back-link" id="backFromKras">← Overview</button><p class="eyebrow">TRACKING AREAS</p><h2>Key result areas</h2></div><button class="primary-button" id="viewAddKra">＋ Add KRA</button></div><div class="kra-dashboard">${kras.map((kra) => { const work = entries.filter((entry) => entry.kra === kra.name); return `<article class="kra-detail"><div class="kra-detail-head"><div><span class="kra-dot coral"></span><h3>${escapeHtml(kra.name)}</h3></div><strong>${work.reduce((total, entry) => total + Number(entry.hours), 0).toFixed(1)}h</strong></div><p>${work.length} work log${work.length === 1 ? '' : 's'} connected</p>${work.length ? `<ul>${work.slice(0, 4).map((entry) => `<li><span>${escapeHtml(entry.text)}</span><b>${entry.hours}h</b></li>`).join('')}</ul>` : '<p class="empty-state">No work logged against this KRA yet.</p>'}</article>`; }).join('') || '<p class="empty-state">No KRAs yet. Add one to organize your work.</p>'}</div>`;
    document.getElementById('backFromKras').addEventListener('click', () => showView('overview'));
    document.getElementById('viewAddKra').addEventListener('click', () => document.getElementById('kraScreen').classList.add('visible'));
  }
  if (view === 'insights') {
    renderInsights('weekly');
  }
}

function renderInsights(period) {
  const now = new Date();
  const start = new Date(now);
  if (period === 'weekly') start.setDate(now.getDate() - 7);
  if (period === 'monthly') start.setDate(now.getDate() - 30);
  if (period === 'yearly') start.setDate(now.getDate() - 365);
  const filtered = entries.filter((entry) => entry.createdAt?.toDate && entry.createdAt.toDate() >= start);
  const totalHours = filtered.reduce((total, entry) => total + Number(entry.hours), 0);
  const topKra = kras.map((kra) => ({ name: kra.name, hours: filtered.filter((entry) => entry.kra === kra.name).reduce((total, entry) => total + Number(entry.hours), 0) })).sort((a, b) => b.hours - a.hours)[0];
  dynamicView.innerHTML = `<div class="view-toolbar"><div><button class="back-link" id="backFromInsights">← Overview</button><p class="eyebrow">YOUR PATTERNS</p><h2>Insights</h2></div><span class="week-label">${period[0].toUpperCase() + period.slice(1)} view</span></div><div class="period-tabs"><button class="${period === 'weekly' ? 'selected' : ''}" data-period="weekly">Weekly</button><button class="${period === 'monthly' ? 'selected' : ''}" data-period="monthly">Monthly</button><button class="${period === 'yearly' ? 'selected' : ''}" data-period="yearly">Yearly</button></div><div class="insight-grid"><div class="insight-box"><span>WORK HOURS</span><strong>${totalHours.toFixed(1)}h</strong><span>in this period</span></div><div class="insight-box"><span>WORK LOGS</span><strong>${filtered.length}</strong><span>captured updates</span></div><div class="insight-box"><span>TOP KRA</span><strong>${escapeHtml(topKra?.name || 'General work')}</strong><span>${topKra ? `${topKra.hours.toFixed(1)}h recorded` : 'no KRA data yet'}</span></div></div><h3 class="section-label">KRA-wise work summary</h3><div class="insight-table">${kras.map((kra) => { const work = filtered.filter((entry) => entry.kra === kra.name); return `<div class="insight-row"><span><b>${escapeHtml(kra.name)}</b><small>${work.length} entries</small></span><strong>${work.reduce((total, entry) => total + Number(entry.hours), 0).toFixed(1)}h</strong><div class="progress"><i style="width:${totalHours ? Math.min(100, work.reduce((total, entry) => total + Number(entry.hours), 0) / totalHours * 100) : 0}%"></i></div></div>`; }).join('') || '<p class="empty-state">Create a KRA and log work to see insights.</p>'}</div>`;
  document.getElementById('backFromInsights').addEventListener('click', () => showView('overview'));
  document.querySelectorAll('.period-tabs button').forEach((tab) => tab.addEventListener('click', () => renderInsights(tab.dataset.period)));
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = workInput.value.trim();
  const hours = Number(hoursInput.value);
  if (!text || !hours) return;
  const workDate = document.getElementById('workDateInput').value;
  const entry = { text, kra: kraSelect.value, hours, workDate, status: workDate === todayISO ? 'approved' : 'pending', createdAt: serverTimestamp() };
  try {
    await addDoc(collection(db, 'users', currentUser.uid, 'workLogs'), entry);
    entries.unshift({ ...entry, time: 'Just now' });
  } catch (error) {
    console.error('Firestore work-log error:', error.code, error.message);
    showToast(error.code === 'permission-denied' ? 'Deploy firestore.rules in Firebase Console first.' : 'Could not save work. Check your Firebase connection.');
    return;
  }
  renderEntries();
  updateHours();
  workInput.value = '';
  hoursInput.value = '';
  document.getElementById('workDateInput').value = todayISO;
  showToast('Work added to your daily log');
});

document.getElementById('setupForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const username = document.getElementById('usernameInput').value.trim().toLowerCase();
  const setupError = document.getElementById('setupError');
  setupError.textContent = '';
  try {
    const usernameRef = doc(db, 'usernames', username);
    if ((await getDoc(usernameRef)).exists()) { setupError.textContent = 'That username is already taken.'; return; }
    await setDoc(doc(db, 'users', currentUser.uid), { username, email: currentUser.email, updatedAt: serverTimestamp() }, { merge: true });
    await setDoc(usernameRef, { uid: currentUser.uid });
    document.getElementById('setupScreen').classList.remove('visible');
    document.getElementById('workspaceUsername').textContent = username;
    document.getElementById('greetingUsername').textContent = `${username}.`;
    await loadEntries();
    await loadKras();
  } catch (error) {
    console.error('Firestore username setup error:', error.code, error.message);
    setupError.textContent = error.code === 'permission-denied' ? 'Firestore rules are not deployed for this project.' : 'Could not save username. Check your Firebase connection.';
  }
});

document.getElementById('addKraButton').addEventListener('click', () => document.getElementById('kraScreen').classList.add('visible'));
document.getElementById('kraClose').addEventListener('click', () => document.getElementById('kraScreen').classList.remove('visible'));
document.getElementById('kraForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = document.getElementById('kraNameInput').value.trim();
  if (!name) return;
  try {
    await addDoc(collection(db, 'users', currentUser.uid, 'kras'), { name, kraDate: document.getElementById('kraDateInput').value, createdAt: serverTimestamp() });
    document.getElementById('kraNameInput').value = '';
    document.getElementById('kraScreen').classList.remove('visible');
    await loadKras();
    showToast('KRA added to your workspace');
  } catch (error) {
    console.error('Firestore KRA error:', error.code, error.message);
    document.getElementById('kraError').textContent = error.code === 'permission-denied' ? 'Firestore rules are not deployed for this project.' : 'Could not save KRA. Check your Firebase connection.';
  }
});

authForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  authError.textContent = '';
  const email = document.getElementById('emailInput').value.trim();
  const password = document.getElementById('passwordInput').value;
  try {
    if (isRegisterMode) await createUserWithEmailAndPassword(auth, email, password);
    else await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    console.error('Firebase authentication error:', error.code, error.message);
    const messages = {
      'auth/invalid-credential': 'Email or password is incorrect.',
      'auth/email-already-in-use': 'An account already exists for this email.',
      'auth/weak-password': 'Use a password with at least 6 characters.',
      'auth/configuration-not-found': 'Firebase Authentication is not configured for this project. Open Firebase Console → Authentication → Get started, then enable Email/Password.',
      'auth/operation-not-allowed': 'Email/Password login is disabled. Enable it in Firebase Console → Authentication → Sign-in method.',
      'auth/invalid-api-key': 'The Firebase API key is invalid. Check the Firebase web app configuration.',
      'auth/app-not-authorized': 'This domain is not authorized. Add localhost in Firebase Console → Authentication → Settings → Authorized domains.',
      'auth/network-request-failed': 'Network connection failed. Check your internet connection and try again.'
    };
    authError.textContent = messages[error.code] || `Authentication failed (${error.code || 'unknown error'}). Check the browser console.`;
  }
});

document.getElementById('authSwitch').addEventListener('click', () => {
  isRegisterMode = !isRegisterMode;
  document.getElementById('authTitle').textContent = isRegisterMode ? 'Create your workspace.' : 'Welcome back.';
  document.getElementById('authCopy').textContent = isRegisterMode ? 'Create an account to keep your daily work synced.' : 'Sign in to continue logging your daily progress.';
  document.getElementById('authSubmit').innerHTML = isRegisterMode ? 'Create account <span>→</span>' : 'Sign in <span>→</span>';
  document.getElementById('authSwitch').textContent = isRegisterMode ? 'Already have an account? Sign in' : 'Need an account? Create one';
});

document.getElementById('userAvatar').addEventListener('click', () => document.getElementById('userMenu').classList.toggle('open'));
document.getElementById('logoutButton').addEventListener('click', () => signOut(auth));
document.querySelectorAll('.theme-choice').forEach((choice) => choice.addEventListener('click', () => {
  const theme = choice.dataset.theme;
  document.body.className = theme === 'day' ? '' : `theme-${theme}`;
  localStorage.setItem('daymark-theme', theme);
  document.getElementById('userMenu').classList.remove('open');
}));
document.body.className = localStorage.getItem('daymark-theme') === 'mint' ? 'theme-mint' : localStorage.getItem('daymark-theme') === 'ink' ? 'theme-ink' : '';
navItems.forEach((item) => item.addEventListener('click', () => {
  const pages = { overview: 'index.html', daily: 'daily-logs.html', kras: 'kras.html', attendance: 'attendance.html', insights: 'insights.html' };
  const view = item.id.replace('Nav', '');
  window.location.href = pages[view] || 'index.html';
}));

document.getElementById('focusLogButton').addEventListener('click', () => {
  document.getElementById('logPanel').scrollIntoView({ behavior: 'smooth', block: 'center' });
  window.setTimeout(() => workInput.focus(), 350);
});
document.getElementById('historyButton').addEventListener('click', () => showToast(`${entries.length} work entries in your log`));
document.getElementById('filterButton').addEventListener('click', () => showToast('Showing all activity'));
document.getElementById('todayButton').addEventListener('click', () => showToast('You are viewing today'));
const attendanceRef = () => doc(db, 'users', currentUser.uid, 'attendance', attendanceDateKey());
const formatDuration = (milliseconds) => { const seconds = Math.max(0, Math.floor(milliseconds / 1000)); return `${String(Math.floor(seconds / 3600)).padStart(2, '0')}:${String(Math.floor(seconds % 3600 / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; };
const updateAttendanceUi = () => {
  const clockIn = todayAttendance?.clockIn?.toDate?.();
  const clockOut = todayAttendance?.clockOut?.toDate?.();
  const isActive = Boolean(clockIn && !clockOut);
  attendanceStatus.textContent = isActive ? 'Clocked in' : clockOut ? 'Attendance complete' : 'Ready to clock in';
  clockInButton.disabled = Boolean(clockIn);
  clockOutButton.disabled = !isActive;
  if (attendanceTimerId) window.clearInterval(attendanceTimerId);
  const tick = () => { attendanceTimer.textContent = formatDuration((clockOut || new Date()) - (clockIn || new Date())); };
  tick();
  if (isActive) attendanceTimerId = window.setInterval(tick, 1000);
};
const loadTodayAttendance = async () => { if (!currentUser) return; const snapshot = await getDoc(attendanceRef()); todayAttendance = snapshot.exists() ? snapshot.data() : null; updateAttendanceUi(); };
clockInButton.addEventListener('click', async () => { clockInButton.disabled = true; try { await setDoc(attendanceRef(), { date: attendanceDateKey(), clockIn: serverTimestamp(), clockOut: null, updatedAt: serverTimestamp() }, { merge: true }); await loadTodayAttendance(); showToast('Clocked in successfully'); } catch (error) { clockInButton.disabled = false; showToast('Could not clock in. Check your connection.'); console.error('Attendance clock-in error:', error); } });
clockOutButton.addEventListener('click', async () => { clockOutButton.disabled = true; try { await setDoc(attendanceRef(), { clockOut: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true }); await loadTodayAttendance(); showToast('Clocked out. Attendance saved.'); } catch (error) { clockOutButton.disabled = false; showToast('Could not clock out. Check your connection.'); console.error('Attendance clock-out error:', error); } });
workInput.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') form.requestSubmit();
});
onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  if (user?.email?.toLowerCase() === adminEmail) { window.location.href = 'admin.html'; return; }
  document.getElementById('authScreen').classList.toggle('visible', !user);
  document.querySelector('.app-shell').classList.toggle('authenticated', Boolean(user));
  if (!user) return;
  const initials = user.email.slice(0, 2).toUpperCase();
  document.querySelectorAll('.avatar').forEach((avatar) => { avatar.textContent = initials; });
  try {
    const profile = await getDoc(doc(db, 'users', user.uid));
    if (!profile.exists() || !profile.data().username) { document.getElementById('setupScreen').classList.add('visible'); return; }
    document.getElementById('workspaceUsername').textContent = profile.data().username;
    document.getElementById('greetingUsername').textContent = `${profile.data().username}.`;
    await loadEntries();
    await loadKras();
    await loadTodayAttendance();
  } catch (error) {
    console.error('Firestore workspace load error:', error.code, error.message);
    showToast(error.code === 'permission-denied' ? 'Deploy firestore.rules in Firebase Console first.' : 'Could not load your workspace.');
  }
});
