import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatMoney } from '../utils/calculations'
import { chartColors } from '../utils/theme'

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function CashFlowChart({ data, lines, theme = 'dark', disabled, symbol = 'R$' }) {
  const colors = chartColors[theme]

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
      <p className="chart-hint">Quando a linha cruza a linha tracejada ({symbol} 0), o investimento foi recuperado.</p>
      <div className="chart">
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data} margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
            <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              stroke={colors.axis}
              tick={{ fill: colors.axis }}
              label={{ value: 'Mês', position: 'insideBottom', offset: -10, fill: colors.axis }}
            />
            <YAxis tickFormatter={(value) => formatMoney(value, symbol)} width={100} stroke={colors.axis} tick={{ fill: colors.axis }} />
            <Tooltip
              formatter={(value, name) => [formatMoney(value, symbol), name]}
              labelFormatter={(m) => `Mês ${m}`}
              contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.grid}`, borderRadius: 2 }}
              labelStyle={{ color: colors.tooltipText }}
            />
            {lines.length > 1 && <Legend verticalAlign="top" height={32} />}
            <ReferenceLine y={0} stroke={colors.axis} strokeDasharray="6 4" />
            {lines.map((line) => (
              <Line
                key={line.key}
                type="monotone"
                dataKey={line.key}
                name={line.name}
                stroke={line.color}
                strokeWidth={3}
                dot={false}
                isAnimationActive={!reduceMotion}
                animationDuration={700}
                animationEasing="ease-in-out"
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default CashFlowChart
