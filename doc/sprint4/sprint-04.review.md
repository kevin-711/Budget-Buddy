# BudgetBuddy / KungFuPandas

## Iteration 04 — Final Sprint Review & Retrospective

* **When:** Saturday, March 22, 2026, 2:00 PM
* **Where:** Slack  

---

## Release objective (Sprint 4)

This sprint was our **final project increment**. We aimed to ship:

- **CI/CD and quality gates** (Janif): automated checks on pull requests, tests in the pipeline, basic security-oriented steps, and a clearer path to a stable deploy for the final demo.  
- **Shared profiles and household collaboration** (David): profile groups, invites, a shared view of finances, and authorization so one group cannot see another’s data.  
- **Advanced filtering and spending anomalies** (Kevin): richer analytics/filters and logic (plus UI) to surface unusual spending against a baseline, without unacceptable slowdowns on typical data.  
- **OSAP / student debt advisory** (Andrew): backend logic and a dedicated student-debt view, with unit tests on the advisory/calculation layer.  
- **Documentation and tracking** (Khadija, with the team): `doc/sprint4` (RPM, Iteration-04, Product-04, this review), **burndown.pdf** and **schedule.pdf**, **NFR.pdf**, and a Jira backlog that reflects what we actually finished and how we defined “done.”

---

## Process — reflection

### Decisions that turned out well

* **CI on every pull request** helped catch regressions before they sat on `develop` for days. Failed runs forced quick fixes and kept main integration paths honest.  
* **Clear ownership by epic** (CI/CD vs shared profiles vs analytics vs OSAP vs docs) reduced duplicate work and made it obvious who to ping when auth or APIs changed.  
* **Starting documentation early** meant Product-04, RPM, and iteration notes stayed aligned with the real scope instead of being rushed entirely in the last 48 hours.  
* **Final presentation** went well: the team could show working features and speak to the architecture because we rehearsed and merged in time.

### Decisions that did not turn out as well as we hoped

* The **pipeline was flaky in the first week** (environment differences, missing secrets, or job ordering). We stabilized it later in the sprint, but the early noise cost time and confused “red” vs “real” failures.  
* **Cross-team dependencies** still appeared late—for example, shared profiles and security testing depending on a stable auth and API surface—so some work queued behind merges.

### Planned changes (post-course / handoff)

* **OSAP / advisory content:** expand rules carefully and add **clear legal/educational disclaimers** (not professional financial advice).  
* **Broader test coverage:** push toward consistent frontend tests in CI, not only backend.  
* **Operational runbook:** one short doc for “how to run deploy + smoke test” for whoever inherits the repo.

---

## Product — review

### Goals completed

* **CI/CD:** GitHub Actions (or equivalent) on PRs; backend and/or frontend test jobs; security-related step(s) in the workflow; documented path to run or deploy the app for demo.  
* **Shared profiles:** Data model for users and profile groups; invite/accept flow; shared dashboard experience; checks so users cannot access other groups’ data without permission.  
* **Anomalies & filtering:** Additional filters/metrics in the analytics layer; logic (e.g. job or service) to compare spending to a baseline; user-facing signals or notifications when something looks off.  
* **OSAP / student debt:** Service or module for calculations/advisory scenarios; **Student debt** (or similarly named) UI; unit tests on core advisory/calculation behavior.  
* **Documentation:** `doc/sprint4` artifacts; **burndown.pdf** (with velocity/reflections as required); **schedule.pdf** (network diagram, critical path, risks, lessons); **NFR.pdf**; Jira stories completed with acceptance criteria and owners.

### Not completed or deferred

* **AI-powered financial advice** — remains out of scope for this release; listed in product backlog / nice-to-have for a future iteration.

---

## Project-level retrospective (entire course)

### What we learned across sprints

* **Sprint 1–2:** Early on we learned that **infrequent standups and late merges** create surprise integration pain. Moving to **more regular updates** and **merge deadlines** made Sprint 2 predictable enough to ship real backend and dashboard behavior instead of mostly mocks.  
* **Sprint 3:** **Authentication work is cross-cutting**—OAuth, JWT/session, and verification touched many routes. **NFR and security testing** work best when `develop` is stable mid-sprint, not only at the end.  
* **Sprint 4:** **Automation pays off** once the pipeline is reliable: CI reduced last-minute demo fires. **Collaboration features** (shared profiles) need **explicit authorization design** from day one, not as an afterthought.

### What we would do differently next time

* **Slice “complex” epics earlier:** break OSAP, shared profiles, and anomaly detection into smaller vertical stories so burndown and demos stay honest week to week.  
* **Communicate blockers the same day:** if someone is waiting on an API or merge, post it in standup *and* tag the owner in Slack so idle time stays short.  
* **Treat integration and testing as first-class tasks in Jira** so they are estimated and visible, not assumed to happen “for free” at the end.

---

## Final demo notes

* **Features demonstrated:** *[List at least two, e.g. shared group dashboard + OSAP view; or CI green build + anomaly alert.]*  
* **Attendance:** *[Confirm full team present.]*  
* **Repository:** *[Branch/commit or tag used for demo.]*  
