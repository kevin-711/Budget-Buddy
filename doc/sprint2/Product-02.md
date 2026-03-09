# Product-02: Summary of Changes (Sprint 2)

**Team:** KungFuPandas  
**Project:** Subscription & Personal Finance Tracker  

For the full product specification, see `product.md`.

---

## Sprint 2 Changes

Summary of what changed or was added relative to the product specification in `product.md` after Sprint 2:

- **Edit expense:** Implemented; users can edit existing expenses (backend route + frontend).
- **Tuition tracking:** Implemented for users with Student profile; tuition section visible only to students.
- **Budget per category and alerts:** Implemented; add/edit/delete budgets, connection to expenses, and UI alerts when over budget.
- **Analytics dashboard:** Dashboard and charts now use real data from backend APIs and support date-based viewing; data visualization in place.
- **Profile and navigation:** Profile page and navbar added; subscription page enhanced; feedback from Sprint 1 applied.
- **Deployment:** Application deployed so it can be used outside local-only development.

Still planned (no change to product spec in `product.md`): full subscription CRUD with billing cycle and renewal/cancelling alerts, income tracking, email verification, historic data display, share profiles, tracking user habits (financial help). Maybe: AI advice, bank integration, multi-user shared expenses.

---

## Design Patterns Implemented (Sprint 2)

### Factory Method (Andrew)

**Who implemented:** Andrew.

**User story (example):** As a [Student / Working Adult], I want the system to create different types of transactions (e.g. Expense vs Subscription) in a consistent way, so that adding new transaction types later does not require scattered changes across the codebase.

**Exact file(s) and problem it solved:**  
`backend/src/routes/expense.ts` (POST `/api/expense/` route) and `backend/src/models/Expenses.ts`. We had to create regular expenses, subscription-style expenses, and tuition entries in different places with duplicated logic. The factory-like approach centralizes creation: a single route and one `Expense` model handle all transaction types via the `category` field (e.g. "Subscription", "Tuition"). New types can be added by extending the allowed categories and UI flows instead of adding new routes or models.

**Brief explanation:** The Factory Method pattern is used to create different types of transactions (Expense vs Subscription, and tuition-related entries for students). Instead of having separate creation logic in multiple places, a single factory (or factory-like API) is responsible for creating the appropriate transaction type based on context (e.g. user profile or transaction kind). This keeps the code easier to extend when we add more transaction types and keeps creation rules (e.g. "only students can create tuition entries") in one place.


### Singleton (Kevin Wang)

**Who implemented:** Kevin Wang.

**Exact file(s) and problem it solved:**  
`backend/src/database.ts`. The app needs a single shared database connection for all models and routes; creating a new connection per request would be inefficient and could exhaust resources. A single exported `sequelize` instance is imported by `server.ts` and all models (Expenses, Budgets, Users), ensuring one connection pool is reused across the application.

**Brief explanation:** The Singleton pattern is used implicitly for the database connection—one shared Sequelize instance is created and exported from `database.ts`, then imported wherever database access is needed, avoiding multiple connections and keeping the app efficient.

---