# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

**Smart Village Connect** — a BCA mini-project prototype: a multi-village community platform (village directory, issue reporting, consent-based blood-donor search, local jobs, admin dashboard). Vanilla HTML/CSS/JS, no frameworks, no backend.

This is the **Phase 2** prototype: multi-page site with (demo) login and role-based access. Data persists only in browser `localStorage`. A Supabase/PostgreSQL backend is planned for Phase 3 but does not exist yet.

⚠️ `README.md` is stale (describes the Phase 1 single-page version). Trust the code over the README.

## Running / development

There is **no build step, no package manager, no linter, and no test suite**. Verification is manual, in a browser.

- Quickest: open `index.html` in a browser.
- Or serve statically (preferred, avoids `file://` storage quirks):

  ```powershell
  python -m http.server 8000   # then visit http://localhost:8000
  ```

- Deployable as-is to GitHub Pages / Cloudflare Pages / any static host.

### Demo accounts (hardcoded in `auth.js` → `DEMO_USERS`, also shown on `index.html`/`login.html` — keep all three in sync)

| Email | Password | Role |
|---|---|---|
| `admin@village.gov.in` | `admin123` | `platform_admin` |
| `village@greenvalley.in` | `village123` | `village_admin` (village `v1`) |
| `resident@greenvalley.in` | `resident123` | `resident` (village `v1`) |

### Resetting demo data

Clear the `svc_*` keys in DevTools → Application → Local Storage (or "Clear site data"). On next page load, `loadSampleData()` reseeds the samples — but only if `svc_villages` is absent; deleting a single other key does not reseed. Logout only clears the session key `svc_session`, not the data.

## Architecture

### Pages (multi-page, duplicated chrome)

Each page is a standalone `.html` file with the header/nav markup **copied into every file** — there is no templating or component reuse. Adding a page or changing the nav means editing every HTML file. Per page: set `class="active"` on its nav link, keep `#user-chip` / `#auth-btn` in the header.

- `index.html` — public landing (loads only `auth.js`; **not** guarded).
- `login.html` — login form; body class `login-page` hides the nav; redirects to `home.html` if already logged in.
- `home.html`, `directory.html`, `issues.html`, `blood.html`, `jobs.html`, `admin.html` — protected pages.

### Script load order and page guard (critical convention)

Protected pages load, in order: `auth.js`, then `app.js`, then a small inline `<script>` that runs the guard and initial renders, e.g.:

```html
<script src="auth.js"></script>
<script src="app.js"></script>
<script>
  if (!requireAccess()) { }          // admin.html passes ['platform_admin','village_admin']
  renderUserChip();
  renderDirectory();                  // page-specific initial render(s)
</script>
```

`requireAccess(allowedRoles?)` in `auth.js` redirects to `login.html` when there is no session, or to `home.html` with a toast when the role is not allowed. The `PROTECTED_PAGES` / `ROLE_PAGES` constants in `auth.js` are defined but **unused** — enforcement is the inline call above. Mutating handlers in `app.js` re-check roles/login themselves (`isVillageAdmin()`, `isPlatformAdmin()`, `isLoggedIn()`).

### Auth and roles (`auth.js`)

- Roles: `platform_admin`, `village_admin`, `resident`. Session = the user object minus `password`, stored as JSON in `localStorage` key `svc_session`.
- `renderUserChip()` runs immediately when `auth.js` loads: updates `#user-chip` / `#auth-btn` (Login ↔ Logout) and shows/hides every `[data-role="role1,role2"]` element according to the session role. Use `data-role` for role-restricted UI blocks (e.g. the admin nav link, the job-posting form). This is cosmetic only — handlers still check.
- `showToast()` is defined in **both** `auth.js` and `app.js` (identical); the later-loaded `app.js` definition wins on pages that include both. Edit both or expect drift.
- Passwords are plaintext demo credentials in client JS — prototype only, never reuse this pattern for real auth.

### Data layer (`app.js`)

All domain logic lives in `app.js`, shared by every page. Each render function looks up its container by id and returns early if absent, so `app.js` is safe to load on any page.

- Storage keys (`STORAGE`): `svc_villages`, `svc_issues`, `svc_donors`, `svc_jobs` — each a JSON array via `getStore()` / `setStore()`.
- `loadSampleData()` seeds 3 villages (ids `v1`–`v3`), 3 issues, 3 donors, 2 jobs on first run (see reset note above). New records use `'<prefix>' + Date.now()` ids (`v…`, `i…`, `d…`, `j…`).
- Record shapes: village `{id, name, district, description, createdAt}`; issue `{id, villageId, villageName, name, type, description, status, createdAt}`; donor `{id, villageId, villageName, name, group, phone, consent, available, createdAt}`; job `{id, villageId, villageName, title, employer, closingDate, createdAt}`. Child rows denormalize `villageName` alongside `villageId` — keep both in sync when creating records.
- Issue `status` lifecycle: `Submitted` → `In Progress` → `Resolved` (updated via `<select>` in `renderAdminIssues()`).
- **Village selects:** `populateVillageSelects()` fills every `select[id$="village"]` from the villages store. Any new village `<select>` must use an id ending in `village` (e.g. `issue-village`, `donor-village`, `blood-village`) and the page must call `populateVillageSelects()`.

### Rendering pattern

Renderers build HTML strings (`innerHTML` with template literals) into a container by id (`directory-list`, `my-issues`, `admin-issues`, `donor-list`, `jobs-list`, `village-list`). Inline handlers in the HTML (`onsubmit="submitIssue(event)"`, `onclick="renderDonors()"`, `onchange="updateIssueStatus(...)"`) call functions that `app.js`/`auth.js` explicitly expose on `window` — **renaming a function requires updating its inline handler and the `window.*` export at the bottom of the file**.

Always pass user-generated text through `escapeHtml()` (in `app.js`) before interpolating into `innerHTML`; every existing renderer does.

Privacy rule: donor `phone` is stored but **never rendered** — `renderDonors()` only shows donors with `consent && available` and displays "Contact via platform (phone is private)". Keep it that way.

### Styling (`style.css`)

Single stylesheet for the whole site. Theme tokens are CSS variables on `:root` (`--primary`, `--primary-dark`, `--muted`, `--success`, `--danger`, `--radius`, `--shadow`, …). Pages mix shared classes (`.card`, `.btn`, `.form-group`, `.grid`, `.badge`, `.toast`) with heavy inline `style="…"` attributes — follow the nearby code rather than restructuring. Responsive breakpoint at 640px. The `section.page` / `.active` display rules are leftovers from the Phase 1 SPA; each current page has exactly one `<section class="page active">`.

## Adding a feature (checklist derived from the conventions above)

1. Copy an existing page (e.g. `jobs.html`); update title, nav `active` class, and add the nav link to **all** pages.
2. Load `auth.js` then `app.js`, add the inline guard (`requireAccess()` or with roles) plus `renderUserChip()` and your initial render call.
3. Put logic in `app.js` (guard on missing container), use `getStore`/`setStore` with a `svc_*` key, `escapeHtml()` all interpolated text, and export new handlers on `window`.
4. Gate admin-only UI with `data-role="platform_admin,village_admin"` **and** check the role inside the handler.
5. Village dropdowns: id ending in `village`, call `populateVillageSelects()`.

## ER-diagram scripts (not part of the web app)

`make_er.py` (v1) and `make_er2.py` (v2, superseded predecessor — prefer v2) are standalone Pillow scripts that draw the *planned* Phase 3 PostgreSQL/Supabase schema (18 tables: users, village_admins, blood_requests, applications, comments, polls, announcements, bus_routes, workers, service_providers/bookings, notifications, audit_logs, … — most are **not implemented** in the prototype).

```powershell
pip install Pillow
python make_er2.py
```

Both hardcode `OUT = r"D:\project\Smart_Village_ER_Diagram.png"` and Windows font paths (with fallbacks) — change `OUT` before running elsewhere.

## Known quirks

- **Issue badge bug:** renderers emit `badge-${status.toLowerCase()}`, so `In Progress` produces classes `badge-in progress`, which never matches the `.badge-inprogress` rule in `style.css`. The "In Progress" badge renders unstyled.
- **No village scoping:** a `village_admin` session carries `villageId: 'v1'`, but `app.js` ignores it — any admin sees all issues/villages and can post to any village. Per-village isolation is deferred to Supabase Row-Level Security in Phase 3 (see ER scripts: "every village-owned row carries village_id").
- `renderUserChip()` returns early when logged out, before processing `[data-role]` elements — so on the public `index.html` the Admin nav link is visible to guests (clicking it then hits the guard on `admin.html`).
- `index.html` vs `home.html` are near-duplicates; `index.html` is the unguarded entry point, `home.html` the guarded one. Brand links differ per page (`login.html` → `index.html`, others → `home.html`).

## Manual verification (no automated tests)

1. Logged out: `index.html` renders; every other page redirects to `login.html`.
2. Log in as each demo role: user chip shows the name, Admin link/form visibility matches the role, `resident` opening `admin.html` is bounced home with a toast.
3. As admin: create a village → it appears in the directory and in all village dropdowns; change an issue status → persists after reload.
4. As resident: submit an issue, register as a donor (verify phone never appears in the donor list), confirm job posting is hidden/blocked.
5. Reload each page and confirm data persists (localStorage), then clear `svc_*` keys and confirm samples reseed.
