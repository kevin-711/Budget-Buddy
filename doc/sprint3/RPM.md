# Release Plan

**Release Name:** Sprint 3 Release (BudgetBuddy)

**Team:** KungFuPandas

**Due:** Saturday, March 21 @ 10:00AM (Sprint 3)

---

## Participants (Release Planning Meeting)

| Name        | Primary focus this sprint |
|------------|----------------------------|
| Khadija Noor | Documentation: RPM, Jira burndown, product updates, system design doc; backlog coordination as needed |
| Andrew Li  | Email verification; Budget & Tuition UX enhancements |
| Janif Kader | Subscription & income management; historic spending trends; database refactoring; deployment |
| Kevin Wang | Third-party authentication (e.g. Google); security hardening; backend unit testing |
| David Wu   | Non-functional requirements (NFR) implementation; performance & security testing; NFR.pdf |

---

## Release Objectives

### Specific Goals

* **Iterate** on the product and prototype with a polished Sprint 3 demo; improve process using lessons from Sprint 1–2 (standup consistency, retrospective depth, sprint planning documentation).
* **Authentication & security:** Third-party login (e.g. Google OAuth), improved account security, validation and protections against common issues (e.g. SQL injection, XSS) where applicable; extend backend unit tests for critical APIs.
* **Product depth:** Email verification flow; stronger budget and tuition UX; subscription and income features with historic spending trends and analytics; database refactor to support maintainability and deployment.
* **Quality & compliance:** NFR prioritization and documentation (`NFR.pdf`); performance and security testing with summarized results; reasonable automated test coverage on backend (and frontend testing where feasible).
* **Agile deliverables:** `doc/sprint3` folder with RPM, sprint review/retro, optional Product-03 if product spec changes, burndown + schedule PDFs with reflections, refined Jira backlog (story points, ownership, subtasks).

### Metrics for Measurement

* **OAuth / JWT / security:** User can sign in with a supported third-party provider; auth model meets team’s agreed security approach; sensitive config in env vars; basic security checks documented.
* **Email verification:** New or existing users complete verification as designed (e.g. link or code flow); errors surfaced clearly in UI.
* **Subscription & income:** Users can manage subscriptions and income per agreed scope; data persists and appears correctly on dashboard / trends views.
* **Historic trends:** Dashboard or analytics view shows spending (and income if in scope) over time with date range or period selection aligned with backend aggregations.
* **Budget & tuition UX:** Clearer alerts, states, and flows; tuition-related UX matches student vs non-student rules.
* **NFR & testing:** Top 3 NFRs stated in `NFR.pdf` with rationale; 2 trade-offs documented; evidence from performance tools (e.g. Lighthouse, JMeter, or devtools) and security notes (auth, validation, basic injection/XSS checks).
* **Jira:** Stories broken into subtasks where appropriate; story points and owners on Sprint 3 work; burndown available for `burndown.pdf`.

---

## Release Scope

### Included Features

| Feature | Owner (lead) | Brief description / purpose |
|--------|----------------|-----------------------------|
| Third-party authentication & security | Kevin | OAuth (e.g. Google) for sign-up/sign-in; security improvements (e.g. JWT strategy vs session-only, per team design); input validation; backend unit tests (auth, expense, budget APIs as agreed). |
| Email verification | Andrew | Verify email on registration or account settings; align with auth changes from Kevin as needed. |
| Budget & Tuition UX enhancements | Andrew | Clearer budget alerts and tuition flows; polish for student-specific views. |
| Subscription & income + historic trends | Janif | Subscription and income management backed by API/models; historic spending trends and analytics; DB refactor; keep deployment working. |
| NFR implementation + perf/security testing | David | Prioritize 3 NFRs; run performance and security testing; produce `NFR.pdf` content; coordinate testing once integration stabilizes (may depend on others’ merges). |
| Sprint 3 documentation & tracking | Khadija | RPM (this doc), burndown + reflections, product/system design updates, optional Product-03; support clear Jira structure. |

### Excluded Features (this sprint — candidate for later)

* **AI-powered** saving/expense advice.
* **Bank or payment platform** integration for automatic transaction import.
* **Multi-user shared expenses** / shared household profiles (full implementation).
* **Full frontend E2E suite** — optional stretch; backend tests prioritized unless time allows.

### Bug Fixes

* Address regressions found during Sprint 3 integration, OAuth rollout, and testing.
* Fix issues blocking demo or deployment discovered during Janif’s deployment/DB work.

### Non-Functional Requirements (priorities — to be finalized in NFR.pdf)

* **Security:** Authentication, authorization, password/storage practices, HTTPS where deployed, validation against injection and XSS on critical paths.
* **Performance:** Acceptable load times for main pages and key APIs under expected course-scale load; documented with tool output.
* **Maintainability / scalability (choose one framing in NFR.pdf):** Clear config, modular backend, DB structure after refactor; honest note on SQLite limits vs future scaling.

### Dependencies and Limitations

* **Integration order:** David’s performance/security passes depend on a stable `develop` (or integration branch) with OAuth, subscription/income, and UI changes merged when possible.
* **Auth coordination:** Andrew (email verification) and Kevin (OAuth/JWT) should sync early on user model and session/token behavior.
* **Environment:** Google OAuth client IDs, secrets, and mail provider (if any) must be documented for local/dev without committing secrets.
* **Course timeline:** Sprint ends Mar 22; scope may be trimmed via this RPM’s excluded list rather than missing deliverables (RPM, review, burndown, schedule, NFR.pdf, demo).

---

## Process Improvements (from prior sprint feedback)

* **Standups:** Every member posts in Slack using the required format; target **≥6 standups per sprint** with all four questions answered.
* **Sprint planning artifact:** Maintain a clear sprint planning summary (capacity, spikes, story selection, task breakdown) — aligns with course expectations beyond RPM alone.
* **Retrospective:** `sprint-03.review.md` should include concrete “what went well,” challenges, and **actionable** next steps (not only a short list).
* **Demo readiness:** Full team present; rehearse features; reduce dummy data; ensure Jira matches demoed work.

---

## Additional Sections (brief)

* **PIV / smoke tests:** After deploy — signup/login (local + OAuth if enabled), add expense, budget, subscription/income flows, key charts, email verification path.
* **Rollback:** Keep last known good build and DB backup note for course deployment.
