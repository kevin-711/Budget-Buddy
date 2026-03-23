# Product-03: Summary of Changes (Sprint 3)

**Team:** KungFuPandas  
**Project:** Subscription & Personal Finance Tracker  

For the full product specification, see `product.md` (root of repository).

---

## Changes to `product.md` (Sprint 3)

| Area | Change |
|------|--------|
| **Authentication & account trust** | New section: third-party (e.g. Google) sign-in, email verification, and reference to secure practices / NFRs. |
| **Product quality & demo standards** | New section: real API-backed demos, clear user-facing errors, full-team demo readiness and accurate technical answers—directly addressing prior demo and UI feedback. |
| **Priority 1 – Subscriptions** | Clarified that subscription management uses a **dedicated subscription model** integrated with spending views (aligns with implementation on `develop` and Sprint 3 scope). |
| **Priority 1 – Analytics** | Added **historic spending trends** over time (not only category/date slice for one period). |
| **Priority 2** | Added OAuth sign-in, email verification, and explicit **budget & tuition UX** improvements alongside existing tuition, income, renewal alerts, and tips. |

**Still in `product.md` without rewrite this sprint:** Market sizing, user research insights, competition, and Priority 3 (AI, bank integration, multi-user)—unchanged except where implied by new quality standards.

---

## Sprint 3 product delivery (cross-reference to `doc/sprint3/RPM.md`)

Work planned for this sprint that **implements or supports** the updated spec includes:

- Third-party auth, security hardening, backend unit tests (Kevin).
- Email verification; budget & tuition UX (Andrew).
- Subscription & income management; historic trends; DB refactor; deployment (Janif).
- NFR prioritization, performance/security testing, `NFR.pdf` (David).
- Documentation, burndown, system design updates (Khadija).

**Explicitly deferred beyond Sprint 3** in RPM (still aligned with Priority 3 in `product.md`): AI advice, bank/payment integration, full multi-user shared expenses—may be revisited in later iterations.

---

## How Sprint 1 feedback is reflected in the product doc

| TA / course feedback theme | How `product.md` / Product-03 addresses it |
|-----------------------------|---------------------------------------------|
| **Sprint planning meeting documentation** (`product01`-style marks) | Product spec now includes **demo standards** so sprint goals align with demonstrable, documented expectations; team maintains separate sprint planning notes per course template. |
| **Working software / dummy data / few working APIs** | **Product quality & demo standards** require live APIs and persisted data for demos; Priority 1 subscription wording matches real subscription backend. |
| **Bad error handling / UI issues** | Same section requires **clear, actionable errors** for auth and core flows; Priority 2 calls out **budget & tuition UX** improvements. |
| **Presentation / wrong technical answers** | Demo standards require **full team present**, rehearsal, and preparedness for **technical questions**. |
| **Standups & retrospective depth** | Addressed in **process** (`RPM.md`, Slack, `sprint-03.review.md`), not only in product text; Product-03 links quality expectations to **measurable demo behavior**. |
| **System design (architecture description)** | Ongoing updates to system design artifact (Sprint 3); product spec stays the **what**, design doc stays the **how**. |

---

## Relation to Product-02

`doc/sprint2/Product-02.md` summarized Sprint 2 delivery (edit expense, tuition, budgets, real dashboard, deployment, design patterns). **Product-03** builds on that: the product file now encodes **Sprint 3 intent** (auth, verification, subscriptions model, trends, UX polish) and **explicit quality commitments** so graders and the team share the same bar for demos and documentation.

---
