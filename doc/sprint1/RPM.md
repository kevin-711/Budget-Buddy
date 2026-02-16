# Release Plan

**Release Name:** Sprint 1 Release (BudgetBuddy – First Demonstrable Prototype)

**Team:** KungFuPandas

---

## Release Objectives

### Specific Goals

* Deliver a working login and registration flow so users can create accounts, sign in, and sign out.
* Deliver at least one core finance feature (expense logging) so users can add, view, and delete expenses.
* Establish a working client–server setup (frontend and backend communicating with auth and data persistence).
* Demonstrate at least two features to the TA with all members present and record the retrospective in `sprint-01.review.md`.

### Metrics for Measurement

* **Auth:** User can sign up (valid email, password ≥8 chars), sign in, and sign out without errors; session persists across requests.
* **Expenses:** User can add an expense (name, amount, category, date), see it in the list, and delete it; data is stored per user in MongoDB.
* **Demo:** TA can interact with both features (auth + expenses); all members present; retrospective completed and documented in `doc/sprint1/sprint-01.review.md`.

---

## Release Scope

### Included Features

| Feature | Brief description / purpose |
|--------|-----------------------------|
| User registration | Users can create an account with name, email, and password. Passwords are hashed (bcrypt); account is stored in MongoDB. |
| User login / sign out | Users can sign in with email and password and sign out. Session-based auth with express-session; credentials sent from frontend with cookies. |
| Expense logging | Add, list, and delete expenses with amount, name, category, and date. Data is user-scoped and persisted in MongoDB. |
| Client–server connection | Frontend (Next.js) and backend (Express) run locally and communicate via REST API with CORS and credentials. |
| Core frontend pages | Home, Login, Register, User Type, Dashboard, Budget, Subscription, and Expenses pages with navigation; Dashboard includes a spending-by-category chart (partially mocked). |

### Excluded Features

* **Subscription add/edit/delete (backend).** No API or database for subscriptions yet. We focused on auth and one core finance feature (expenses) for the first release. Subscription CRUD is planned for a later sprint.
* **Budget limits and alerts.** Budget page is UI only with hardcoded data. Saving budget limits per category and alerts when exceeded are deferred to a later sprint.
* **Edit expense.** Only add, list, and delete are implemented. Edit is planned for a future sprint.
* **Dashboard fully on real data.** Dashboard and chart use some mock data; full wiring to the expense API is a follow-up.

### Bug Fixes

* CORS and cookie/credentials setup for local frontend–backend communication. No other major bug fixes called out for this release.

### Non-Functional Requirements

* **Security:** The system must ensure data integrity by hashing all user passwords using industry-standard salts and hashes (Bcrypt) before they are persisted.
* **Usability:** The application must provide immediate visual feedback, such as loading states or success notifications, during the registration and expense logging flows to guide the user.
* **Concurrency:** The backend architecture must be able to manage multiple simultaneous user sessions without data leakage between accounts.
* **Maintainability:** The project must utilize environment variables to separate sensitive configuration data from the core logic, ensuring the codebase is portable across different developer environments.

### Dependencies and Limitations

* **System Dependencies:**
    * **Node.js (LTS):** Required for running both the Next.js frontend and Express backend.
    * **MongoDB:** The system requires a hosted or local MongoDB instance for data persistence.
* **Limitations:**
    * **Local Deployment:** The Sprint 1 version is restricted to local execution and has not been deployed to a live production server.
    * **Feature Gaps:** Advanced analytics (Dashboard charts) and subscription management remain partially mocked as they are scheduled for future sprints.

---

## Additional Sections (Term Project – brief thoughts only)

* **Detailed instruction – steps to carry out the deployment:** We would document: install deps for backend and frontend, ensure MongoDB is running, set env vars, build backend and frontend, run backend then frontend, then run smoke tests (signup, login, add expense, list expense).
* **PIV (Post Implementation Verification) instruction:** Run smoke tests: create account, sign in, add an expense, view expense list, delete an expense, sign out. Confirm no errors in browser console or server logs.
* **Post deployment monitoring:** In a real setting we would monitor server logs and error rates for auth and expense endpoints, and track failed logins or 5xx responses.
* **Roll back strategy:** Keep the previous release artifact (e.g. last known good build). If a critical bug is found after deploy, revert to that build and, if needed, restore database from backup.
