import { formatPayback } from './calculations'

function number(value) {
  return String(Math.round(value * 100) / 100).replace('.', ',')
}

export function downloadReport(values, result, label = '') {
  const rows = [
    ['Calculadora de ROI' + (label ? ` - ${label}` : '')],
    [],
    ['Investimento inicial (R$)', number(values.investment)],
    ['Receita mensal (R$)', number(values.revenue)],
    ['Custos mensais (R$)', number(values.costs)],
    ['Período (meses)', values.period],
    [],
    ['ROI (%)', number(result.roi)],
    ['Retorno do investimento', formatPayback(result.paybackMonths)],
    ['Lucro líquido total (R$)', number(result.totalNetProfit)],
    [],
    ['Mês', 'Fluxo de caixa acumulado (R$)'],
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
