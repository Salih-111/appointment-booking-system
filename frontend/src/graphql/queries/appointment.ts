import { gql } from "@apollo/client"

export const GET_APPOINTMENTS = gql`
  query GetAppointments(
    $search: String
    $status: AppointmentStatus
    $date: String
  ) {
    appointments(search: $search, status: $status, date: $date) {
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