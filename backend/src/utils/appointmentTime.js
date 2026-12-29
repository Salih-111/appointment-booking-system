export function getAppointmentRange(date, time, duration) {
  const normalizedTime = time.length === 5
    ? `${time}:00`
    : time

  const start = Date.parse(
    `${date}T${normalizedTime}+05:30`
  )

  if (!Number.isFinite(start)) {
    throw new Error("Invalid appointment date or time")
  }

  if (!Number.isInteger(duration) || duration <= 0) {
    throw new Error("Invalid appointment duration")
  }

  const end = start + duration * 60 * 1000

  return {
    start: start,
    end: end,
  }
}

export function hasOverlap(existing, incoming) {
  const existingRange = getAppointmentRange(
    existing.date,
    existing.time,
    existing.duration,
  )

  const incomingRange = getAppointmentRange(
    incoming.date,
    incoming.time,
    incoming.duration,
  )

  return (
    incomingRange.start < existingRange.end &&
    incomingRange.end > existingRange.start
  )
}