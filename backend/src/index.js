import sequelize from "./config/database.js"
import "./models/index.js"

import express from "express"
import cors from "cors"
import { ApolloServer } from "@apollo/server"
import { expressMiddleware } from "@as-integrations/express5"
import typeDefs from "./graphql/typeDefs.js"
import resolvers from "./graphql/resolver.js"

async function main() {
  try {
    // connect to mysql
    await sequelize.authenticate()
    console.log("DataBase Connected")

    await sequelize.sync()
    console.log("Database Synchronised Successfully")

    // Server
    const app = express()
   const PORT = Number(process.env.PORT) || 4000

    const server = new ApolloServer({
      typeDefs: typeDefs,
      resolvers: resolvers,
    })
    await server.start()

    app.use(express.json())
    app.use(cors())
    app.use("/graphql", expressMiddleware(server))

    app.listen(PORT, () => {
      console.log(`Server Running at : http://localhost:${PORT}/graphql`)
    })
  } catch (error) {
    console.log("Error : ", error.message)
  } 
}

main()
