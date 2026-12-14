import { getWarnings, validate } from '../utils/validation'

function InputForm({ values, onChange, title = 'Dados do projeto', color, symbol = 'R$', minInvestment }) {
  const errors = validate(values, symbol, minInvestment)
  const warnings = getWarnings(values, errors)

  function handleChange(event) {
    const { name, value } = event.target
    onChange({ ...values, [name]: value === '' ? '' : Number(value) })
  }

  function renderField(name, label) {
    return (
      <label>
        {label}
        <input
          type="number"
          name={name}
          value={values[name]}
          onChange={handleChange}
          className={errors[name] ? 'invalid' : ''}
          aria-invalid={errors[name] ? 'true' : 'false'}
        />
        {errors[name] && <span className="field-error">{errors[name]}</span>}
        {!errors[name] && warnings[name] && <span className="field-warning">{warnings[name]}</span>}
      </label>
    )
  }

  return (
    <section className="card" style={color ? { borderTop: `3px solid ${color}` } : undefined}>
      <h2>{title}</h2>

      {renderField('investment', `Investimento inicial (${symbol})`)}
      {renderField('revenue', `Receita mensal esperada (${symbol})`)}
      {renderField('costs', `Custos mensais de operação (${symbol})`)}

      <label>
        Período de cálculo (meses)
        <select name="period" value={values.period} onChange={handleChange}>
          <option value={12}>12</option>
          <option value={24}>24</option>
          <option value={36}>36</option>
        </select>
      </label>
    </section>
  )
}

export default InputForm
