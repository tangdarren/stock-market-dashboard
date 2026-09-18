const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** Return true when ``value`` is a structurally valid calendar date (YYYY-MM-DD). */
export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const dt = new Date(Date.UTC(year, month - 1, day))
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  )
}

export function normalizeDateInput(value: string): string {
  return value.trim()
}

/** Parse a Replay Lab `?date=` query value into a usable ISO date. */
export function readDateQueryParam(value: string | null): {
  date: string | null
  invalid: boolean
} {
  if (value == null || value.trim() === '') {
    return { date: null, invalid: false }
  }
  const date = normalizeDateInput(value)
  if (!isValidIsoDate(date)) {
    return { date: null, invalid: true }
  }
  return { date, invalid: false }
}
