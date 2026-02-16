import { Sequelize, DataTypes, Model } from 'sequelize';

export const sequelize = new Sequelize({
  dialect: 'sqlite',
  dialectOptions: {
    storage: 'chatter.sqlite',
  },
});

export class User extends Model {
  declare email: string;
  declare name: string;
  declare hash: string;
}

User.init({
  email: { type: DataTypes.STRING, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  hash: { type: DataTypes.TEXT, allowNull: false },
}, { sequelize, modelName: 'user' });

export class Expense extends Model {
  declare id: number;
  declare amount: number;
  declare name: string;
  declare category: string;
  declare date: Date;
  declare userEmail: string;
}

Expense.init({
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  category: { type: DataTypes.STRING, allowNull: false },
  date: { type: DataTypes.DATE, allowNull: false },
  userEmail: { type: DataTypes.STRING, allowNull: false, references: { model: User, key: 'email' } },
}, { sequelize, modelName: 'expense' });

User.hasMany(Expense, { foreignKey: 'userEmail' });
Expense.belongsTo(User, { foreignKey: 'userEmail' });