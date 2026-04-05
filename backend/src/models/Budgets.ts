import { DataTypes, Model } from "sequelize";
import sequelize from "../database";
import { User } from "./Users";

export class Budget extends Model {
  declare userEmail: string;
  declare category: string;
  declare budget: number;
  declare spent: number;
  declare exceeded: boolean;
}

Budget.init(
  {
    userEmail: {
      type: DataTypes.STRING,
      allowNull: false,
      references: { model: User, key: "email" },
      primaryKey: true
    },
    category: { type: DataTypes.STRING, allowNull: false, primaryKey: true },
    budget: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    spent: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    exceeded: { type: DataTypes.BOOLEAN, allowNull: false},
  },
  {
    sequelize,
    modelName: "budget",
    tableName: "budgets"
  },
);
