import { useEffect, useState } from 'react'
import './App.css'
import InputForm from './components/InputForm'
import Results from './components/Results'
import CashFlowChart from './components/CashFlowChart'
import MonthlyTable from './components/MonthlyTable'
import EmbedDialog from './components/EmbedDialog'
import Scenarios from './components/Scenarios'
import { CURRENCIES, calculateRoi, formatPercent, getSymbol } from './utils/calculations'
import { downloadPdf } from './utils/pdf'
import { downloadReport } from './utils/report'
import { applyTheme, getInitialTheme, saveTheme } from './utils/theme'
import { convert, convertValues, fetchRates, isStale, loadCachedRates } from './utils/rates'
import { MIN_INVESTMENT_BRL, validate } from './utils/validation'

const STORAGE_KEY = 'roi-calculator-scenarios'
const CURRENCY_KEY = 'roi-calculator-currency'
const params = new URLSearchParams(window.location.search)
const EMBED = params.get('embed') === '1'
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
  const [theme, setTheme] = useState(() => {
    const fromUrl = params.get('theme')
    return EMBED && (fromUrl === 'dark' || fromUrl === 'light') ? fromUrl : getInitialTheme()
  })
  const [showEmbed, setShowEmbed] = useState(false)
  const [currency, setCurrency] = useState(() => {
    const wanted = (EMBED && params.get('currency')) || localStorage.getItem(CURRENCY_KEY)
    return CURRENCIES.some((item) => item.code === wanted) ? wanted : 'BRL'
  })
  const symbol = getSymbol(currency)
  const [ratesInfo, setRatesInfo] = useState(loadCachedRates)
  const [ratesStatus, setRatesStatus] = useState('idle')
  const rates = ratesInfo ? ratesInfo.rates : null
  const minInvestment = Math.ceil(convert(MIN_INVESTMENT_BRL, 'BRL', currency, rates))

  function refreshRates() {
    setRatesStatus('loading')
    fetchRates()
      .then((info) => {
        setRatesInfo(info)
        setRatesStatus('ok')
      })
      .catch(() => setRatesStatus('error'))
  }

  useEffect(() => {
    if (isStale(ratesInfo)) refreshRates()
  }, [])

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios))
  }, [scenarios])

  const numbersA = toNumbers(valuesA)
  const numbersB = toNumbers(valuesB)
  const resultA = calculateRoi(numbersA)
  const resultB = calculateRoi(numbersB)
  const validA = Object.keys(validate(valuesA, symbol, minInvestment)).length === 0
  const validB = Object.keys(validate(valuesB, symbol, minInvestment)).length === 0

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

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    if (!EMBED) saveTheme(next)
  }

  function changeCurrency(code) {
    if (code === currency) return
    if (rates) {
      setValuesA(convertValues(valuesA, currency, code, rates))
      setValuesB(convertValues(valuesB, currency, code, rates))
    }
    setCurrency(code)
    if (!EMBED) localStorage.setItem(CURRENCY_KEY, code)
  }

  function exportSinglePdf() {
    downloadPdf([{ name: 'Projeto', color: COLOR_A, values: numbersA, result: resultA }], symbol)
  }

  function exportComparePdf() {
    downloadPdf([
      { name: 'Cenário A', color: COLOR_A, values: numbersA, result: resultA },
      { name: 'Cenário B', color: COLOR_B, values: numbersB, result: resultB },
    ], symbol)
  }

  function saveScenario(name, target) {
    const values = target === 'B' ? numbersB : numbersA
    setScenarios([...scenarios, { id: Date.now(), name, values, currency }])
  }

  function loadScenario(scenario, target) {
    const values = convertValues(scenario.values, scenario.currency || 'BRL', currency, rates)
    if (target === 'B') setValuesB(values)
    else setValuesA(values)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function removeScenario(id) {
    setScenarios(scenarios.filter((scenario) => scenario.id !== id))
  }

  let rateText = 'Buscando cotações...'
  if (ratesInfo || ratesStatus === 'error') {
    if (!ratesInfo) {
      rateText = 'Sem cotação disponível no momento: a troca de moeda só muda o símbolo, sem converter os valores.'
    } else {
      const day = ratesInfo.date.split('-').reverse().join('/')
      const stale = ratesStatus === 'error' ? ' (não consegui atualizar agora; usando a última salva)' : ''
      const rate = rates[currency]
      rateText =
        currency === 'BRL' || !rate
          ? `Cotações do dia ${day}.${stale}`
          : `Cotação do dia ${day}: 1 R$ = ${symbol} ${rate.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}.${stale}`
    }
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
    <div className={EMBED ? 'app embed' : 'app'}>
      <header>
        <h1>Calculadora de ROI</h1>
        <p>Veja como o seu projeto se paga ao longo do tempo.</p>
        <div className="header-actions">
          <button type="button" onClick={() => setComparing(!comparing)}>
            {comparing ? 'Voltar a um cenário' : 'Adicionar cenário'}
          </button>
          <button type="button" className="toggle-button" onClick={toggleTheme}>
            {theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          </button>
          <div className="currency-switch" role="group" aria-label="Moeda">
            {CURRENCIES.map((item) => (
              <button
                key={item.code}
                type="button"
                aria-pressed={item.code === currency}
                title={item.name}
                onClick={() => changeCurrency(item.code)}
              >
                {item.symbol}
              </button>
            ))}
          </div>
          {!EMBED && (
            <button type="button" className="toggle-button" onClick={() => setShowEmbed(true)}>
              Embed
            </button>
          )}
        </div>
        <p className="rate-info" role="status">{rateText}</p>
      </header>

      {comparing ? (
        <main className="compare">
          <div className="compare-row">
            <InputForm values={valuesA} onChange={setValuesA} title="Cenário A" color={COLOR_A} symbol={symbol} minInvestment={minInvestment} />
            <InputForm values={valuesB} onChange={setValuesB} title="Cenário B" color={COLOR_B} symbol={symbol} minInvestment={minInvestment} />
          </div>
          <div className="compare-row">
            <Results result={resultA} period={numbersA.period} title="Resultados — Cenário A" color={COLOR_A} disabled={!validA} symbol={symbol} />
            <Results result={resultB} period={numbersB.period} title="Resultados — Cenário B" color={COLOR_B} disabled={!validB} symbol={symbol} />
          </div>
          {winner && (
            <p className="winner" style={{ borderLeftColor: winner.color }}>
              <strong>{winner.name}</strong> tem o maior ROI, com {formatPercent(winner.difference)} a mais.
            </p>
          )}
          <CashFlowChart data={chartData} lines={chartLines} theme={theme} disabled={!validA || !validB} symbol={symbol} />
          <div className="compare-row">
            <MonthlyTable result={resultA} title="Distribuição mensal — Cenário A" color={COLOR_A} disabled={!validA} symbol={symbol} />
            <MonthlyTable result={resultB} title="Distribuição mensal — Cenário B" color={COLOR_B} disabled={!validB} symbol={symbol} />
          </div>
          <div className="download-row">
            <button type="button" className="download-button" disabled={!validA}
              onClick={() => downloadReport(numbersA, resultA, 'Cenário A', symbol)}>
              Baixar cenário A
            </button>
            <button type="button" className="download-button" disabled={!validB}
              onClick={() => downloadReport(numbersB, resultB, 'Cenário B', symbol)}>
              Baixar cenário B
            </button>
            <button type="button" disabled={!validA || !validB} onClick={exportComparePdf}>
              Exportar PDF
            </button>
          </div>
        </main>
      ) : (
        <main className="layout">
          <InputForm values={valuesA} onChange={setValuesA} symbol={symbol} minInvestment={minInvestment} />
          <div className="right-column">
            <Results result={resultA} period={numbersA.period} disabled={!validA} symbol={symbol} />
            <CashFlowChart data={chartData} lines={chartLines} theme={theme} disabled={!validA} symbol={symbol} />
            <MonthlyTable result={resultA} disabled={!validA} symbol={symbol} />
            <div className="download-row">
              <button type="button" className="download-button" disabled={!validA}
                onClick={() => downloadReport(numbersA, resultA, '', symbol)}>
                Baixar resultados (planilha)
              </button>
              <button type="button" disabled={!validA} onClick={exportSinglePdf}>
                Exportar PDF
              </button>
            </div>
          </div>
        </main>
      )}

      {!EMBED && (
        <Scenarios
          scenarios={scenarios}
          comparing={comparing}
          canSaveA={validA}
          canSaveB={validB}
          symbol={symbol}
          currency={currency}
          rates={rates}
          onSave={saveScenario}
          onLoad={loadScenario}
          onRemove={removeScenario}
        />
      )}
      {showEmbed && <EmbedDialog theme={theme} currency={currency} onClose={() => setShowEmbed(false)} />}
    </div>
  )
}

export default App
