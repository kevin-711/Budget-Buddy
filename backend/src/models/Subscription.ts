import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database";
import { User } from "./Users";

export class Subscription extends Model {
  declare id: number;
  declare userEmail: string;
  declare amount: number;
  declare category: string;
  declare date: Date;
}

Subscription.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    userEmail: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: User,
        key: "email",
      },
    },

    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "Subscription",
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "subscription",
  },
);
