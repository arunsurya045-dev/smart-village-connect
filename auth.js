/* ============================================================
   SMART VILLAGE CONNECT - Authentication (Phase 2)

   Handles login, logout, roles, and session using browser storage.
   Roles: platform_admin, village_admin, resident
   ============================================================ */

const AUTH_KEY = 'svc_session';

// Demo accounts (Phase 2 prototype - real login uses Supabase in Phase 3)
const DEMO_USERS = [
  {
    email: 'admin@village.gov.in',
    password: 'admin123',
    role: 'platform_admin',
    name: 'Platform Administrator'
  },
  {
    email: 'village@greenvalley.in',
    password: 'village123',
    role: 'village_admin',
    name: 'Green Valley Village Admin',
    villageId: 'v1',
    villageName: 'Green Valley'
  },
  {
    email: 'resident@greenvalley.in',
    password: 'resident123',
    role: 'resident',
    name: 'Ravi Kumar',
    villageId: 'v1',
    villageName: 'Green Valley'
  }
];

// ------------------------------------------------------------------
// SESSION HELPERS
// ------------------------------------------------------------------

function getSession() {
  const raw = localStorage.getItem(AUTH_KEY);
  return raw ? JSON.parse(raw) : null;
}

function setSession(user) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(AUTH_KEY);
}

// ------------------------------------------------------------------
// LOGIN / LOGOUT
// ------------------------------------------------------------------

function login(email, password) {
  const user = DEMO_USERS.find(u => u.email === email && u.password === password);
  if (!user) return false;

  // Don't store the password in session
  const { password: _, ...sessionUser } = user;
  setSession(sessionUser);
  return true;
}

function logout() {
  clearSession();
  showToast('Logged out');
  redirectToLogin();
}

// ------------------------------------------------------------------
// ROLE CHECKS
// ------------------------------------------------------------------

function isLoggedIn() { return getSession() !== null; }
function getUser() { return getSession(); }
function getRole() { const s = getSession(); return s ? s.role : null; }

function isPlatformAdmin() { return getRole() === 'platform_admin'; }
function isVillageAdmin() { return getRole() === 'village_admin'; }
function isResident() { return getRole() === 'resident'; }

// ------------------------------------------------------------------
// PAGE ACCESS CONTROL
// ------------------------------------------------------------------

// Pages that require login
const PROTECTED_PAGES = ['home', 'directory', 'issues', 'blood', 'jobs', 'admin'];

// Pages that require specific roles
const ROLE_PAGES = {
  admin: ['platform_admin', 'village_admin']
};

/**
 * Call this on every protected page load.
 * Returns true if access is granted, false if redirected to login.
 */
function requireAccess(allowedRoles = null) {
  const session = getSession();

  // Not logged in -> send to login
  if (!session) {
    redirectToLogin();
    return false;
  }

  // Role check
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    showToast('You do not have permission to view this page.');
    redirectToHome();
    return false;
  }

  return true;
}

function redirectToLogin() {
  window.location.href = 'login.html';
}

function redirectToHome() {
  window.location.href = 'home.html';
}

// ------------------------------------------------------------------
// UI HELPERS
// ------------------------------------------------------------------

function renderUserChip() {
  const chip = document.getElementById('user-chip');
  const authBtn = document.getElementById('auth-btn');
  const loginLink = document.getElementById('login-link');
  const logoutBtn = document.getElementById('logout-btn');
  const roleBadges = document.querySelectorAll('[data-role]');
  const session = getSession();

  if (!session) {
    // Not logged in
    if (chip) chip.style.display = 'none';
    if (authBtn) {
      authBtn.textContent = 'Login';
      authBtn.onclick = () => { window.location.href = 'login.html'; };
      authBtn.style.display = 'inline-block';
    }
    if (loginLink) loginLink.style.display = 'inline-block';
    if (logoutBtn) logoutBtn.style.display = 'none';
    return;
  }

  // Logged in
  if (chip) {
    chip.textContent = session.name;
    chip.style.display = 'inline-block';
  }
  if (authBtn) {
    authBtn.textContent = 'Logout';
    authBtn.className = 'btn-logout';
    authBtn.onclick = logout;
    authBtn.style.display = 'inline-block';
  }
  if (loginLink) loginLink.style.display = 'none';
  if (logoutBtn) logoutBtn.style.display = 'inline-block';

  // Show role badges for elements that match user's role
  roleBadges.forEach(el => {
    const allowed = el.getAttribute('data-role').split(',').map(r => r.trim());
    el.style.display = allowed.includes(session.role) ? '' : 'none';
  });
}

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ------------------------------------------------------------------
// LOGIN PAGE HANDLER
// ------------------------------------------------------------------

function handleLoginForm(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errorEl = document.getElementById('login-error');

  if (!email || !password) {
    errorEl.textContent = 'Please enter email and password.';
    errorEl.style.display = 'block';
    return;
  }

  if (login(email, password)) {
    showToast('Login successful');
    redirectToHome();
  } else {
    errorEl.textContent = 'Invalid email or password.';
    errorEl.style.display = 'block';
  }
}

// ------------------------------------------------------------------
// INIT (runs immediately since script loads at end of <body>)
// ------------------------------------------------------------------

renderUserChip();

// If on login page, wire up the form
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', handleLoginForm);
}

// Auto-redirect logged-in users away from login page
if (window.location.pathname.includes('login.html') && isLoggedIn()) {
  redirectToHome();
}

// Expose globally for inline HTML handlers
window.requireAccess = requireAccess;
window.isLoggedIn = isLoggedIn;
window.getUser = getUser;
window.getRole = getRole;
window.isPlatformAdmin = isPlatformAdmin;
window.isVillageAdmin = isVillageAdmin;
window.isResident = isResident;
window.renderUserChip = renderUserChip;
window.logout = logout;
