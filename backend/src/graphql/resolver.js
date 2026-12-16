import { Customer } from "../models/index.js"
import { Op } from "sequelize"

const resolvers = {
  Query: {
    hello: () => {
      return "Appointment Booking API is Running"
    },

    customers: async (parent, args) => {
      if (!args.search) {
        return await Customer.findAll()
      }

      const customers = await Customer.findAll({
        where: {
          [Op.or]: [
            {
              name: {
                [Op.like]: `%${args.search}%`,
              },
            },
            {
              email: {
                [Op.like]: `%${args.search}%`,
              },
            },
          ],
        },
      })

      return customers
    },

    customer: async (parent, args) => {
      const customer = await Customer.findByPk(args.id)
      return customer
    },
  },

  Mutation: {
    createCustomer: async (parent, args) => {
      const customer = await Customer.create(args.input)
      return customer
    },

    updateCustomer: async (parent, args) => {
      const customer = await Customer.findByPk(args.id)

      if (!customer) {
        throw new Error("Customer Not Found")
      }

      await customer.update(args.input)
      return customer
    },

    deleteCustomer: async (parent, args) => {
      try {
        const deleted = await Customer.destroy({
          where: {
            id: args.id,
          },
        })

        return deleted > 0
      } catch (error) {
        if (error.name === "SequelizeForeignKeyConstraintError") {
          throw new Error(
            "Cannot delete customer with existing appointments"
          )
        }

        throw error
      }
    },
  },
}

export default resolvers