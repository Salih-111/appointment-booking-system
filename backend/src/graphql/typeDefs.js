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

  type Query {
  hello : String!
  customer(id : ID!) : Customer
  customers(search: String): [Customer!]!
  }

  type Mutation {
    createCustomer(input : CreateCustomerInput!): Customer!
    updateCustomer(id : ID!, input : UpdateCustomerInput!) : Customer!
    deleteCustomer(id : ID!) : Boolean!
  }
  `

export default typeDefs
