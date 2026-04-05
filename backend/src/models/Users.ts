import { DataTypes, Model } from "sequelize";
import sequelize from "../database";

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
  declare refreshToken: string | null;
  declare isVerified: boolean;
  declare verifyToken: string | null;
}

User.init(
  {
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      primaryKey: true,
      unique: true,
      validate: { isEmail: { msg: "Please enter a valid email address." } },
      set(value: string) {
        let normalized = value.trim().toLowerCase();

        if (normalized.endsWith("@gmail.com")) {
          const [local, domain] = normalized.split("@");
          normalized = `${local.replace(/\./g, "")}@${domain}`;
        }

        this.setDataValue("email", normalized);
      },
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
    refreshToken: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: null,
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    verifyToken: {
      type: DataTypes.STRING,
      allowNull: true,
    }
  },
  {
    sequelize,
    tableName: "users",
    modelName: "user",
    timestamps: true,
  },
);
