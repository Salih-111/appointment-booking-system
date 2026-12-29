import { createContext } from "react"
import type { LoginInput, RegisterInput, User } from "../types/auth"

export interface Session {
  user: User | null
  login: (input: LoginInput) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<Session | null>(null)