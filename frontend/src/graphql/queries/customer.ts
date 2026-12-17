import { gql } from "@apollo/client"

export const GET_CUSTOMERS = gql`
  query GetCustomers($search: String) {
    customers(search: $search) {
      id
      name
      email
      phone
      address
    }
  }
`

export const GET_CUSTOMER = gql`
  query GetCustomer($id: ID!) {
    customer(id: $id) {
      id
      name
      email
      phone
      address
    }
  }
`