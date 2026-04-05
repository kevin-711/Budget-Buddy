import { User } from "./Users";
import { Expense } from "./Expenses";
import { Budget } from "./Budgets";
import { Subscription } from "./Subscriptions";
import { Income } from "./Income";

// User Associations
User.hasMany(Expense, { foreignKey: "userEmail", sourceKey: "email" });
User.hasMany(Budget, { foreignKey: "userEmail", sourceKey: "email" });
User.hasMany(Subscription, { foreignKey: "userEmail", sourceKey: "email" });
User.hasMany(Income, { foreignKey: "userEmail", sourceKey: "email" });

// Expense Associations
Expense.belongsTo(User, { foreignKey: "userEmail", targetKey: "email" });
Expense.belongsTo(Subscription, { foreignKey: "subId", as: "subscription" });

// Budget Associations
Budget.belongsTo(User, { foreignKey: "userEmail", targetKey: "email" });

// Subscription Associations
Subscription.belongsTo(User, { foreignKey: "userEmail", targetKey: "email" });
Subscription.hasMany(Expense, { foreignKey: "subId", as: "expenses", onDelete: 'SET NULL' });

// Income Associations
Income.belongsTo(User, { foreignKey: "userEmail", targetKey: "email" });

export { User, Expense, Budget, Subscription, Income };
