import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js';
import { getFirestore, collection, getDocs, query, orderBy, doc, getDoc } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js';

const firebaseApp = initializeApp({ apiKey: 'AIzaSyA5hO2m4Jt3jMUp34hQsAlxQr2mqylhUQI', authDomain: 'kra-management-tool.firebaseapp.com', projectId: 'kra-management-tool', storageBucket: 'kra-management-tool.firebasestorage.app', messagingSenderId: '1050335037602', appId: '1:1050335037602:web:17298f766b4b49e31a2ffb', measurementId: 'G-5YW32QGCSG' });
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
const page = document.body.dataset.page;
const adminEmail = 'dinesh@cashinvoice.in';
const content = document.getElementById('pageContent');
const pageNav = document.querySelector('.nav-list');
if (pageNav && !pageNav.querySelector('[data-attendance-link]')) pageNav.insertAdjacentHTML('beforeend', `<a class="nav-item${page === 'attendance' ? ' active' : ''}" data-attendance-link href="attendance.html"><span>&#9716;</span>Attendance</a>`);
const sharedPageStyles = document.createElement('link');
sharedPageStyles.rel = 'stylesheet';
sharedPageStyles.href = 'pages.css';
document.head.appendChild(sharedPageStyles);
let entries = [];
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
const buttonTextStyles = document.createElement('style');
buttonTextStyles.textContent = '.nav-item, .primary-button { text-decoration: none; }';
document.head.appendChild(buttonTextStyles);
let kras = [];
const pageStyles = document.createElement('style');
pageStyles.textContent = `.page-hero{display:flex;align-items:end;justify-content:space-between;padding:43px 0 29px}.page-hero h1{margin:0;font:600 37px 'Space Grotesk',sans-serif;letter-spacing:-1.7px}.page-hero p:not(.eyebrow){margin:10px 0 0;color:#7d8581;font-size:13px}.page-card{margin-top:14px;padding:24px 25px;border:1px solid #e3e8e3;border-radius:6px;background:#fff}.section-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}.section-heading h2{margin:0;font:600 17px 'Space Grotesk',sans-serif}.section-heading span{color:#8b9690;font-size:11px}.daily-summary,.insight-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}.daily-stat,.insight-box{padding:19px;border:1px solid #e3e8e3;border-radius:5px;background:#fff}.daily-stat span,.insight-box span{display:block;color:#8b9690;font-size:10px}.daily-stat strong,.insight-box strong{display:block;margin:9px 0 3px;color:#1e2524;font:600 25px 'Space Grotesk',sans-serif}.table-scroll{overflow-x:auto}.data-table{width:100%;border-collapse:collapse}.data-table th{padding:0 10px 12px;color:#a0a8a3;text-align:left;font-size:9px;letter-spacing:1px}.data-table td{padding:14px 10px;border-top:1px solid #edf0ed;color:#4d5953;font-size:12px}.data-table td:first-child{padding-left:0;color:#1e2524;font-weight:600}.kra-dashboard{display:grid;grid-template-columns:repeat(2,1fr);gap:13px}.kra-detail{padding:20px;border:1px solid #e3e8e3;border-radius:6px;background:#fbfcfa}.kra-detail-head{display:flex;justify-content:space-between}.kra-detail h3{margin:0;color:#1e2524;font:600 15px 'Space Grotesk',sans-serif}.kra-detail-head strong{color:#c95442}.kra-detail p{color:#8b9690;font-size:11px}.kra-detail ul{padding:0;list-style:none}.kra-detail li{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid #e8eeea;color:#4d5953;font-size:11px}.kra-detail li b{white-space:nowrap}.period-tabs{display:flex;width:max-content;margin:14px 0 22px;padding:3px;border-radius:5px;background:#f0f3ef}.period-tabs button{padding:8px 15px;border:0;border-radius:3px;background:transparent;color:#8b9690;font-size:11px}.period-tabs button.selected{background:#fff;color:#c95442;box-shadow:0 2px 7px #1d272510;font-weight:700}.insight-table{border-top:1px solid #e3e8e3}.insight-row{display:grid;grid-template-columns:1fr 75px 1fr;gap:18px;align-items:center;padding:15px 0;border-bottom:1px solid #edf0ed}.insight-row span b,.insight-row span small{display:block}.insight-row span b{color:#1e2524;font-size:12px}.insight-row span small{margin-top:4px;color:#99a39d;font-size:10px}.insight-row>strong{text-align:right}.insight-row .progress{margin:0}.nav-item{text-decoration:none}.period-label{color:#8b9690;font-size:11px}@media(max-width:650px){.page-hero{display:block;padding:31px 0 25px}.page-hero h1{font-size:30px}.page-hero .primary-button{display:inline-block;margin-top:20px}.daily-summary,.insight-grid,.kra-dashboard{grid-template-columns:1fr}.page-card{padding:20px 17px}.data-table{min-width:620px}.insight-row{grid-template-columns:1fr 55px}.insight-row .progress{grid-column:1/-1}}`;
document.head.appendChild(pageStyles);

const escapeHtml = (value = '') => value.replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
const entryDate = (entry) => entry.workDate ? new Date(`${entry.workDate}T00:00:00`) : (entry.createdAt?.toDate ? entry.createdAt.toDate() : null);
const formatDate = (entry) => entryDate(entry)?.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) || 'Just now';
const totalHours = (items) => items.reduce((total, entry) => total + Number(entry.hours || 0), 0);

function renderDaily(username) {
  const today = new Date().toDateString();
  const todayHours = totalHours(entries.filter((entry) => entryDate(entry)?.toDateString() === today));
  content.innerHTML = `<div class="page-hero"><div><p class="eyebrow">YOUR RECORD</p><h1>Daily logs</h1><p>Every update in one clear, searchable record.</p></div><a class="primary-button" href="index.html#log">＋ Log today’s work</a></div><div class="daily-summary"><div class="daily-stat"><span>TODAY'S HOURS</span><strong>${todayHours.toFixed(1)}h</strong><span>of 9h target</span></div><div class="daily-stat"><span>TOTAL ENTRIES</span><strong>${entries.length}</strong><span>saved updates</span></div><div class="daily-stat"><span>KRA LINKED</span><strong>${entries.filter((entry) => entry.kra).length}</strong><span>organized entries</span></div></div><section class="page-card"><div class="section-heading"><h2>All daily work</h2><span>${escapeHtml(username)}</span></div>${entries.length ? `<div class="table-scroll"><table class="data-table"><thead><tr><th>WORK DONE</th><th>KRA</th><th>HOURS</th><th>DATE</th></tr></thead><tbody>${entries.map((entry) => `<tr><td>${escapeHtml(entry.text)}</td><td>${escapeHtml(entry.kra || 'General work')}</td><td>${entry.hours}h</td><td>${formatDate(entry)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty-state">No work logged yet. Your daily record will appear here.</p>'}</section>`;
}

function renderKras() {
  content.innerHTML = `<div class="page-hero"><div><p class="eyebrow">TRACKING AREAS</p><h1>Key result areas</h1><p>See the work connected to each KRA.</p></div><a class="primary-button" href="index.html#add-kra">＋ Add KRA</a></div><div class="page-card"><div class="section-heading"><h2>Your KRAs</h2><span>${kras.length} active</span></div><div class="kra-dashboard">${kras.map((kra) => { const work = entries.filter((entry) => entry.kra === kra.name); return `<article class="kra-detail"><div class="kra-detail-head"><h3>${escapeHtml(kra.name)}</h3><strong>${totalHours(work).toFixed(1)}h</strong></div><p>${work.length} work log${work.length === 1 ? '' : 's'} connected</p>${work.length ? `<ul>${work.map((entry) => `<li><span>${escapeHtml(entry.text)}</span><b>${entry.hours}h</b></li>`).join('')}</ul>` : '<p class="empty-state">No work logged against this KRA yet.</p>'}</article>`; }).join('') || '<p class="empty-state">No KRAs created yet.</p>'}</div></div>`;
}

function renderInsights(period = 'weekly') {
  const now = new Date();
  const start = new Date(now);
  if (period === 'weekly') start.setDate(now.getDate() - 7);
  if (period === 'monthly') start.setDate(now.getDate() - 30);
  if (period === 'yearly') start.setDate(now.getDate() - 365);
  const filtered = entries.filter((entry) => entryDate(entry) && entryDate(entry) >= start);
  const hours = totalHours(filtered);
  const byKra = kras.map((kra) => ({ ...kra, work: filtered.filter((entry) => entry.kra === kra.name) }));
  const top = byKra.sort((a, b) => totalHours(b.work) - totalHours(a.work))[0];
  content.innerHTML = `<div class="page-hero"><div><p class="eyebrow">YOUR PATTERNS</p><h1>Insights</h1><p>Understand your work across different time periods.</p></div><span class="period-label">${period[0].toUpperCase() + period.slice(1)} view</span></div><div class="period-tabs"><button class="${period === 'weekly' ? 'selected' : ''}" data-period="weekly">Weekly</button><button class="${period === 'monthly' ? 'selected' : ''}" data-period="monthly">Monthly</button><button class="${period === 'yearly' ? 'selected' : ''}" data-period="yearly">Yearly</button></div><div class="insight-grid"><div class="insight-box"><span>WORK HOURS</span><strong>${hours.toFixed(1)}h</strong><span>in this period</span></div><div class="insight-box"><span>WORK LOGS</span><strong>${filtered.length}</strong><span>captured updates</span></div><div class="insight-box"><span>TOP KRA</span><strong>${escapeHtml(top?.name || 'General work')}</strong><span>${top ? `${totalHours(top.work).toFixed(1)}h recorded` : 'no KRA data yet'}</span></div></div><section class="page-card"><div class="section-heading"><h2>KRA-wise work summary</h2><span>${period[0].toUpperCase() + period.slice(1)}</span></div><div class="insight-table">${byKra.map((kra) => { const kraHours = totalHours(kra.work); return `<div class="insight-row"><span><b>${escapeHtml(kra.name)}</b><small>${kra.work.length} entries</small></span><strong>${kraHours.toFixed(1)}h</strong><div class="progress"><i style="width:${hours ? Math.min(100, kraHours / hours * 100) : 0}%"></i></div></div>`; }).join('') || '<p class="empty-state">Create a KRA and log work to see insights.</p>'}</div></section>`;
  content.querySelectorAll('.period-tabs button').forEach((button) => button.addEventListener('click', () => renderInsights(button.dataset.period)));
}

const attendanceTimeZone = 'Asia/Kolkata';
const localDateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const indiaDateKey = (date = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: attendanceTimeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
const formatAttendanceTime = (timestamp) => timestamp?.toDate ? timestamp.toDate().toLocaleTimeString([], { timeZone: attendanceTimeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) : '--';
const formatAttendanceDuration = (milliseconds) => { const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000)); return `${String(Math.floor(totalSeconds / 3600)).padStart(2, '0')}:${String(Math.floor(totalSeconds % 3600 / 60)).padStart(2, '0')}:${String(totalSeconds % 60).padStart(2, '0')}`; };
let attendanceRecords = new Map();
const currentIndiaDate = indiaDateKey();
const currentIndiaDateParts = currentIndiaDate.split('-').map(Number);
let attendanceMonth = new Date(currentIndiaDateParts[0], currentIndiaDateParts[1] - 1, 1);
let selectedAttendanceDate = currentIndiaDate;

function renderAttendance() {
  const year = attendanceMonth.getFullYear();
  const month = attendanceMonth.getMonth();
  const monthName = attendanceMonth.toLocaleDateString([], { month: 'long', year: 'numeric' });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let index = 0; index < firstDay; index += 1) cells.push('<span class="calendar-day empty"></span>');
  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = localDateKey(new Date(year, month, day));
    const record = attendanceRecords.get(key);
    const classes = ['calendar-day', key === selectedAttendanceDate ? 'selected' : '', record?.clockIn ? 'marked' : ''].filter(Boolean).join(' ');
    cells.push(`<button class="${classes}" data-attendance-date="${key}" type="button"><span>${day}</span>${record?.clockIn ? '<i></i>' : ''}</button>`);
  }
  const selectedRecord = attendanceRecords.get(selectedAttendanceDate);
  const selectedDate = new Date(`${selectedAttendanceDate}T00:00:00`);
  const duration = selectedRecord?.clockIn?.toDate && selectedRecord?.clockOut?.toDate ? selectedRecord.clockOut.toDate() - selectedRecord.clockIn.toDate() : null;
  content.innerHTML = `<div class="page-hero"><div><p class="eyebrow">YOUR TIME RECORD</p><h1>Attendance</h1><p>Keep your workday visible, one clock-in at a time.</p></div><span class="period-label">${attendanceRecords.size} recorded day${attendanceRecords.size === 1 ? '' : 's'}</span></div><section class="attendance-calendar-layout"><div class="attendance-calendar panel"><div class="calendar-toolbar"><button class="calendar-nav" id="previousMonth" type="button" aria-label="Previous month">&#8592;</button><h2>${monthName}</h2><button class="calendar-nav" id="nextMonth" type="button" aria-label="Next month">&#8594;</button></div><div class="calendar-weekdays"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div><div class="calendar-grid">${cells.join('')}</div><div class="calendar-legend"><span><i class="legend-dot"></i>Attendance recorded</span></div></div><aside class="attendance-detail panel"><p class="eyebrow">SELECTED DAY</p><h2>${selectedDate.toLocaleDateString([], { weekday: 'long' })}</h2><strong class="attendance-detail-date">${selectedDate.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}</strong>${selectedRecord?.clockIn ? `<div class="attendance-time-row"><span><i class="time-dot in"></i>Clock in</span><strong>${formatAttendanceTime(selectedRecord.clockIn)}</strong></div><div class="attendance-time-row"><span><i class="time-dot out"></i>Clock out</span><strong>${formatAttendanceTime(selectedRecord.clockOut)}</strong></div><div class="attendance-duration"><span>Total worked</span><strong>${duration === null ? 'In progress' : formatAttendanceDuration(duration)}</strong></div>` : '<div class="attendance-empty"><span class="empty-calendar-icon">&#9716;</span><strong>No attendance recorded</strong><p>Clock in from your overview to mark this day.</p></div>'}</aside></section>`;
  content.querySelector('#previousMonth').addEventListener('click', () => { attendanceMonth = new Date(year, month - 1, 1); renderAttendance(); });
  content.querySelector('#nextMonth').addEventListener('click', () => { attendanceMonth = new Date(year, month + 1, 1); renderAttendance(); });
  content.querySelectorAll('[data-attendance-date]').forEach((button) => button.addEventListener('click', () => { selectedAttendanceDate = button.dataset.attendanceDate; renderAttendance(); }));
}

async function loadWorkspace(user) {
  const profile = await getDoc(doc(db, 'users', user.uid));
  if (!profile.exists() || !profile.data().username) { window.location.href = 'index.html'; return; }
  const [workSnapshot, kraSnapshot, attendanceSnapshot] = await Promise.all([
    getDocs(query(collection(db, 'users', user.uid, 'workLogs'), orderBy('createdAt', 'desc'))),
    getDocs(query(collection(db, 'users', user.uid, 'kras'), orderBy('createdAt', 'asc'))),
    page === 'attendance' ? getDocs(collection(db, 'users', user.uid, 'attendance')) : Promise.resolve(null)
  ]);
  entries = workSnapshot.docs.map((item) => item.data());
  kras = kraSnapshot.docs.map((item) => item.data());
  if (page === 'attendance') { attendanceRecords = new Map(attendanceSnapshot.docs.map((item) => [item.id, item.data()])); renderAttendance(); }
  document.getElementById('username').textContent = profile.data().username;
  document.querySelectorAll('.avatar').forEach((avatar) => { avatar.textContent = user.email.slice(0, 2).toUpperCase(); });
  if (page === 'daily') renderDaily(profile.data().username);
  if (page === 'kras') renderKras();
  if (page === 'insights') renderInsights();
}

document.querySelector('.user-menu-wrap .avatar').addEventListener('click', () => document.getElementById('accountMenu').classList.toggle('open'));
document.getElementById('logout').addEventListener('click', () => signOut(auth));
document.querySelectorAll('.theme-choice').forEach((button) => button.addEventListener('click', () => { const theme = button.dataset.theme; document.body.className = theme === 'day' ? '' : `theme-${theme}`; localStorage.setItem('daymark-theme', theme); }));
const savedTheme = localStorage.getItem('daymark-theme');
if (savedTheme && savedTheme !== 'day') document.body.className = `theme-${savedTheme}`;
onAuthStateChanged(auth, (user) => {
  if (!user) { window.location.href = 'index.html'; return; }
  if (user.email?.toLowerCase() === adminEmail) { window.location.href = 'admin.html'; return; }
  loadWorkspace(user).catch(() => { content.innerHTML = '<p class="empty-state">Could not load this page. Check Firestore rules.</p>'; });
});
