import { DataTypes, Model } from "sequelize";
import sequelize from "../database";
import { User } from "./Users";
import { Budget } from "./Budgets";
import { Subscription } from "./Subscriptions";

export class Expense extends Model {
  declare id: number;
  declare amount: number;
  declare name: string;
  declare vendor: string;
  declare category: string;
  declare date: Date;
  declare userEmail: string;
  declare type: string | null;
  declare recurrence: string | null;
  declare loggedAt: Date | null;
  declare startedAt: Date | null;
  declare dueDate: Date | null;
  declare isPaid: boolean;
  declare subId: number | null;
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
    type: { 
      type: DataTypes.STRING, 
      allowNull: true 
    },
    recurrence: { 
      type: DataTypes.STRING, 
      allowNull: true 
    },
    loggedAt: { 
      type: DataTypes.DATE, 
      allowNull: true 
    },
    startedAt: { 
      type: DataTypes.DATE, 
      allowNull: true 
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    isPaid: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    subId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: Subscription, key: "id" },
      onDelete: "SET NULL",
      validate: {
        isValidForCategory(this: Expense, value: number | null) {
          const category = this.getDataValue("category") as string;
          if (category !== "Subscription" && value) {
            throw new Error("Only subscriptions can have a subId.");
          }
        },
      },
    },
  },
  {
    sequelize,
    modelName: "expense",
    tableName: "expenses",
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
      { transaction: options.transaction },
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
      { transaction: options.transaction },
    );
  }
});

Expense.addHook("afterUpdate", async (expense: Expense, options) => {
  const amountChanged = expense.changed("amount");
  const categoryChanged = expense.changed("category");

  if (!amountChanged && !categoryChanged) {
    return;
  }

  const userEmail = expense.userEmail;

  const newCategory = expense.category;
  const newAmount = parseFloat(expense.amount.toString());

  const oldCategory = (expense.previous("category") as string) ?? newCategory;
  const oldAmountRaw = expense.previous("amount");
  const oldAmount =
    oldAmountRaw == null ? newAmount : parseFloat(oldAmountRaw.toString());

  const findBudget = async (category: string) =>
    Budget.findOne({
      where: { userEmail, category },
      transaction: options.transaction,
    });

  if (!categoryChanged) {
    const b = await findBudget(newCategory);
    if (!b) return;

    const currentSpent = parseFloat(b.spent.toString());
    const limit = parseFloat(b.budget.toString());

    const updatedSpent = Math.max(0, currentSpent - oldAmount + newAmount);
    await b.update(
      { spent: updatedSpent, exceeded: updatedSpent > limit },
      { transaction: options.transaction },
    );
    return;
  }

  const oldBudget = await findBudget(oldCategory);
  if (oldBudget) {
    const currentSpent = parseFloat(oldBudget.spent.toString());
    const limit = parseFloat(oldBudget.budget.toString());

    const updatedSpent = Math.max(0, currentSpent - oldAmount);
    await oldBudget.update(
      { spent: updatedSpent, exceeded: updatedSpent > limit },
      { transaction: options.transaction },
    );
  }

  const newBudget = await findBudget(newCategory);
  if (newBudget) {
    const currentSpent = parseFloat(newBudget.spent.toString());
    const limit = parseFloat(newBudget.budget.toString());

    const updatedSpent = currentSpent + newAmount;
    await newBudget.update(
      { spent: updatedSpent, exceeded: updatedSpent > limit },
      { transaction: options.transaction },
    );
  }
});
