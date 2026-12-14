import { formatMoney, formatPayback, formatPercent } from './calculations'

const PAGE_WIDTH = 210
const MARGIN = 15
const TEXT = [20, 21, 43]
const MUTED = [86, 96, 128]
const GRID = [213, 219, 234]

function hexToRgb(hex) {
  let value = hex.replace('#', '')
  if (value.length === 3) value = value.replace(/./g, (c) => c + c)
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16))
}

function niceStep(range) {
  const raw = range / 4
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const fraction = raw / magnitude
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10
  return nice * magnitude
}

function todayParts() {
  const now = new Date()
  const day = String(now.getDate()).padStart(2, '0')
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return { text: `${day}/${month}/${now.getFullYear()}`, file: `${now.getFullYear()}-${month}-${day}` }
}

function drawScenarioBlock(doc, scenario, x, y, width, symbol) {
  const { name, color, values, result } = scenario
  const rgb = hexToRgb(color)

  doc.setFillColor(...rgb)
  doc.rect(x, y - 4, width - 5, 1.2, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(...TEXT)
  doc.text(name, x, y + 3)

  const lines = [
    ['Investimento inicial', formatMoney(values.investment, symbol)],
    ['Receita mensal', formatMoney(values.revenue, symbol)],
    ['Custos mensais', formatMoney(values.costs, symbol)],
    ['Período', `${values.period} meses`],
    null,
    ['ROI', formatPercent(result.roi)],
    ['Retorno do investimento', formatPayback(result.paybackMonths)],
    ['Lucro líquido total', formatMoney(result.totalNetProfit, symbol)],
  ]

  let lineY = y + 11
  doc.setFontSize(10)
  for (const line of lines) {
    if (line === null) {
      lineY += 3
      continue
    }
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...MUTED)
    doc.text(line[0], x, lineY)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...TEXT)
    doc.text(line[1], x + width - 8, lineY, { align: 'right' })
    lineY += 6
  }
  return lineY
}

function drawChart(doc, scenarios, top, height, symbol) {
  const left = MARGIN + 24
  const right = PAGE_WIDTH - MARGIN - 4
  const bottom = top + height
  const plotWidth = right - left

  const allPoints = scenarios.flatMap((s) => s.result.cashFlow.map((p) => p.cumulative))
  const maxMonths = Math.max(...scenarios.map((s) => s.result.cashFlow.length))
  const rawMin = Math.min(0, ...allPoints)
  const rawMax = Math.max(0, ...allPoints)
  const step = niceStep(rawMax - rawMin || 1)
  const min = Math.floor(rawMin / step) * step
  const max = Math.ceil(rawMax / step) * step

  const xAt = (month) => left + ((month - 1) / Math.max(maxMonths - 1, 1)) * plotWidth
  const yAt = (value) => bottom - ((value - min) / (max - min)) * height

  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.setLineWidth(0.2)

  for (let value = min; value <= max + step / 2; value += step) {
    const y = yAt(value)
    doc.setDrawColor(...GRID)
    doc.line(left, y, right, y)
    doc.setTextColor(...MUTED)
    doc.text(formatMoney(value, symbol), left - 2, y + 1, { align: 'right' })
  }

  const monthStep = maxMonths > 12 ? 6 : 1
  doc.setTextColor(...MUTED)
  for (let month = 1; month <= maxMonths; month++) {
    if (month === 1 || month % monthStep === 0) {
      doc.text(String(month), xAt(month), bottom + 5, { align: 'center' })
    }
  }
  doc.text('Mês', (left + right) / 2, bottom + 10, { align: 'center' })

  doc.setDrawColor(...MUTED)
  doc.setLineWidth(0.3)
  doc.setLineDashPattern([2, 2], 0)
  doc.line(left, yAt(0), right, yAt(0))
  doc.setLineDashPattern([], 0)

  doc.setLineWidth(0.8)
  for (const scenario of scenarios) {
    doc.setDrawColor(...hexToRgb(scenario.color))
    const points = scenario.result.cashFlow
    for (let i = 1; i < points.length; i++) {
      doc.line(xAt(points[i - 1].month), yAt(points[i - 1].cumulative), xAt(points[i].month), yAt(points[i].cumulative))
    }
  }

  if (scenarios.length > 1) {
    let legendX = left
    doc.setFontSize(9)
    for (const scenario of scenarios) {
      doc.setFillColor(...hexToRgb(scenario.color))
      doc.rect(legendX, top - 7, 6, 1.5, 'F')
      doc.setTextColor(...TEXT)
      doc.text(scenario.name, legendX + 8, top - 5.8)
      legendX += 40
    }
  }
}

export async function downloadPdf(scenarios, symbol = 'R$') {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const date = todayParts()

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(...TEXT)
  doc.text('Relatório de Análise de ROI', MARGIN, 24)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(...MUTED)
  doc.text(`Data: ${date.text}`, MARGIN, 31)

  const contentWidth = PAGE_WIDTH - MARGIN * 2
  const columnWidth = contentWidth / scenarios.length
  let blocksEnd = 0
  scenarios.forEach((scenario, index) => {
    blocksEnd = Math.max(blocksEnd, drawScenarioBlock(doc, scenario, MARGIN + index * columnWidth, 46, columnWidth, symbol))
  })

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(...TEXT)
  const chartTitleY = blocksEnd + 10
  doc.text('Fluxo de caixa acumulado', MARGIN, chartTitleY)
  drawChart(doc, scenarios, chartTitleY + 16, 90, symbol)

  doc.save(`relatorio-roi-${date.file}.pdf`)
}
