export function calculateRoi({ investment, revenue, costs, period }) {
  const monthlyProfit = revenue - costs
  const totalNetProfit = monthlyProfit * period - investment
  const roi = investment > 0 ? (totalNetProfit / investment) * 100 : 0
  const paybackMonths = monthlyProfit > 0 ? Math.ceil(investment / monthlyProfit) : null

  const cashFlow = []
  for (let month = 1; month <= period; month++) {
    cashFlow.push({ month, revenue, costs, profit: monthlyProfit, cumulative: monthlyProfit * month - investment })
  }

  return { monthlyProfit, totalNetProfit, roi, paybackMonths, cashFlow }
}

export const CURRENCIES = [
  { code: 'BRL', symbol: 'R$', name: 'Real' },
  { code: 'USD', symbol: '$', name: 'Dólar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'Libra' },
]

export function getSymbol(code) {
  return (CURRENCIES.find((currency) => currency.code === code) || CURRENCIES[0]).symbol
}

export function formatMoney(value, symbol = 'R$') {
  const sign = value < 0 ? '-' : ''
  return `${sign}${symbol} ${Math.abs(Math.round(value)).toLocaleString('pt-BR')}`
}

export function formatPercent(value) {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%'
}

export function formatPayback(months) {
  return months === null ? 'Nunca' : `${months} ${months === 1 ? 'mês' : 'meses'}`
}
