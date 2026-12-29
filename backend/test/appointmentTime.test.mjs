import test from "node:test"
import assert from "node:assert/strict"
import { hasOverlap } from "../src/utils/appointmentTime.js"

const existing = {
  date: "2027-01-05",
  time: "10:00:00",
  duration: 30,
}

const scenarios = [
  {
    name: "Appointment before existing slot",
    time: "09:00:00",
    duration: 30,
    expected: false,
  },
  {
    name: "Ends exactly when existing appointment starts",
    time: "09:30:00",
    duration: 30,
    expected: false,
  },
  {
    name: "Overlaps existing appointment start",
    time: "09:45:00",
    duration: 30,
    expected: true,
  },
  {
    name: "Exact same appointment slot",
    time: "10:00:00",
    duration: 30,
    expected: true,
  },
  {
    name: "Overlaps existing appointment end",
    time: "10:15:00",
    duration: 30,
    expected: true,
  },
  {
    name: "Starts exactly when existing appointment ends",
    time: "10:30:00",
    duration: 30,
    expected: false,
  },
  {
    name: "Completely covers existing appointment",
    time: "09:30:00",
    duration: 90,
    expected: true,
  },
  {
    name: "Completely inside existing appointment",
    time: "10:05:00",
    duration: 15,
    expected: true,
  },
]

for (const scenario of scenarios) {
  test(scenario.name, () => {
    const incoming = {
      date: "2027-01-05",
      time: scenario.time,
      duration: scenario.duration,
    }

    assert.equal(
      hasOverlap(existing, incoming),
      scenario.expected,
    )
  })
}

test("Same time on different dates", () => {
  const incoming = {
    date: "2027-01-06",
    time: "10:00:00",
    duration: 30,
  }

  assert.equal(hasOverlap(existing, incoming), false)
})

test("Appointment crossing midnight", () => {
  const first = {
    date: "2027-01-05",
    time: "23:45:00",
    duration: 30,
  }

  const second = {
    date: "2027-01-06",
    time: "00:00:00",
    duration: 30,
  }

  assert.equal(hasOverlap(first, second), true)
})