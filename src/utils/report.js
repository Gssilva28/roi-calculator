import { formatPayback } from './calculations'

function number(value) {
  return String(Math.round(value * 100) / 100).replace('.', ',')
}

export function downloadReport(values, result, label = '', symbol = 'R$') {
  const rows = [
    ['Calculadora de ROI' + (label ? ` - ${label}` : '')],
    [],
    [`Investimento inicial (${symbol})`, number(values.investment)],
    [`Receita mensal (${symbol})`, number(values.revenue)],
    [`Custos mensais (${symbol})`, number(values.costs)],
    ['Período (meses)', values.period],
    [],
    ['ROI (%)', number(result.roi)],
    ['Retorno do investimento', formatPayback(result.paybackMonths)],
    [`Lucro líquido total (${symbol})`, number(result.totalNetProfit)],
    [],
    ['Mês', `Fluxo de caixa acumulado (${symbol})`],
    ...result.cashFlow.map((row) => [row.month, number(row.cumulative)]),
  ]

  const text = rows.map((row) => row.join(';')).join('\r\n')
  const blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = label ? `calculadora-roi-${label.toLowerCase().replace(/\s+/g, '-')}.csv` : 'calculadora-roi.csv'
  link.click()
  URL.revokeObjectURL(url)
}
