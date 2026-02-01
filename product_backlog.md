### User Stories:

---

1. As a new user,
I want to register for an account,
so that I can access and keep track of my personal finances

- Given I am a new user on the registration page,
When I submit valid registration details,
Then my account is created and I am logged in

---

2. As a registered user,
I want to log in to an existing account,
so that I can return to view my tracked finances

- Given I am a returning user on the login page,
When I submit valid account details
Then I am able to log in to access my account

---

3. As a new user,
I want to select my profile type during registration,
so that the system can enable or disable student-specific features

- Given I am registering a new account,
When I select a profile type,
Then the selected type is applied to my account

---

4. As a registered user,
I want to update my profile type after registration,
so that my financial tracking stays up to date

- Given I am logged in,
When I change my profile type in settings,
Then the new profile type is applied.

---

5. As a registered user,
I want to create shared profiles with other users
so that I can track my finances with others

- Given I am logged in,
When I invite another registered user to a shared profile,
Then they can accept and join my shared profile

---

6. As a registered user,
I want to add a subscription with a name, cost, and billing cycle,
so that recurring expenses are tracked correctly

- Given I am logged in,
When I enter valid subscription details and save,
Then the subscription appears in my subscriptions list

---

7. As a registered user,
I want to edit or delete a subscription,
so that outdated subscriptions don’t affect my budget

- Given I have an existing subscription,
When I edit and save changes,
Then the updated subscription details are reflected in my subscriptions list

---

8. As a registered user,
I want to manually log a single expense with an amount, and date,
so that it is included in my spending totals

- Given I am logged in,
When I submit a valid expense,
Then it is saved and included in totals list

---

9. As a registered user,
I want to edit or delete a logged expense,
so that incorrect logging doesn’t affect my budget

- Given I have an existing expense,
When I update its details,
Then the expense is updated to reflect the new values

---

10. As a registered user,
I want to categorize subscriptions and expenses into groups,
so that my financial tracking is more informative

- Given I have an expense or subscription,
When I set assign a catagory,
Then the category is reflected in summaries and lists

---

11. As a registered user,
I want to set a monthly spending limit per category,
so that my goals can be tracked

- Given I am logged in,
When I set a spending limit for a category,
Then the limit is saved and reflected in the UI

---

12. As a registered user,
I want to see how much of my budget remains in each category,
so that I know how much I can still spend

- Given category budgets are set,
When I view my budget overview,
Then remaining amounts are displayed per category

---

13. As a registered user,
I want to receive an alert when I exceed a category budget,
so that can adjust my spending habits

- Given I have a budget for a category,
When spending exceeds the limit,
Then an alert is triggered

---

14. As a registered user,
I want to receive an alert before a subscription renews,
so that I can cancel it if needed

- Given a subscription has a billing cycle,
When the renewal date approaches,
Then an alert is triggered

---

15. As a registered user,
I want to configure how many days in advance I receive spending alerts,
so that notifications match my preferences

- Given I have a spending alert,
When I set a custom alert time,
Then the preference is saved

---

16. As a registered user,
I want to view a chart showing spending by category for a selected month,
so that I can visualize my expenses

- Given I have expenses for a given month,
When I select that month,
Then a category-based chart is displayed

---

17. As a registered user,
I want to view spending trends over time,
so that I can understand my spending patterns

- Given historical expense data exists,
When I view my trends over time,
Then spending changes over time are displayed

---

18. As a registered user,
I want to filter analytics by date range,
so that I can compare expenses from different periods

- Given I have expenses for a given period of time,
When I apply the filter,
Then analytics update to reflect the range

---

19. As a registered student user,
I want to add a tuition expense with a due date,
so that it appears in my upcoming payments list and in my budget

- Given I am a student user,
When I add tuition with a due date,
Then it appears in the upcoming payments list and in my budget

---

20. As a registered student user,
I want to mark tuition as paid or unpaid,
so that I know how much I still owe

- Given I have an existing tuition payment,
When I mark it as paid,
Then its status updates accordingly in my budget

---

21. As a registered user,
I want to add a source of income with an amount and frequency,
so that my budget accounts for money coming in

- Given I am logged in,
When I add an income source with valid details,
Then it is saved and reflected in my budge