import User from "./user.model.js"
import Customer from "./customer.model.js"
import Staff from "./staff.model.js"
import Appointment from "./appointment.model.js"

// User and Customer Relationship
User.hasMany(Customer, {
  foreignKey: {
    name: "userId",
    allowNull: false,
  },
  onDelete: "RESTRICT",
})

Customer.belongsTo(User, {
  foreignKey: {
    name: "userId",
    allowNull: false,
  },
})

// User and Staff Relationship
User.hasMany(Staff, {
  foreignKey: {
    name: "userId",
    allowNull: false,
  },
  onDelete: "RESTRICT",
})

Staff.belongsTo(User, {
  foreignKey: {
    name: "userId",
    allowNull: false,
  },
})

// User and Appointment Relationship
User.hasMany(Appointment, {
  foreignKey: {
    name: "userId",
    allowNull: false,
  },
  onDelete: "RESTRICT",
})

Appointment.belongsTo(User, {
  foreignKey: {
    name: "userId",
    allowNull: false,
  },
})

// Customer and Appointment Relationship
Customer.hasMany(Appointment, {
  foreignKey: {
    name: "customerId",
    allowNull: false,
  },
  onDelete: "RESTRICT",
})

Appointment.belongsTo(Customer, {
  foreignKey: {
    name: "customerId",
    allowNull: false,
  },
})

// Staff and Appointment Relationship
Staff.hasMany(Appointment, {
  foreignKey: {
    name: "staffId",
    allowNull: false,
  },
  onDelete: "RESTRICT",
})

Appointment.belongsTo(Staff, {
  foreignKey: {
    name: "staffId",
    allowNull: false,
  },
})

export { User, Customer, Staff, Appointment }