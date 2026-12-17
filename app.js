/* ============================================================
   SMART VILLAGE CONNECT - Application Logic (Phase 2)
   Shared across all pages. Data lives in browser localStorage.
   ============================================================ */

// ------------------------------------------------------------------
// STORAGE KEYS
// ------------------------------------------------------------------
const STORAGE = {
  VILLAGES: 'svc_villages',
  ISSUES:   'svc_issues',
  DONORS:   'svc_donors',
  JOBS:     'svc_jobs',
  SHOPS:    'svc_shops',
  ANNOUNCEMENTS: 'svc_announcements',
  NOTIFICATIONS: 'svc_notifications'
};

// ------------------------------------------------------------------
// STORAGE HELPERS
// ------------------------------------------------------------------
function getStore(key) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : [];
}

function setStore(key, items) {
  localStorage.setItem(key, JSON.stringify(items));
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
// SAMPLE DATA
// ------------------------------------------------------------------
function loadSampleData() {
  if (localStorage.getItem(STORAGE.VILLAGES)) return;

  const villages = [
    { id: 'v1', name: 'Green Valley', district: 'Ernakulam', description: 'A quiet village known for paddy fields and coir making.', createdAt: new Date().toISOString() },
    { id: 'v2', name: 'Hillside', district: 'Idukki', description: 'Hilly village with spice plantations and a beautiful waterfall.', createdAt: new Date().toISOString() },
    { id: 'v3', name: 'Riverbank', district: 'Thrissur', description: 'Located by the river, famous for its annual boat race.', createdAt: new Date().toISOString() }
  ];
  setStore(STORAGE.VILLAGES, villages);

  const issues = [
    { id: 'i1', villageId: 'v1', villageName: 'Green Valley', name: 'Ravi Kumar', type: 'Road', description: 'Pothole near the main temple junction.', status: 'Submitted', createdAt: new Date().toISOString() },
    { id: 'i2', villageId: 'v2', villageName: 'Hillside', name: 'Suma', type: 'Water', description: 'No water supply for two days in Ward 3.', status: 'In Progress', createdAt: new Date().toISOString() },
    { id: 'i3', villageId: 'v3', villageName: 'Riverbank', name: 'Arjun', type: 'Light', description: 'Streetlight not working near the bus stop.', status: 'Resolved', createdAt: new Date().toISOString() }
  ];
  setStore(STORAGE.ISSUES, issues);

  const donors = [
    { id: 'd1', villageId: 'v1', villageName: 'Green Valley', name: 'Anjali Menon', group: 'O+', phone: '9876543210', consent: true, available: true, createdAt: new Date().toISOString() },
    { id: 'd2', villageId: 'v1', villageName: 'Green Valley', name: 'Rohit Nair', group: 'A+', phone: '9123456789', consent: true, available: true, createdAt: new Date().toISOString() },
    { id: 'd3', villageId: 'v2', villageName: 'Hillside', name: 'Meera', group: 'B-', phone: '9988776655', consent: true, available: false, createdAt: new Date().toISOString() }
  ];
  setStore(STORAGE.DONORS, donors);

  const jobs = [
    { id: 'j1', villageId: 'v1', villageName: 'Green Valley', title: 'Electrician', employer: 'Village Panchayat', closingDate: '2026-12-20', createdAt: new Date().toISOString() },
    { id: 'j2', villageId: 'v2', villageName: 'Hillside', title: 'Teaching Assistant', employer: 'Government LP School', closingDate: '2026-12-15', createdAt: new Date().toISOString() }
  ];
  setStore(STORAGE.JOBS, jobs);
}

// ------------------------------------------------------------------
// VILLAGE DIRECTORY
// ------------------------------------------------------------------
function renderDirectory() {
  const container = document.getElementById('directory-list');
  if (!container) return;

  const search = document.getElementById('dir-search') ? document.getElementById('dir-search').value.toLowerCase() : '';
  const villages = getStore(STORAGE.VILLAGES);

  const filtered = villages.filter(v =>
    v.name.toLowerCase().includes(search) ||
    v.district.toLowerCase().includes(search)
  );

  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty">No villages found.</div>';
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
    </div>
  `).join('');
}

// ------------------------------------------------------------------
// VILLAGE SELECT DROPDOWNS
// ------------------------------------------------------------------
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

// ------------------------------------------------------------------
// ISSUES
// ------------------------------------------------------------------
function submitIssue(event) {
  event.preventDefault();
  if (!isLoggedIn()) {
    alert('Please log in to submit an issue.');
    window.location.href = 'login.html';
    return;
  }

  const villageId = document.getElementById('issue-village') ? document.getElementById('issue-village').value : '';
  const name = document.getElementById('issue-name') ? document.getElementById('issue-name').value.trim() : '';
  const type = document.getElementById('issue-type') ? document.getElementById('issue-type').value : 'Road';
  const desc = document.getElementById('issue-desc') ? document.getElementById('issue-desc').value.trim() : '';

  if (!villageId) { alert('Please select a village.'); return; }
  if (!desc) { alert('Please describe the issue.'); return; }

  const village = getStore(STORAGE.VILLAGES).find(v => v.id === villageId);
  const user = getUser();

  const issue = {
    id: 'i' + Date.now(),
    villageId,
    villageName: village.name,
    name: name || user?.name || 'Anonymous',
    type,
    description: desc,
    status: 'Submitted',
    createdAt: new Date().toISOString()
  };

  const issues = getStore(STORAGE.ISSUES);
  issues.push(issue);
  setStore(STORAGE.ISSUES, issues);

  const form = document.getElementById('issue-form');
  if (form) form.reset();

  const result = document.getElementById('issue-result');
  if (result) result.textContent = 'Report submitted successfully! Your village admin will review it.';
  showToast('Issue reported');
  renderMyIssues();
}

function renderMyIssues() {
  const container = document.getElementById('my-issues');
  if (!container) return;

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

function renderAdminIssues() {
  const container = document.getElementById('admin-issues');
  if (!container) return;

  const issues = getStore(STORAGE.ISSUES);
  if (issues.length === 0) {
    container.innerHTML = '<div class="empty">No issue reports yet.</div>';
    return;
  }

  container.innerHTML = `
    <table>
      <thead><tr><th>Village</th><th>Name</th><th>Type</th><th>Description</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>
        ${issues.map(i => `
          <tr>
            <td>${escapeHtml(i.villageName)}</td>
            <td>${escapeHtml(i.name)}</td>
            <td>${escapeHtml(i.type)}</td>
            <td>${escapeHtml(i.description)}</td>
            <td><span class="badge badge-${i.status.toLowerCase()}">${escapeHtml(i.status)}</span></td>
            <td>
              <select onchange="updateIssueStatus('${i.id}', this.value)">
                <option value="Submitted" ${i.status === 'Submitted' ? 'selected' : ''}>Submitted</option>
                <option value="In Progress" ${i.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                <option value="Resolved" ${i.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
              </select>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function updateIssueStatus(issueId, newStatus) {
  if (!isVillageAdmin() && !isPlatformAdmin()) {
    showToast('Only admins can update issue status.');
    return;
  }

  const issues = getStore(STORAGE.ISSUES);
  const issue = issues.find(i => i.id === issueId);
  if (issue) {
    issue.status = newStatus;
    setStore(STORAGE.ISSUES, issues);
    renderAdminIssues();
    showToast(`Issue status updated to ${newStatus}`);
  }
}

// ------------------------------------------------------------------
// BLOOD DONORS
// ------------------------------------------------------------------
function renderDonors() {
  const container = document.getElementById('donor-list');
  if (!container) return;

  const villageId = document.getElementById('blood-village') ? document.getElementById('blood-village').value : '';
  const group = document.getElementById('blood-group') ? document.getElementById('blood-group').value : '';

  const donors = getStore(STORAGE.DONORS).filter(d =>
    d.available && d.consent &&
    (!villageId || d.villageId === villageId) &&
    (!group || d.group === group)
  );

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

function registerDonor(event) {
  event.preventDefault();
  if (!isLoggedIn()) {
    alert('Please log in to register as a donor.');
    window.location.href = 'login.html';
    return;
  }

  const villageId = document.getElementById('donor-village') ? document.getElementById('donor-village').value : '';
  const name = document.getElementById('donor-name') ? document.getElementById('donor-name').value.trim() : '';
  const group = document.getElementById('donor-group') ? document.getElementById('donor-group').value : '';
  const phone = document.getElementById('donor-phone') ? document.getElementById('donor-phone').value.trim() : '';
  const consent = document.getElementById('donor-consent') ? document.getElementById('donor-consent').checked : false;

  if (!villageId) { alert('Please select a village.'); return; }
  if (!name || !group || !phone) { alert('Please fill in all fields.'); return; }
  if (!consent) { alert('You must consent to be contacted.'); return; }

  const village = getStore(STORAGE.VILLAGES).find(v => v.id === villageId);
  const user = getUser();

  const donor = {
    id: 'd' + Date.now(),
    villageId,
    villageName: village.name,
    name,
    group,
    phone,
    consent,
    available: true,
    createdAt: new Date().toISOString()
  };

  const donors = getStore(STORAGE.DONORS);
  donors.push(donor);
  setStore(STORAGE.DONORS, donors);

  const form = document.getElementById('donor-form');
  if (form) form.reset();

  const result = document.getElementById('donor-result');
  if (result) result.textContent = 'Thank you! You are registered as a donor.';
  renderDonors();
  showToast('Donor registered');
}

// ------------------------------------------------------------------
// JOBS
// ------------------------------------------------------------------
function renderJobs() {
  const container = document.getElementById('jobs-list');
  if (!container) return;

  const jobs = getStore(STORAGE.JOBS);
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
  if (!isVillageAdmin() && !isPlatformAdmin()) {
    alert('Only village admins and platform admins can post jobs.');
    return;
  }

  const villageId = document.getElementById('job-village') ? document.getElementById('job-village').value : '';
  const title = document.getElementById('job-title') ? document.getElementById('job-title').value.trim() : '';
  const employer = document.getElementById('job-employer') ? document.getElementById('job-employer').value.trim() : '';
  const closingDate = document.getElementById('job-date') ? document.getElementById('job-date').value : '';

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
    createdAt: new Date().toISOString()
  };

  const jobs = getStore(STORAGE.JOBS);
  jobs.push(job);
  setStore(STORAGE.JOBS, jobs);

  const form = document.getElementById('job-form');
  if (form) form.reset();

  const result = document.getElementById('job-result');
  if (result) result.textContent = 'Job posted successfully!';
  renderJobs();
  showToast('Job posted');
}

// ------------------------------------------------------------------
// ADMIN: CREATE VILLAGE & LISTS
// ------------------------------------------------------------------
function createVillage(event) {
  event.preventDefault();
  if (!isVillageAdmin() && !isPlatformAdmin()) {
    alert('Only admins can create villages.');
    return;
  }

  const name = document.getElementById('village-name') ? document.getElementById('village-name').value.trim() : '';
  const district = document.getElementById('village-district') ? document.getElementById('village-district').value.trim() : '';
  const desc = document.getElementById('village-desc') ? document.getElementById('village-desc').value.trim() : '';

  if (!name || !district) {
    alert('Please enter village name and district.');
    return;
  }

  const village = {
    id: 'v' + Date.now(),
    name,
    district,
    description: desc,
    createdAt: new Date().toISOString()
  };

  const villages = getStore(STORAGE.VILLAGES);
  villages.push(village);
  setStore(STORAGE.VILLAGES, villages);

  const form = document.getElementById('village-form');
  if (form) form.reset();

  const result = document.getElementById('village-result');
  if (result) result.textContent = `Village "${escapeHtml(name)}" created.`;
  renderVillageList();
  populateVillageSelects();
  renderDirectory();
  showToast('Village created');
}

function renderVillageList() {
  const container = document.getElementById('village-list');
  if (!container) return;

  const villages = getStore(STORAGE.VILLAGES);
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

// ------------------------------------------------------------------
// SECURITY HELPER
// ------------------------------------------------------------------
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
// INIT
// ------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  loadSampleData();
  populateVillageSelects();
});

window.renderShops = function() {
  const container = document.getElementById('shops-list');
  if (!container) return;
  const shops = getStore(STORAGE.SHOPS);
  if (shops.length === 0) {
    container.innerHTML = '<div class="empty">No shops listed yet.</div>';
    return;
  }
  container.innerHTML = shops.map(s => `
    <div class="card">
      <div style="font-weight:700;">${escapeHtml(s.name)}</div>
      <div style="color:var(--muted); font-size:0.9rem;">${escapeHtml(s.category)}</div>
    </div>
  `).join('');
};

window.renderAnnouncements = function() {
  const container = document.getElementById('announcements-list');
  if (!container) return;
  const announcements = getStore(STORAGE.ANNOUNCEMENTS);
  if (announcements.length === 0) {
    container.innerHTML = '<div class="empty">No announcements yet.</div>';
    return;
  }
  container.innerHTML = announcements.map(a => `
    <div class="card">
      <div style="font-weight:700;">${escapeHtml(a.title)}</div>
      <div style="color:var(--muted); font-size:0.9rem;">${new Date(a.createdAt).toLocaleDateString()}</div>
      <p style="margin-top:8px;">${escapeHtml(a.content)}</p>
    </div>
  `).join('');
};
window.addNotification = function(type, message) {
  const n = { id: 'n'+Date.now(), type, message, isRead: false, createdAt: new Date().toISOString() };
  const notifications = getStore(STORAGE.NOTIFICATIONS);
  notifications.push(n);
  setStore(STORAGE.NOTIFICATIONS, notifications);
};

window.renderNotifications = function() {
  const container = document.getElementById('notifications-list');
  if (!container) return;
  const notifications = getStore(STORAGE.NOTIFICATIONS);
  if (notifications.length === 0) {
    container.innerHTML = '<div class="empty">No notifications.</div>';
    return;
  }
  container.innerHTML = notifications.map(n => `
    <div class="card ${n.isRead ? '' : 'unread'}">
      <div style="font-weight:700;">${escapeHtml(n.type)}</div>
      <p>${escapeHtml(n.message)}</p>
      <div style="color:var(--muted); font-size:0.8rem;">${new Date(n.createdAt).toLocaleDateString()}</div>
    </div>
  `).join('');
};

// Expose globally
window.renderShops = renderShops;
window.renderAnnouncements = renderAnnouncements;
window.renderNotifications = renderNotifications;
window.addNotification = addNotification;
window.getStore = getStore;
window.setStore = setStore;
window.showToast = showToast;
window.loadSampleData = loadSampleData;
window.renderDirectory = renderDirectory;
window.populateVillageSelects = populateVillageSelects;
window.submitIssue = submitIssue;
window.renderMyIssues = renderMyIssues;
window.renderAdminIssues = renderAdminIssues;
window.updateIssueStatus = updateIssueStatus;
window.renderDonors = renderDonors;
window.registerDonor = registerDonor;
window.renderJobs = renderJobs;
window.postJob = postJob;
window.createVillage = createVillage;
window.renderVillageList = renderVillageList;
window.escapeHtml = escapeHtml;
