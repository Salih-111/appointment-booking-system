import { Customer, Staff } from "../models/index.js"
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

    staffMembers: async (parent, args) => {
      if (!args.search) {
        return await Staff.findAll()
      }

      const staffMembers = await Staff.findAll({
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

      return staffMembers
    },

    customer: async (parent, args) => {
      const customer = await Customer.findByPk(args.id)
      return customer
    },

    staff: async (parent, args) => {
      const staff = await Staff.findByPk(args.id)
      return staff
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
          throw new Error("Cannot delete customer with existing appointments")
        }
        throw error
      }
    },

    createStaff: async (parent, args) => {
      const staff = await Staff.create(args.input)
      return staff
    },

    updateStaff: async (parent, args) => {
      const staff = await Staff.findByPk(args.id)
      if (!staff) {
        throw new Error("Staff Not Found")
      }
      await staff.update(args.input)
      return staff
    },

    deleteStaff: async (parent, args) => {
      try {
        const deleted = await Staff.destroy({
          where: {
            id: args.id,
          },
        })

        return deleted > 0
      } catch (error) {
        if (error.name === "SequelizeForeignKeyConstraintError") {
          throw new Error("Cannot delete Staff with existing appointments")
        }
        throw error
      }
    },
  },
}

export default resolvers
