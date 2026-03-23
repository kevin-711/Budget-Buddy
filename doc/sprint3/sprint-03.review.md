# BudgetBuddy / KungFuPandas

## Iteration 03 - Review & Retrospective

* **When:** Saturday, March 21 2026
* **Where:** Slack

---

## Release objective (Sprint 3)

This sprint we focused on: **authentication & security** (third-party login, hardening, backend tests), **deeper product features** (subscriptions, income and historic trends where delivered, budget/tuition UX), **quality & course deliverables** (NFR.pdf, performance/security testing, `doc/sprint3`, burndown/schedule), and **process improvements** from earlier feedback (standups, sprint planning depth, demo readiness, retrospective quality).

---

## Process – reflection

### Decisions that turned out well

* **1. Following up on Sprint 1–2 feedback.** We tied `product.md` and `Product-03.md` to concrete demo standards (real API-backed features, clear errors, full-team presence). That made expectations visible for both the TA and the team.
* **2. Clear ownership by area.** Splitting work (Kevin: OAuth/security/tests; Andrew: email verification & budget/tuition UX; Janif: subscription/income/trends/DB/deploy; David: NFR + perf/security testing; Khadija: docs & tracking) reduced ambiguity about who drives each epic.
* **3. Backend structure and automated tests.** Introducing Vitest coverage for critical domains (e.g. users, expenses, budgets) and refactoring the app entry (`app.ts` / `server.ts`) improved confidence when merging auth and subscription changes.
* **4. Integration-first mindset.** Merging feature work into `develop` regularly (vs. only at the deadline) gave David and others a more stable target for NFR and security testing, even when not perfect.
* **5. Documentation alongside code.** RPM, Product-03, and system design updates tracked scope while the sprint progressed, which helps grading and onboarding.

### Decisions that did not turn out as well as we hoped

* **1. Dependency on late integration for testing.** David (and similar roles) sometimes had to wait for others to merge before running performance/security passes on the “true” system. That compressed testing into the end of the sprint.
* **2. Auth coordination complexity.** OAuth/JWT/email verification touch the same user flows; without early alignment, merge order and env setup (client IDs, secrets, mail) could delay verification or demos.
* **3. Standup consistency still uneven.** Despite the goal of ≥6 standups per member with all four questions answered, participation and timing varied. That made blockers harder to spot early.
* **4. Frontend / component testing.** Backend unit tests moved forward; broader frontend test coverage remained tentative or lower priority than shipping features.
* **5. Scope vs. time.** Historic trends, income, email verification, and polish items competed for the same calendar; some may have been partially delivered or descoped—

### Planned changes (actionable – next sprint or course wrap-up)

* **1. “Merge-by” date mid-sprint.** Agree on a date when core features must be on `develop` so testing and docs have a full week (or fixed window) on stable code.
* **2. Auth & env checklist.** One short doc (README or internal wiki) listing OAuth redirect URIs, required env vars, and how to demo locally vs. deployed—reduces demo-day surprises.
* **3. Standup accountability.** Use a thread or template pin; if someone misses a day, they post a catch-up same day. Aim for full team coverage on the four standup questions.
* **4. Minimum frontend tests.** Pick 1–2 critical flows (e.g. login, add expense) and add component or integration tests rather than aiming for full coverage immediately.
* **5. Retro depth as default.** Keep this format: specific examples of what worked, specific misses, and **named** follow-ups (who does what by when).

---

## Product – review

### Goals and/or tasks that were met or completed

* **1. Third-party authentication & security (Kevin).** Google (or planned OAuth) routes and Passport configuration; JWT usage aligned with middleware; validation and hardening on critical paths; expanded backend unit tests (e.g. Vitest for users, expenses, budgets).
* **2. Subscription management (Janif / team).** Dedicated subscription model and API routes; subscription UI wired toward real data (per merges on `develop`).
* **3. Budget, expense, and related API improvements.** Continued improvements to budget and expense routes and hooks supporting dashboards and alerts.
* **4. Sprint 3 course deliverables (docs & tracking).** `doc/sprint3` with RPM, Product-03 (product spec updates), sprint review (this file), plus burndown/schedule PDFs and NFR.pdf as assigned; Jira backlog refined with story points and ownership where required.
* **5. NFR & testing evidence (David).** Top NFRs documented with trade-offs; performance tooling results (e.g. Lighthouse, JMeter, or devtools) and basic security notes (auth, validation, injection/XSS awareness) captured for submission.

### Goals and/or tasks that were planned but not fully completed (or deferred)

* **1. Email verification (Andrew).** May be partial if blocked on mail provider, auth merge order, or time—confirm vs. demo.
* **2. Income management + historic spending trends (Janif).** May be partial if trends UI or income APIs were descoped; confirm vs. dashboard/analytics.
* **3. Budget & tuition UX polish (Andrew).** May need another pass for alerts, copy, and edge cases.
* **4. Comprehensive frontend unit tests.** Remains stretch; backend prioritized per RPM.

---

## Retrospective discussion (summary)

### What went well — specific examples

* successful merge of subscription + auth branches; a green test run before demo; a clear error message on failed login; one standup week where everyone posted on time.

### What was challenging — specific examples

* OAuth redirect mismatch in local vs. production; waiting on `develop` to stabilize before NFR runs; last-minute merge conflicts on `budget.ts` or `auth.ts`.

### Who was blocked waiting on someone else?

* **Testing / NFR:** Performance and security testing depended on feature branches landing on `develop` (noted in RPM).
* **Email verification:** depended on Kevin’s auth shape and shared user model.

### Which task took the longest, and why?

* **auth refactor** (OAuth + JWT + session coexistence): Adding Google OAuth meant new redirect URLs, env vars, and error paths. Moving toward JWT while still supporting (or replacing) sessions required careful middleware changes so existing flows didn’t break. 

### Risks encountered (documentation, UI churn, env)

* Missing or changing API contracts between frontend and backend; undocumented env vars for OAuth; UI changes after testers had already written steps.

---

## Meeting highlights – next iteration

Going forward, our main insights are:

* **1. Integration and testing windows are features too.** Schedule them like stories so NFR and QA are not squeezed into the last two days.
* **2. Demo rehearsal is non-negotiable.** Full team, real data, two features minimum, Jira aligned with demo—matches course evaluation and Sprint 1 feedback.
* **3. Keep deepening the product.** Candidate next themes from backlog: AI-powered tips, bank integration, multi-user shared expenses, subscription renewal alerts, richer historic views—prioritize one or two rather than listing many.

---