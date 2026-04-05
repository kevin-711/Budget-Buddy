# Release Plan

**Release Name:** Sprint 4 Release — Final Project (BudgetBuddy)

**Team:** KungFuPandas

**Due:** *Monday April 6*

---

## Participants (Release Planning Meeting)

| Name | Primary focus this sprint |
|------|---------------------------|
| **Khadija Noor** | Final project documentation: `doc/sprint4` (RPM, Iteration-04, Product-04, sprint review), burndown.pdf & schedule.pdf, Jira refinement, NFR.pdf coordination with David |
| **Janif Kader** | CI/CD pipeline (e.g. GitHub Actions on PRs), automated backend/frontend tests (target 70–90% coverage where feasible), security checks in pipeline, streamlined deployment path for final demo |
| **David Wu** | Shared profiles & collaborative household tracking: data model (users ↔ profile groups), authz for group isolation, invite/accept UI, unified shared dashboard, security validation |
| **Kevin Wang** | Advanced anomaly detection & data filtering: analytics filters/metrics, background logic for unusual spending vs baseline, notification UI, performance of aggregations under load |
| **Andrew Li** | OSAP repayment & government debt advisory: service for OSAP/tuition delta, advisory scenarios (interest / debt-to-income), Student Debt UI, unit tests on advisory logic |

---

## Release Objectives

### Specific Goals

* **Ship final demo–ready product** with shared households, richer analytics/anomalies, and student debt (OSAP) guidance, backed by **CI/CD** and **automated quality gates**.
* **Documentation & course compliance:** Complete `doc/sprint4` (RPM, Iteration-04, Product-04, `sprint-04.review.md`), burndown and schedule PDFs with reflections, finalized **NFR.pdf** (performance, security, scalability).
* **Quality:** PR-triggered pipelines run tests; basic security scanning in the deployment flow; backlog stories have clear acceptance criteria and owners through **Definition of Done**.

### Metrics for Measurement

* **CI/CD:** Every PR runs automated workflow; failing tests block merge (or team policy documented); coverage report or threshold documented for backend/frontend as agreed.
* **Shared profiles:** User can create/join a profile group via invite; cannot access another group’s data (verified by tests or manual security checks).
* **Anomaly & filtering:** User can filter/analyze spending; system surfaces abnormal patterns per agreed rules; UI shows notifications without unacceptable latency on typical data sizes.
* **OSAP module:** Student Debt view shows owed vs funding (per scope); advisory logic covered by unit tests on controllers/services.
* **Docs:** `burndown.pdf` (velocity vs Sprint 3, changes/reasons), `schedule.pdf` (network diagram, critical path, risks, lessons), `NFR.pdf` complete; Jira board reflects completed sprint work.

---

## Release Scope

### Included Features

| Feature | Owner (lead) | Brief description |
|--------|----------------|------------------|
| Final documentation & tracking | Khadija | RPM, Product-04, sprint-04 review; burndown/schedule PDFs; Jira AC and status; align with course templates |
| CI/CD & quality gates | Janif | GitHub Actions (or equivalent) on PR; unit tests; security scanning hooks; deployment path for stable demo |
| Shared profiles / households | David | Many-to-many users ↔ profile groups; authz; invites; shared dashboard; unauthorized access tests |
| Anomaly detection & advanced filtering | Kevin | Metrics/filters in UI; worker/job for baseline deviation; alert UI; load/perf checks for heavy queries |
| OSAP / student debt advisory | Andrew | Backend calculation delta grants/loans vs tuition debt; repayment scenarios; dedicated UI; tests |

### Excluded / Stretch (if time runs out)

* Full bank feed integration; full AI advisor; mobile apps.
* Any feature not listed above without explicit RPM amendment.

### Bug Fixes

* P0/P1 defects found by pipeline or manual testing before final demo.
* Regression fixes from merges into `develop`.

### Non-Functional Requirements

* **Security:** Group isolation, authz on shared routes, pipeline security checks, HTTPS where deployed.
* **Performance:** Responsive analytics under course-scale data; evidence from tools or benchmarks.
* **Scalability / maintainability:** CI/CD reduces regression risk; documented trade-offs (e.g. SQLite vs future DB).

### Dependencies and Limitations

* **David** may depend on stable user/auth model from prior sprints; coordinate with Kevin if token/session rules affect group APIs.
* **Kevin** anomaly jobs depend on expense/transaction data model and deployment (Janif) for scheduled workers if used.
* **Andrew** OSAP logic depends on tuition/expense or dedicated fields—align with existing student flows.
* **Janif** pipeline depends on test commands in `package.json` and secrets only via GitHub/repo settings (no committed secrets).
* **Khadija** NFR.pdf and burndown depend on final scope and Jira state near sprint end.

---

## Process (final sprint)

* **Standups:** Continue Slack format; minimum per course requirement.
* **Iteration-04.md:** Record sprint planning (goal, capacity, spikes, stories, participants) per template.
* **Retro:** `sprint-04.review.md` captures **project-level** lessons, not only Sprint 4.
* **Demo:** Full team; live features; Jira matches demo.

---

## Additional (brief)

* **Smoke test list:** Login, shared group invite, personal dashboard, anomaly notification (if enabled), student debt view, critical expense/budget paths.
* **Rollback:** Tag release before final demo; keep last green pipeline artifact.
