import bcrypt from "bcrypt"
import { GraphQLError } from "graphql"
import { UniqueConstraintError } from "sequelize"
import { User } from "../models/index.js"

import jwt from "jsonwebtoken"

const authMutations = {
  register: async (parent, args) => {
    const name = args.input.name.trim()
    const email = args.input.email.trim().toLowerCase()
    const password = args.input.password

    // Validate name
    if (name.length < 2 || name.length > 100) {
      throw new GraphQLError("Name must be between 2 and 100 characters", {
        extensions: { code: "BAD_USER_INPUT" },
      })
    }

    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email) || email.length > 255) {
      throw new GraphQLError("Invalid email address", {
        extensions: { code: "BAD_USER_INPUT" },
      })
    }

    // Validate password
    if (Array.from(password).length < 15) {
      throw new GraphQLError("Password must contain at least 15 characters", {
        extensions: { code: "BAD_USER_INPUT" },
      })
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      throw new GraphQLError("Password cannot exceed 72 bytes", {
        extensions: { code: "BAD_USER_INPUT" },
      })
    }

    // Check existing user
    const existingUser = await User.findOne({
      where: { email: email },
    })

    if (existingUser) {
      throw new GraphQLError("Email already registered", {
        extensions: { code: "BAD_USER_INPUT" },
      })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    try {
      // Create user
      const user = await User.create({
        name: name,
        email: email,
        passwordHash: passwordHash,
      })

      return {
        message: "Account created successfully",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      }
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        throw new GraphQLError("Email already registered", {
          extensions: { code: "BAD_USER_INPUT" },
        })
      }

      if (error.name === "SequelizeValidationError") {
        throw new GraphQLError("Invalid registration details", {
          extensions: { code: "BAD_USER_INPUT" },
        })
      }

      throw new GraphQLError("Unable to create account")
    }
  },
  login: async (parent, args, context) => {
    const email = args.input.email.trim().toLowerCase()
    const password = args.input.password

    if (!email || !password || Buffer.byteLength(password, "utf8") > 72) {
      throw new GraphQLError("Invalid email or password", {
        extensions: { code: "UNAUTHENTICATED" },
      })
    }

    // Find user
    const user = await User.findOne({
      where: { email: email },
    })

    if (!user) {
      throw new GraphQLError("Invalid email or password", {
        extensions: { code: "UNAUTHENTICATED" },
      })
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash)

    if (!isPasswordValid) {
      throw new GraphQLError("Invalid email or password", {
        extensions: { code: "UNAUTHENTICATED" },
      })
    }

    // Generate JWT
    const token = jwt.sign(
      {
        userId: user.id,
      },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "1d",
      },
    )

    const isProduction = process.env.NODE_ENV === "production"

    // Set authentication cookie
    context.res.cookie("booking_token", token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    })

    return {
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    }
  },
  logout: (parent, args, context) => {
  const isProduction = process.env.NODE_ENV === "production"

  context.res.clearCookie("booking_token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  })

  return true
},
}

export default authMutations
