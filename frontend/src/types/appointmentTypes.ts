import type { AppointmentStatus } from "./dashboard"

export type { AppointmentStatus }

export type Appointment = {
  id: string
  title: string
  description: string | null
  date: string
  time: string
  duration: number
  status: AppointmentStatus
  customer: {
    id: string
    name: string
  }
  staff: {
    id: string
    name: string
    role: string
  }
}

export type AppointmentsData = {
  appointments: Appointment[]
}

export type AppointmentFilters = {
  search?: string
  status?: AppointmentStatus
  date?: string
}

export type CreateAppointmentInput = {
  title: string
  description?: string | null
  date: string
  time: string
  duration: number
  status: AppointmentStatus
  customerId: string
  staffId: string
}

export type UpdateAppointmentInput = Partial<CreateAppointmentInput>