// Run from backend with node --test test/ownership.test.mjs.
// Model methods are stubbed. No connection or real records are needed.
import { Op } from "sequelize"
import test from "node:test"
import assert from "node:assert/strict"
import resolvers from "../src/graphql/resolver.js"
import sequelize from "../src/config/database.js"
import { User, Customer, Staff, Appointment } from "../src/models/index.js"

const a = { user: { id: 1 } }
const b = { user: { id: 2 } }
const q = resolvers.Query
const m = resolvers.Mutation
const denied = { extensions: { code: "UNAUTHENTICATED" } }
const missing = { extensions: { code: "NOT_FOUND" } }

test("all private root operations reject anonymous callers", async () => {
  for (const operation of [
    q.me, q.customers, q.customer, q.staffMembers, q.staff,
    q.appointments, q.appointment, q.dashboard,
    m.createCustomer, m.updateCustomer, m.deleteCustomer,
    m.createStaff, m.updateStaff, m.deleteStaff,
    m.createAppointment, m.updateAppointment, m.deleteAppointment,
  ]) {
    await assert.rejects(async () => operation(null, { id: 1, input: {} }, {}), denied)
  }
})

test("two owners cannot read, edit, delete or link each other's records", async t => {
  const transaction = {}
  t.mock.method(sequelize, "transaction", async callback => callback(transaction))
  t.mock.method(User, "findByPk", async (id, options) => {
    assert.equal(options.transaction, transaction)
    assert.equal(options.lock, true)
    return { id }
  })
  for (const Model of [Customer, Staff, Appointment]) {
    const rows = []
    function match(options) {
      const where = options.where
      assert.ok(where.userId, "missing owner filter")
      if (Model === Appointment && options.include) {
        for (const join of options.include) {
          assert.equal(join.where.userId, where.userId)
          assert.equal(join.required, true)
        }
      }
      return rows.filter(row => Object.keys(where).every(key => {
        const filter = where[key]
        if (filter?.[Op.in]) return filter[Op.in].includes(row[key])
        if (filter?.[Op.ne] !== undefined) return row[key] !== filter[Op.ne]
        return row[key] === filter
      }))
    }
    t.mock.method(Model, "findOne", async options => match(options)[0] ?? null)
    t.mock.method(Model, "findAll", async options => match(options))
    t.mock.method(Model, "count", async options => match(options).length)
    t.mock.method(Model, "create", async values => {
      const row = { ...values, id: rows.length + 1,
        async update(input) { return Object.assign(this, input) } }
      rows.push(row)
      return row
    })
    t.mock.method(Model, "destroy", async options => {
      const row = match(options)[0]
      if (!row) return 0
      rows.splice(rows.indexOf(row), 1)
      return 1
    })
  }

  for (const account of [a, b]) {
    const input = { name: "Demo", email: "demo@example.com", phone: "1234567890" }
    const c = await m.createCustomer(null, { input }, account)
    const s = await m.createStaff(null, { input: { ...input, role: "Advisor" } }, account)
    const booking = await m.createAppointment(null, { input: {
      title: "Demo", customerId: c.id, staffId: s.id, status: "Pending",
      date: "2099-01-01", time: "10:00:00", duration: 30,
    } }, account)
    assert.equal(booking.userId, account.user.id)
  }
  for (const list of [q.customers, q.staffMembers, q.appointments]) {
    for (const args of [{}, { search: "Demo" }]) {
      const rows = await list(null, args, b)
      assert.deepEqual(rows.map(row => row.userId), [2])
    }
  }
  for (const get of [q.customer, q.staff, q.appointment]) {
    assert.equal(await get(null, { id: 1 }, b), null)
    assert.equal((await get(null, { id: 1 }, a)).userId, 1)
  }
  for (const edit of [m.updateCustomer, m.updateStaff, m.updateAppointment]) {
    await assert.rejects(edit(null, { id: 1, input: {} }, b), missing)
  }
  for (const remove of [m.deleteCustomer, m.deleteStaff, m.deleteAppointment]) {
    assert.equal(await remove(null, { id: 1 }, b), false)
  }
  for (const input of [{ customerId: 1, staffId: 2 }, { customerId: 2, staffId: 1 }]) {
    await assert.rejects(m.createAppointment(null, { input }, b), missing)
    await assert.rejects(m.updateAppointment(null, { id: 2, input }, b), missing)
  }
  const dashboard = await q.dashboard(null, {}, b)
  assert.equal(dashboard.totalCustomers, 1)
  assert.equal(dashboard.totalStaff, 1)
  assert.equal(dashboard.pendingAppointments, 1)
  assert.equal(dashboard.completedAppointments, 0)
  assert.deepEqual(dashboard.upcomingAppointments.map(row => row.userId), [2])
  const updated = await m.updateAppointment(null, { id: 2, input: { title: "Changed" } }, b)
  assert.equal(updated.title, "Changed")
  assert.equal(await m.deleteAppointment(null, { id: 2 }, b), true)
})