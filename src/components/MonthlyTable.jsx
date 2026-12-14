import { useState } from 'react'
import { formatMoney } from '../utils/calculations'

function MonthlyTable({ result, title = 'Distribuição mensal', color, disabled }) {
  const [visible, setVisible] = useState(true)
  const style = color ? { borderTop: `3px solid ${color}` } : undefined

  if (disabled) {
    return (
      <section className="card disabled" style={style}>
        <h2>{title}</h2>
        <p className="disabled-message">Corrija os campos destacados em vermelho para ver a tabela.</p>
      </section>
    )
  }

  return (
    <section className="card" style={style}>
      <div className="card-header">
        <h2>{title}</h2>
        <button type="button" className="toggle-button" onClick={() => setVisible(!visible)}>
          {visible ? 'Ocultar tabela' : 'Mostrar tabela'}
        </button>
      </div>

      {visible && (
        <>
          <div className="monthly-scroll">
            <table className="monthly-table">
              <thead>
                <tr>
                  <th>Mês</th>
                  <th>Receita mensal</th>
                  <th>Custos mensais</th>
                  <th>Lucro líquido</th>
                  <th>Fluxo de caixa acumulado</th>
                </tr>
              </thead>
              <tbody>
                {result.cashFlow.map((row) => (
                  <tr key={row.month} className={row.month === result.paybackMonths ? 'breakeven' : ''}>
                    <td>{row.month}</td>
                    <td>{formatMoney(row.revenue)}</td>
                    <td>{formatMoney(row.costs)}</td>
                    <td className={row.profit >= 0 ? 'positive' : 'negative'}>{formatMoney(row.profit)}</td>
                    <td className={row.cumulative >= 0 ? 'positive' : 'negative'}>{formatMoney(row.cumulative)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="table-legend">
            <span className="legend-dot"></span>
            {result.paybackMonths !== null && result.paybackMonths <= result.cashFlow.length
              ? `Mês ${result.paybackMonths}: ponto de equilíbrio (o investimento foi recuperado).`
              : 'O investimento não é recuperado dentro do período escolhido.'}
          </p>
        </>
      )}
    </section>
  )
}

export default MonthlyTable
