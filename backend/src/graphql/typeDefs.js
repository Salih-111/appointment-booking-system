const typeDefs = `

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

  type Query {
  hello : String!
  customer(id : ID!) : Customer
  customers(search: String): [Customer!]!
  staff(id : ID!) : Staff 
  staffMembers(search : String) : [Staff!]!

  }

  type Mutation {
    createCustomer(input : CreateCustomerInput!): Customer!
    updateCustomer(id : ID!, input : UpdateCustomerInput!) : Customer!
    deleteCustomer(id : ID!) : Boolean!
    createStaff(input : CreateStaffInput!) : Staff!
    updateStaff(id : ID!, input : UpdateStaffInput!) : Staff!
    deleteStaff(id : ID!) : Boolean!
  }
  `

export default typeDefs
