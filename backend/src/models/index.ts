import { User } from "./Users";
import { Expense } from "./Expenses";
import { Budget } from "./Budgets";
import { Subscription } from "./Subscriptions";

User.hasMany(Expense, { foreignKey: "userEmail" });
Expense.belongsTo(User, { foreignKey: "userEmail" });
Budget.belongsTo(User, { foreignKey: "userEmail" });
Subscription.belongsTo(User, { foreignKey: "userEmail" });

export { User, Expense, Budget, Subscription };
