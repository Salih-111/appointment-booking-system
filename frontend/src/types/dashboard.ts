export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled"

export type UpcomingAppointment = {
  id: string
  title: string
  date: string
  time: string
  status: AppointmentStatus
  customer: {
    id: string
    name: string
  }
}

export type DashboardData = {
  dashboard: {
    totalCustomers: number
    totalStaff: number
    pendingAppointments: number
    completedAppointments: number
    upcomingAppointments: UpcomingAppointment[]
  }
}