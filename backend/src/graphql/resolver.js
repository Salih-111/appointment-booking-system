import { Customer, Staff, Appointment } from "../models/index.js"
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

    appointments: async (parent, args) => {
      const where = {}
      if (args.status) {
        where.status = args.status
      }
      if (args.date) {
        where.date = args.date
      }
      if (args.search) {
        where[Op.or] = [
          {
            title: {
              [Op.like]: `%${args.search}%`,
            },
          },
          {
            "$Customer.name$": {
              [Op.like]: `%${args.search}%`,
            },
          },
        ]
      }
      const appointments = await Appointment.findAll({
        where: where,
        include: [Customer, Staff],
        order: [
          ["date", "ASC"],
          ["time", "ASC"],
        ],
      })
      return appointments
    },

    customer: async (parent, args) => {
      const customer = await Customer.findByPk(args.id)
      return customer
    },

    staff: async (parent, args) => {
      const staff = await Staff.findByPk(args.id)
      return staff
    },

    appointment: async (parent, args) => {
      const appointment = await Appointment.findByPk(args.id, {
        include: [Customer, Staff],
      })
      return appointment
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

    createAppointment: async (parent, args) => {
      const customer = await Customer.findByPk(args.input.customerId)
      if (!customer) {
        throw new Error("Customer Not Found")
      }
      const staff = await Staff.findByPk(args.input.staffId)
      if (!staff) {
        throw new Error("Staff Member Not Found")
      }
      const appointment = await Appointment.create(args.input)
      await appointment.reload({
        include: [Customer, Staff],
      })
      return appointment
    },

    updateAppointment: async (parent, args) => {
      const appointment = await Appointment.findByPk(args.id)
      if (!appointment) {
        throw new Error("Appointment Not Found")
      }
      if (args.input.customerId !== undefined) {
        const customer = await Customer.findByPk(args.input.customerId)
        if (!customer) {
          throw new Error("Customer Not Found")
        }
      }
      if (args.input.staffId !== undefined) {
        const staff = await Staff.findByPk(args.input.staffId)
        if (!staff) {
          throw new Error("Staff Member Not Found")
        }
      }
      await appointment.update(args.input)
      await appointment.reload({
        include: [Customer, Staff],
      })
      return appointment
    },

    deleteAppointment: async (parent, args) => {
      const deleted = await Appointment.destroy({
        where: {
          id: args.id,
        },
      })
      return deleted > 0
    },
  },

  Appointment: {
    customer: (parent) => {
      return parent.Customer
    },
    staff: (parent) => {
      return parent.Staff
    },
  },
}

export default resolvers
