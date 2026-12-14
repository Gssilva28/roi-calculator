import { useEffect, useState } from 'react'
import './App.css'
import InputForm from './components/InputForm'
import Results from './components/Results'
import CashFlowChart from './components/CashFlowChart'
import MonthlyTable from './components/MonthlyTable'
import Scenarios from './components/Scenarios'
import { calculateRoi, formatPercent } from './utils/calculations'
import { downloadReport } from './utils/report'
import { validate } from './utils/validation'

const STORAGE_KEY = 'roi-calculator-scenarios'
const COLOR_A = '#39f'
const COLOR_B = '#f59e0b'

function loadScenarios() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  } catch {
    return []
  }
}

function toNumbers(values) {
  return {
    investment: Number(values.investment) || 0,
    revenue: Number(values.revenue) || 0,
    costs: Number(values.costs) || 0,
    period: Number(values.period),
  }
}

function App() {
  const [valuesA, setValuesA] = useState({
    investment: 100000,
    revenue: 15000,
    costs: 5000,
    period: 12,
  })
  const [valuesB, setValuesB] = useState({
    investment: 150000,
    revenue: 20000,
    costs: 7000,
    period: 24,
  })
  const [comparing, setComparing] = useState(false)
  const [scenarios, setScenarios] = useState(loadScenarios)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios))
  }, [scenarios])

  const numbersA = toNumbers(valuesA)
  const numbersB = toNumbers(valuesB)
  const resultA = calculateRoi(numbersA)
  const resultB = calculateRoi(numbersB)
  const validA = Object.keys(validate(valuesA)).length === 0
  const validB = Object.keys(validate(valuesB)).length === 0

  const chartMonths = Math.max(numbersA.period, comparing ? numbersB.period : 0)
  const chartData = []
  for (let month = 1; month <= chartMonths; month++) {
    chartData.push({
      month,
      a: resultA.cashFlow[month - 1]?.cumulative,
      b: comparing ? resultB.cashFlow[month - 1]?.cumulative : undefined,
    })
  }
  const chartLines = comparing
    ? [
        { key: 'a', name: 'Cenário A', color: COLOR_A },
        { key: 'b', name: 'Cenário B', color: COLOR_B },
      ]
    : [{ key: 'a', name: 'Fluxo de caixa', color: COLOR_A }]

  function saveScenario(name) {
    setScenarios([...scenarios, { id: Date.now(), name, values: numbersA }])
  }

  function removeScenario(id) {
    setScenarios(scenarios.filter((scenario) => scenario.id !== id))
  }

  let winner = null
  if (comparing && validA && validB && resultA.roi !== resultB.roi) {
    const aWins = resultA.roi > resultB.roi
    winner = {
      name: aWins ? 'Cenário A' : 'Cenário B',
      color: aWins ? COLOR_A : COLOR_B,
      difference: Math.abs(resultA.roi - resultB.roi),
    }
  }

  return (
    <div className="app">
      <header>
        <h1>Calculadora de ROI</h1>
        <p>Veja como o seu projeto se paga ao longo do tempo.</p>
        <button type="button" className="compare-button" onClick={() => setComparing(!comparing)}>
          {comparing ? 'Voltar a um cenário' : 'Adicionar cenário'}
        </button>
      </header>

      {comparing ? (
        <main className="compare">
          <div className="compare-row">
            <InputForm values={valuesA} onChange={setValuesA} title="Cenário A" color={COLOR_A} />
            <InputForm values={valuesB} onChange={setValuesB} title="Cenário B" color={COLOR_B} />
          </div>
          <div className="compare-row">
            <Results result={resultA} period={numbersA.period} title="Resultados — Cenário A" color={COLOR_A} disabled={!validA} />
            <Results result={resultB} period={numbersB.period} title="Resultados — Cenário B" color={COLOR_B} disabled={!validB} />
          </div>
          {winner && (
            <p className="winner" style={{ borderLeftColor: winner.color }}>
              <strong>{winner.name}</strong> tem o maior ROI, com {formatPercent(winner.difference)} a mais.
            </p>
          )}
          <CashFlowChart data={chartData} lines={chartLines} disabled={!validA || !validB} />
          <div className="compare-row">
            <MonthlyTable result={resultA} title="Distribuição mensal — Cenário A" color={COLOR_A} disabled={!validA} />
            <MonthlyTable result={resultB} title="Distribuição mensal — Cenário B" color={COLOR_B} disabled={!validB} />
          </div>
          <div className="download-row">
            <button type="button" className="download-button" disabled={!validA}
              onClick={() => downloadReport(numbersA, resultA, 'Cenário A')}>
              Baixar cenário A
            </button>
            <button type="button" className="download-button" disabled={!validB}
              onClick={() => downloadReport(numbersB, resultB, 'Cenário B')}>
              Baixar cenário B
            </button>
          </div>
        </main>
      ) : (
        <main className="layout">
          <InputForm values={valuesA} onChange={setValuesA} />
          <div className="right-column">
            <Results result={resultA} period={numbersA.period} disabled={!validA} />
            <CashFlowChart data={chartData} lines={chartLines} disabled={!validA} />
            <MonthlyTable result={resultA} disabled={!validA} />
            <button type="button" className="download-button" disabled={!validA}
              onClick={() => downloadReport(numbersA, resultA)}>
              Baixar resultados (planilha)
            </button>
          </div>
        </main>
      )}

      <Scenarios scenarios={scenarios} onSave={saveScenario} onRemove={removeScenario} canSave={validA} />
    </div>
  )
}

export default App
