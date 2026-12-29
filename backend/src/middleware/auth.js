import jwt from "jsonwebtoken"
import { GraphQLError } from "graphql"
import { User } from "../models/index.js"

export async function getCurrentUser(req) {
  const token = req.cookies.booking_token

  if (!token) {
    return null
  }

  let decoded

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    })
  } catch {
    return null
  }

  if (!Number.isInteger(decoded.userId) || decoded.userId <= 0) {
    return null
  }

  const user = await User.findByPk(decoded.userId, {
    attributes: ["id", "name", "email"],
  })

  return user
}

export function requireAuth(context) {
  if (!context.user) {
    throw new GraphQLError("Authentication required", {
      extensions: {
        code: "UNAUTHENTICATED",
      },
    })
  }

  return context.user
}