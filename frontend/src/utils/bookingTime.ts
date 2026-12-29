export const durationOptions = [15, 30, 45, 60, 90, 120]

// The API stores Indian local time. Keep the displayed hour independent
// of the browser's timezone and preserve any nonzero seconds on older rows.
function clock(seconds: number) {
  const hour = Math.floor(seconds / 3600) % 24
  const minutes = String(Math.floor(seconds / 60) % 60).padStart(2, "0")
  const remainder = seconds % 60
  const suffix = remainder ? ":" + String(remainder).padStart(2, "0") : ""
  return (hour % 12 || 12) + ":" + minutes + suffix + (hour < 12 ? " AM" : " PM")
}

export function bookingRange(time: string, duration: number) {
  if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time) ||
      !Number.isInteger(duration) || duration < 1 || duration > 1440) return ""
  const [hour = 0, minute = 0, second = 0] = time.split(":").map(Number)
  const start = hour * 3600 + minute * 60 + second
  const end = start + duration * 60
  return clock(start) + " – " + clock(end) + (end >= 86400 ? " (next day)" : "")
}