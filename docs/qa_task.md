# 📋 QA Task List – MANHUB (manhub_rokom)

> **Goal:** Resolve all blockers first, then address major and minor findings.
> **Reference:** QA report dated **7 Nov 2026** (commit `5492f7a6`).

---

### ✅ Blocker / Critical

| ID | Task | File(s) | Description |
|---|------|---------|-------------|
| **K‑01** | **Show real submit result & add idempotency** | `src/services/googleSheets.ts` | • Replace `mode: 'no‑cors'` with a proper CORS‑enabled endpoint (e.g. Vercel Function).<br>• Return JSON with status/error; surface failure to UI.<br>• Add an **idempotency‑key** (UUID) per request to prevent duplicate rows on double‑click. |
| **K‑02** | **Implement proper authentication & remove hard‑coded admin credentials** | `src/contexts/AuthContext.tsx`, `src/App.tsx`, `src/pages/DiagnosticPage.tsx` | • Replace static `admin/11223344` with real Google OAuth / SSO flow.<br>• Guard all protected routes (e.g. with `<RequireAuth>`).<br>• Remove admin password from production bundle (search for `"11223344"`).<br>• Delete the `/diagnostic` route from the production build. |
| **K‑03** *(implicit)* | **Secure Apps Script endpoints** | `src/services/googleSheets.ts` (all fetch calls) | • Move all client‑side Apps Script calls behind a server‑side proxy that validates a secret token.<br>• Ensure the proxy validates the user’s session before forwarding. |

---

### ✅ Major

| ID | Task | File(s) | Description |
|---|------|---------|-------------|
| **M‑01** | **Prevent double‑booking of rooms** | `src/pages/RuangRapatPage.tsx` | • Add server‑side conflict check (`LockService`‑style) when submitting a booking.<br>• Show UI warning if the selected slot already exists. |
| **M‑02** | **Validate date & time fields** | `src/pages/KendaraanDinasPage.tsx`, `src/pages/RuangRapatPage.tsx` | • Use **zod** (or similar) schema to enforce `end > start`, `return ≥ borrow`, `date ≥ today`.<br>• Show user‑friendly errors before submission. |
| **M‑03** | **Fix default date to local timezone** | `src/pages/RuangRapatPage.tsx:80` | • Replace `new Date().toISOString().split('T')[0]` with `new Intl.DateTimeFormat('id-ID', {timeZone: 'Asia/Jakarta'}).format(new Date())`. |
| **M‑04** | **Correct timezone handling when reading sheet timestamps** | `src/services/googleSheets.ts:275‑307` | • Parse ISO timestamps as UTC, then format with the fixed time‑zone (`Asia/Jakarta`).<br>• Store dates in the sheet as **YYYY‑MM‑DD** and times as **HH:mm** strings to avoid locale conversion. |
| **M‑05** | **Separate API‑error vs. empty‑data UI states** | All service files (`src/services/*.ts`) | • Change `catch → return []` to `throw` or return an object `{error, data}`.<br>• UI components should display a distinct “Retry” banner when `error` is present. |
| **M‑06** | **Improve PDF export layout** | `src/pages/HibahPage.tsx:195‑299` | • Increase column widths (≥ 80 pt) or use `fontSize: 7`.<br>• Move title drawing margin (`margin.top` ≥ 60).<br>• Use `overflow: 'ellipsis'` / `rowPageBreak: 'avoid'`.<br>• Ensure “‑” stays as dash, not `Rp 0`. |
| **M‑07** | **Synchronise room list with sheet data** | `src/pages/RuangRapatPage.tsx:33‑36` | • Load distinct room names from the sheet at runtime (e.g. via a service call).<br>• Remove hard‑coded array; keep a fallback for missing entries. |
| **M‑08** | **Dynamic dashboard employee counts** | `src/pages/Dashboard.tsx:120‑124` | • Replace hard‑coded numbers with values from `getPegawai` (and related services).<br>• Add a loading state while the counts are fetched. |

---

### ✅ Minor

| ID | Task | File(s) | Description |
|---|------|---------|-------------|
| **m‑01** | Persist login across refreshes (use cookies / `localStorage` token). | `src/contexts/AuthContext.tsx` |
| **m‑02** | Add pagination / search for “Riwayat Peminjaman Lengkap”. | `src/pages/RuangRapatPage.tsx:429` |
| **m‑03** | Provide per‑page titles (update `pageTitles` mapping). | `src/components/Topbar.tsx` |
| **m‑04** | Store EOTM period consistently (ISO timestamp + UTC → Jakarta label). | `src/pages/EotmPage.tsx:166`, `src/pages/Dashboard.tsx:187` |
| **m‑05** | Fix accessibility issues reported by **axe‑core** (color contrast, list semantics, missing `h1`, landmarks). | Various pages (`/bmn/ruangan` etc.) |
| **m‑06** | Adjust mobile layout for 390 px width (reduce margins, ensure button visibility). | `src/components/Layout.tsx` & form pages |
| **m‑07** | Add proper lint / TypeScript config (`eslint.config.js`, enable `tsc` in CI). | Project root |
| **m‑08** | Resolve MUI `Tooltip` warning (do not wrap disabled button). | `src/components/KatalogIkiPrahum/Pustakawan.tsx` |
| **m‑09** | Remove dead code & stray files (`services/googleSheets_original.ts`, `test_actions*.js`, etc.). | Entire repo (search & delete). |
| **m‑10** | Set up CI pipeline: lint, type‑check, unit tests, Playwright end‑to‑end flows (login, submit vehicle, submit room, submit ATK, export PDF). | `.github/workflows/…` |
| **m‑11** | Split bundle per route (`React.lazy` + `Suspense`) and enable code‑splitting. | `src/App.tsx` / routing config |
| **m‑12** | Optimize static assets (convert PNGs to WebP, enable gzip/Brotli). | `dist/assets/…` |

---

### 📌 Suggested Implementation Order
1. **Blockers** (K‑01, K‑02, K‑03) – must be fixed before any release.
2. **Major** items that impact data integrity and user trust (M‑01 → M‑08).
3. **Minor** improvements & clean‑up (m‑01 → m‑12).

Feel free to ask for more detail on any task (e.g., sample code snippets, test plans, or a prioritized sprint plan). Happy fixing!

---
### Simple Execution Order (Top‑to‑Bottom)
1. Fix **K‑01** – real submit result, CORS endpoint, idempotency.
2. Fix **K‑02** – proper auth, remove hard‑coded admin, guard routes, delete diagnostic.
3. Fix **K‑03** – secure Apps Script calls behind server‑side proxy.
4. Implement **M‑01** – prevent double‑booking of rooms.
5. Implement **M‑02** – validate date & time fields.
6. Implement **M‑03** – correct default date to local timezone.
7. Implement **M‑04** – fix timezone handling for sheet timestamps.
8. Implement **M‑05** – separate API error vs empty‑data UI states.
9. Implement **M‑06** – improve PDF export layout.
10. Implement **M‑07** – sync room list with sheet data.
11. Implement **M‑08** – dynamic dashboard employee counts.
12. Address **m‑01** – persist login across refreshes.
13. Address **m‑02** – add pagination/search for full booking history.
14. Address **m‑03** – per‑page titles.
15. Address **m‑04** – consistent EOTM period handling.
16. Address **m‑05** – fix accessibility issues.
17. Address **m‑06** – mobile layout adjustments.
18. Address **m‑07** – add lint/TS config.
19. Address **m‑08** – resolve MUI Tooltip warning.
20. Address **m‑09** – remove dead code & stray files.
21. Address **m‑10** – set up CI pipeline (lint, type‑check, tests, Playwright).
22. Address **m‑11** – code‑split bundles per route.
23. Address **m‑12** – optimise static assets (WebP, gzip/Brotli).

---
### Simple Execution Order (Top‑to‑Bottom)
1. Fix **K‑01** – real submit result, CORS endpoint, idempotency.
2. Fix **K‑02** – proper auth, remove hard‑coded admin, guard routes, delete diagnostic.
3. Fix **K‑03** – secure Apps Script calls behind server‑side proxy.
4. Implement **M‑01** – prevent double‑booking of rooms.
5. Implement **M‑02** – validate date & time fields.
6. Implement **M‑03** – correct default date to local timezone.
7. Implement **M‑04** – fix timezone handling for sheet timestamps.
8. Implement **M‑05** – separate API error vs empty‑data UI states.
9. Implement **M‑06** – improve PDF export layout.
10. Implement **M‑07** – sync room list with sheet data.
11. Implement **M‑08** – dynamic dashboard employee counts.
12. Address **m‑01** – persist login across refreshes.
13. Address **m‑02** – add pagination/search for full booking history.
14. Address **m‑03** – per‑page titles.
15. Address **m‑04** – consistent EOTM period handling.
16. Address **m‑05** – fix accessibility issues.
17. Address **m‑06** – mobile layout adjustments.
18. Address **m‑07** – add lint/TS config.
19. Address **m‑08** – resolve MUI Tooltip warning.
20. Address **m‑09** – remove dead code & stray files.
21. Address **m‑10** – set up CI pipeline (lint, type‑check, tests, Playwright).
22. Address **m‑11** – code‑split bundles per route.
23. Address **m‑12** – optimise static assets (WebP, gzip/Brotli).