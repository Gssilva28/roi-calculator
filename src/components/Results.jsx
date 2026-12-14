import { formatMoney, formatPayback, formatPercent } from '../utils/calculations'

function Results({ result, period, title = 'Resultados', color, disabled, symbol }) {
  const { roi, paybackMonths, totalNetProfit } = result

  if (disabled) {
    return (
      <section className="card disabled" style={color ? { borderTop: `3px solid ${color}` } : undefined}>
        <h2>{title}</h2>
        <p className="disabled-message">Corrija os campos destacados em vermelho para ver os resultados.</p>
      </section>
    )
  }

  return (
    <section className="card" style={color ? { borderTop: `3px solid ${color}` } : undefined}>
      <h2>{title}</h2>
      <div className="metrics">
        <div className="metric">
          <span className="metric-label">ROI</span>
          <span className={`metric-value ${roi >= 0 ? 'positive' : 'negative'}`}>{formatPercent(roi)}</span>
          <span className="metric-hint">Quanto o projeto rende sobre o valor investido</span>
        </div>
        <div className="metric">
          <span className="metric-label">Retorno do investimento</span>
          <span className="metric-value">{formatPayback(paybackMonths)}</span>
          <span className="metric-hint">Tempo até recuperar o dinheiro investido</span>
        </div>
        <div className="metric">
          <span className="metric-label">Lucro líquido total</span>
          <span className={`metric-value ${totalNetProfit >= 0 ? 'positive' : 'negative'}`}>{formatMoney(totalNetProfit, symbol)}</span>
          <span className="metric-hint">Ganho final em {period} meses, já descontado o investimento</span>
        </div>
      </div>
    </section>
  )
}

export default Results
