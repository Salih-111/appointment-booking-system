import { useState } from "react"
import { useMutation, useQuery } from "@apollo/client/react"
import { Search, Plus, Pencil, Trash2 } from "lucide-react"
import { GET_CUSTOMERS } from "../graphql/queries/customer"
import { DELETE_CUSTOMER } from "../graphql/mutations/customer"
import type { Customer, CustomersData } from "../types/customer"
import { getInitials } from "../utils/format"
import Modal from "../components/common/Modal"
import CustomerForm from "../components/customers/CustomerForm"

const Customers = () => {
  const [search, setSearch] = useState("")
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null)
  const [deleteError, setDeleteError] = useState("")

  const result = useQuery<CustomersData, { search: string }>(GET_CUSTOMERS, {
    variables: {
      search: search.trim(),
    },
    fetchPolicy: "network-only",
  })

  const customers = result.data?.customers ?? []

  const [deleteCustomer, deleteResult] = useMutation<
    { deleteCustomer: boolean },
    { id: string }
  >(DELETE_CUSTOMER, {
    refetchQueries: [GET_CUSTOMERS],
  })

  const handleAdd = () => {
    setSelectedCustomer(null)
    setIsFormOpen(true)
  }

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer)
    setIsFormOpen(true)
  }

  const handleClose = () => {
    setIsFormOpen(false)
    setSelectedCustomer(null)
  }

  const handleCloseDelete = () => {
    if (deleteResult.loading) return

    setCustomerToDelete(null)
    setDeleteError("")
  }

  const handleDelete = async () => {
    if (!customerToDelete || deleteResult.loading) return

    setDeleteError("")

    try {
      const response = await deleteCustomer({
        variables: { id: customerToDelete.id },
      })

      if (!response.data?.deleteCustomer) {
        setDeleteError("Customer not found. Close this dialog and check the list.")
        return
      }

      setCustomerToDelete(null)
    } catch (error) {
      if (error instanceof Error && /existing appointments/i.test(error.message)) {
        setDeleteError("This customer has appointments and cannot be deleted.")
      } else {
        setDeleteError("Unable to delete this customer. Please try again.")
      }
    }
  }

  return (
    <div className="space-y-6">
      
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Customers
        </h1>

        <button
          type="button"
          onClick={handleAdd}
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-800"
        >
          <Plus size={18} />
          Add customer
        </button>
      </div>

      
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-5">
          <div className="relative max-w-md">
            <Search
              size={18}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              placeholder="Search by name or email"
              aria-label="Search customers by name or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2.5 pr-4 pl-10 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </div>
        </div>

        {result.loading && (
          <p role="status" className="p-6 text-center text-sm text-slate-500">
            Loading customers...
          </p>
        )}

        {result.error && (
          <p role="alert" className="p-6 text-center text-sm text-red-600">
            {result.error.message}
          </p>
        )}

        {!result.loading && !result.error && customers.length === 0 && (
          <p role="status" className="p-6 text-center text-sm text-slate-500">
            {search.trim()
              ? "No matching customers found."
              : "No customers found."}
          </p>
        )}

        {!result.loading && !result.error && customers.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium">Address</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700">
                          {getInitials(customer.name)}
                        </div>

                        <span className="font-medium text-slate-900">
                          {customer.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {customer.email}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {customer.phone}
                    </td>

                    <td className="max-w-xs px-5 py-4 wrap-break-word text-slate-600">
                      {customer.address?.trim() || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(customer)}
                          aria-label={`Edit ${customer.name}`}
                          className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-700"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setCustomerToDelete(customer)}
                          aria-label={`Delete ${customer.name}`}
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
        <CustomerForm customer={selectedCustomer} onClose={handleClose} />
      )}

      
      {customerToDelete && (
        <Modal title="Delete record?" onClose={handleCloseDelete}>
          <p className="wrap-anywhere text-sm leading-6 text-slate-600">
            This will permanently delete{" "}
            <strong className="font-semibold text-slate-900">
              {customerToDelete.name}
            </strong>{" "}
            ({customerToDelete.email}). This can’t be undone.
          </p>

          {deleteError && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {deleteError}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleCloseDelete}
              disabled={deleteResult.loading}
              className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Keep record
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={deleteResult.loading}
              className="cursor-pointer rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleteResult.loading ? "Deleting..." : "Delete"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default Customers