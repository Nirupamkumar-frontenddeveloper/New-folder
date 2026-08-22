import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signOut, createUserWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js';
import { getFirestore, collection, getDocs, query, doc, setDoc, updateDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js';

const adminEmail = 'dinesh@cashinvoice.in';
const config = { apiKey: 'AIzaSyA5hO2m4Jt3jMUp34hQsAlxQr2mqylhUQI', authDomain: 'kra-management-tool.firebaseapp.com', projectId: 'kra-management-tool', storageBucket: 'kra-management-tool.firebasestorage.app', messagingSenderId: '1050335037602', appId: '1:1050335037602:web:17298f766b4b49e31a2ffb', measurementId: 'G-5YW32QGCSG' };
const app = initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app);
const secondaryApp = initializeApp(config, 'accountCreator');
const secondaryAuth = getAuth(secondaryApp);
const usersList = document.getElementById('usersList');
const pendingList = document.getElementById('pendingList');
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
let pendingLogs = [];
let allUsers = [];
const userLogsById = new Map();
const safe = (value = '') => value.replace(/[&<>'"]/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[c]));
const toast = (message) => { const node = document.getElementById('adminToast'); node.textContent = message; node.style.display = 'block'; node.classList.add('show'); setTimeout(() => { node.classList.remove('show'); node.style.display = 'none'; }, 3000); };
document.getElementById('adminToast').style.display = 'none';
const adminStyles = document.createElement('style');
adminStyles.textContent = '.admin-user-picker{height:36px;max-width:190px;padding:0 10px;border:1px solid #e3e8e3;border-radius:5px;background:#fff;color:#4d5953;font-size:11px}.admin-row{cursor:pointer}.admin-row:hover{background:#f4f7f4}.user-detail{margin-top:14px}.user-detail-tabs{display:flex;gap:6px;margin-bottom:20px}.user-detail-tabs button{padding:8px 13px;border:0;border-radius:4px;background:#f0f3ef;color:#7d8581;font-size:11px}.user-detail-tabs button.active{background:#ef795f;color:#fff}.user-detail-table{width:100%;border-collapse:collapse}.user-detail-table th{padding:0 10px 11px;color:#a0a8a3;text-align:left;font-size:9px;letter-spacing:1px}.user-detail-table td{padding:12px 10px;border-top:1px solid #edf0ed;color:#4d5953;font-size:11px}.user-detail-table td:first-child{padding-left:0;color:#1e2524;font-weight:600}.user-detail-title{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}.user-detail-title h2{margin:0;font:600 19px Space Grotesk,sans-serif}.user-detail-title span{color:#8b9690;font-size:11px}.user-kra-card{padding:15px;border:1px solid #e3e8e3;border-radius:5px;background:#fbfcfa}.user-kra-card h3{margin:0 0 7px;font:600 14px Space Grotesk,sans-serif}.user-kra-card p{margin:0;color:#8b9690;font-size:11px}.admin-sidebar-link{display:flex!important}.pending-page{margin-top:14px}.pending-page h2{margin:0;font:600 20px Space Grotesk,sans-serif}.pending-page .approval-row{padding:18px 0}.pending-page .approval-row strong{font-size:12px}.pending-page .approval-row small{font-size:11px}.theme-mint{--paper:#eef8f4;--coral:#208d7a;--coral-dark:#176b5c;--dark:#173d39;--line:#d5e9e1}.theme-ink{--paper:#eef1f8;--coral:#526da8;--coral-dark:#3d568d;--dark:#202842;--line:#dce2f0}';
document.head.appendChild(adminStyles);
const userPicker = document.createElement('select');
userPicker.className = 'admin-user-picker';
userPicker.setAttribute('aria-label', 'Select user');
document.querySelector('.top-actions').prepend(userPicker);
const userDetail = document.createElement('section');
userDetail.className = 'page-card user-detail';
userDetail.hidden = true;
document.querySelector('.main-content').appendChild(userDetail);
const adminGrid = document.querySelector('.admin-grid');
const usersCard = usersList.closest('.page-card');
const dashboardStyle = document.createElement('style');
dashboardStyle.textContent = '.admin-overview-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}.admin-overview-stat{padding:18px;border-radius:5px;background:#f4f7f4}.admin-overview-stat span{display:block;color:#8b9690;font-size:10px}.admin-overview-stat strong{display:block;margin-top:8px;color:#1e2524;font:600 25px Space Grotesk,sans-serif}.sidebar-toggle{margin-right:8px;padding:8px 10px;border:1px solid #e3e8e3;border-radius:4px;background:#fff;color:#4d5953;font-size:12px}.sidebar.collapsed{width:72px}.sidebar.collapsed .brand,.sidebar.collapsed .profile-card,.sidebar.collapsed .nav-item{overflow:hidden;white-space:nowrap}.sidebar.collapsed .brand span:not(.brand-mark),.sidebar.collapsed .profile-card>div:not(.avatar),.sidebar.collapsed .nav-item{font-size:0}.sidebar.collapsed .nav-item span{font-size:17px;margin:auto}.sidebar.collapsed .sidebar-footer,.sidebar.collapsed .focus-note{display:none}@media(max-width:650px){.admin-overview-grid{grid-template-columns:1fr}}';
document.head.appendChild(dashboardStyle);
const collapsedSidebarStyle = document.createElement('style');
collapsedSidebarStyle.textContent = '.sidebar.collapsed{width:72px;min-width:72px;padding-left:10px;padding-right:10px}.sidebar.collapsed .brand{width:50px;padding-left:0;padding-right:0;text-align:center;font-size:0}.sidebar.collapsed .brand-mark{margin-right:0;font-size:23px}.sidebar.collapsed .profile-card{width:50px;height:50px;margin:0 auto 29px;padding:0;justify-content:center}.sidebar.collapsed .profile-card>div:not(.avatar),.sidebar.collapsed .profile-card .icon-button{display:none!important}.sidebar.collapsed .profile-card .avatar{width:34px;height:34px}.sidebar.collapsed .nav-item{width:50px;margin:0 auto;padding-left:0;padding-right:0;justify-content:center}.sidebar.collapsed .nav-item span{margin:0}.sidebar.collapsed .sidebar-footer,.sidebar.collapsed .focus-note{display:none!important}';
document.head.appendChild(collapsedSidebarStyle);
const navStyle = document.createElement('style');
navStyle.textContent = '.sidebar .nav-item{text-decoration:none}.user-detail .section-label{margin:24px 0 12px;color:#1e2524;font:600 14px Space Grotesk,sans-serif}.user-detail .admin-overview-grid{margin-bottom:22px}';
document.head.appendChild(navStyle);
const sidebarToggle = document.createElement('button');
sidebarToggle.className = 'sidebar-toggle';
sidebarToggle.textContent = '‹';
sidebarToggle.title = 'Toggle sidebar';
document.querySelector('.sidebar').appendChild(sidebarToggle);
const toggleStyle = document.createElement('style');
toggleStyle.textContent = '.sidebar{position:relative;transition:width .2s ease}.sidebar-toggle{position:absolute;right:-14px;top:82px;z-index:5;width:28px;height:28px;margin:0;padding:0;border:1px solid #d9e0dc;border-radius:50%;background:#fff;color:#4d5953;font-size:20px;line-height:1;box-shadow:0 3px 10px #1d27251c}.sidebar-toggle:hover{background:#ef795f;color:#fff}.sidebar.collapsed .sidebar-toggle{right:-14px}.sidebar.collapsed .sidebar-toggle{font-size:0}.sidebar.collapsed .sidebar-toggle:after{content:"›";font-size:20px}.sidebar.collapsed .admin-sidebar-link{width:38px;margin-left:auto;margin-right:auto;padding-left:0;padding-right:0}.sidebar.collapsed .admin-sidebar-link b{display:none}.sidebar.collapsed .admin-sidebar-link span{display:block;font-size:17px}';
document.head.appendChild(toggleStyle);
sidebarToggle.addEventListener('click', () => { const sidebar = document.querySelector('.sidebar'); sidebar.classList.toggle('collapsed'); sidebarToggle.textContent = sidebar.classList.contains('collapsed') ? '' : '‹'; });
const pendingButton = document.createElement('button');
pendingButton.className = 'nav-item admin-sidebar-link';
pendingButton.innerHTML = '<span>◷</span>Pending approvals <b id="pendingNavCount">0</b>';
document.querySelector('.sidebar .nav-list').appendChild(pendingButton);
pendingButton.addEventListener('click', () => showPendingPage());
const homeButton = document.createElement('button');
homeButton.id = 'adminHomeButton';
homeButton.textContent = '⌂ Home';
document.getElementById('accountMenu').prepend(homeButton);
homeButton.addEventListener('click', () => { showAdminHome(); document.getElementById('accountMenu').classList.remove('open'); });

async function loadAdminData() {
  const usersSnapshot = await getDocs(collection(db, 'users'));
  allUsers = usersSnapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
  const userLogs = await Promise.all(allUsers.map((user) => getDocs(collection(db, 'users', user.id, 'workLogs'))));
  userLogs.forEach((snapshot, index) => userLogsById.set(allUsers[index].id, snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))));
  pendingLogs = userLogs.flatMap((snapshot, index) => snapshot.docs.filter((item) => item.data().status === 'pending').map((item) => ({ id: item.id, userId: allUsers[index].id, userName: allUsers[index].username || allUsers[index].email, ...item.data() })));
  usersList.innerHTML = allUsers.map((user) => `<div class="admin-row" data-user="${safe(user.id)}"><div class="admin-avatar">${safe((user.username || 'U').slice(0, 2).toUpperCase())}</div><div><strong>${safe(user.username || 'Unnamed user')}</strong><small>${safe(user.email || user.id)}</small></div><b>${safe(user.id.slice(0, 8))}</b></div>`).join('') || '<p class="empty-state">No users found.</p>';
  userPicker.innerHTML = '<option value="">Select a user</option>' + allUsers.map((user) => `<option value="${safe(user.id)}">${safe(user.username || user.email || user.id)}</option>`).join('');
  pendingList.innerHTML = pendingLogs.map((log) => `<div class="approval-row"><div><strong>${safe(log.text)}</strong><small>${safe(log.userName)} · ${safe(log.kra || 'General work')} · ${safe(log.workDate || 'No date')} · ${log.hours}h</small></div><button class="approve-button" data-id="${safe(log.id)}" data-user="${safe(log.userId)}">Approve</button></div>`).join('') || '<p class="empty-state">No pending backdated logs.</p>';
  document.getElementById('userCount').textContent = allUsers.length;
  document.getElementById('pendingCount').textContent = pendingLogs.length;
  document.getElementById('pendingNavCount').textContent = pendingLogs.length;
  pendingList.querySelectorAll('.approve-button').forEach((button) => button.addEventListener('click', () => approveLog(button.dataset.user, button.dataset.id)));
  usersList.querySelectorAll('.admin-row').forEach((row) => row.addEventListener('click', () => showUser(row.dataset.user)));
}

function showPendingPage() {
  adminGrid.hidden = true; adminGrid.style.display = 'none'; usersCard.hidden = true; usersCard.style.display = 'none'; userDetail.hidden = false; userDetail.style.display = 'block';
  document.querySelector('.main-content').insertBefore(userDetail, adminGrid);
  userDetail.innerHTML = `<div class="pending-page"><div class="user-detail-title"><div><button class="back-link" id="backAdminHome">← Admin home</button><h2>Pending approvals</h2></div><span>Backdated work waiting for review</span></div>${pendingLogs.map((log) => `<div class="approval-row"><div><strong>${safe(log.text)}</strong><small>${safe(log.userName)} · ${safe(log.kra || 'General work')} · ${safe(log.workDate || 'No date')} · ${log.hours}h</small></div><button class="approve-button" data-id="${safe(log.id)}" data-user="${safe(log.userId)}">Approve</button></div>`).join('') || '<p class="empty-state">No pending backdated logs.</p>'}</div>`;
  document.getElementById('backAdminHome').addEventListener('click', showAdminHome);
  userDetail.querySelectorAll('.approve-button').forEach((button) => button.addEventListener('click', () => approveLog(button.dataset.user, button.dataset.id)));
}

async function showUser(userId, selectedTab = 'overview') {
  const user = allUsers.find((item) => item.id === userId);
  if (!user) return;
  userPicker.value = userId;
  adminGrid.hidden = true;
  adminGrid.style.display = 'none';
  usersCard.hidden = true;
  usersCard.style.display = 'none';
  userDetail.hidden = false;
  userDetail.style.display = 'block';
  document.querySelector('.main-content').insertBefore(userDetail, adminGrid);
  const logs = userLogsById.get(userId) || [];
  const krasSnapshot = await getDocs(collection(db, 'users', userId, 'kras'));
  const kras = krasSnapshot.docs.map((item) => item.data());
  const renderTab = (tab) => {
    const total = logs.reduce((sum, log) => sum + Number(log.hours || 0), 0);
    const body = tab === 'logs' ? `<table class="user-detail-table"><thead><tr><th>WORK</th><th>KRA</th><th>DATE</th><th>HOURS</th><th>STATUS</th></tr></thead><tbody>${logs.map((log) => `<tr><td>${safe(log.text)}</td><td>${safe(log.kra || 'General work')}</td><td>${safe(log.workDate || 'Today')}</td><td>${log.hours}h</td><td>${safe(log.status || 'approved')}</td></tr>`).join('') || '<tr><td colspan="5">No work logs yet.</td></tr>'}</tbody></table>` : tab === 'kras' ? `<div class="kra-dashboard">${kras.map((kra) => `<div class="user-kra-card"><h3>${safe(kra.name)}</h3><p>${logs.filter((log) => log.kra === kra.name).length} logs · ${logs.filter((log) => log.kra === kra.name).reduce((sum, log) => sum + Number(log.hours || 0), 0).toFixed(1)}h</p></div>`).join('') || '<p class="empty-state">No KRAs created.</p>'}</div>` : `<div class="insight-grid"><div class="insight-box"><span>TOTAL HOURS</span><strong>${total.toFixed(1)}h</strong></div><div class="insight-box"><span>TOTAL LOGS</span><strong>${logs.length}</strong></div><div class="insight-box"><span>BACKDATED</span><strong>${logs.filter((log) => log.status === 'pending').length}</strong></div></div>`;
    userDetail.innerHTML = `<div class="user-detail-title"><h2>${safe(user.username || user.email)}</h2><span>${safe(user.email || '')}</span></div><div class="user-detail-tabs"><button class="${tab === 'logs' ? 'active' : ''}" data-tab="logs">Daily logs</button><button class="${tab === 'kras' ? 'active' : ''}" data-tab="kras">KRAs</button><button class="${tab === 'insights' ? 'active' : ''}" data-tab="insights">Insights</button></div>${body}`;
    userDetail.querySelectorAll('[data-tab]').forEach((button) => button.addEventListener('click', () => renderTab(button.dataset.tab)));
  };
  renderTab(selectedTab === 'overview' ? 'logs' : selectedTab);
  if (selectedTab === 'overview') {
    userDetail.querySelector('.user-detail-title h2').textContent = `Good morning, ${user.username || 'there'}.`;
    const summary = document.createElement('div');
    summary.className = 'admin-overview-grid';
    summary.innerHTML = `<div class="admin-overview-stat"><span>TOTAL HOURS</span><strong>${logs.reduce((sum, log) => sum + Number(log.hours || 0), 0).toFixed(1)}h</strong></div><div class="admin-overview-stat"><span>TOTAL LOGS</span><strong>${logs.length}</strong></div><div class="admin-overview-stat"><span>PENDING</span><strong>${logs.filter((log) => log.status === 'pending').length}</strong></div>`;
    userDetail.querySelector('.user-detail-tabs').before(summary);
  }
  userDetail.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showAdminHome() {
  adminGrid.hidden = false;
  adminGrid.style.display = '';
  usersCard.hidden = false;
  usersCard.style.display = '';
  userDetail.hidden = true;
  userDetail.style.display = 'none';
  userPicker.value = '';
}

async function approveLog(userId, logId) {
  try { await updateDoc(doc(db, 'users', userId, 'workLogs', logId), { status: 'approved', approvedAt: serverTimestamp(), approvedBy: auth.currentUser.uid }); toast('Backdated log approved'); await loadAdminData(); }
  catch (error) { toast('Approval failed. Check Firestore rules.'); }
}

document.getElementById('accountForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('newEmail').value.trim();
  const password = document.getElementById('newPassword').value;
  const username = document.getElementById('newUsername').value.trim().toLowerCase();
  try {
    const existing = await getDocs(query(collection(db, 'users')));
    if (existing.docs.some((item) => item.data().username === username)) { toast('Username already exists'); return; }
    const credential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    await setDoc(doc(db, 'users', credential.user.uid), { username, email, createdAt: serverTimestamp(), createdBy: auth.currentUser.uid });
    await setDoc(doc(db, 'usernames', username), { uid: credential.user.uid });
    await signOut(secondaryAuth);
    event.target.reset(); toast('User account created'); await loadAdminData();
  } catch (error) { toast(error.code === 'auth/email-already-in-use' ? 'Email already exists' : 'Could not create user account'); }
});
document.getElementById('logout').addEventListener('click', () => signOut(auth));
userPicker.addEventListener('change', () => userPicker.value ? showUser(userPicker.value, 'overview') : showAdminHome());
document.querySelectorAll('.sidebar .nav-item').forEach((link) => link.addEventListener('click', (event) => {
  const selectedUser = userPicker.value;
  if (!selectedUser) { event.preventDefault(); userPicker.focus(); return; }
  event.preventDefault();
  const label = link.textContent.toLowerCase();
  const tab = label.includes('daily') ? 'logs' : label.includes('kra') ? 'kras' : label.includes('insight') ? 'insights' : 'overview';
  showUser(selectedUser, tab);
}));
document.querySelector('.user-menu-wrap .avatar').addEventListener('click', () => document.getElementById('accountMenu').classList.toggle('open'));
document.querySelectorAll('.theme-choice').forEach((button) => button.addEventListener('click', () => { const theme = button.dataset.theme; document.body.className = theme === 'day' ? '' : `theme-${theme}`; localStorage.setItem('daymark-theme', theme); }));
const savedTheme = localStorage.getItem('daymark-theme');
if (savedTheme && savedTheme !== 'day') document.body.className = `theme-${savedTheme}`;
onAuthStateChanged(auth, (user) => { if (!user || user.email.toLowerCase() !== adminEmail) { window.location.href = 'index.html'; return; } loadAdminData().catch((error) => { console.error('Admin data error:', error.code, error.message); usersList.innerHTML = `<p class="empty-state">${error.code === 'permission-denied' ? 'Permission denied. Publish firestore.rules in Firebase Console.' : 'Could not load admin data.'}</p>`; pendingList.innerHTML = '<p class="empty-state">Admin data is unavailable until Firestore access is enabled.</p>'; toast(error.code === 'permission-denied' ? 'Permission denied. Publish firestore.rules first.' : 'Could not load admin data.'); }); });
