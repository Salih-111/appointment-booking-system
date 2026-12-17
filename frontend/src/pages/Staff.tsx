import { useState } from "react"
import { useMutation, useQuery } from "@apollo/client/react"
import { Search, Plus, Pencil, Trash2 } from "lucide-react"
import { GET_STAFF_MEMBERS } from "../graphql/queries/staff"
import { DELETE_STAFF } from "../graphql/mutations/staff"
import type { StaffMember, StaffMembersData } from "../types/staffMember"
import { getInitials } from "../utils/format"
import Modal from "../components/common/Modal"
import StaffForm from "../components/staff/StaffForm"

const Staff = () => {
  const [search, setSearch] = useState("")
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<StaffMember | null>(null)
  const [memberToDelete, setMemberToDelete] = useState<StaffMember | null>(null)
  const [deleteError, setDeleteError] = useState("")

  const result = useQuery<StaffMembersData, { search: string }>(
    GET_STAFF_MEMBERS,
    {
      variables: {
        search: search.trim(),
      },
      fetchPolicy: "network-only",
    }
  )

  const staffMembers = result.data?.staffMembers ?? []

  const [deleteStaff, deleteResult] = useMutation<
    { deleteStaff: boolean },
    { id: string }
  >(DELETE_STAFF, {
    refetchQueries: [GET_STAFF_MEMBERS],
  })

  const handleAdd = () => {
    setSelectedMember(null)
    setIsFormOpen(true)
  }

  const handleEdit = (member: StaffMember) => {
    setSelectedMember(member)
    setIsFormOpen(true)
  }

  const handleCloseForm = () => {
    setIsFormOpen(false)
    setSelectedMember(null)
  }

  const handleCloseDelete = () => {
    if (deleteResult.loading) return

    setMemberToDelete(null)
    setDeleteError("")
  }

  const handleDelete = async () => {
    if (!memberToDelete || deleteResult.loading) return

    setDeleteError("")

    try {
      const response = await deleteStaff({
        variables: { id: memberToDelete.id },
      })

      if (!response.data?.deleteStaff) {
        setDeleteError("Staff member not found. Close this dialog and check the list.")
        return
      }

      setMemberToDelete(null)
    } catch (error) {
      const message = error instanceof Error ? error.message : ""

      if (/existing appointments/i.test(message)) {
        setDeleteError("This staff member has appointments and cannot be deleted.")
      } else {
        setDeleteError("Unable to delete this staff member. Please try again.")
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Staff
        </h1>

        <button
          type="button"
          onClick={handleAdd}
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-800"
        >
          <Plus size={18} />
          Add staff member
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
              aria-label="Search staff by name or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2.5 pr-4 pl-10 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </div>
        </div>

        {result.loading && (
          <p role="status" className="p-6 text-center text-sm text-slate-500">
            Loading staff members...
          </p>
        )}

        {result.error && (
          <p role="alert" className="p-6 text-center text-sm text-red-600">
            Unable to load staff members. Please try again.
          </p>
        )}

        {!result.loading && !result.error && staffMembers.length === 0 && (
          <p role="status" className="p-6 text-center text-sm text-slate-500">
            {search.trim()
              ? "No matching staff members found."
              : "No staff members found."}
          </p>
        )}

        {!result.loading && !result.error && staffMembers.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-medium">Staff member</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {staffMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700"
                        >
                          {getInitials(member.name)}
                        </div>

                        <span className="wrap-anywhere font-medium text-slate-900">
                          {member.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 wrap-anywhere text-slate-600">
                      {member.email}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {member.phone}
                    </td>

                    <td className="max-w-xs px-5 py-4 wrap-anywhere text-slate-600">
                      {member.role}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(member)}
                          aria-label={`Edit ${member.name}`}
                          className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-violet-50 hover:text-violet-700"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setMemberToDelete(member)}
                          aria-label={`Delete ${member.name}`}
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
        <StaffForm staffMember={selectedMember} onClose={handleCloseForm} />
      )}

      {memberToDelete && (
        <Modal title="Delete record?" onClose={handleCloseDelete}>
          <p className="wrap-anywhere text-sm leading-6 text-slate-600">
            This will permanently delete{" "}
            <strong className="font-semibold text-slate-900">
              {memberToDelete.name}
            </strong>{" "}
            ({memberToDelete.email}). This can’t be undone.
          </p>

          {deleteError && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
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

export default Staff