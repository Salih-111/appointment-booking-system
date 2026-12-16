import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 3306,
    dialect: process.env.DB_DIALECT || "mysql",
    dialectOptions: {
      ...(process.env.DB_SOCKET_PATH && {
        socketPath: process.env.DB_SOCKET_PATH,
      }),
    },
    logging: false,
  }
);

export default sequelize;
