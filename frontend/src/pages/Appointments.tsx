import { useState } from "react"
import { useMutation, useQuery } from "@apollo/client/react"
import { Ban, Pencil, Plus, Search, Trash2 } from "lucide-react"
import { GET_APPOINTMENTS } from "../graphql/queries/appointment"
import {
  DELETE_APPOINTMENT,
  UPDATE_APPOINTMENT,
} from "../graphql/mutations/appointment"
import type {
  Appointment,
  AppointmentFilters,
  AppointmentsData,
  AppointmentStatus,
  UpdateAppointmentInput,
} from "../types/appointmentTypes"
import { bookingRange } from "../utils/bookingTime"
import { formatDate, getInitials } from "../utils/format"
import AppointmentForm from "../components/appointments/AppointmentForm"
import Modal from "../components/common/Modal"
import StatusBadge from "../components/common/StatusBadge"

type Confirmation = {
  action: "cancel" | "delete"
  appointment: Appointment
}

const Appointments = () => {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<AppointmentStatus | "">("")
  const [date, setDate] = useState("")

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null)

  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const [actionError, setActionError] = useState("")

  const filters: AppointmentFilters = {}
  if (search.trim()) filters.search = search.trim()
  if (status) filters.status = status
  if (date) filters.date = date

  const result = useQuery<AppointmentsData, AppointmentFilters>(
    GET_APPOINTMENTS,
    {
      variables: filters,
      fetchPolicy: "network-only",
    }
  )

  const appointments = result.data?.appointments ?? []
  const hasFilters = Boolean(search.trim() || status || date)

  const [updateAppointment, updateResult] = useMutation<
    { updateAppointment: Appointment },
    {
      id: string
      input: UpdateAppointmentInput
    }
  >(UPDATE_APPOINTMENT, {
    refetchQueries: [GET_APPOINTMENTS],
  })

  const [deleteAppointment, deleteResult] = useMutation<
    { deleteAppointment: boolean },
    { id: string }
  >(DELETE_APPOINTMENT, {
    refetchQueries: [GET_APPOINTMENTS],
  })

  const saving = updateResult.loading || deleteResult.loading
  const isCancel = confirmation?.action === "cancel"

  const clearFilters = () => {
    setSearch("")
    setStatus("")
    setDate("")
  }

  const openForm = (appointment: Appointment | null) => {
    setSelectedAppointment(appointment)
    setIsFormOpen(true)
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setSelectedAppointment(null)
  }

  const closeConfirmation = () => {
    if (saving) return
    setConfirmation(null)
    setActionError("")
  }

  const handleConfirm = async () => {
    if (!confirmation || saving) return

    const id = confirmation.appointment.id
    setActionError("")

    try {
      if (confirmation.action === "cancel") {
        const response = await updateAppointment({
          variables: {
            id: id,
            input: { status: "Cancelled" },
          },
        })

        if (response.data?.updateAppointment.status !== "Cancelled") {
          setActionError("The appointment could not be cancelled.")
          return
        }
      } else {
        const response = await deleteAppointment({
          variables: { id: id },
        })

        if (!response.data?.deleteAppointment) {
          setActionError("Appointment not found. Close this dialog and check the list.")
          return
        }
      }

      setConfirmation(null)
    } catch {
      setActionError(
        isCancel
          ? "Unable to cancel the appointment. Please try again."
          : "Unable to delete the appointment. Please try again."
      )
    }
  }

  const filterClass =
    "min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Appointments
        </h1>

        <button
          type="button"
          onClick={() => openForm(null)}
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-800"
        >
          <Plus size={18} />
          New appointment
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative w-full sm:max-w-md sm:min-w-64 sm:flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Search by title or customer"
              placeholder="Search by title or customer"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className={`${filterClass} w-full pl-10 placeholder:text-slate-400`}
            />
          </div>

          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as AppointmentStatus | "")
            }
            className={filterClass}
          >
            <option value="">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <input
            type="date"
            aria-label="Filter by date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className={filterClass}
          />

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="cursor-pointer px-2 py-2 text-sm font-medium text-violet-700 hover:text-violet-900"
            >
              Clear filters
            </button>
          )}
        </div>

        {result.loading && (
          <p role="status" className="p-6 text-center text-sm text-slate-500">
            Loading appointments...
          </p>
        )}

        {result.error && (
          <p role="alert" className="p-6 text-center text-sm text-red-600">
            Unable to load appointments. Please try again.
          </p>
        )}

        {!result.loading && !result.error && appointments.length === 0 && (
          <p role="status" className="p-6 text-center text-sm text-slate-500">
            {hasFilters
              ? "No appointments match these filters."
              : "No appointments yet."}
          </p>
        )}

        {!result.loading && !result.error && appointments.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-240 text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-medium">Title</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Staff</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Time (IST)</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {appointments.map((appointment) => (
                  <tr key={appointment.id} className="hover:bg-slate-50">
                    <td className="max-w-xs px-5 py-4">
                      <button
                        type="button"
                        onClick={() => openForm(appointment)}
                        className="cursor-pointer text-left font-medium wrap-anywhere text-slate-900 hover:text-violet-700"
                      >
                        {appointment.title}
                      </button>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700"
                        >
                          {getInitials(appointment.customer.name)}
                        </span>
                        <span className="wrap-anywhere text-slate-700">
                          {appointment.customer.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 wrap-anywhere text-slate-600">
                      {appointment.staff.name}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                      {formatDate(appointment.date)}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                      <div className="font-medium text-slate-800">
                        {bookingRange(appointment.time, appointment.duration)}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">{appointment.duration} min</div>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={appointment.status} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          title="Edit appointment"
                          aria-label={`Edit ${appointment.title}`}
                          onClick={() => openForm(appointment)}
                          className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-700"
                        >
                          <Pencil size={17} />
                        </button>

                        {(appointment.status === "Pending" ||
                          appointment.status === "Confirmed") && (
                          <button
                            type="button"
                            title="Cancel appointment"
                            aria-label={`Cancel ${appointment.title}`}
                            onClick={() =>
                              setConfirmation({
                                action: "cancel",
                                appointment: appointment,
                              })
                            }
                            className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-700"
                          >
                            <Ban size={17} />
                          </button>
                        )}

                        <button
                          type="button"
                          title="Delete appointment"
                          aria-label={`Delete ${appointment.title}`}
                          onClick={() =>
                            setConfirmation({
                              action: "delete",
                              appointment: appointment,
                            })
                          }
                          className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isFormOpen && (
        <AppointmentForm appointment={selectedAppointment} onClose={closeForm} />
      )}

      {confirmation && (
        <Modal
          title={isCancel ? "Cancel appointment?" : "Delete appointment?"}
          onClose={closeConfirmation}
        >
          <p className="wrap-anywhere text-sm leading-6 text-slate-600">
            <strong className="font-semibold text-slate-900">
              {confirmation.appointment.title}
            </strong>{" "}
            for {confirmation.appointment.customer.name} on{" "}
            {formatDate(confirmation.appointment.date)} at{" "}
            {bookingRange(confirmation.appointment.time, confirmation.appointment.duration)} IST
            {isCancel
              ? " will stay in your list with the status Cancelled."
              : " will be permanently deleted. This can’t be undone."}
          </p>

          {actionError && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {actionError}
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={closeConfirmation}
              disabled={saving}
              className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {isCancel ? "Keep appointment" : "Keep record"}
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={saving}
              className="cursor-pointer rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : isCancel ? "Cancel appointment" : "Delete"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default Appointments