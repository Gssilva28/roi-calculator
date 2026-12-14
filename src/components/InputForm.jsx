function InputForm({ values, onChange }) {
  function handleChange(event) {
    const { name, value } = event.target
    onChange({ ...values, [name]: value === '' ? '' : Number(value) })
  }

  return (
    <section className="card">
      <h2>Dados do projeto</h2>

      <label>
        Investimento inicial (R$)
        <input type="number" name="investment" min="0" value={values.investment} onChange={handleChange} />
      </label>

      <label>
        Receita mensal esperada (R$)
        <input type="number" name="revenue" min="0" value={values.revenue} onChange={handleChange} />
      </label>

      <label>
        Custos mensais de operação (R$)
        <input type="number" name="costs" min="0" value={values.costs} onChange={handleChange} />
      </label>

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
