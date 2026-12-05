# Smart Village Connect

A Dynamic Multi-Village Website Builder and Community Platform — BCA College Mini Project.

## About

Smart Village Connect is a web-based platform that lets people create and manage websites for their villages without building each one from scratch. Each village gets its own public website and administration dashboard, while the platform owner manages the overall system.

## Features (Phase 1 Prototype)

- **Multi-village website builder** — create a village workspace with name, district, description, and unique URL
- **Village directory** — browse village information by name or district
- **Community issue reporting** — residents report problems (damaged roads, water shortages, broken streetlights); admins track status (Submitted → In Progress → Resolved)
- **Blood donor network** — consent-based donor registration and search by blood group (phone numbers kept private)
- **Local job portal** — post and browse village job vacancies
- **Admin dashboard** — create villages, view issue reports, manage registered villages

## Tech Stack

- HTML5, CSS3, JavaScript (vanilla — no frameworks)
- Data stored in browser localStorage (prototype only)
- Deployable on GitHub Pages, Cloudflare Pages, or any static host

## Files

| File | Purpose |
|------|---------|
| `index.html` | All pages and UI structure |
| `style.css` | Styling, layout, colors, responsive design |
| `app.js` | Application logic — navigation, data storage, form handling |
| `README.md` | This file |

## How to Run

1. Download or clone this repository.
2. Open `index.html` in any modern web browser.
3. No installation, no build step, no server required.

## How to Use

**As a visitor/resident:**
- Browse the village directory
- Report a community issue
- Search for blood donors by blood group
- Browse local job vacancies

**As a village administrator:**
- Go to Admin Dashboard → Create a village
- Review issue reports and update their status
- View registered villages

## Next Phases (Planned)

1. Real login and authentication (Supabase)
2. Cloud database so data is shared between users
3. Role-based access (village admin, resident, platform admin)
4. Deployment to GitHub Pages / Cloudflare Pages

## Data Privacy

This is a learning prototype. Data is saved in your browser only. For a real deployment, user data would be stored in a secure database with role-based access control and consent management, as described in the project proposal.

## Repository

https://github.com/arunsurya045-dev/smart-village-connect

---
*Smart Village Connect — BCA Mini Project*