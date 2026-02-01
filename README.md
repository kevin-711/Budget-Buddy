# BudgetBuddy

## Overview

Our application is a personal finance tracker that helps users manage subscriptions, daily spending, and monthly budgeting. The app will offer personalized features for different user types, such as university students or working adults. Users can log expenses, track subscriptions, receive alerts, and visualize their spending trends.

## Tech Stack
**Frontend**: React, Next.js, Material UI

**Backend**: Node.js, Express, TypeScript, authentication with JWT with express-session and bcrypt hashing

**Database**: MongoDB

## Git Flow

We follow the Git Flow branching model:

**Main**: Contains production-ready code.

**Develop**: The integration branch for features.

**Feature Branches**: Each new feature or fix is developed in a dedicated branch (e.g., `feature/subscription-manager` or `fix/login-issue`).

**Pull Requests**: Code is merged into develop only after passing peer review.

In terms of opening and managing tasks and issues, we use Jira to manage the issues within Sprints.

## Contribution

1. Create a feature branch.
2. Commit your changes.
3. Push to the branch.
4. Open a pull request into develop.

## MVC

The project follows the Model-View-Controller architecture:

**Model**: MongoDB collections (e.g., users) managed via the Node.js backend.

**View**: React components providing the user interface.

**Controller**: Express route handlers that validate input via express-validator and interact with the model.

## Installation

The project is not yet deployed but it can be hosted locally as per the below instructions:

1. Navigate to `/backend`.
2. Ensure a MongoDB instance is running on port 27017 (`docker run -d --name mongo-dev -p 27017:27017 mongo` to run with Docker).
3. Create a `.env` file with `MONGO_URL="mongodb://localhost:27017/db"`, a `SESSION_SECRET` and `FRONTEND="http://localhost:3000"`
4. Run `npm install` followed by `npm run dev`.
5. Navigate to `/frontend`.
6. Create a `.env` file with `NEXT_PUBLIC_BACKEND="http://localhost:4000"`
7. Run `npm install` followed by `npm run dev`.
8. Open `http://localhost:3000`.

[![Open in Codespaces](https://classroom.github.com/assets/launch-codespace-2972f46106e565e64193e422d61a12cf1da4916b45550586e14ef0a7c637dd04.svg)](https://classroom.github.com/open-in-codespaces?assignment_repo_id=22262604)
