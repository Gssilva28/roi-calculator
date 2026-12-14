import { formatMoney } from './calculations'

export const MIN_INVESTMENT_BRL = 1000

function isNumber(value) {
  return value !== '' && Number.isFinite(Number(value))
}

export function validate(values, symbol = 'R$', minInvestment = MIN_INVESTMENT_BRL) {
  const errors = {}

  if (!isNumber(values.investment)) {
    errors.investment = 'Digite um número.'
  } else if (Number(values.investment) < minInvestment) {
    errors.investment = `O investimento deve ser de pelo menos ${formatMoney(minInvestment, symbol)}.`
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
