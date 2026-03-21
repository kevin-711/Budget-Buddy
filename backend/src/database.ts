import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import { types } from 'pg';

dotenv.config();

// Parse strings returne from PostgreSQL as respective types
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

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error("DATABASE_URL is not defined in the .env file.");
}

const sequelize = new Sequelize(dbUrl, {
  dialect: 'postgres',
  protocol: 'postgres',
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
    // Loop through every column in the returned data
    Object.keys(instance.dataValues).forEach((key) => {
      const value = instance.dataValues[key];
      // If Sequelize kept it as a string but it's meant to be a decimal...
      if (typeof value === 'string' && !isNaN(value as any) && value !== '') {
        // Only cast if the model actually defines this as a number/decimal
        const type = instance.constructor.rawAttributes[key].type.toString();
        if (type.includes('DECIMAL') || type.includes('NUMERIC') || type.includes('FLOAT')) {
          instance.dataValues[key] = parseFloat(value);
        }
      }
    });
  };

  // Apply to single results or arrays of results
  if (Array.isArray(results)) {
    results.forEach(castNumbers);
  } else {
    castNumbers(results);
  }
});

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('Succesfully established database connection');
  } catch (error) {
    console.error('Unable to establish database connection:', error);
  }
};

testConnection();

export default sequelize;
