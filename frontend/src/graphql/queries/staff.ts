import { gql } from "@apollo/client"

export const GET_STAFF_MEMBERS = gql`
  query GetStaffMembers($search: String) {
    staffMembers(search: $search) {
      id
      name
      email
      phone
      role
    }
  }
`