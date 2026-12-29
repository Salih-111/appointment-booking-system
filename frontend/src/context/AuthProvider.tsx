import { useEffect, useState, type ReactNode } from "react"
import { CombinedGraphQLErrors } from "@apollo/client/errors"
import client from "../graphql/client"
import { GET_ME } from "../graphql/queries/auth"
import { LOGIN, LOGOUT, REGISTER } from "../graphql/mutations/auth"
import type {
  LoginData, LoginInput, LogoutData, MeData, RegisterData, RegisterInput, User,
} from "../types/auth"
import { AuthContext } from "./authContext"

async function readSession(): Promise<User | null> {
  try {
    const result = await client.query<MeData>({ query: GET_ME, fetchPolicy: "no-cache" })
    return result.data?.me ?? null
  } catch (error) {
    if (CombinedGraphQLErrors.is(error) &&
        error.errors.some(item => item.extensions?.code === "UNAUTHENTICATED")) {
      return null
    }
    throw error
  }
}

export default function AuthProvider(props: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "offline">("loading")

  useEffect(() => {
    let active = true
    readSession().then(current => {
      if (active) {
        setUser(current)
        setStatus("ready")
      }
    }).catch(() => {
      if (active) setStatus("offline")
    })
    function expire() {
      setUser(null)
      void client.clearStore()
    }
    window.addEventListener("booking:expired", expire)
    return () => {
      active = false
      window.removeEventListener("booking:expired", expire)
    }
  }, [])

  async function register(input: RegisterInput) {
    const result = await client.mutate<RegisterData>({
      mutation: REGISTER, variables: { input }, fetchPolicy: "no-cache",
    })
    if (!result.data?.register.user) throw new Error("Registration failed")
  }

  async function login(input: LoginInput) {
    const result = await client.mutate<LoginData>({
      mutation: LOGIN, variables: { input }, fetchPolicy: "no-cache",
    })
    const expected = result.data?.login.user
    await client.clearStore()
    const current = await readSession()
    if (!current || current.id !== expected?.id) throw new Error("SESSION_MISSING")
    setUser(current)
  }

  async function logout() {
    const result = await client.mutate<LogoutData>({ mutation: LOGOUT, fetchPolicy: "no-cache" })
    if (!result.data?.logout) throw new Error("Logout failed")
    setUser(null)
    await client.clearStore()
  }

  if (status !== "ready") {
    return (
      <main className="grid min-h-dvh place-items-center bg-slate-50 px-6 text-center text-slate-700">
        {status === "loading" ? <p role="status">Checking your session…</p> :
          <div role="alert">
            <p>We couldn't reach the booking service.</p>
            <button className="mt-4 rounded-xl bg-violet-700 px-5 py-3 text-white"
              onClick={() => window.location.reload()}>Try again</button>
          </div>}
      </main>
    )
  }
  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {props.children}
    </AuthContext.Provider>
  )
}