# BudgetBuddy

## Overview

Our application is a personal finance tracker that helps users manage subscriptions, daily spending, and monthly budgeting. The app will offer personalized features for different user types, such as university students or working adults. Users can log expenses, track subscriptions, receive alerts, and visualize their spending trends.

---

## Tech Stack

**Frontend**: React, Next.js, Material UI

**Backend**: Node.js, Express, TypeScript, authentication with JWT with express-session and bcrypt hashing

**Database**: SQLite

---

## Git Flow

We follow the Git Flow branching model:

**Main**: Contains production-ready code.

**Develop**: The integration branch for features.

**Feature Branches**: Each new feature or fix is developed in a dedicated branch (e.g., `feature/subscription-manager` or `fix/login-issue`).

**Pull Requests**: Code is merged into develop only after passing peer review.

In terms of opening and managing tasks and issues, we use Jira to manage the issues within Sprints.

---

## Contribution

1. Create a feature branch.
2. Commit your changes.
3. Push to the branch.
4. Open a pull request into develop.

---

## MVC

The project follows the Model-View-Controller architecture:

**Model**: SQLite database tables (e.g., users) managed via Sequelize in the Node.js backend.

**View**: React components providing the user interface.

**Controller**: Express route handlers that validate input via express-validator and interact with the model.

---

## Installation

The project is deployed at the following URL: https://www.kungfu-budgetbuddy.me

To get run the latest version of this app, this project can be hosted locally as per the below instructions:

1. Navigate to /backend.
2. Create a .env file and define the following secrets:
   * `JWT_SECRET`
   * `FRONTEND="http://localhost:3000"`
   * `GOOGLE_CLIENT_ID`
   * `GOOGLE_CLIENT_SECRET`
   * `GOOGLE_CALLBACK_URL="http://localhost:4000/api/auth/google/callback"`
3. Run npm install followed by npm run dev.
4. Navigate to /frontend.
5. Create a .env file with the following secret:
    * `NEXT_PUBLIC_BACKEND="http://localhost:4000"`
6. Run npm install followed by npm run dev.
7. Open http://localhost:3000 in your browser.

---

## Testing

### For backend testing:

1. Navigate to `/backend`.
2. Run `npm run test` (run `npm run test:coverage` to see code coverage results).

### For frontend testing:

1. Navigate to `/frontend`.
2. TODO

[![Open in Codespaces](https://classroom.github.com/assets/launch-codespace-2972f46106e565e64193e422d61a12cf1da4916b45550586e14ef0a7c637dd04.svg)](https://classroom.github.com/open-in-codespaces?assignment_repo_id=22262604)
