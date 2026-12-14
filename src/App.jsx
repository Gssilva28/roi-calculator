import { useEffect, useState } from 'react'
import './App.css'
import InputForm from './components/InputForm'
import Results from './components/Results'
import CashFlowChart from './components/CashFlowChart'
import Scenarios from './components/Scenarios'
import { calculateRoi } from './utils/calculations'
import { downloadReport } from './utils/report'

const STORAGE_KEY = 'roi-calculator-scenarios'

function loadScenarios() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  } catch {
    return []
  }
}

function App() {
  const [values, setValues] = useState({
    investment: 100000,
    revenue: 15000,
    costs: 5000,
    period: 12,
  })
  const [scenarios, setScenarios] = useState(loadScenarios)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios))
  }, [scenarios])

  const numericValues = {
    investment: Number(values.investment) || 0,
    revenue: Number(values.revenue) || 0,
    costs: Number(values.costs) || 0,
    period: Number(values.period),
  }
  const result = calculateRoi(numericValues)

  function saveScenario(name) {
    setScenarios([...scenarios, { id: Date.now(), name, values: numericValues }])
  }

  function removeScenario(id) {
    setScenarios(scenarios.filter((scenario) => scenario.id !== id))
  }

  return (
    <div className="app">
      <header>
        <h1>Calculadora de ROI</h1>
        <p>Veja como o seu projeto se paga ao longo do tempo.</p>
      </header>

      <main className="layout">
        <InputForm values={values} onChange={setValues} />
        <div className="right-column">
          <Results result={result} period={numericValues.period} />
          <CashFlowChart data={result.cashFlow} />
          <button type="button" className="download-button" onClick={() => downloadReport(numericValues, result)}>
            Baixar resultados (planilha)
          </button>
        </div>
      </main>

      <Scenarios scenarios={scenarios} onSave={saveScenario} onRemove={removeScenario} />
    </div>
  )
}

export default App
