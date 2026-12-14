const STORAGE_KEY = 'roi-calculator-rates'
const MAX_AGE_MS = 60 * 60 * 1000
const URL = 'https://api.frankfurter.dev/v1/latest?base=BRL&symbols=USD,EUR,GBP'

export function loadCachedRates() {
  try {
    const cached = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return cached && cached.rates ? cached : null
  } catch {
    return null
  }
}

export function isStale(info) {
  return !info || Date.now() - info.fetchedAt > MAX_AGE_MS
}

export async function fetchRates() {
  const response = await fetch(URL)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const data = await response.json()
  const info = { rates: { BRL: 1, ...data.rates }, date: data.date, fetchedAt: Date.now() }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(info))
  return info
}

export function convert(value, from, to, rates) {
  if (!rates || from === to || !rates[from] || !rates[to]) return value
  return (value / rates[from]) * rates[to]
}

export function convertValues(values, from, to, rates) {
  const next = { ...values }
  for (const key of ['investment', 'revenue', 'costs']) {
    if (next[key] !== '' && Number.isFinite(Number(next[key]))) {
      next[key] = Math.round(convert(Number(next[key]), from, to, rates) * 100) / 100
    }
  }
  return next
}
