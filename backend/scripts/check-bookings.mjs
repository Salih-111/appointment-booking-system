// Run only against a local development server connected to a test database.
// Pass the path of your curl Netscape-format cookie file, never a raw token.
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { randomUUID } from "node:crypto"

const jar = await readFile(process.argv[2], "utf8")
const cookie = jar.split(/\r?\n/).map(line => line.split("\t"))
  .find(parts => parts[0].replace(/^#HttpOnly_/, "") === "localhost" && parts[5] === "booking_token")
assert.ok(cookie?.[6], "Login again and provide the localhost cookie file")
async function request(query, variables = {}) {
  const response = await fetch("http://localhost:4000/graphql", {
    method: "POST", redirect: "error",
    headers: { "Content-Type": "application/json", Cookie: "booking_token=" + cookie[6] },
    body: JSON.stringify({ query, variables }),
  })
  const body = await response.json()
  if (body.errors) {
    const issue = body.errors[0]
    throw Object.assign(new Error(issue.message), { code: issue.extensions?.code })
  }
  return body.data
}
const run = randomUUID().slice(0, 12)
const clean = []
async function create(kind, input) {
  const field = "create" + kind
  const data = await request("mutation($input: Create" + kind + "Input!) { " + field +
    "(input: $input) { id } }", { input })
  const id = data[field].id
  clean.push({ kind, id })
  return id
}
async function edit(id, input) {
  return request("mutation($id: ID!, $input: UpdateAppointmentInput!) { updateAppointment(id:$id,input:$input){id} }", { id, input })
}
async function contact(kind, number) {
  const input = { name: "Test " + number, phone: "900000000" + number,
    email: "local-" + run + "-" + number + "@example.com" }
  if (kind === "Staff") input.role = "Tester"
  return create(kind, input)
}
const conflict = { code: "BOOKING_CONFLICT" }
try {
  await request("query { me { id } }")
  const customerId = await contact("Customer", 1)
  const otherCustomer = await contact("Customer", 2)
  const staffId = await contact("Staff", 3)
  const otherStaff = await contact("Staff", 4)
  const base = { customerId, staffId, title: "Test " + run, date: "2099-01-05",
    time: "10:00:00", duration: 30, status: "Pending" }
  const book = changes => create("Appointment", { ...base, ...changes })
  const results = await Promise.allSettled([book({}), book({})])
  const wins = results.filter(result => result.status === "fulfilled")
  assert.equal(wins.length, 1, "Expected one success. " + results.map(r => r.reason?.message ?? "saved").join(", "))
  assert.equal(results.find(r => r.status === "rejected").reason.code, conflict.code)
  console.log("PASS concurrent requests returned one booking and one conflict")
  const first = wins[0].value
  await assert.rejects(book({ customerId: otherCustomer, time: "10:15:00" }), conflict)
  await assert.rejects(book({ staffId: otherStaff, time: "09:45:00" }), conflict)
  await book({ customerId: otherCustomer, staffId: otherStaff })
  console.log("PASS staff and customer conflicts, independent pair allowed")
  const second = await book({ time: "10:30:00" })
  await edit(first, { title: "Changed test title" })
  await assert.rejects(edit(second, { time: "10:15:00" }), conflict)
  await edit(first, { status: "Cancelled" })
  await edit(second, { time: "10:15:00" })
  await assert.rejects(edit(first, { status: "Confirmed" }), conflict)
  console.log("PASS adjacent slots, edit, cancellation and reactivation")
  await book({ time: "23:45:00" })
  await assert.rejects(book({ date: "2099-01-06", time: "00:00:00" }), conflict)
  await assert.rejects(book({ duration: 0 }), { code: "BAD_USER_INPUT" })
  console.log("PASS midnight overlap and invalid duration")
} finally {
  // Delete only IDs returned by this run, appointments before contacts.
  for (const item of clean.reverse()) {
    const field = "delete" + item.kind
    try {
      const data = await request("mutation($id:ID!){ " + field + "(id:$id) }", { id: item.id })
      assert.equal(data[field], true)
    } catch (error) {
      console.error("Cleanup failed", item.kind, item.id, error.message)
      process.exitCode = 1
    }
  }
}