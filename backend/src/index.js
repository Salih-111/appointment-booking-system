import sequelize from "./config/database.js"
import "./models/index.js"

import express from "express"
import cors from "cors"
import { ApolloServer } from "@apollo/server"
import { expressMiddleware } from "@as-integrations/express5"

import typeDefs from "./graphql/typeDefs.js"
import resolvers from "./graphql/resolver.js"

import cookieParser from "cookie-parser"
import { getCurrentUser } from "./middleware/auth.js"

async function main() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing")
  }
  try {
    await sequelize.authenticate()
    console.log("Database connected successfully")

    if (process.env.NODE_ENV !== "production") {
      await sequelize.sync()
      console.log("Database synchronized successfully")
    }

    const app = express()

    const PORT = Number(process.env.PORT) || 4000

    const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173"

    const server = new ApolloServer({
      typeDefs: typeDefs,
      resolvers: resolvers,
    })

    await server.start()

    app.use(
      cors({
        origin: FRONTEND_URL,
        credentials: true,
      }),
    )
    app.use(express.json({ limit: "100kb" }))
    app.use(cookieParser())
    app.use("/graphql", (req, res, next) => {
      res.set("Cache-Control", "private, no-store")
      next()
    })

    app.get("/", (req, res) => {
      res.status(200).json({
        message: "Appointment Booking API is running successfully!",
      })
    })

    app.use(
      "/graphql",
      expressMiddleware(server, {
        context: async ({ req, res }) => {
          const user = await getCurrentUser(req)

          return {
            req: req,
            res: res,
            user: user,
          }
        },
      }),
    )

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`)
    })
  } catch (error) {
    console.error("Server startup failed:", error.message)
    process.exit(1)
  }
}

main()
