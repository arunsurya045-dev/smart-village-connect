# Personal Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build one self-contained `dashboard.html` (HTML + inline CSS + vanilla JS) — a dark, desktop-first personal dashboard with Today, My Week, Study, Goals & Habits, Dev, Notes, Coach, and Me views, all persisted in localStorage.

**Architecture:** Single HTML file with embedded `<style>` and `<script>`. One `state` object + `load()`/`save()` over key `dashboard.v1`. Views are switched by toggling a `.active` class on nav items and sections. Rendering is string-template HTML into containers; all interpolated text is escaped via `esc()`.

**Tech Stack:** Vanilla JS (no frameworks, no external deps except optional Google Fonts link; Inter/Plus Jakarta Sans via fontsource-style fallback stack if offline). HTML5 drag-and-drop for task reorder and Dev board. All logic in one file, modular by view: `renderToday`, `renderWeek`, `renderStudy`, `renderGoals`, `renderDev`, `renderNotes`, `renderCoach`, `renderMe`.

**Spec:** User request of 2026-12-18 (see conversation); decisions: Dev/Notes/Coach fully functional; native HTML5 drag-and-drop reordering; task model {id,title,date,time?,duration?,tag,done,order}; sample data authored by me.

## Global Constraints

- One file: `dashboard.html`. No external JS/CSS dependencies. No build step.
- Theme: bg `#0a0a0c`, cards `#121216`, borders `rgba(255,255,255,0.06)`, radius 20px, accent electric violet `#8b7cff`; green/amber/red only for status. One accent: `#8b7cff` (active nav, rings, primary buttons).
- Layout desktop-first (min 900px); degrade gracefully below 900px (grid wraps; no mobile-specific design).
- Micro-animations 150–250ms: ring fill on load, card fade-up, checkbox pop. Respect `prefers-reduced-motion`.
- Data persisted in localStorage key `dashboard.v1` as JSON; seeded sample data on first run (if key absent).
- Every user-editable string passed through `esc()`.
- Exports: handlers called from inline `onclick`/`ondragover` etc. must be on `window`.

## Review Focus

- Task model edges: quick-add parses `"gym 6pm 45min"`; flexible tasks have no time/duration; tasks with time+durations must not be double-parsed; tasks without a date should default to Today.
- Sleep/study edge: editing sleep updates the gauge immediately; Pomodoro logs time to a topic; study status transitions persist.
- Reorder: drag must reorder the timeline and the Dev board; dropping outside a task must not corrupt order.
- Coach parser: "drank 2 glasses of water", "slept 7 hours", "finished systemd topic", "remove laundry", "add gym 6pm".
- Keyboard accessibility: every control reachable and operable via keyboard; icon buttons have aria-labels.

---

### Task 1: Shell, theme, storage, seed data

**Files:**
- Create: `dashboard.html`

**Interfaces:**
- Produces: `state`, `load()`, `save()`, `esc()`, `uid()`, `showToast(msg)`, `seed()`; globals on `window`.

- [ ] Step 1: Write the full HTML skeleton: sidebar (Today, My Week, Study, Goals & Habits, Dev, Notes, Coach, Me), main `<div id="view">` with per-view sections (`#v-today`, `#v-week`, `#v-study`, `#v-goals`, `#v-dev`, `#v-notes`, `#v-coach`, `#v-me`), top bar with live clock + greeting, toast container.
- [ ] Step 2: CSS: tokens on `:root`, dark bg/cards/borders/radius 20px, `.card` fade-up animation, `@media (prefers-reduced-motion: reduce)` to disable animations.
- [ ] Step 3: JS: state default object; `load()` reads `localStorage['dashboard.v1']`, `seed()` if absent (today-relative realistic sample data: ~5 tasks for today incl. flexible + scheduled + one done; last night's sleep 9.25h; two study tracks with 4 topics each incl. one done; goals; habits with check-ins; dev projects + board; a few notes incl. pinned).
- [ ] Step 4: `save()` after every mutation; `esc()` for all interpolated text.
- [ ] Step 5: Verification (manual): open in browser, clock ticks, seed renders, DevTools localStorage shows `dashboard.v1` after any interaction.

### Task 2: Today + My Week + week strip

**Files:**
- Modify: `dashboard.html`

**Interfaces:**
- Consumes: state, save, esc.
- Produces: `renderToday()`, `renderWeek()`, `parseQuickAdd(text)` (returns task or null), tasks list helpers: `tasksFor(date)`, `renderTaskRow(t, group)` with inline onclick/ondrag handlers.

- [ ] Step 1: Task list per group (Morning/Afternoon/Evening/Anytime) ordered by time then order; fixed-time tasks sorted by time; flexible go to Anytime; "now" marker on task containing current time.
- [ ] Step 2: Checkbox toggle (pop animation), edit (inline prompt-based editor), delete, drag-to-reorder within group; drop indicator highlight.
- [ ] Step 3: "Add task" inputs: quick-add bar parses `"gym 6pm 45min"` into time 6pm, duration 45; "Flexible" toggle for tasks without time. Flexible tasks auto-slot into free gaps with one button (`slotFlexible()`).
- [ ] Step 4: Week strip Mon–Sun clickable; each day card: completion %, mini bar per day; Today top row: "Streak" card ("Day N today", gradient bar) + "This week" card (completion %).
- [ ] Step 5: "Review today" link → end-of-day summary view (done, skipped, wins, one note for tomorrow) rendered in `#v-today` area; "Hide" collapses timeline.

### Task 3: Sleep card + day rings

**Files:**
- Modify: `dashboard.html`

**Interfaces:**
- Produces: `renderSleep()`, `renderDayRings()`, sleep helpers: `parseSleepInput`, ring helpers `ringSVG(spec)` (dots) and `gaugeSVG(value, max)` for the sleep semicircular tick-mark gauge.

- [ ] Step 1: Sleep card: moon icon, status pill by vs goal (7–9h), goal text, gauge of last night vs goal (tick marks, Poor/Fair/Good/Great labels), digital readout (e.g. "9:15" or "9.25 hours"), bedtime window line, "Exact times" link opens bedtime/wake editor; checklist "In bed by 11", "Phone away 30 min before bed"; 7-night sparkline + average.
- [ ] Step 2: Logging sleep (via editor) updates gauge; bedtime editor sets bedtime/wake.
- [ ] Step 4: Day Rings card on Today: dotted rings (Day plan, Water, Habits) with legend "2 of 6 done", %.

### Task 4: Study

**Files:**
- Modify: `dashboard.html`

**Interfaces:**
- Produces: `renderStudy()`, track/topic state helpers: `trackProgress(track)`, pomodoro: `startPomodoro(trackId, topicId)` (25min, logs time to topic), assignment/deadline list with countdown badges (from tasks with tag "assignment"? — implement list of `{title,due,remaining}` computed from tasks flagged deadline; simplest: study page has its own assignment list seeded and editable).

- [ ] Step 1: Two tracks (Cloud Security, Linux) rendered as cards; each topic: status pill (not started / learning / done), confidence 1–5 selector, notes textarea, resource link input, hours studied; per-track progress ring; study-hours-this-week bar chart (from topic.hours).
- [ ] Step 2: Status transition cycles (click status pill cycles through not started → learning → done); Pomodoro button starts 25-min timer, ticking, "log 25 min" writes to topic.hours; assignment/deadline list with countdown badges.
- [ ] Step 3: Goal-area card pattern (goal, status pill, weekly goal text, checklist, tip box with action button) — one goal per track.

### Task 5: Goals & Habits

**Files:**
- Modify: `dashboard.html`

**Interfaces:**
- Produces: `renderGoals()`, `renderHabits()`, habit helpers: `habitStreak(id)`, `addHabitCheck(id, date)`, water counter.

- [ ] Step 1: Habit tracker card: habit list with daily checkbox (today), streak counter, weekly heatmap (7 days), water counter (glasses, +/− buttons). "Habit of the week": one highlighted habit with M T W T F S S dots and best-day label; pick a new habit each Monday.
- [ ] Step 2: Goals with target, progress bar, deadline, milestones (add/remove); progress computed from habit/study completions.

### Task 6: Dev, Notes, Coach, Me

**Files:**
- Modify: `dashboard.html`

**Interfaces:**
- Produces: `renderDev()`, `renderNotes()`, `renderCoach()`, `renderMe()`.

- [ ] Step 1: Dev: project cards (name, status, next action, repo link), To do / Doing / Done board with HTML5 drag-and-drop between columns.
- [ ] Step 2: Notes: quick capture input (Ctrl+K focuses it), pinned notes, tag filter, search box, markdown-lite renderer (**bold**, *italic*, `- ` lists).
- [ ] Step 3: Coach: chat panel, "Tell me your day" input, suggestion chips; parser rules: "drank 2 glasses of water" (+water ring update), "slept 7 hours" (sleep update), "finished <topic> topic" (study status done), "remove laundry" (delete task), "add gym 6pm" (quick-add). Coaches page: persona cards (Sleep, Study, Dev) with rule-based tips.
- [ ] Step 4: Me: name input, accent color picker (a few swatches), export/import all data as JSON, reset data (clear + reseed).

### Task 7: Polish — accessibility, responsive, export

**Files:**
- Modify: `dashboard.html`

- [ ] Step 1: aria-labels on all icon buttons; keyboard operable drag (use buttons/arrow alternative if drag not keyboard-accessible — provide edit/reorder via drag only if feasible; add aria).
- [ ] Step 2: `@media (max-width: 900px)` collapse sidebar to icon rail; grid wraps.
- [ ] Step 3: Full manual verification pass (the project has no automated test suite): fresh open, each nav switch, add/edit/delete task, quick-add, drag reorder, sleep edit, pomodoro, coach phrases, notes search, export/import, reset.

## Notes for executor

- There is no test framework in this environment; "tests" are manual browser verification steps (Task 7). Each task ends with a manual check bullet.
- Everything is in one file; keep the JS organized with section comments matching tasks.
