import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatMoney } from '../utils/calculations'

function CashFlowChart({ data, lines, disabled }) {
  if (disabled) {
    return (
      <section className="card disabled">
        <h2>Fluxo de caixa acumulado</h2>
        <p className="disabled-message">Corrija os campos destacados em vermelho para ver o gráfico.</p>
      </section>
    )
  }

  return (
    <section className="card">
      <h2>Fluxo de caixa acumulado</h2>
      <p className="chart-hint">Quando a linha cruza a linha tracejada (R$ 0), o investimento foi recuperado.</p>
      <div className="chart">
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data} margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
            <CartesianGrid stroke="#2e2e50" strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              stroke="#9ba3c0"
              tick={{ fill: '#9ba3c0' }}
              label={{ value: 'Mês', position: 'insideBottom', offset: -10, fill: '#9ba3c0' }}
            />
            <YAxis tickFormatter={formatMoney} width={100} stroke="#9ba3c0" tick={{ fill: '#9ba3c0' }} />
            <Tooltip
              formatter={(value, name) => [formatMoney(value), name]}
              labelFormatter={(m) => `Mês ${m}`}
              contentStyle={{ background: '#0d0d1a', border: '1px solid #2e2e50', borderRadius: 2 }}
              labelStyle={{ color: '#f4f6fb' }}
            />
            {lines.length > 1 && <Legend verticalAlign="top" height={32} />}
            <ReferenceLine y={0} stroke="#9ba3c0" strokeDasharray="6 4" />
            {lines.map((line) => (
              <Line
                key={line.key}
                type="monotone"
                dataKey={line.key}
                name={line.name}
                stroke={line.color}
                strokeWidth={3}
                dot={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default CashFlowChart
