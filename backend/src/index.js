import sequelize from "./config/database.js"
import { Customer, Staff, Appointment } from "./models/index.js"

async function main() {
  try {
    // connect to mysql
    await sequelize.authenticate()
    console.log("DataBase Connected")

    await sequelize.sync();
    console.log("Database Synchronised Successfully");
  } catch (error) {
    console.log("Error : ", error.message)
  } finally {
    await sequelize.close()
  }
}

main()
