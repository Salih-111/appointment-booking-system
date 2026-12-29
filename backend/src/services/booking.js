import { GraphQLError } from "graphql"
import { Op } from "sequelize"
import sequelize from "../config/database.js"
import { User, Appointment, Staff, Customer } from "../models/index.js"
import { hasOverlap } from "../utils/appointmentTime.js"

function fail(message, code = "BAD_USER_INPUT") {
  throw new GraphQLError(message, { extensions: { code } })
}

function positiveId(value) {
  if (!/^[1-9][0-9]*$/.test(String(value)) || Number(value) > 2147483647) {
    fail("Invalid record ID")
  }
  return Number(value)
}

function checkSlot(slot) {
  const date = slot.date
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < "1000-01-01" ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date) {
    fail("Use a valid date in YYYY-MM-DD format")
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(slot.time)) {
    fail("Use a valid 24-hour time")
  }
  if (![15, 30, 45, 60, 90, 120].includes(slot.duration)) {
    fail("Invalid appointment duration")
  }
  if (!["Pending", "Confirmed", "Completed", "Cancelled"].includes(slot.status)) {
    fail("Invalid appointment status")
  }
}

function nearbyDates(date) {
  // All durations are <= 120 minutes. Include both sides of midnight.
  const midnight = Date.parse(date + "T00:00:00Z")
  return [-1, 0, 1].map(offset => new Date(midnight + offset * 86400000))
    .filter(day => day.getUTCFullYear() >= 1000 && day.getUTCFullYear() <= 9999)
    .map(day => day.toISOString().slice(0, 10))
}

async function checkAvailability(userId, slot, excludedId, locked) {
  if (slot.status === "Cancelled") return
  const where = {
    userId,
    date: { [Op.in]: nearbyDates(slot.date) },
    status: { [Op.ne]: "Cancelled" },
    [Op.or]: [{ staffId: slot.staffId }, { customerId: slot.customerId }],
  }
  if (excludedId !== undefined) where.id = { [Op.ne]: excludedId }

  const candidates = await Appointment.findAll({ where, ...locked })
  for (const existing of candidates) {
    if (!hasOverlap(existing, slot)) continue
    const resource = Number(existing.staffId) === slot.staffId ? "Staff member" : "Customer"
    fail(resource + " already has an appointment during this time", "BOOKING_CONFLICT")
  }
}

export async function saveBooking(userId, input, id) {
  return sequelize.transaction(async transaction => {
    // All booking creates and updates for this account take the same lock,
    // even if there are no existing appointments. Use pessimistic mode on TiDB.
    const locked = { transaction, lock: true }
    const user = await User.findByPk(userId, { attributes: ["id"], ...locked })
    if (!user) fail("Authentication required", "UNAUTHENTICATED")

    let current = null
    if (id !== undefined) {
      current = await Appointment.findOne({
        where: { id: positiveId(id), userId }, ...locked,
      })
      if (!current) fail("Appointment not found", "NOT_FOUND")
    }
    const slot = {
      date: current?.date,
      time: current?.time,
      duration: current?.duration ?? 30,
      status: current?.status ?? "Pending",
      customerId: current?.customerId,
      staffId: current?.staffId,
      ...input,
    }
    slot.customerId = positiveId(slot.customerId)
    slot.staffId = positiveId(slot.staffId)
    const customer = await Customer.findOne({ where: { id: slot.customerId, userId }, ...locked })
    if (!customer) fail("Customer not found", "NOT_FOUND")
    const staff = await Staff.findOne({ where: { id: slot.staffId, userId }, ...locked })
    if (!staff) fail("Staff member not found", "NOT_FOUND")

    checkSlot(slot)
    await checkAvailability(userId, slot, current?.id, locked)
    const changes = { ...input, customerId: slot.customerId, staffId: slot.staffId }
    const saved = current
      ? await current.update(changes, { transaction })
      : await Appointment.create({ ...changes, userId }, { transaction })

    return Appointment.findOne({
      where: { id: saved.id, userId },
      include: [
        { model: Customer, required: true, where: { userId } },
        { model: Staff, required: true, where: { userId } },
      ],
      ...locked,
    })
  })
}