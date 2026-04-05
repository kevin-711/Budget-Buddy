import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import { types } from 'pg';

dotenv.config();

// Parse strings returned from PostgreSQL as respective types
const parseNumeric = (val: string | null) => {
  return val === null ? null : parseFloat(val);
};

types.setTypeParser(1700, parseNumeric); // NUMERIC / DECIMAL
types.setTypeParser(701, parseNumeric);  // FLOAT8
types.setTypeParser(700, parseNumeric);  // FLOAT4
types.setTypeParser(20, parseNumeric);   // BIGINT

types.setTypeParser(1082, (val: string | null) => {
  return val === null ? null : new Date(val);
});

const isTest = process.env.NODE_ENV === 'test';
let dbUrl = process.env.DATABASE_URL;

if (!isTest && !dbUrl) {
  throw new Error("DATABASE_URL is not defined in the .env file.");
}

if (isTest) {
  dbUrl = 'postgres://test:test@localhost:5432/testdb';
}

const sequelize = new Sequelize(dbUrl as string, {
  dialect: 'postgres',
  protocol: 'postgres',
  logging: false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

sequelize.addHook('afterFind', (results: any) => {
  if (!results) return;

  const castNumbers = (instance: any) => {
    Object.keys(instance.dataValues).forEach((key) => {
      const value = instance.dataValues[key];
      if (typeof value === 'string' && !isNaN(value as any) && value !== '') {
        const type = instance.constructor.rawAttributes[key].type.toString();
        if (type.includes('DECIMAL') || type.includes('NUMERIC') || type.includes('FLOAT')) {
          instance.dataValues[key] = parseFloat(value);
        }
      }
    });
  };

  if (Array.isArray(results)) {
    results.forEach(castNumbers);
  } else {
    castNumbers(results);
  }
});

export const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('Successfully established database connection');
  } catch (error) {
    console.error('Unable to establish database connection:', error);
  }
};

if (!isTest) {
  testConnection();
}

export default sequelize;
