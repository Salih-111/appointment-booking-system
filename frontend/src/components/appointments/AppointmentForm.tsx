import { useState } from "react"
import type { FormEvent } from "react"
import { useMutation, useQuery } from "@apollo/client/react"
import { GET_CUSTOMERS } from "../../graphql/queries/customer"
import { GET_STAFF_MEMBERS } from "../../graphql/queries/staff"
import { GET_APPOINTMENTS } from "../../graphql/queries/appointment"
import {
  CREATE_APPOINTMENT,
  UPDATE_APPOINTMENT,
} from "../../graphql/mutations/appointment"
import type { CustomersData } from "../../types/customer"
import type { StaffMembersData } from "../../types/staffMember"
import type {
  Appointment,
  AppointmentStatus,
  CreateAppointmentInput,
  UpdateAppointmentInput,
} from "../../types/appointmentTypes"
import { CombinedGraphQLErrors } from "@apollo/client/errors"
import { bookingRange, durationOptions } from "../../utils/bookingTime"
import Modal from "../common/Modal"

type AppointmentFormProps = {
  appointment: Appointment | null
  onClose: () => void
}

const AppointmentForm = (props: AppointmentFormProps) => {
  const appointment = props.appointment
  const [customerId, setCustomerId] = useState(appointment?.customer.id ?? "")
  const [staffId, setStaffId] = useState(appointment?.staff.id ?? "")
  const [title, setTitle] = useState(appointment?.title ?? "")
  const [description, setDescription] = useState(appointment?.description ?? "")
  const [date, setDate] = useState(appointment?.date ?? "")
  const [time, setTime] = useState(appointment?.time ?? "")
  const [duration, setDuration] = useState(appointment?.duration ?? 30)
  const range = bookingRange(time, duration)
  const [status, setStatus] = useState<AppointmentStatus>(
    appointment?.status ?? "Pending"
  )
  const [error, setError] = useState("")

  const customerResult = useQuery<CustomersData, { search: string }>(
    GET_CUSTOMERS,
    {
      variables: { search: "" },
      fetchPolicy: "network-only",
    }
  )

  const staffResult = useQuery<StaffMembersData, { search: string }>(
    GET_STAFF_MEMBERS,
    {
      variables: { search: "" },
      fetchPolicy: "network-only",
    }
  )

  const customers = customerResult.data?.customers ?? []
  const staffMembers = staffResult.data?.staffMembers ?? []

  const [createAppointment, createResult] = useMutation<
    { createAppointment: Appointment },
    { input: CreateAppointmentInput }
  >(CREATE_APPOINTMENT, {
    refetchQueries: [GET_APPOINTMENTS],
  })

  const [updateAppointment, updateResult] = useMutation<
    { updateAppointment: Appointment },
    {
      id: string
      input: UpdateAppointmentInput
    }
  >(UPDATE_APPOINTMENT, {
    refetchQueries: [GET_APPOINTMENTS],
  })

  const saving = createResult.loading || updateResult.loading
  const loading = customerResult.loading || staffResult.loading

  let optionsError = ""

  if (customerResult.error || staffResult.error) {
    optionsError = "Unable to load customers or staff. Please reopen the form to retry."
  } else if (!loading) {
    if (customers.length === 0 && staffMembers.length === 0) {
      optionsError = "Add a customer and a staff member before booking an appointment."
    } else if (customers.length === 0) {
      optionsError = "Add a customer on the Customers page before booking."
    } else if (staffMembers.length === 0) {
      optionsError = "Add a staff member on the Staff page before booking."
    }
  }

  const handleClose = () => {
    if (!saving) {
      props.onClose()
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving || loading || optionsError) return

    setError("")

    if (!customerId || !staffId || !title.trim() || !date || !time || !status) {
      setError("Please fill in all required fields.")
      return
    }

    if (title.trim().length < 3 || title.trim().length > 100) {
      setError("The title must contain 3 to 100 characters.")
      return
    }

    if (!durationOptions.includes(duration) || !range) {
      setError("Choose a valid start time and duration.")
      return
    }

    const input: CreateAppointmentInput = {
      customerId: customerId,
      staffId: staffId,
      title: title.trim(),
      description: description.trim() || null,
      date: date,
      time: time.length === 5 ? `${time}:00` : time,
      duration,
      status: status,
    }

    try {
      if (appointment) {
        await updateAppointment({
          variables: {
            id: appointment.id,
            input: input,
          },
        })
      } else {
        await createAppointment({
          variables: {
            input: input,
          },
        })
      }

      props.onClose()
    } catch (error) {
      const issues = CombinedGraphQLErrors.is(error) ? error.errors : []
      const conflict = issues.find(issue => issue.extensions?.code === "BOOKING_CONFLICT")
      if (conflict) {
        const resource = /^staff/i.test(conflict.message)
          ? "This staff member"
          : /^customer/i.test(conflict.message)
            ? "This customer"
            : "Someone you selected"
        setError(resource + " already has a booking during this time. Choose a different time or adjust the duration.")
        return
      }
      const message = error instanceof Error ? error.message : ""

      if (/customer not found/i.test(message)) {
        setError("This customer is no longer available. Select another customer.")
      } else if (/staff member not found/i.test(message)) {
        setError("This staff member is no longer available. Select another staff member.")
      } else if (/appointment not found/i.test(message)) {
        setError("This appointment no longer exists. Close the form and refresh the list.")
      } else if (issues.some(issue => issue.extensions?.code === "BAD_USER_INPUT")) {
        setError("Check the date, start time, duration and status before saving.")
      } else {
        setError("Unable to save the appointment. Check the details and try again.")
      }
    }
  }

  const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"

  const labelClass = "mb-2 block text-sm font-medium text-slate-700"

  return (
    <Modal
      title={appointment ? "Edit appointment" : "Add appointment"}
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} onChange={() => setError("")} className="space-y-5">
        {loading && (
          <p role="status" className="text-sm text-slate-500">
            Loading customers and staff...
          </p>
        )}

        {optionsError && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {optionsError}
          </p>
        )}

        {!loading && !optionsError && (
          <fieldset disabled={saving} className="min-w-0 space-y-4">
            <div>
              <label htmlFor="appointment-customer" className={labelClass}>
                Customer <span className="text-red-500">*</span>
              </label>
              <select
                id="appointment-customer"
                value={customerId}
                onChange={(event) => setCustomerId(event.target.value)}
                className={inputClass}
                required
              >
                <option value="">Select a customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name} ({customer.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="appointment-staff" className={labelClass}>
                Staff member <span className="text-red-500">*</span>
              </label>
              <select
                id="appointment-staff"
                value={staffId}
                onChange={(event) => setStaffId(event.target.value)}
                className={inputClass}
                required
              >
                <option value="">Select a staff member</option>
                {staffMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="appointment-title" className={labelClass}>
                Title <span className="text-red-500">*</span>
              </label>
              <input
                id="appointment-title"
                type="text"
                placeholder="Enter appointment title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={100}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="appointment-description" className={labelClass}>
                Description
              </label>
              <textarea
                id="appointment-description"
                rows={2}
                placeholder="Enter a description (optional)"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="appointment-date" className={labelClass}>
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="appointment-date"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="appointment-time" className={labelClass}>
                  Start time (IST) <span className="text-red-500">*</span>
                </label>
                <input
                  id="appointment-time"
                  type="time"
                  step={time.length === 8 && !time.endsWith(":00") ? 1 : 60}
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="appointment-duration" className={labelClass}>
                  Duration <span className="text-red-500">*</span>
                </label>
                <select
                  id="appointment-duration"
                  value={duration}
                  onChange={event => setDuration(Number(event.target.value))}
                  className={inputClass}
                  required
                >
                  {durationOptions.map(minutes => (
                    <option key={minutes} value={minutes}>{minutes} minutes</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="appointment-status" className={labelClass}>
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  id="appointment-status"
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as AppointmentStatus)
                  }
                  className={inputClass}
                  required
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div aria-live="polite" className="rounded-xl bg-violet-50 px-4 py-3 text-sm text-violet-900">
              {range ? (
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-semibold">{range} IST</span>
                  <span>{duration} min</span>
                </div>
              ) : "Select a start time to preview the end time."}
              {status === "Cancelled" && (
                <p className="mt-1 text-xs">Cancelled appointments leave this time available.</p>
              )}
            </div>
          </fieldset>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading || Boolean(optionsError) || saving}
            className="cursor-pointer rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : appointment
                ? "Save changes"
                : "Add appointment"}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default AppointmentForm