import { createServer } from "http";
import app from "./app";
import sequelize from "./database";

const PORT = process.env.PORT || 4000;
const server = createServer(app);

async function startServer() {
  try {
    await sequelize.sync({ alter: true });
    console.log('Database models synchronized.');

    server.listen(PORT, () => {
      console.log(`HTTP Server running on http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error('Unable to establish database connection:', error);
    process.exit();
  }
}

startServer();
