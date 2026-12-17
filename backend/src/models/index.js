
import Customer from "./customer.model.js";
import Staff from "./staff.model.js";
import Appointment from "./appointment.model.js";

// Customer and Appointment RelationShip
Customer.hasMany(Appointment, {
  foreignKey : {
    name : "customerId",
    allowNull : false
  },
  onDelete : "RESTRICT"
})

Appointment.belongsTo(Customer, {
  foreignKey : {
    name : "customerId",
    allowNull : false
  }
})


// Staff and Appointment RelationShip
Staff.hasMany(Appointment, {
  foreignKey : {
    name : "staffId",
    allowNull : false
  },
  onDelete : "RESTRICT"
})

Appointment.belongsTo(Staff, {
  foreignKey : {
    name : "staffId",
    allowNull : false
  }
})

export { Customer, Staff, Appointment }
