import type { AppointmentStatus } from "../../types/dashboard"

type StatusBadgeProps = {
  status: AppointmentStatus
}

const StatusBadge = (props: StatusBadgeProps) => {
  const statusColors = {
    Pending: "bg-amber-50 text-amber-700",
    Confirmed: "bg-emerald-50 text-emerald-700",
    Completed: "bg-blue-50 text-blue-700",
    Cancelled: "bg-red-50 text-red-700",
  }

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${
        statusColors[props.status]
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {props.status}
    </span>
  )
}

export default StatusBadge