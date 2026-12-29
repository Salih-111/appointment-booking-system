import { gql } from "@apollo/client"

export const REGISTER = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      message
      user {
        id
        name
        email
      }
    }
  }
`

export const LOGIN = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      message
      user {
        id
        name
        email
      }
    }
  }
`

export const LOGOUT = gql`
  mutation Logout {
    logout
  }
`