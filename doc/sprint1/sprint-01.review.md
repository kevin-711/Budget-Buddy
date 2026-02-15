# BudgetBuddy / KungFuPandas

> _Note:_ This document is meant to be written during (or shortly after) your review meeting, which should happen fairly close to the due date.
>
> _Suggestion:_ Have your review meeting a day or two before the due date. This way you will have some time to go over (and edit) this document, and all team members should have a chance to make their contribution.

## Iteration 01 - Review & Retrospect

* **When:** Saturday 7 February 2026, 4:00 PM
* **Where:** Slack (team channel)

## Process - Reflection

The team used Jira for task management and feature branches for development. Backend and frontend work was split so that everyone could contribute in parallel.

#### Decisions that turned out well

* **1. Task division and tracking on Jira.** Assigning clear tasks in Jira and having everyone own their part worked well. It made it clear who was responsible for what (e.g. auth, expenses, client-server connection, dashboard) and helped the sprint deliver.
* **2. Backend structure and ownership.** Having a shared backend (Node.js, Express, MongoDB) with defined routes (auth, expenses) and dividing backend work allowed the team to integrate without stepping on each other’s toes.
* **3. Feature branches.** Using branches like `feat/login`, `feat/janifkader/client-server-connection`, `feat/janifkader/expense-tracking`, and `feat/dashboard` kept work isolated until it was ready to merge.
* **4. Client–server connection early.** Getting the frontend talking to the backend (CORS, credentials, API layer) early made it easier to demo real features (auth + expenses) instead of only UI.

#### Decisions that did not turn out as well as we hoped

* **1. Standup timings and participation.** Some participants did not respond enough or on time to standups. That made it harder to spot blockers and coordinate (e.g. merges, integration) and is something we want to improve.
* **2. A lot of repeat code.** Duplication appeared across the codebase (e.g. similar patterns in components or API usage). We could have reduced this with more shared utilities or earlier code review.
* **3. Unclear merge and update deadlines.** Without clear deadlines for when to merge to develop and when to pull updates, some integration happened late and increased the risk of conflicts and last-minute fixes.

#### Planned changes

* **1. More frequent standups and clearer expectations.** We will run standups more often and agree as a team on when to post (e.g. same time each day) and what “on time” means. This should improve visibility and reduce blockers.
* **2. Clear deadlines for merging and updates.** We will set explicit dates/times for merging feature branches to develop and for everyone to pull the latest. This should spread integration across the sprint instead of leaving it to the end.

---

## Product - Review

#### Goals and/or tasks that were met/completed

* **1. User registration and login (full flow).** Users can create an account (name, email, password), sign in, and sign out. Backend: `/api/signup/`, `/api/signin/`, `/api/signout/` with session, bcrypt, MongoDB. Frontend: Register and Login pages and API in `frontend/api/api.ts`.
* **2. Expense logging: add, list, delete expenses.** Users can add an expense (amount, name, category, date), see their list, and delete. Backend: `POST/GET/DELETE /api/expense/`. Frontend: Expenses page and `addExpense`, `getExpenses`, `deleteExpense` in the API layer.
* **3. Client–server connection.** Frontend (Next.js on port 3000) and backend (Express on port 4000) are wired with CORS, credentials, and env config (`NEXT_PUBLIC_BACKEND`, `MONGO_URL`, `SESSION_SECRET`). See `backend/server.ts` and `frontend/api/api.ts`.
* **4. Core frontend pages and navigation.** Home, Login, Register, User Type, Dashboard, Budget, Subscription, and Expenses pages exist and are navigable. Dashboard has a spending-by-category chart; Budget and Subscription pages have UI (some data still mocked).

#### Goals and/or tasks that were planned but not met/completed

* **1. Subscription backend (add/edit/delete).** Subscription UI exists with mock data, but there is no API or database for subscriptions. We prioritized auth and expenses for the first demo; subscriptions are planned for a later sprint.
* **2. Budget backend and real budget limits.** Budget page shows hardcoded categories and amounts. We did not implement saving budget limits per category or comparing spending to limits. Deferred so we could ship auth and expenses first.
* **3. Edit expense.** We have add, list, and delete for expenses but not edit. Not critical for the first demo but planned for a future sprint.
* **4. Dashboard fully on real data.** Dashboard and spending chart still use some mock data; they are not fully driven by the expense API. We will wire them to real data as a follow-up.

---

## Meeting Highlights

Going into the next iteration, our main insights are:

* **1. Standups and merge discipline matter.** Consistent, on-time standups and clear merge/update deadlines will help us avoid last-minute integration and make progress more predictable. We will treat both as non-negotiable for the next sprint.
* **2. Reduce duplicate code early.** We will do light code review or short syncs when adding similar patterns (e.g. new API calls or forms) so we can reuse components and utilities instead of copying code.
* **3. Keep using Jira and clear task ownership.** What worked was everyone having defined tasks and doing their part. We will continue that and make sure “definition of done” includes merging and updating from develop.
* **4. Next product focus: subscriptions and/or budget.** With auth and expenses in place, the next natural steps are subscription CRUD and/or budget limits backed by real data, plus wiring the dashboard fully to the expense API.
