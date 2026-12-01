// Contas da aba Gastos/Investimento. Sem dependência de tela, para dar para testar sozinho.
import { monthEnd, monthStart } from './sales'

export const ENTRY_KINDS = {
  expense: { label: 'Gasto', plural: 'Gastos' },
  investment: { label: 'Investimento', plural: 'Investimentos' },
}

// Sugestões para o campo "categoria" (dá para digitar qualquer outra).
export const EXPENSE_CATEGORIES = [
  'Alimentação',
  'Casa',
  'Transporte',
  'Lazer',
  'Saúde',
  'Compras pessoais',
  'Viagem',
  'Contas e assinaturas',
  'Outros',
]
export const INVESTMENT_CATEGORIES = [
  'Renda fixa',
  'Ações e FIIs',
  'Cripto',
  'Reserva de emergência',
  'Cartas e colecionáveis',
  'Negócio',
  'Outros',
]

const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100

// Primeiro dia do mês, `delta` meses depois (ou antes se for negativo): ("2026-11-23", 1) -> "2026-12-01".
export function shiftMonth(iso, delta) {
  const year = Number(iso.slice(0, 4))
  const month = Number(iso.slice(5, 7)) - 1 + delta
  return new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10)
}

// Lançamentos do mês inteiro de `iso` (do dia 1º ao último dia).
export function entriesInMonth(entries, iso) {
  const from = monthStart(iso)
  const to = monthEnd(iso)
  return entries.filter((e) => e.entry_date >= from && e.entry_date <= to)
}

export function entryTotals(entries) {
  let expense = 0
  let investment = 0
  let expenseCount = 0
  let investmentCount = 0
  for (const entry of entries) {
    if (entry.kind === 'expense') {
      expense += Number(entry.amount)
      expenseCount++
    } else {
      investment += Number(entry.amount)
      investmentCount++
    }
  }
  return { expense: round2(expense), investment: round2(investment), expenseCount, investmentCount }
}

// O que sobrou do lucro das vendas depois de gastar e investir. É uma estimativa: o lucro das
// vendas é faturamento menos o custo dos produtos.
export const leftover = (profit, totals) => round2(Number(profit) - totals.expense - totals.investment)

// Quanto do lucro foi para uma coisa (0 a 100), ou null se não houve lucro para comparar.
export const shareOfProfit = (amount, profit) => (Number(profit) > 0 ? Math.round((Number(amount) / Number(profit)) * 100) : null)

// Agrupa por dia, do mais recente para o mais antigo, com o quanto saiu do bolso em cada dia.
export function groupEntriesByDay(entries) {
  const groups = new Map()
  for (const entry of entries) {
    if (!groups.has(entry.entry_date)) groups.set(entry.entry_date, [])
    groups.get(entry.entry_date).push(entry)
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([date, items]) => ({
      date,
      entries: items,
      total: round2(items.reduce((sum, e) => sum + Number(e.amount), 0)),
    }))
}

// Para onde foi o dinheiro: no gasto vale a categoria; no investimento, onde investiu (ou a categoria).
export function entryLabel(entry) {
  const name = entry.kind === 'investment' ? entry.destination?.trim() || entry.category?.trim() : entry.category?.trim()
  return name || 'Sem categoria'
}

// Soma por nome, do maior para o menor, com a fatia de cada um (0 a 1) dentro do total.
export function breakdown(entries, kind) {
  const sums = new Map()
  for (const entry of entries) {
    if (entry.kind !== kind) continue
    const name = entryLabel(entry)
    sums.set(name, (sums.get(name) ?? 0) + Number(entry.amount))
  }
  const total = [...sums.values()].reduce((sum, v) => sum + v, 0)
  return [...sums.entries()]
    .sort(([, a], [, b]) => b - a)
    .map(([name, amount]) => ({ name, amount: round2(amount), share: total > 0 ? amount / total : 0 }))
}
