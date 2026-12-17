import { useState } from "react"
import type { FormEvent } from "react"
import { useMutation } from "@apollo/client/react"
import {
  CREATE_CUSTOMER,
  UPDATE_CUSTOMER,
} from "../../graphql/mutations/customer"
import { GET_CUSTOMERS } from "../../graphql/queries/customer"
import type { Customer, CustomerInput } from "../../types/customer"
import Modal from "../common/Modal"

type CustomerFormProps = {
  customer: Customer | null
  onClose: () => void
}

const CustomerForm = (props: CustomerFormProps) => {
  const [name, setName] = useState(props.customer?.name ?? "")
  const [email, setEmail] = useState(props.customer?.email ?? "")
  const [phone, setPhone] = useState(props.customer?.phone ?? "")
  const [address, setAddress] = useState(props.customer?.address ?? "")
  const [error, setError] = useState("")

  const isEditing = props.customer !== null

  const [createCustomer, createResult] = useMutation(
    CREATE_CUSTOMER,
    {
      refetchQueries: [GET_CUSTOMERS],
    }
  )

  const [updateCustomer, updateResult] = useMutation(
    UPDATE_CUSTOMER,
    {
      refetchQueries: [GET_CUSTOMERS],
    }
  )

  const loading = createResult.loading || updateResult.loading

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError("Please fill in all required fields.")
      return
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
      setError("Phone number must contain exactly 10 digits.")
      return
    }

    const input: CustomerInput = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim() || null,
    }

    try {
      if (props.customer) {
        await updateCustomer({
          variables: {
            id: props.customer.id,
            input: input,
          },
        })
      } else {
        await createCustomer({
          variables: {
            input: input,
          },
        })
      }

      props.onClose()
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message)
      } else {
        setError("Unable to save customer.")
      }
    }
  }

  const handleClose = () => {
    if (!loading) {
      props.onClose()
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"

  const labelClass = "mb-2 block text-sm font-medium text-slate-700"

  return (
    <Modal
      title={isEditing ? "Edit customer" : "Add customer"}
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="name" className={labelClass}>
            Name <span className="text-red-500">*</span>
          </label>

          <input
            id="name"
            type="text"
            placeholder="Enter customer name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email <span className="text-red-500">*</span>
          </label>

          <input
            id="email"
            type="email"
            placeholder="Enter email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone <span className="text-red-500">*</span>
          </label>

          <input
            id="phone"
            type="tel"
            inputMode="numeric"
            placeholder="Enter phone number"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="address" className={labelClass}>
            Address
          </label>

          <textarea
            id="address"
            rows={3}
            placeholder="Enter address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            className={`${inputClass} resize-none`}
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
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
                : "Add customer"}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default CustomerForm