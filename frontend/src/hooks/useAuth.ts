import { useContext } from "react"
import { AuthContext } from "../context/authContext"

export function useAuth() {
  const session = useContext(AuthContext)
  if (!session) throw new Error("useAuth requires AuthProvider")
  return session
}