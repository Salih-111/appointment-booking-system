const typeDefs = `

  type User {
    id: ID!
    name: String!
    email: String!
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
  }
  input LoginInput {
    email: String!
    password: String!
  }

  type AuthResponse {
    message: String!
    user: User!
  }

  type Customer {
    id : ID!
    name : String!
    email : String!
    phone : String!
    address : String
  }

  input CreateCustomerInput {
    name : String!
    email : String!
    phone : String!
    address : String
  }

  input UpdateCustomerInput {
    name: String
    email: String
    phone: String
    address: String
  }

  type Staff {
    id: ID!
    name: String!
    email: String!
    phone: String!
    role : String!
  }

  input CreateStaffInput{
    name: String!
    email: String!
    phone: String!
    role : String!
  }

  input UpdateStaffInput{
    name: String
    email: String
    phone: String
    role : String
  }

  enum AppointmentStatus {
    Pending
    Confirmed
    Completed
    Cancelled
  }

  type Appointment {
    id : ID!
    title : String!
    description : String
    date : String!
    time : String!
    status : AppointmentStatus!
    customerId : ID!
    staffId : ID!
    customer : Customer!
    staff : Staff!
    }

  input CreateAppointmentInput {
    title : String!
    description : String
    date : String!
    time : String!
    status : AppointmentStatus! = Pending
    customerId : ID!
    staffId : ID!
  }

  input UpdateAppointmentInput {
    title : String
    description : String
    date : String
    time : String
    status : AppointmentStatus
    customerId : ID
    staffId : ID
  }


  type Dashboard {
    totalCustomers : Int!
    totalStaff : Int!
    pendingAppointments : Int!
    completedAppointments : Int!
    upcomingAppointments : [Appointment!]!
  }



  type Query {
    hello : String!
    me: User!
    customer(id : ID!) : Customer
    customers(search: String): [Customer!]!
    staff(id : ID!) : Staff 
    staffMembers(search : String) : [Staff!]!
    appointment(id : ID!) : Appointment
    appointments(search : String, status : AppointmentStatus, date : String) : [Appointment!]!
    dashboard : Dashboard!
    

  }

  type Mutation {
    register(input: RegisterInput!): AuthResponse!
    login(input: LoginInput!): AuthResponse!
    logout: Boolean!

    createCustomer(input : CreateCustomerInput!): Customer!
    updateCustomer(id : ID!, input : UpdateCustomerInput!) : Customer!
    deleteCustomer(id : ID!) : Boolean!
    createStaff(input : CreateStaffInput!) : Staff!
    updateStaff(id : ID!, input : UpdateStaffInput!) : Staff!
    deleteStaff(id : ID!) : Boolean!
    createAppointment(input : CreateAppointmentInput!) : Appointment!
    updateAppointment(id : ID!, input : UpdateAppointmentInput!) : Appointment!
    deleteAppointment(id : ID!) : Boolean!
    

  }
  `

export default typeDefs
