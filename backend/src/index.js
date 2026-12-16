import sequelize from "./config/database.js";


async function main() {

  try{

    // connect to mysql
    await sequelize.authenticate();
    console.log("DataBase Connected");

  } catch (error) {
    console.log("Error : ", error.message);
  } finally {
    await sequelize.close();
  }
}

main()