# Release Plan

**Release Name:** Sprint 2 Release (BudgetBuddy)

**Team:** KungFuPandas

---

## Release Objectives

### Specific Goals

* Keep authentication stable (signup, login, logout, profile type) so users can reliably access their accounts.
* Power the Dashboard and analytics with **real expense and budget data** (no mock data) including date filters and data visualization.
* Deliver **category budgets with add/edit/delete and alerts** (track spent vs budget, flag when exceeded, UI feedback).
* Connect key pages (Dashboard, Expenses, Budget, Subscription, Profile) to the real backend API and database.
* Deliver **Edit Expense** (backend route + frontend modal) and **Tuition Tracking** (visible only for users registered as Student), using a Factory pattern for different transaction types.

### Metrics for Measurement

* **Auth:** User can sign up (valid email, password ≥8 chars), sign in, and sign out without errors; session persists; profile type (Student, Adult) is stored and retrievable; profile page and navbar reflect user state.
* **Expenses:** User can add, **edit**, and delete expenses; filter by date range (start/end). Data is user-scoped and persisted via Sequelize.
* **Budgets:** User can add, edit, and delete budgets per category; list budgets; see spent vs limit and an exceeded state; UI shows budget alerts (e.g. over-limit indication).
* **Dashboard / Analytics:** Dashboard and graphs use real data from backend APIs; backend supports date-based queries; data visualization is in place.
* **Tuition:** Student users see a Tuition Tracking feature; non-students do not. Different transaction types (e.g. Expense vs Subscription) are created via Factory pattern where implemented.

---

## Release Scope

### Included Features

| Feature | Brief description / purpose |
|--------|-----------------------------|
| User registration & profile type | Users can create an account with name, email, password, and profile type (Student or Adult). Passwords hashed (bcrypt); account and profile type stored in SQLite via Sequelize. |
| User login / sign out | Sign in with email and password; sign out. Session-based auth with express-session; cookies used for API protection. |
| Expense logging with edit and filters | Add, **edit**, and delete expenses (amount, name, category, date). API supports optional `start` / `end` for date range. User-scoped; persisted via Sequelize. |
| Edit expense | Backend route and frontend modal (or form) to update an existing expense. |
| Tuition tracking (Student-only) | Tuition section visible only for users with Student profile; tuition entries tracked and displayed for students. |
| Subscriptions view & improvements | Subscriptions backed by expenses (e.g. category "Subscription"); subscription page enhanced with additional functionality. |
| Category budgets & alerts | Add, edit, delete budgets per category; list budgets; spent vs limit; exceeded flag; UI budget alerts (e.g. red/warning when over limit). Budget connected to expense data and backend. |
| Real-data dashboard | Dashboard and charts use real backend APIs; data visualization with graphs; backend refactor and expense API improvements support dashboard. |
| Profile page & navbar | Profile page added; navbar updated; applied feedback from last sprint. |
| Deployment | Application deployed (e.g. course or team hosting) so it can be run outside local-only. |

### Excluded Features

* **Full subscription CRUD with dedicated model and renewal alerts.** Subscriptions still use expense category; separate subscription table with billing cycles and cancelling/renewal alerts is planned for a later sprint.
* **Advanced trends and interval analytics.** Richer trends (e.g. group by week/month with interval filter) and historic data display are planned for next sprints.
* **Email verification, share profiles, tracking user habits (financial help).** Planned for next 1–2 sprints. Maybe: AI-powered advice, bank/payment integration, multi-user shared expenses.

### Bug Fixes

* Improved CORS and cookie/credentials setup for local frontend–backend communication.
* Stabilized session handling and auth middleware to ensure protected routes (expenses, budgets) correctly require a logged-in user.

### Non-Functional Requirements

* **Security:** The system must ensure data integrity by hashing all user passwords using industry-standard salts and hashes (Bcrypt) before they are persisted. Session secrets are stored in environment variables.
* **Usability:** The application should provide clear UI feedback during registration, login, expense creation, and budget creation (e.g., error messages when fields are missing, visible state when over budget). Dashboard should reflect real data so users can trust what they see.
* **Concurrency:** The backend architecture must manage multiple simultaneous user sessions without data leakage between accounts (per-user scoping of expenses and budgets, session-based auth).
* **Maintainability:** The project uses environment variables to separate sensitive configuration data (session secret, DB info) from code, and wraps business logic in routes/models for easier extension (e.g., adding more analytics later).

### Dependencies and Limitations

* **System Dependencies:**
    * **Node.js (LTS):** Required for running both the Next.js frontend and Express backend.
    * **SQLite (via Sequelize):** Used as the current database backend; no external DB server required for local development.
* **Limitations:**
    * **Local / course deployment:** Sprint 2 includes deployment (e.g. course hosting); production hardening (scaling, monitoring, backup) is limited.
    * **Feature gaps / next sprints:** Email verification; historic data display and view; improved UI; cancelling subscription alerts; tracking user habits (financial help); share profiles; budget alert polish. Maybe: AI-powered advice, bank/payment integration, multi-user shared expenses. Database refactor (beyond terminal-only SQLite access) planned.

---

## Additional Sections (Term Project – brief thoughts only)

* **Detailed instruction – steps to carry out the deployment:** We would document: install deps for backend and frontend, set env vars, run the SQL migrations/sync via Sequelize, run backend then frontend, then run smoke tests (signup, login, add expense, list expense, create budgets, verify dashboard updates).
* **PIV (Post Implementation Verification) instruction:** Run smoke tests: create account, sign in, add an expense, filter expenses by date range, create a budget and verify exceeded state, view dashboard charts, delete an expense, sign out. Confirm no errors in browser console or server logs.
* **Post deployment monitoring:** In a real setting we would monitor server logs and error rates for auth, expenses, and budget endpoints, track failed logins or 5xx responses, and watch for performance issues in date-filtered queries.
* **Roll back strategy:** Keep the previous release artifact (e.g., last known good build and DB snapshot). If a critical bug is found after deploy, revert to that build and, if needed, restore the SQLite database from backup or migrate data forward.

