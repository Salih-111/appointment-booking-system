import { useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { ArrowRight, CalendarDays, Eye, EyeOff } from "lucide-react"
import { CombinedGraphQLErrors } from "@apollo/client/errors"
import { useAuth } from "../hooks/useAuth"

const field =
  "mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-normal text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-4 focus:ring-violet-100"

function messageFor(error: unknown) {
  if (CombinedGraphQLErrors.is(error)) {
    const first = error.errors[0]
    if (first?.extensions?.code === "UNAUTHENTICATED")
      return "Email or password is incorrect."
    if (first?.extensions?.code === "BAD_USER_INPUT") return first.message
  }
  if (error instanceof Error && error.message === "SESSION_MISSING") {
    return "Sign-in succeeded, but your session couldn't be verified. Check your browser cookie settings."
  }
  return "We couldn't complete your request. Please try again."
}

export default function AuthPage(props: { mode: "login" | "register" }) {
  const creating = props.mode === "register"
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const registered =
    !creating && typeof location.state?.registeredEmail === "string"
  const [email, setEmail] = useState<string>(
    registered ? location.state.registeredEmail : "",
  )
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const address = email.trim().toLowerCase()
    if (creating && name.trim().length < 2)
      return setError("Enter at least two characters for your name.")

    const passwordLength = Array.from(password).length

    if (creating && (passwordLength < 8 || passwordLength > 15)) {
      return setError("Password must contain 8 to 15 characters.")
    }
    setError("")
    setBusy(true)
    try {
      if (creating) {
        await auth.register({ name: name.trim(), email: address, password })
        navigate("/login", {
          replace: true,
          state: { registeredEmail: address },
        })
      } else {
        await auth.login({ email: address, password })
      }
    } catch (reason) {
      setError(messageFor(reason))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-linear-to-br from-violet-100 via-slate-50 to-white px-4 py-10 text-slate-900">
      <div className="w-full max-w-md">
        <div className="mb-7 flex items-center justify-center gap-3 text-lg font-bold tracking-tight">
          <span className="rounded-xl bg-violet-700 p-2.5 text-white">
            <CalendarDays size={23} />
          </span>
          Appointment Booking
        </div>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-violet-950/5 sm:p-9">
          <h1 className="text-3xl font-bold tracking-tight">
            {creating ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {creating
              ? "Set up your own appointment calendar."
              : "Sign in to manage your schedule, customers and staff."}
          </p>
          {registered && !error && (
            <p
              role="status"
              className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              Account created. Sign in with your new password.
            </p>
          )}
          <form
            onSubmit={submit}
            className="mt-6 space-y-5 text-sm font-medium text-slate-700"
          >
            {creating && (
              <label className="block">
                Full name
                <input
                  className={field}
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            )}
            <label className="block">
              Email address
              <input
                className={field}
                type="email"
                autoComplete="username"
                required
                maxLength={255}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <div>
              <label htmlFor="password">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={visible ? "text" : "password"}
                  required
                  autoComplete={creating ? "new-password" : "current-password"}
                  className={field + " pr-14"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center text-slate-500 hover:text-violet-700"
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

            </div>
            {error && (
              <p
                role="alert"
                className="rounded-xl bg-rose-50 p-3 text-rose-800"
              >
                {error}
              </p>
            )}
            <button
              disabled={busy}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3.5 font-semibold text-white hover:bg-violet-800 disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? "Please wait…" : creating ? "Create account" : "Sign in"}
              {!busy && <ArrowRight size={17} />}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-600">
            {creating ? "Already registered? " : "New here? "}
            <Link
              className="font-semibold text-violet-700 hover:underline"
              to={creating ? "/login" : "/register"}
            >
              {creating ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}
