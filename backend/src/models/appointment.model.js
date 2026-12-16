import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"

const Appointment = sequelize.define(
  "Appointment",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [3, 100],
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        isDate: true,
      },
    },
    time: {
      type: DataTypes.TIME,
      allowNull: false,
      validate: {
        is: /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/,
      },
    },
    status: {
      type: DataTypes.ENUM("Pending", "Confirmed", "Completed", "Cancelled"),
      allowNull: false,
      defaultValue: "Pending",
    },
  },
  {
    tableName: "appointments",
    timestamps: true,
  },
)

export default Appointment
