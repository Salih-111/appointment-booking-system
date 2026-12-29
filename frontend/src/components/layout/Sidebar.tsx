import { useState } from "react"
import { NavLink } from "react-router"
import { LayoutDashboard, Users, BriefcaseBusiness, CalendarDays, X, LogOut } from "lucide-react"
import { useAuth } from "../../hooks/useAuth"

type SidebarProps = { onClose?: () => void }

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Staff", path: "/staff", icon: BriefcaseBusiness },
  { name: "Appointments", path: "/appointments", icon: CalendarDays },
]

export default function Sidebar(props: SidebarProps) {
  const { user, logout } = useAuth()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  async function signOut() {
    setBusy(true)
    setFailed(false)
    try {
      await logout()
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }
  return (
    <aside className="flex h-dvh w-60 flex-col overflow-y-auto border-r border-slate-200 bg-white px-4 py-7">
      <div className="mb-10 flex items-center justify-between">
        <h2 className="text-lg font-bold tracking-tight text-slate-900">Appointment Booking</h2>
        {props.onClose && (
          <button type="button" onClick={props.onClose} aria-label="Close menu" className="cursor-pointer text-slate-500">
            <X size={20} />
          </button>
        )}
      </div>
      <nav className="mb-8 flex flex-col gap-2">
        {menuItems.map(item => {
          const Icon = item.icon
          return (
            <NavLink key={item.path} to={item.path} end={item.path === "/"} onClick={props.onClose}
              className={link => "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors " +
                (link.isActive ? "bg-violet-100 text-violet-700" : "text-slate-600 hover:bg-slate-100 hover:text-violet-700")}>
              <Icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          )
        })}
      </nav>
      <div className="mt-auto border-t border-slate-200 pt-5">
        <div className="flex items-center gap-3 px-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-violet-100 font-bold text-violet-800">
            {user?.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
            <p className="truncate text-xs text-slate-500" title={user?.email}>{user?.email}</p>
          </div>
        </div>
        <button type="button" disabled={busy} onClick={signOut}
          className="mt-3 flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700">
          <LogOut size={18} />{busy ? "Signing out…" : "Sign out"}
        </button>
        {failed && <p role="alert" className="px-2 text-sm text-rose-700">Sign out failed. Please retry.</p>}
      </div>
    </aside>
  )
}