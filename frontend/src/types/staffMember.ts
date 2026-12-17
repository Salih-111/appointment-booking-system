export type StaffInput = {
  name: string
  email: string
  phone: string
  role: string
}

export type StaffMember = StaffInput & {
  id: string
}

export type StaffMembersData = {
  staffMembers: StaffMember[]
}