import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router"
import MainLayout from "./components/layout/Mainlayout"
import AuthProvider from "./context/AuthProvider"
import { useAuth } from "./hooks/useAuth"
import AuthPage from "./pages/AuthPage"

const Dashboard = lazy(() => import("./pages/Dashboard"))
const Customers = lazy(() => import("./pages/Customers"))
const Staff = lazy(() => import("./pages/Staff"))
const Appointments = lazy(() => import("./pages/Appointments"))

function SessionRoutes() {
  const { user } = useAuth()
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route
          path="/register"
          element={<AuthPage key="register" mode="register" />}
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }
  return (
    <Suspense
      fallback={
        <p role="status" className="p-8 text-slate-600">
          Loading schedule…
        </p>
      }
    >
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="customers" element={<Customers />} />
          <Route path="staff" element={<Staff />} />
          <Route path="appointments" element={<Appointments />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <SessionRoutes />
    </AuthProvider>
  )
}
