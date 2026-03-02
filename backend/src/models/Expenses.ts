import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database";
import { User } from "./Users";
import { Budget } from "./Budgets";

export class Expense extends Model {
  declare id: number;
  declare amount: number;
  declare name: string;
  declare vendor: string;
  declare category: string;
  declare date: Date;
  declare userEmail: string;
}

Expense.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    vendor: { type: DataTypes.STRING, allowNull: true },
    category: { type: DataTypes.STRING, allowNull: false },
    date: { type: DataTypes.DATE, allowNull: false },
    userEmail: {
      type: DataTypes.STRING,
      allowNull: false,
      references: { model: User, key: "email" },
    },
  },
  {
    sequelize,
    modelName: "expense",
  },
);

Expense.addHook("afterCreate", async (expense: Expense, options) => {
  const targetBudget = await Budget.findOne({
    where: {
      userEmail: expense.userEmail,
      category: expense.category,
    },
    transaction: options.transaction,
  });
  if (targetBudget) {
    const currentSpent = parseFloat(targetBudget.spent.toString());
    const expenseAmount = parseFloat(expense.amount.toString());
    const budgetLimit = parseFloat(targetBudget.budget.toString());

    const newSpent = currentSpent + expenseAmount;
    const isExceeded = newSpent > budgetLimit;
    await targetBudget.update(
      {
        spent: newSpent,
        exceeded: isExceeded,
      },
      { transaction: options.transaction }
    );
  }
});

Expense.addHook("afterDestroy", async (expense: Expense, options) => {
  const targetBudget = await Budget.findOne({
    where: {
      userEmail: expense.userEmail,
      category: expense.category,
    },
    transaction: options.transaction,
  });

  if (targetBudget) {
    const currentSpent = parseFloat(targetBudget.spent.toString());
    const expenseAmount = parseFloat(expense.amount.toString());
    const budgetLimit = parseFloat(targetBudget.budget.toString());

    const newSpent = Math.max(0, currentSpent - expenseAmount);
    const isExceeded = newSpent > budgetLimit;

    await targetBudget.update(
      {
        spent: newSpent,
        exceeded: isExceeded,
      },
      { transaction: options.transaction }
    );
  }
});
