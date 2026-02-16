import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database";

export enum ProfileType {
  Student = "University Students",
  Working = "Working Adults",
  YoungAdult = "Young Adults without Job",
}

export class User extends Model {
  declare email: string;
  declare fullName: string;
  declare passwordHash: string;
  declare profileType: ProfileType;
}

User.init(
  {
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      primaryKey: true,
      unique: true,
      validate: { isEmail: true },
    },
    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    profileType: {
      type: DataTypes.ENUM(...Object.values(ProfileType)),
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: "users",
    modelName: "user",
    timestamps: true,
  },
);
