# Product Specification

## Project Name
Subscription & Personal Finance Tracker

## Team Name
KungFuPandas

## Overview
Our application is a personal finance tracker that helps users manage subscriptions, daily spending, and monthly budgeting. The app will offer personalized features for different user types, such as university students or working adults. Users can log expenses, track subscriptions, receive alerts, and visualize their spending trends.

---

## Authentication & account trust

- Users can create accounts with **email and password** and, where enabled, **sign in with third-party providers** (e.g. Google) for a faster, familiar login experience.
- **Email verification** helps confirm ownership of the email address and improves trust and recovery workflows.
- Passwords and sessions follow **secure practices** (hashing, environment-based secrets, validation) as described in release NFR documentation.

---

## Product quality & demo standards (course feedback)

These expectations align with prior sprint feedback on **working software**, **UI/error handling**, and **demo preparation**:

- **Real data in demos:** Features demonstrated to the TA use **live backend APIs and persisted data** wherever possible, not only static or dummy content.
- **Clear errors:** Registration, login, expenses, budgets, and subscriptions show **understandable error messages** when something fails (validation, network, auth).
- **Team readiness:** The **whole team** is present for demos, features are rehearsed, and presenters are prepared to answer **technical questions** accurately.

---

## Target Users

- **University Students:** Track tuition, school-related expenses, subscriptions, and daily spending.
- **Working Adults:** Track subscriptions, bills, and everyday expenses.
- **Young Adults without Job:** Track expenses and plan budgets to manage limited income.

---

## Key Features

### Priority 1: Must Have
These features form the core functionality of the application and are required for basic financial tracking.

- User registration & profile selection (student, working adult, etc.)
- Add, edit, and delete **subscriptions** with cost and billing cycle, backed by a **dedicated subscription model** integrated with spending views (not only a category label on generic expenses)
- Log, edit, and delete day-to-day expenses
- Budget per category and alerts when budget is exceeded
- Analytics dashboard showing spending by category & date range
- **Historic spending trends** over time (e.g. by month or selected range) so users can see patterns, not only a single-period snapshot

### Priority 2: Should Have
These features enhance usability and provide additional financial clarity.

- **Third-party (OAuth) sign-in** (e.g. Google) in addition to email/password
- **Email verification** for new or updated accounts
- Tuition tracking for student users (with continued UX clarity for students vs non-students)
- Income tracking with frequency and amount
- Subscription renewal alerts
- Stronger **budget and tuition UX** (clear alerts, states, and guidance when limits are approached or exceeded)
- Personal finance tips & guidance
- **Advanced filtering and metrics** on spending data (e.g. date range, category) with **anomaly awareness** when spending deviates significantly from the user’s baseline
- **OSAP / student debt view** for eligible users: track funding vs. tuition-related debt and surface **repayment-oriented guidance** (scenarios based on simplified interest / debt-to-income assumptions)

### Priority 3: Nice to Have
These features add long-term value but are not required for the initial release.

- AI-powered advice for saving money or planning major expenses
- Integration with banks or payment platforms for automated tracking
- **Shared profiles & household collaboration:** invite flow, profile groups, unified shared dashboard, and strict **authorization** so data stays isolated between groups (Sprint 4 scope)

---

## Market Sizing Analysis

Our market sizing is informed by existing research on financial application usage. According to Advisor.ca, a majority of Canadians already use financial apps for budgeting, tracking, and investing, indicating strong demand for digital financial tools. Additionally, TD Bank reports high engagement with personal finance and budgeting features among its clients.

Based on this existing user base, we assume a conservative adoption rate of 2–5% for a new subscription and personal finance tracking application. This accounts for user preferences, competition, and varying financial needs. Under these assumptions, the potential user base is estimated at approximately 3 million users in North America initially, with opportunities for future expansion into global markets as smartphone and internet adoption continue to grow.

---

## Insights from User Research

- Users lose track of recurring costs (subscriptions + bills)
- Students often overlook large obligatory spending (tuition, rent)
- Visualizations help users understand spending faster
- Alerts reduce surprise charges and help avoid overdrafts

## Competition

- **General budgeting apps (e.g. Mint, YNAB):** Offer broad budgeting and account linking; we differentiate by focusing on subscriptions and recurring costs, and on user segments (e.g. students, young adults) with features like tuition tracking and profile-based guidance.
- **Subscription trackers (e.g. Truebill, Bobby):** Focus on subscription discovery and cancellation; we combine subscription visibility with day-to-day expenses and category budgets in one place.
- **Bank-native tools:** Often limited to one institution or generic categories; we provide a single view across spending types (expenses, subscriptions, tuition) with user-chosen categories and alerts.
