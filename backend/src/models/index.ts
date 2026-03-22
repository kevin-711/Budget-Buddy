import { User } from "./Users";
import { Expense } from "./Expenses";
import { Budget } from "./Budgets";
import { Subscription } from "./Subscriptions";
import { Income } from "./Income";

User.hasMany(Expense, { foreignKey: "userEmail" });
Expense.belongsTo(User, { foreignKey: "userEmail" });
Expense.belongsTo(Subscription, { foreignKey: 'subId' });
User.hasMany(Budget, { foreignKey: "userEmail" });
Budget.belongsTo(User, { foreignKey: "userEmail" });
User.hasMany(Subscription, { foreignKey: "userEmail" });
Subscription.belongsTo(User, { foreignKey: "userEmail" });
Subscription.hasMany(Expense, { foreignKey: 'subId', onDelete: 'SET NULL' });
User.hasMany(Income, { foreignKey: "userEmail" });
Income.belongsTo(User, { foreignKey: "userEmail" });

export { User, Expense, Budget, Subscription, Income };
