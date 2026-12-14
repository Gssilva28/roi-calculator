import { useState } from 'react'
import { calculateRoi, formatMoney, formatPayback, formatPercent } from '../utils/calculations'

function Scenarios({ scenarios, onSave, onRemove, canSave }) {
  const [name, setName] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!canSave) return
    onSave(name.trim() || `Projeto ${scenarios.length + 1}`)
    setName('')
  }

  return (
    <section className="card">
      <h2>Comparar projetos</h2>

      <form className="save-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nome do projeto (ex.: Loja nova)"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit" disabled={!canSave} title={canSave ? undefined : 'Corrija os campos do formulário primeiro'}>
          Guardar este projeto
        </button>
      </form>

      {scenarios.length === 0 ? (
        <p className="empty">Nenhum projeto guardado ainda. Guarde o projeto atual e depois mude os valores para comparar.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Projeto</th>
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
                return (
                  <tr key={scenario.id}>
                    <td>{scenario.name}</td>
                    <td>{formatMoney(scenario.values.investment)}</td>
                    <td>{formatMoney(scenario.values.revenue)}</td>
                    <td>{formatMoney(scenario.values.costs)}</td>
                    <td>{scenario.values.period} meses</td>
                    <td className={result.roi >= 0 ? 'positive' : 'negative'}>{formatPercent(result.roi)}</td>
                    <td>{formatPayback(result.paybackMonths)}</td>
                    <td className={result.totalNetProfit >= 0 ? 'positive' : 'negative'}>{formatMoney(result.totalNetProfit)}</td>
                    <td>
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
