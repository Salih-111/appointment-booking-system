import { gql } from "@apollo/client"

export const CREATE_APPOINTMENT = gql`
  mutation CreateAppointment($input: CreateAppointmentInput!) {
    createAppointment(input: $input) {
      id
      title
      description
      date
      time
      duration
      status
      customer {
        id
        name
      }
      staff {
        id
        name
        role
      }
    }
  }
`

export const UPDATE_APPOINTMENT = gql`
  mutation UpdateAppointment($id: ID!, $input: UpdateAppointmentInput!) {
    updateAppointment(id: $id, input: $input) {
      id
      title
      description
      date
      time
      duration
      status
      customer {
        id
        name
      }
      staff {
        id
        name
        role
      }
    }
  }
`

export const DELETE_APPOINTMENT = gql`
  mutation DeleteAppointment($id: ID!) {
    deleteAppointment(id: $id)
  }
`