import { gql } from "@apollo/client"

export const GET_DASHBOARD = gql`
  query GetDashboard {
    dashboard {
      totalCustomers
      totalStaff
      pendingAppointments
      completedAppointments
      upcomingAppointments {
        id
        title
        date
        time
        status
        customer {
          id
          name
        }
      }
    }
  }
`

