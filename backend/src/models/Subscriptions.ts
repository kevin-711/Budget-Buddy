import { DataTypes, Model } from "sequelize";
import sequelize from "../database";
import { User } from "./Users";

export class Subscription extends Model {
  declare id: number;
  declare amount: number;
  declare name: string;
  declare vendor: string;
  declare date: Date;
  declare userEmail: string;
  declare billingCycle: string;
  declare nextRenewalDate: Date;
  declare status: string;
}

Subscription.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    vendor: { type: DataTypes.STRING, allowNull: true },
    date: { type: DataTypes.DATE, allowNull: false },
    userEmail: {
      type: DataTypes.STRING,
      allowNull: false,
      references: { model: User, key: "email" },
    },
    billingCycle: { type: DataTypes.STRING, allowNull: false },
    nextRenewalDate: { type: DataTypes.DATE, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false },
  },
  {
    sequelize,
    modelName: "subscription",
    tableName: "subscriptions",
  },
);
