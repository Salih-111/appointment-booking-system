import { NavLink } from "react-router"
import {
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  CalendarDays,
  X,
} from "lucide-react"

type SidebarProps = {
  onClose?: () => void
}

const Sidebar = (props: SidebarProps) => {
  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
    },
    {
      name: "Customers",
      path: "/customers",
      icon: Users,
    },
    {
      name: "Staff",
      path: "/staff",
      icon: BriefcaseBusiness,
    },
    {
      name: "Appointments",
      path: "/appointments",
      icon: CalendarDays,
    },
  ]

  return (
    <aside className="flex min-h-dvh w-60 flex-col border-r border-slate-200 bg-white px-4 py-7">
      {/* Application title */}
      <div className="mb-10 flex items-center justify-between">
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          Appointment Booking
        </h2>

        {props.onClose && (
          <button
            type="button"
            onClick={props.onClose}
            aria-label="Close menu"
            className="cursor-pointer text-slate-500"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Navigation links */}
      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={props.onClose}
              className={(link) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  link.isActive
                    ? "bg-violet-100 text-violet-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-violet-700"
                }`
              }
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar
