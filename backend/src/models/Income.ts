import { DataTypes, Model } from 'sequelize';
import { User } from './Users'
import sequelize from '../database';

export class Income extends Model {
  public id!: number;
  public amount!: number;
  public name!: string;
  public date!: Date;
  public isRecurring!: boolean;
  public frequency!: 'weekly' | 'biweekly' | 'monthly' | 'yearly';
  public userEmail!: string;
}

Income.init({
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  isRecurring: { type: DataTypes.BOOLEAN, defaultValue: false },
  frequency: { type: DataTypes.STRING, allowNull: true },
  userEmail: {
    type: DataTypes.STRING,
    allowNull: false,
    references: { model: User, key: "email" },
  },
}, { sequelize, modelName: 'incomes', tableName: 'incomes' });
