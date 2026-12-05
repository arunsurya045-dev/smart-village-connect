/* ============================================================
   SMART VILLAGE CONNECT - Application Logic
   Phase 1: single-file prototype, data lives in your browser.

   HOW TO READ THIS FILE:
   - Functions starting with "show" change which page you see.
   - Functions starting with "render" draw a list from data.
   - Functions starting with "submit"/"create"/"register" save data.
   - loadSampleData() creates a few pretend villages so the app
     isn't empty the first time you open it.
   ============================================================ */

// ------------------------------------------------------------------
// STORAGE KEYS (where data lives in your browser)
// ------------------------------------------------------------------
const STORAGE = {
  VILLAGES: 'svc_villages',      // list of villages
  ISSUES:   'svc_issues',        // community issue reports
  DONORS:   'svc_donors',        // blood donor registrations
  JOBS:     'svc_jobs',          // job postings
};

// ------------------------------------------------------------------
// HELPERS: read / write to browser storage (localStorage)
// ------------------------------------------------------------------

/**
 * Read a list from localStorage. Returns [] if nothing saved yet.
 */
function getStore(key) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : [];
}

/**
 * Save a list to localStorage.
 */
function setStore(key, items) {
  localStorage.setItem(key, JSON.stringify(items));
}

/**
 * Show a small popup message at the bottom of the screen.
 */
function showToast(message) {
  const toast = document.getElementById('toast');
  if (toast) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }
}

// ------------------------------------------------------------------
// PAGE NAVIGATION
// ------------------------------------------------------------------

/**
 * Switch which page is visible. Only one <section class="page"> is
 * shown at a time (the one with class "active").
 */
function showPage(pageId) {
  // Hide every page
  document.querySelectorAll('section.page').forEach(page => {
    page.classList.remove('active');
  });
  // Show the requested page
  const target = document.getElementById(pageId);
  if (target) {
    target.classList.add('active');
    window.scrollTo(0, 0);
  }

  // Refresh data on the pages that show lists
  if (pageId === 'directory') renderDirectory();
  if (pageId === 'blood') renderDonors();
  if (pageId === 'issues') renderMyIssues();
  if (pageId === 'jobs') renderJobs();
  if (pageId === 'admin') {
    renderAdminIssues();
    renderVillageList();
  }

  // Highlight the nav link that matches
  document.querySelectorAll('.nav-list a').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('onclick') && link.getAttribute('onclick').includes(pageId)) {
      link.classList.add('active');
    }
  });
}

// ------------------------------------------------------------------
// SAMPLE DATA (so the app isn't blank on first open)
// ------------------------------------------------------------------

function loadSampleData() {
  // Only load if nothing has been saved yet
  if (localStorage.getItem(STORAGE.VILLAGES)) return;

  const villages = [
    { id: 'v1', name: 'Green Valley', district: 'Ernakulam', description: 'A quiet village known for paddy fields and coir making.', createdAt: new Date().toISOString() },
    { id: 'v2', name: 'Hillside', district: 'Idukki', description: 'Hilly village with spice plantations and a beautiful waterfall.', createdAt: new Date().toISOString() },
    { id: 'v3', name: 'Riverbank', district: 'Thrissur', description: 'Located by the river, famous for its annual boat race.', createdAt: new Date().toISOString() },
  ];
  setStore(STORAGE.VILLAGES, villages);

  const issues = [
    { id: 'i1', villageId: 'v1', villageName: 'Green Valley', name: 'Ravi Kumar', type: 'Road', description: 'Pothole near the main temple junction.', status: 'Submitted', createdAt: new Date().toISOString() },
    { id: 'i2', villageId: 'v2', villageName: 'Hillside', name: 'Suma', type: 'Water', description: 'No water supply for two days in Ward 3.', status: 'In Progress', createdAt: new Date().toISOString() },
    { id: 'i3', villageId: 'v3', villageName: 'Riverbank', name: 'Arjun', type: 'Light', description: 'Streetlight not working near the bus stop.', status: 'Resolved', createdAt: new Date().toISOString() },
  ];
  setStore(STORAGE.ISSUES, issues);

  const donors = [
    { id: 'd1', villageId: 'v1', villageName: 'Green Valley', name: 'Anjali Menon', group: 'O+', phone: '9876543210', consent: true, available: true, createdAt: new Date().toISOString() },
    { id: 'd2', villageId: 'v1', villageName: 'Green Valley', name: 'Rohit Nair', group: 'A+', phone: '9123456789', consent: true, available: true, createdAt: new Date().toISOString() },
    { id: 'd3', villageId: 'v2', villageName: 'Hillside', name: 'Meera', group: 'B-', phone: '9988776655', consent: true, available: false, createdAt: new Date().toISOString() },
  ];
  setStore(STORAGE.DONORS, donors);

  const jobs = [
    { id: 'j1', villageId: 'v1', villageName: 'Green Valley', title: 'Electrician', employer: 'Village Panchayat', closingDate: '2026-12-20', createdAt: new Date().toISOString() },
    { id: 'j2', villageId: 'v2', villageName: 'Hillside', title: 'Teaching Assistant', employer: 'Government LP School', closingDate: '2026-12-15', createdAt: new Date().toISOString() },
  ];
  setStore(STORAGE.JOBS, jobs);
}

// ------------------------------------------------------------------
// VILLAGE DIRECTORY
// ------------------------------------------------------------------

function renderDirectory() {
  const container = document.getElementById('directory-list');
  const search = document.getElementById('dir-search').value.toLowerCase();
  const villages = getStore(STORAGE.VILLAGES);

  const filtered = villages.filter(v =>
    v.name.toLowerCase().includes(search) ||
    v.district.toLowerCase().includes(search)
  );

  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty">No villages found. Create one from the Admin Dashboard.</div>';
    return;
  }

  container.innerHTML = filtered.map(v => `
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:flex-start;">
        <div>
          <div style="font-size:1.15rem; font-weight:700; color:var(--primary-dark);">${escapeHtml(v.name)}</div>
          <div style="color:var(--muted); font-size:0.9rem;">${escapeHtml(v.district)}</div>
        </div>
        <span class="badge" style="background:var(--primary-light); color:var(--primary-dark);">Public</span>
      </div>
      <p style="margin-top:10px; color:var(--muted); font-size:0.95rem;">${escapeHtml(v.description || 'No description yet.')}</p>
      <div style="margin-top:12px; display:flex; gap:8px;">
        <button class="btn btn-outline btn-sm" onclick="showVillageIssues('${v.id}', '${escapeHtml(v.name)}')">Issues in this village</button>
        <button class="btn btn-primary btn-sm" onclick="showVillageDonors('${v.id}', '${escapeHtml(v.name)}')">Blood donors</button>
      </div>
    </div>
  `).join('');
}

/**
 * Quick filter villages by name/district when the search box changes.
 */
function filterVillages() {
  renderDirectory();
}

// ------------------------------------------------------------------
// ISSUE REPORTING
// ------------------------------------------------------------------

/**
 * Fill the village dropdowns on pages that need them.
 */
function populateVillageSelects() {
  const villages = getStore(STORAGE.VILLAGES);
  const selects = document.querySelectorAll('select[id$="-village"], select[id$="village"]');
  selects.forEach(select => {
    const currentValue = select.value;
    select.innerHTML = '<option value="">Select a village</option>';
    villages.forEach(v => {
      select.innerHTML += `<option value="${v.id}">${escapeHtml(v.name)} (${escapeHtml(v.district)})</option>`;
    });
    if (currentValue) select.value = currentValue;
  });
}

/**
 * Show the reports belonging to a specific village (admin view).
 */
function showVillageIssues(villageId, villageName) {
  const issues = getStore(STORAGE.ISSUES).filter(i => i.villageId === villageId);
  const list = document.getElementById('admin-issues');
  list.innerHTML = `
    <h3 style="margin-bottom:10px; color:var(--primary-dark);">Reports in ${escapeHtml(villageName)}</h3>
    ${issues.length === 0 ? '<p class="empty">No issues reported yet.</p>' : ''}
    <table>
      <thead><tr><th>Name</th><th>Type</th><th>Description</th><th>Status</th></tr></thead>
      <tbody>
        ${issues.map(i => `
          <tr>
            <td>${escapeHtml(i.name || 'Anonymous')}</td>
            <td>${escapeHtml(i.type)}</td>
            <td>${escapeHtml(i.description)}</td>
            <td><span class="badge badge-${i.status.toLowerCase()}">${escapeHtml(i.status)}</span></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
  // Switch to admin page so the user sees it
  showPage('admin');
}

/**
 * Show donors belonging to a specific village.
 */
function showVillageDonors(villageId, villageName) {
  const donors = getStore(STORAGE.DONORS).filter(d => d.villageId === villageId && d.available && d.consent);
  const container = document.getElementById('donor-list');
  container.innerHTML = `
    <h3 style="margin-bottom:12px; color:var(--primary-dark);">Available donors in ${escapeHtml(villageName)}</h3>
    ${donors.length === 0 ? '<p class="empty">No available donors right now.</p>' : ''}
    <div class="grid">
      ${donors.map(d => `
        <div class="card">
          <div style="font-weight:700; color:var(--primary-dark);">${escapeHtml(d.name)}</div>
          <div style="color:var(--muted); font-size:0.9rem;">${escapeHtml(d.group)} &bull; ${escapeHtml(d.villageName)}</div>
          <div style="margin-top:8px; font-size:0.85rem; color:var(--muted);">Phone is private — request through the platform.</div>
        </div>
      `).join('')}
    </div>
  `;
  showPage('blood');
}

/**
 * Save a new issue report.
 */
function submitIssue(event) {
  event.preventDefault();

  const villageId = document.getElementById('issue-village').value;
  const name = document.getElementById('issue-name').value.trim();
  const type = document.getElementById('issue-type').value;
  const desc = document.getElementById('issue-desc').value.trim();

  if (!villageId) {
    alert('Please select a village.');
    return;
  }

  const village = getStore(STORAGE.VILLAGES).find(v => v.id === villageId);

  const issue = {
    id: 'i' + Date.now(),
    villageId,
    villageName: village.name,
    name: name || 'Anonymous',
    type,
    description: desc,
    status: 'Submitted',
    createdAt: new Date().toISOString(),
  };

  const issues = getStore(STORAGE.ISSUES);
  issues.push(issue);
  setStore(STORAGE.ISSUES, issues);

  document.getElementById('issue-form').reset();
  document.getElementById('issue-result').textContent = 'Report submitted successfully! Your village admin will review it.';
  renderMyIssues();
  showToast('Issue reported');
}

/**
 * Show "my reports" — in this simple prototype, everything since
 * there is no login yet.
 */
function renderMyIssues() {
  const container = document.getElementById('my-issues');
  const issues = getStore(STORAGE.ISSUES);
  if (issues.length === 0) {
    container.innerHTML = '<div class="empty">No reports yet.</div>';
    return;
  }
  container.innerHTML = issues.map(i => `
    <div class="card" style="padding:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-weight:700;">${escapeHtml(i.villageName)}</div>
          <div style="color:var(--muted); font-size:0.9rem;">${escapeHtml(i.type)} &bull; ${new Date(i.createdAt).toLocaleDateString()}</div>
        </div>
        <span class="badge badge-${i.status.toLowerCase()}">${escapeHtml(i.status)}</span>
      </div>
      <p style="margin-top:6px; font-size:0.95rem;">${escapeHtml(i.description)}</p>
    </div>
  `).join('');
}

// ------------------------------------------------------------------
// BLOOD DONORS
// ------------------------------------------------------------------

function renderDonors() {
  const villageId = document.getElementById('blood-village').value;
  const group = document.getElementById('blood-group').value;
  const donors = getStore(STORAGE.DONORS).filter(d =>
    d.available && d.consent &&
    (!villageId || d.villageId === villageId) &&
    (!group || d.group === group)
  );

  const container = document.getElementById('donor-list');
  if (donors.length === 0) {
    container.innerHTML = '<div class="empty">No matching donors available.</div>';
    return;
  }

  container.innerHTML = donors.map(d => `
    <div class="card">
      <div style="font-weight:700; color:var(--primary-dark);">${escapeHtml(d.name)}</div>
      <div style="color:var(--muted); font-size:0.9rem;">${escapeHtml(d.group)} &bull; ${escapeHtml(d.villageName)}</div>
      <div style="margin-top:8px; font-size:0.85rem; color:var(--muted);">Contact via platform (phone is private)</div>
    </div>
  `).join('');
}

/**
 * Register a new blood donor.
 */
function registerDonor(event) {
  event.preventDefault();

  const villageId = document.getElementById('donor-village').value;
  const name = document.getElementById('donor-name').value.trim();
  const group = document.getElementById('donor-group').value;
  const phone = document.getElementById('donor-phone').value.trim();
  const consent = document.getElementById('donor-consent').checked;

  if (!villageId) {
    alert('Please select a village.');
    return;
  }

  const village = getStore(STORAGE.VILLAGES).find(v => v.id === villageId);

  const donor = {
    id: 'd' + Date.now(),
    villageId,
    villageName: village.name,
    name,
    group,
    phone,
    consent,
    available: true,
    createdAt: new Date().toISOString(),
  };

  const donors = getStore(STORAGE.DONORS);
  donors.push(donor);
  setStore(STORAGE.DONORS, donors);

  document.getElementById('donor-form').reset();
  document.getElementById('donor-result').textContent = 'Thank you! You are registered as a donor. You can mark yourself unavailable anytime.';
  renderDonors();
  showToast('Donor registered');
}

// ------------------------------------------------------------------
// JOBS
// ------------------------------------------------------------------

function renderJobs() {
  const jobs = getStore(STORAGE.JOBS);
  const container = document.getElementById('jobs-list');
  if (jobs.length === 0) {
    container.innerHTML = '<div class="empty">No jobs posted yet.</div>';
    return;
  }
  container.innerHTML = jobs.map(j => `
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:flex-start;">
        <div>
          <div style="font-weight:700; color:var(--primary-dark);">${escapeHtml(j.title)}</div>
          <div style="color:var(--muted); font-size:0.9rem;">${escapeHtml(j.employer)} &bull; ${escapeHtml(j.villageName)}</div>
          <div style="margin-top:6px; font-size:0.9rem; color:var(--muted);">Closes ${new Date(j.closingDate).toLocaleDateString()}</div>
        </div>
      </div>
    </div>
  `).join('');
}

function postJob(event) {
  event.preventDefault();

  const villageId = document.getElementById('job-village').value;
  const title = document.getElementById('job-title').value.trim();
  const employer = document.getElementById('job-employer').value.trim();
  const closingDate = document.getElementById('job-date').value;

  if (!villageId || !title || !employer || !closingDate) {
    alert('Please fill in all fields.');
    return;
  }

  const village = getStore(STORAGE.VILLAGES).find(v => v.id === villageId);

  const job = {
    id: 'j' + Date.now(),
    villageId,
    villageName: village.name,
    title,
    employer,
    closingDate,
    createdAt: new Date().toISOString(),
  };

  const jobs = getStore(STORAGE.JOBS);
  jobs.push(job);
  setStore(STORAGE.JOBS, jobs);

  document.getElementById('job-form').reset();
  document.getElementById('job-result').textContent = 'Job posted successfully!';
  renderJobs();
  showToast('Job posted');
}

// ------------------------------------------------------------------
// ADMIN: CREATE VILLAGE & LISTS
// ------------------------------------------------------------------

function createVillage(event) {
  event.preventDefault();

  const name = document.getElementById('village-name').value.trim();
  const district = document.getElementById('village-district').value.trim();
  const desc = document.getElementById('village-desc').value.trim();

  if (!name || !district) {
    alert('Please enter village name and district.');
    return;
  }

  const village = {
    id: 'v' + Date.now(),
    name,
    district,
    description: desc,
    createdAt: new Date().toISOString(),
  };

  const villages = getStore(STORAGE.VILLAGES);
  villages.push(village);
  setStore(STORAGE.VILLAGES, villages);

  document.getElementById('village-form').reset();
  document.getElementById('village-result').textContent = `Village "${escapeHtml(name)}" created.`;
  renderVillageList();
  populateVillageSelects();
  renderDirectory();
  showToast('Village created');
}

function renderVillageList() {
  const villages = getStore(STORAGE.VILLAGES);
  const container = document.getElementById('village-list');
  if (villages.length === 0) {
    container.innerHTML = '<div class="empty">No villages yet.</div>';
    return;
  }
  container.innerHTML = `
    <table>
      <thead><tr><th>Village</th><th>District</th><th>Description</th></tr></thead>
      <tbody>
        ${villages.map(v => `
          <tr>
            <td><strong>${escapeHtml(v.name)}</strong></td>
            <td>${escapeHtml(v.district)}</td>
            <td>${escapeHtml(v.description || '-')}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function renderAdminIssues() {
  const issues = getStore(STORAGE.ISSUES);
  const container = document.getElementById('admin-issues');
  if (issues.length === 0) {
    container.innerHTML = '<div class="empty">No issue reports yet.</div>';
    return;
  }
  container.innerHTML = `
    <table>
      <thead><tr><th>Village</th><th>Name</th><th>Type</th><th>Description</th><th>Status</th></tr></thead>
      <tbody>
        ${issues.map(i => `
          <tr>
            <td>${escapeHtml(i.villageName)}</td>
            <td>${escapeHtml(i.name)}</td>
            <td>${escapeHtml(i.type)}</td>
            <td>${escapeHtml(i.description)}</td>
            <td><span class="badge badge-${i.status.toLowerCase()}">${escapeHtml(i.status)}</span></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

// ------------------------------------------------------------------
// AUTH PLACEHOLDER (Phase 2 adds real login)
// ------------------------------------------------------------------

function toggleAuth() {
  const btn = document.getElementById('auth-btn');
  const chip = document.getElementById('user-chip');
  if (btn.textContent === 'Login as Admin') {
    btn.textContent = 'Logout';
    chip.style.display = 'inline-block';
    chip.textContent = 'Admin';
    showToast('Logged in as admin (demo)');
  } else {
    btn.textContent = 'Login as Admin';
    chip.style.display = 'none';
    showToast('Logged out');
  }
}

// ------------------------------------------------------------------
// SECURITY HELPER
// ------------------------------------------------------------------

/**
 * Escape HTML so user-entered text can't inject scripts.
 * Important: never insert raw user input into a page.
 */
function escapeHtml(text) {
  if (text == null) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ------------------------------------------------------------------
// TOAST MARKUP (added to page dynamically)
// ------------------------------------------------------------------

function ensureToast() {
  if (!document.getElementById('toast')) {
    const t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
}

// ------------------------------------------------------------------
// START THE APP
// ------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
  ensureToast();
  loadSampleData();
  populateVillageSelects();
  showPage('home');
});
