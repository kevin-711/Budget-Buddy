# BudgetBuddy / KungFuPandas

## Iteration 02 - Review & Retrospect

* **When:** Thursday, March 5 2026 at 5:00 PM
* **Where:** Slack

---
## Release Objective

### Process - Reflection

This sprint we focused on wiring the app to real data, adding budgets and analytics, edit expense, tuition for students, and improving communication after Sprint 1 feedback.

#### Decisions that turned out well

* **1. More frequent standups and better communication.** We ran standups more often and kept the channel active. That made it easier to see who was blocked, when branches were ready to merge, and when to pull the latest. We had fewer surprise integration issues than in Sprint 1.
* **2. Following up on Sprint 1 improvements.** We stuck to the planned changes from last retro (more standups, clearer merge expectations). That improved predictability and made it easier to integrate feature branches into develop.
* **3. Better demo presentation.** We prepared the demo more deliberately and presented it more clearly, which made it easier for the TA and team to see what we built.
* **4. Dashboard done really well and helpful.** The dashboard connection to backend APIs and data visualization with graphs (Kevin) was a strong deliverable and gave users a clear view of their spending.

#### Decisions that did not turn out as well as we hoped

* **1. Features not complicated enough.** Some features (e.g. budgeting and expenses) could have been more robust or feature-rich; we recognize an opportunity to deepen functionality in future sprints.
* **2. Backend data access.** Data stored in SQLite is currently retrieved through terminal/backend only; the team would prefer a more user- or admin-friendly way to view or export data (e.g. an accessible file or UI) rather than relying on terminal access.

#### Planned changes

* **1. Really enhance features for next sprint.** Incorporate: cancelling subscription alerts, tracking user habits (financial help), share profiles, and continue to refine budget alerts and UI.
* **2. Refactor database.** Improve how data is stored and accessed so it is easier to manage and potentially expose in a safer, more usable way than terminal-only access.
* **3. Stronger standup discipline and earlier merge targets.** Keep standups on time and set a clear “merge-by” date so integration and testing have dedicated time.

---

## Product - Review

#### Goals and/or tasks that were met/completed

* **1. Everything each teammate listed above.** All planned Sprint 2 deliverables were completed: documentation (RPM, burndown, product, system design), Edit Expense, Tuition (student-only), Budget CRUD and alerts and connection to expenses, deployment, Dashboard real data and graphs, backend refactor and expense API improvements, subscription improvements, profile page, and navbar.
* **2. Dashboard real data and visualization.** Dashboard and charts use real data from backend APIs; data visualization with graphs is in place.
* **3. Budget backend and alerts.** Add/Edit/Delete budgets; budget connected to expenses and backend; budget alerts (e.g. UI indication when over limit).
* **4. Edit expense and tuition.** Edit Expense feature (backend + frontend); Tuition Tracking visible only for Student profile; Factory pattern for different transaction types (Expense vs Subscription).
* **5. Subscription, profile, and navbar.** Subscription page enhanced; profile page added; navbar updated; feedback from last sprint applied.

---

## Meeting Highlights

Going into the next iteration, our main insights are:

* **1. Communication and standups paid off.** More frequent standups and better replies helped us coordinate and ship all planned features. We’ll keep that standard.
* **2. Enhance features and UI.** Next sprint we will focus on: email verification, historic data display and view, improved UI, cancelling subscription alerts, tracking user habits (financial help), share profiles, and budget alert polish. We may explore AI-powered advice, bank/payment integration, and multi-user support for shared expenses.
* **3. Refactor database and reduce merge conflicts.** We will refactor the database for better access/maintainability and improve coordination (clear ownership, merge earlier) to avoid large merge conflicts.
