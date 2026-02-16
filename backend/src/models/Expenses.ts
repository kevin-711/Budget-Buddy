import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database";
import { User } from "./Users";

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
