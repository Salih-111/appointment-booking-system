import { useState } from "react"
import type { FormEvent } from "react"
import { useMutation } from "@apollo/client/react"
import { CREATE_STAFF, UPDATE_STAFF } from "../../graphql/mutations/staff"
import { GET_STAFF_MEMBERS } from "../../graphql/queries/staff"
import type { StaffInput, StaffMember } from "../../types/staffMember"
import Modal from "../common/Modal"

type StaffFormProps = {
  staffMember: StaffMember | null
  onClose: () => void
}

const StaffForm = (props: StaffFormProps) => {
  const [name, setName] = useState(props.staffMember?.name ?? "")
  const [email, setEmail] = useState(props.staffMember?.email ?? "")
  const [phone, setPhone] = useState(props.staffMember?.phone ?? "")
  const [role, setRole] = useState(props.staffMember?.role ?? "")
  const [error, setError] = useState("")

  const isEditing = props.staffMember !== null

  const [createStaff, createResult] = useMutation<
    { createStaff: StaffMember },
    { input: StaffInput }
  >(CREATE_STAFF, {
    refetchQueries: [GET_STAFF_MEMBERS],
  })

  const [updateStaff, updateResult] = useMutation<
    { updateStaff: StaffMember },
    {
      id: string
      input: StaffInput
    }
  >(UPDATE_STAFF, {
    refetchQueries: [GET_STAFF_MEMBERS],
  })

  const loading = createResult.loading || updateResult.loading

  const handleClose = () => {
    if (!loading) {
      props.onClose()
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (loading) return

    setError("")

    const input: StaffInput = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      role: role.trim(),
    }

    if (!input.name || !input.email || !input.phone || !input.role) {
      setError("Please fill in all four fields.")
      return
    }

    if (!/^[0-9]{10}$/.test(input.phone)) {
      setError("Enter a 10-digit phone number.")
      return
    }

    try {
      if (props.staffMember) {
        await updateStaff({
          variables: {
            id: props.staffMember.id,
            input: input,
          },
        })
      } else {
        await createStaff({
          variables: {
            input: input,
          },
        })
      }

      props.onClose()
    } catch (error) {
      const message = error instanceof Error ? error.message : ""
      if (/email/i.test(message) && /already|duplicate|unique/i.test(message)) {
        setError("A staff member already uses this email address.")
      } else {
        setError(
          "Unable to save this staff member. Check the details and try again.",
        )
      }
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"

  const labelClass = "mb-2 block text-sm font-medium text-slate-700"

  return (
    <Modal
      title={isEditing ? "Edit staff member" : "Add staff member"}
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <fieldset disabled={loading} className="space-y-5">
          <div>
            <label htmlFor="staff-name" className={labelClass}>
              Name <span className="text-red-500">*</span>
            </label>
            <input
              id="staff-name"
              type="text"
              placeholder="Enter staff member's name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label htmlFor="staff-email" className={labelClass}>
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="staff-email"
              type="email"
              placeholder="Enter email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label htmlFor="staff-phone" className={labelClass}>
              Phone <span className="text-red-500">*</span>
            </label>
            <input
              id="staff-phone"
              type="tel"
              inputMode="numeric"
              placeholder="Enter 10-digit phone number"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label htmlFor="staff-role" className={labelClass}>
              Role <span className="text-red-500">*</span>
            </label>
            <input
              id="staff-role"
              type="text"
              placeholder="Enter a role, e.g. Manager"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className={inputClass}
              required
            />
          </div>
        </fieldset>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Saving..."
              : isEditing
                ? "Save changes"
                : "Add staff member"}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default StaffForm
