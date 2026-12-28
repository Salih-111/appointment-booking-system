import { Customer, Staff, Appointment } from "../models/index.js"
import { Op } from "sequelize"
import { GraphQLError } from "graphql"
import { requireAuth } from "../middleware/auth.js"
import authMutations from "./authResolver.js"

// The owner always comes from the verified session.
function owner(context) {
  return requireAuth(context).id
}

function contacts(Model) {
  return async function list(parent, args, context) {
    const where = { userId: owner(context) }
    if (args.search) {
      const pattern = "%" + args.search + "%"
      where[Op.or] = [
        { name: { [Op.like]: pattern } },
        { email: { [Op.like]: pattern } },
      ]
    }
    return Model.findAll({ where })
  }
}

function createContact(Model) {
  return async function create(parent, args, context) {
    const userId = owner(context)
    return Model.create({ ...args.input, userId })
  }
}

function missing(label) {
  return new GraphQLError(label + " not found", {
    extensions: { code: "NOT_FOUND" },
  })
}

function updateContact(Model, label) {
  return async function update(parent, args, context) {
    const where = { id: args.id, userId: owner(context) }
    const record = await Model.findOne({ where })
    if (!record) throw missing(label)
    // Only the fields in the existing GraphQL update input are accepted.
    return record.update(args.input)
  }
}

function removeOwned(Model, label) {
  return async function remove(parent, args, context) {
    const where = { id: args.id, userId: owner(context) }
    try {
      return (await Model.destroy({ where })) > 0
    } catch (error) {
      if (error.name === "SequelizeForeignKeyConstraintError") {
        throw new GraphQLError("Cannot delete " + label + " with existing appointments")
      }
      throw error
    }
  }
}

// Scope both joins too, including when loading a single appointment.
function relations(userId) {
  return [
    { model: Customer, required: true, where: { userId } },
    { model: Staff, required: true, where: { userId } },
  ]
}

function getAppointment(id, userId) {
  return Appointment.findOne({
    where: { id, userId },
    include: relations(userId),
  })
}

async function checkContacts(userId, customerId, staffId) {
  const customer = await Customer.findOne({ where: { id: customerId, userId } })
  if (!customer) throw missing("Customer")
  const staff = await Staff.findOne({ where: { id: staffId, userId } })
  if (!staff) throw missing("Staff member")
}

const order = [["date", "ASC"], ["time", "ASC"]]

const resolvers = {
  Query: {
    hello: () => "Appointment Booking API is Running",
    me: (parent, args, context) => requireAuth(context),
    customers: contacts(Customer),
    staffMembers: contacts(Staff),

    customer: (parent, args, context) =>
      Customer.findOne({ where: { id: args.id, userId: owner(context) } }),

    staff: (parent, args, context) =>
      Staff.findOne({ where: { id: args.id, userId: owner(context) } }),

    appointment: (parent, args, context) =>
      getAppointment(args.id, owner(context)),

    appointments: async (parent, args, context) => {
      const userId = owner(context)
      const where = { userId }
      if (args.status) where.status = args.status
      if (args.date) where.date = args.date
      if (args.search) {
        const pattern = "%" + args.search + "%"
        where[Op.or] = [
          { title: { [Op.like]: pattern } },
          { "$Customer.name$": { [Op.like]: pattern } },
        ]
      }
      return Appointment.findAll({ where, include: relations(userId), order })
    },

    dashboard: async (parent, args, context) => {
      const userId = owner(context)
      const now = new Date()
      const timeZone = "Asia/Kolkata"
      const today = now.toLocaleDateString("sv-SE", { timeZone })
      const currentTime = now.toLocaleTimeString("en-GB", {
        timeZone, hourCycle: "h23",
      })
      const results = await Promise.all([
        Customer.count({ where: { userId } }),
        Staff.count({ where: { userId } }),
        Appointment.count({ where: { userId, status: "Pending" } }),
        Appointment.count({ where: { userId, status: "Completed" } }),
        Appointment.findAll({
          include: relations(userId),
          order,
          where: {
            userId,
            status: { [Op.in]: ["Pending", "Confirmed"] },
            [Op.or]: [
              { date: { [Op.gt]: today } },
              { date: today, time: { [Op.gte]: currentTime } },
            ],
          },
        }),
      ])
      return {
        totalCustomers: results[0],
        totalStaff: results[1],
        pendingAppointments: results[2],
        completedAppointments: results[3],
        upcomingAppointments: results[4],
      }
    },
  },

  Mutation: {
    ...authMutations,
    createCustomer: createContact(Customer),
    updateCustomer: updateContact(Customer, "Customer"),
    deleteCustomer: removeOwned(Customer, "customer"),
    createStaff: createContact(Staff),
    updateStaff: updateContact(Staff, "Staff member"),
    deleteStaff: removeOwned(Staff, "staff member"),

    createAppointment: async (parent, args, context) => {
      const userId = owner(context)
      const input = args.input
      await checkContacts(userId, input.customerId, input.staffId)
      const record = await Appointment.create({ ...input, userId })
      return getAppointment(record.id, userId)
    },

    updateAppointment: async (parent, args, context) => {
      const userId = owner(context)
      const record = await getAppointment(args.id, userId)
      if (!record) throw missing("Appointment")
      const input = args.input
      const customerId = input.customerId === undefined ? record.customerId : input.customerId
      const staffId = input.staffId === undefined ? record.staffId : input.staffId
      await checkContacts(userId, customerId, staffId)
      await record.update(input)
      return getAppointment(record.id, userId)
    },

    deleteAppointment: removeOwned(Appointment, "appointment"),
  },

  Appointment: {
    customer: (parent) => parent.Customer,
    staff: (parent) => parent.Staff,
  },
}

export default resolvers