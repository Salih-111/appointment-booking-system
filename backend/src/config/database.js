import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

const dialectOptions = {};

if (process.env.DB_SSL === "true") {
  dialectOptions.ssl = {
    rejectUnauthorized: true,
    verifyIdentity: true,
  };
} else if (process.env.DB_SOCKET_PATH) {
  dialectOptions.socketPath = process.env.DB_SOCKET_PATH;
}

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 3306,
    dialect: process.env.DB_DIALECT || "mysql",
    dialectOptions: dialectOptions,
    logging: false,
  }
);

export default sequelize;