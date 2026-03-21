import { createServer } from "http";
import app from "./app";
import { sequelize } from "./src/database";

const PORT = process.env.PORT || 4000;
const server = createServer(app);

sequelize
  .authenticate()
  .then(() => {
    console.log("SQL Database connected successfully");

    return sequelize.sync();
  })
  .then(() => {
    server.listen(PORT, () => {
      console.log(`HTTP Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err: Error) => {
    console.error("Database connection failed:", err);
    process.exit(1);
  });