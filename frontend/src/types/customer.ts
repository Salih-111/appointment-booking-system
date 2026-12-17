export type Customer = {
  id: string
  name: string
  email: string
  phone: string
  address: string | null
}

export type CustomersData = {
  customers: Customer[]
}

export type CustomerData = {
  customer: Customer | null
}

export type CustomerInput = {
  name: string
  email: string
  phone: string
  address?: string | null
}