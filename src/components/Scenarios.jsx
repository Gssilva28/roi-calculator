import { useState } from 'react'
import { calculateRoi, formatMoney, formatPayback, formatPercent } from '../utils/calculations'
import { convert } from '../utils/rates'

function Scenarios({ scenarios, comparing, canSaveA, canSaveB, symbol, currency, rates, onSave, onLoad, onRemove }) {
  const [name, setName] = useState('')

  function save(target) {
    onSave(name.trim() || `Cenário ${scenarios.length + 1}`, target)
    setName('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!comparing && canSaveA) save('A')
  }

  return (
    <section className="card">
      <h2>Cenários guardados</h2>

      <form className="save-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nome do cenário (ex.: Loja nova)"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        {comparing ? (
          <>
            <button type="button" disabled={!canSaveA} onClick={() => save('A')}>
              Guardar cenário A
            </button>
            <button type="button" disabled={!canSaveB} onClick={() => save('B')}>
              Guardar cenário B
            </button>
          </>
        ) : (
          <button type="submit" disabled={!canSaveA} title={canSaveA ? undefined : 'Corrija os campos do formulário primeiro'}>
            Guardar cenário
          </button>
        )}
      </form>

      {scenarios.length === 0 ? (
        <p className="empty">
          Nenhum cenário guardado ainda. Guarde o cenário atual para carregá-lo depois, mesmo se fechar a página.
        </p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Cenário</th>
                <th>Investimento</th>
                <th>Receita mensal</th>
                <th>Custos mensais</th>
                <th>Período</th>
                <th>ROI</th>
                <th>Retorno</th>
                <th>Lucro líquido</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {scenarios.map((scenario) => {
                const result = calculateRoi(scenario.values)
                const money = (value) => formatMoney(convert(value, scenario.currency || 'BRL', currency, rates), symbol)
                return (
                  <tr key={scenario.id}>
                    <td>{scenario.name}</td>
                    <td>{money(scenario.values.investment)}</td>
                    <td>{money(scenario.values.revenue)}</td>
                    <td>{money(scenario.values.costs)}</td>
                    <td>{scenario.values.period} meses</td>
                    <td className={result.roi >= 0 ? 'positive' : 'negative'}>{formatPercent(result.roi)}</td>
                    <td>{formatPayback(result.paybackMonths)}</td>
                    <td className={result.totalNetProfit >= 0 ? 'positive' : 'negative'}>
                      {money(result.totalNetProfit)}
                    </td>
                    <td className="row-actions">
                      {comparing ? (
                        <>
                          <button type="button" className="link-button" onClick={() => onLoad(scenario, 'A')}>
                            Carregar no A
                          </button>
                          <button type="button" className="link-button" onClick={() => onLoad(scenario, 'B')}>
                            Carregar no B
                          </button>
                        </>
                      ) : (
                        <button type="button" className="link-button" onClick={() => onLoad(scenario, 'A')}>
                          Carregar
                        </button>
                      )}
                      <button type="button" className="link-button" onClick={() => onRemove(scenario.id)}>
                        Remover
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default Scenarios
