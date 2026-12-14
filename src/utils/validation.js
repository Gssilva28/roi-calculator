import { formatMoney } from './calculations'

const MIN_INVESTMENT = 1000

function isNumber(value) {
  return value !== '' && Number.isFinite(Number(value))
}

export function validate(values) {
  const errors = {}

  if (!isNumber(values.investment)) {
    errors.investment = 'Digite um número.'
  } else if (Number(values.investment) < MIN_INVESTMENT) {
    errors.investment = `O investimento deve ser de pelo menos ${formatMoney(MIN_INVESTMENT)}.`
  }

  if (!isNumber(values.revenue)) {
    errors.revenue = 'Digite um número.'
  } else if (Number(values.revenue) <= 0) {
    errors.revenue = 'A receita mensal deve ser maior que zero.'
  }

  if (!isNumber(values.costs)) {
    errors.costs = 'Digite um número.'
  } else if (Number(values.costs) < 0) {
    errors.costs = 'Os custos não podem ser negativos.'
  }

  return errors
}

export function getWarnings(values, errors) {
  const warnings = {}
  if (!errors.revenue && !errors.costs && Number(values.costs) > Number(values.revenue)) {
    warnings.costs = 'Atenção: os custos são maiores que a receita, então o projeto dá prejuízo.'
  }
  return warnings
}
