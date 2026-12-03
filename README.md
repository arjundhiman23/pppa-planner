# 💜 PPPA Planner

A liquid-glass study planner for the **PPPA Master's (University of Milan, 2026–27 cohort)**.
Drag courses into trimesters, track passed credits against the scholarship target (30–35 / year),
and tick off every graduation requirement.

**Stack:** React (Vite) · Node/Express API · Supabase (Postgres + email auth)

## Features
- All 120 credits of the PPPA educational plan, grouped into 6 colour-coded categories
- Compulsory courses are added automatically. Each "pick one" elective group can also count a second pick as an additional elective
- Her shortlisted courses from other programmes (Philosophy of Cognitive Neuroscience, Italian A2, Art Culture & Organized Crime lab, Visual Sociology) ready to add
- Drag & drop (or tap) into Trimester 1/2/3 of Year 1 or Year 2. The year and term of every course are editable
- Status per course: Planned → Attending → Passed, with grade /30 (+ lode) and weighted average
- Scholarship ring per year that counts **passed** credits. The minimum and goal can be changed in ⚙️ Settings
- "⏳ needs approval" flag + notes per course, graduation checklist, key-dates countdown
- **🧭 Approval assistant:** step-by-step checklists for each kind of course (other-programme elective, lab, Italian A2, internship, work/summer school), one ready-to-send email to pppa@unimi.it written from her plan, teacher emails, a study-plan submission guide (2–26 Feb 2027) and who to contact
- Confetti when an exam is passed and when the yearly scholarship target is reached 🎉
- Works on phone (long-press to drag, or tap a card to edit)

Without Supabase keys it runs in **demo mode** (saved in the browser), which is handy for trying it out.

## 1. Supabase setup (once)
1. Open your Supabase project → **SQL Editor** → paste `supabase/schema.sql` → **Run**. (Safe to re-run after updates: it adds any new columns.)
2. **Authentication → URL Configuration**: set *Site URL* to your deployed URL (e.g. `https://pppa-planner.vercel.app`) and add it to *Redirect URLs*.
3. Optional: **Authentication → Providers → Email**. Turn off "Confirm email" if you want sign-up to log her in instantly.
4. **Project Settings → API**: copy the *Project URL*, the *anon public* key and the *service_role* key.

## 2. Run locally
```bash
cp .env.example .env      # fill in the 4 values
npm install
npm run build && npm start   # http://localhost:3001
# or, for hot reload:  npm run dev   (http://localhost:5173)
```

## 3a. Deploy on Vercel (recommended: no cold starts)
1. Push this repo to GitHub → **vercel.com → Add New Project** → import it.
2. Add the 4 environment variables from `.env.example`.
3. Deploy. `vercel.json` routes `/api/*` to the Express app as a serverless function.

## 3b. Deploy on Render (one service)
1. Push to GitHub → **render.com → New → Blueprint** → pick the repo (it reads `render.yaml`).
2. Fill in the 4 environment variables → **Apply**.
3. Note: the free tier sleeps after ~15 min idle, so the first load can take ~30 s.

## Project layout
```
src/data/courses.js     ← the course catalogue (edit here if the plan changes)
src/components/         ← Planner, Library, Sheets, Ring, cards
server/app.js           ← Express API (auth via Supabase JWT, service-role DB access)
server/index.js         ← standalone server for Render/local
api/[...path].js        ← Vercel entry (catch-all for /api/*)
supabase/schema.sql     ← tables + row-level security
```

## Notes
- Credits come from the official 2026/27 programme description. **The trimester of each PPPA course is not
  published in the guide**, so courses start in "Not scheduled yet" and she places them herself.
- Items marked ⏳ (e.g. Philosophy of Cognitive Neuroscience, Visual Sociology) still need confirmation from PPPA.
