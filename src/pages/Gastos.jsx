import { useMemo, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Pencil,
  PiggyBank,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import { useEntries } from '../hooks/useEntries'
import { useSales } from '../hooks/useSales'
import { downloadCSV } from '../lib/csv'
import { formatBRL } from '../lib/format'
import {
  ENTRY_KINDS,
  breakdown,
  entriesInMonth,
  entryLabel,
  entryTotals,
  groupEntriesByDay,
  leftover,
  shareOfProfit,
  shiftMonth,
} from '../lib/gastos'
import { normalize } from '../lib/normalize'
import { dayLabel, monthEnd, monthLabel, monthStart, rangeTotals, todayISO } from '../lib/sales'
import EntryModal from '../components/EntryModal'
import PageHeader from '../components/PageHeader'

const KIND_ICONS = { expense: ShoppingBag, investment: PiggyBank }
const FILTERS = [
  { key: 'all', label: 'Tudo' },
  { key: 'expense', label: 'Gastos' },
  { key: 'investment', label: 'Investimentos' },
]

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

// "25%" do lucro, ou "menos de 1%" quando é pouco; null se não houve lucro para comparar.
function shareText(amount, profit) {
  const pct = shareOfProfit(amount, profit)
  if (pct === null || Number(amount) <= 0) return null
  return pct < 1 ? 'menos de 1%' : `${pct}%`
}

// Barras de "para onde foi o dinheiro": uma linha por categoria, com a fatia de cada uma.
function Breakdown({ title, items, barClass, valueClass }) {
  return (
    <div className="rounded-2xl border border-navy-700 bg-navy-900 p-5">
      <h2 className="font-semibold text-gray-100">{title}</h2>
      {items.length === 0 ? (
        <p className="py-4 text-sm text-gray-500">Nada lançado neste mês.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {items.map((item) => (
            <li key={item.name}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate text-gray-300">{item.name}</span>
                <span className={`flex-shrink-0 font-semibold ${valueClass}`}>
                  {formatBRL(item.amount)} <span className="font-normal text-gray-500">· {Math.round(item.share * 100)}%</span>
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-navy-800">
                <div className={`h-full rounded-full ${barClass}`} style={{ width: `${Math.max(item.share * 100, 2)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function Gastos() {
  const { entries, loading, error, missingSetup, addEntry, updateEntry, deleteEntry } = useEntries()
  const { sales, loading: salesLoading, missingSetup: salesMissing } = useSales()
  const today = todayISO()
  const [month, setMonth] = useState(() => monthStart(todayISO()))
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [registerKind, setRegisterKind] = useState(null)
  const [editing, setEditing] = useState(null) // lançamento aberto para edição
  const [actionError, setActionError] = useState('')

  const isCurrentMonth = month === monthStart(today)
  const monthEntries = useMemo(() => entriesInMonth(entries, month), [entries, month])
  const totals = useMemo(() => entryTotals(monthEntries), [monthEntries])
  // O lucro vem da aba Vendas: faturamento do mês menos o custo dos produtos.
  const profit = useMemo(() => rangeTotals(sales, monthStart(month), monthEnd(month)).profit, [sales, month])
  const profitKnown = !salesLoading && !salesMissing
  const left = leftover(profit, totals)

  const expenseBreakdown = useMemo(() => breakdown(monthEntries, 'expense'), [monthEntries])
  const investmentBreakdown = useMemo(() => breakdown(monthEntries, 'investment'), [monthEntries])

  const filtered = useMemo(() => {
    const term = normalize(search)
    return monthEntries.filter((e) => {
      if (filter !== 'all' && e.kind !== filter) return false
      if (!term) return true
      return normalize(
        `${e.description} ${e.category ?? ''} ${e.destination ?? ''} ${e.notes ?? ''} ${String(e.amount).replace('.', ',')}`
      ).includes(term)
    })
  }, [monthEntries, filter, search])
  const groups = useMemo(() => groupEntriesByDay(filtered), [filtered])

  // Nomes que você já usou, para sugerir de novo no formulário.
  const categoryOptions = useMemo(
    () => entries.filter((e) => e.category).map((e) => ({ kind: e.kind, name: e.category })),
    [entries]
  )
  const destinationOptions = useMemo(
    () => [...new Set(entries.map((e) => e.destination).filter(Boolean))],
    [entries]
  )

  async function handleDelete(entry) {
    const what = ENTRY_KINDS[entry.kind].label.toLowerCase()
    if (!confirm(`Excluir este ${what}?\n${entry.description} · ${formatBRL(entry.amount)}\n\nNão dá para desfazer.`)) return
    setActionError('')
    try {
      await deleteEntry(entry.id)
    } catch (err) {
      setActionError(err.message)
    }
  }

  function handleExportCSV() {
    const headers = ['Data', 'Tipo', 'Descrição', 'Categoria', 'Onde investiu', 'Valor', 'Observação']
    const rows = filtered.map((e) => [
      e.entry_date.split('-').reverse().join('/'),
      ENTRY_KINDS[e.kind].label,
      e.description,
      e.category || '',
      e.destination || '',
      e.amount,
      e.notes || '',
    ])
    downloadCSV(`gastos-investimentos-${month.slice(0, 7)}.csv`, headers, rows)
  }

  if (loading) return <p className="text-gray-400">Carregando lançamentos...</p>
  if (error) return <p className="text-red-400">Erro ao carregar dados: {error}</p>

  const buttonClass =
    'flex items-center gap-2 rounded-lg border border-navy-600 bg-navy-900/60 px-4 py-2 text-sm font-semibold text-gray-100 hover:bg-navy-700'

  return (
    <div className="space-y-4">
      <PageHeader
        pokemon="jigglypuff"
        title="Gastos/Investimento"
        subtitle="O que você gastou e investiu com o lucro que recebe da Yellow Duck."
        actions={
          !missingSetup && (
            <>
              <button
                onClick={() => setRegisterKind('expense')}
                className="flex items-center gap-2 rounded-lg bg-red-400 px-4 py-2 text-sm font-semibold text-navy-950 hover:bg-red-300"
              >
                <ShoppingBag size={16} />
                Novo gasto
              </button>
              <button
                onClick={() => setRegisterKind('investment')}
                className="flex items-center gap-2 rounded-lg bg-gold-500 px-4 py-2 text-sm font-semibold text-navy-950 hover:bg-gold-400"
              >
                <PiggyBank size={16} />
                Novo investimento
              </button>
              <button onClick={handleExportCSV} className={buttonClass}>
                <Download size={16} />
                Exportar CSV
              </button>
            </>
          )
        }
      />

      {missingSetup && (
        <div className="flex gap-3 rounded-2xl border border-gold-600/50 bg-gold-500/10 p-4 text-sm text-gold-400">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Falta uma etapa no banco</p>
            <p className="mt-1 text-gray-300">
              Rode o arquivo <code className="text-gold-400">supabase/gastos.sql</code> no SQL Editor do Supabase (uma
              vez só) e recarregue esta página. Ele cria o registro dos seus gastos e investimentos.
            </p>
          </div>
        </div>
      )}

      {!missingSetup && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-xl bg-navy-900 p-1">
              <button
                onClick={() => setMonth(shiftMonth(month, -1))}
                title="Mês anterior"
                className="rounded-lg p-2 text-gray-300 hover:bg-navy-700"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="min-w-40 px-2 text-center text-sm font-semibold text-gray-100">
                {monthLabel(month).replace(/^./, (c) => c.toUpperCase())}
              </span>
              <button
                onClick={() => setMonth(shiftMonth(month, 1))}
                title="Próximo mês"
                className="rounded-lg p-2 text-gray-300 hover:bg-navy-700"
              >
                <ChevronRight size={18} />
              </button>
            </div>
            {!isCurrentMonth && (
              <button
                onClick={() => setMonth(monthStart(today))}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-gold-500 hover:bg-navy-800"
              >
                Voltar para este mês
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-navy-700 bg-navy-900 p-5">
              <p className="text-sm text-gray-400">Lucro das vendas</p>
              <p className="mt-1 text-2xl font-bold text-green-400">{profitKnown ? formatBRL(profit) : '—'}</p>
              <p className="mt-2 text-sm text-gray-400">
                {salesMissing ? 'Falta rodar o vendas.sql.' : 'o mesmo da aba Vendas, no mês'}
              </p>
            </div>

            <div className="rounded-2xl border border-navy-700 bg-navy-900 p-5">
              <p className="text-sm text-gray-400">Gastei</p>
              <p className="mt-1 text-2xl font-bold text-red-400">{formatBRL(totals.expense)}</p>
              <p className="mt-2 text-sm text-gray-400">
                {plural(totals.expenseCount, 'gasto', 'gastos')}
                {profitKnown && shareText(totals.expense, profit) && (
                  <> · <b className="text-gray-200">{shareText(totals.expense, profit)}</b> do lucro</>
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-navy-700 bg-navy-900 p-5">
              <p className="text-sm text-gray-400">Investi</p>
              <p className="mt-1 text-2xl font-bold text-gold-500">{formatBRL(totals.investment)}</p>
              <p className="mt-2 text-sm text-gray-400">
                {plural(totals.investmentCount, 'investimento', 'investimentos')}
                {profitKnown && shareText(totals.investment, profit) && (
                  <> · <b className="text-gray-200">{shareText(totals.investment, profit)}</b> do lucro</>
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-navy-700 bg-navy-900 p-5">
              <p className="flex items-center justify-between text-sm text-gray-400">
                Sobrou
                <span className="rounded-md bg-gold-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-gold-500">
                  estimativa
                </span>
              </p>
              <p className={`mt-1 text-2xl font-bold ${profitKnown && left < 0 ? 'text-red-400' : 'text-green-400'}`}>
                {profitKnown ? formatBRL(left) : '—'}
              </p>
              <p className="mt-2 text-sm text-gray-400">lucro − gastei − investi</p>
            </div>
          </div>

          <p className="text-xs text-gray-500">
            O lucro é o faturamento menos o custo dos produtos. Ele não desconta frete, embalagem nem taxas, e as vendas
            da Liga Pokémon só caem 30 dias depois. Por isso o "Sobrou" é uma estimativa, não o saldo exato.
          </p>

          {(expenseBreakdown.length > 0 || investmentBreakdown.length > 0) && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Breakdown title="Para onde foram os gastos" items={expenseBreakdown} barClass="bg-red-400" valueClass="text-red-400" />
              <Breakdown title="Onde você investiu" items={investmentBreakdown} barClass="bg-gold-500" valueClass="text-gold-500" />
            </div>
          )}

          <div className="rounded-2xl border border-navy-700 bg-navy-900 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-1 rounded-xl bg-navy-800 p-1">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold sm:text-sm ${
                      filter === f.key ? 'bg-gold-500 text-navy-950' : 'text-gray-300 hover:bg-navy-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-72">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="descrição, categoria ou valor"
                  className="w-full rounded-lg border border-navy-600 bg-navy-800 py-2 pl-9 pr-3 text-sm text-gray-100 outline-none focus:border-gold-500"
                />
              </div>
            </div>

            {actionError && <p className="mt-3 text-sm text-red-400">{actionError}</p>}

            {groups.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-500">
                <p>{search || filter !== 'all' ? 'Nenhum lançamento encontrado.' : 'Nada lançado neste mês ainda.'}</p>
                {!search && filter === 'all' && (
                  <button
                    onClick={() => setRegisterKind('expense')}
                    className="mt-3 inline-flex items-center gap-2 rounded-lg border border-navy-600 px-4 py-2 font-semibold text-gray-100 hover:border-gold-500"
                  >
                    <Plus size={16} />
                    Fazer o primeiro lançamento
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-5">
                {groups.map((group) => (
                  <div key={group.date}>
                    <div className="flex items-baseline justify-between border-b border-navy-700 pb-1 text-sm">
                      <span className="font-semibold text-gray-300">{dayLabel(group.date, today)}</span>
                      <span className="font-semibold text-gray-300">{formatBRL(group.total)}</span>
                    </div>
                    <ul className="divide-y divide-navy-700">
                      {group.entries.map((entry) => {
                        const Icon = KIND_ICONS[entry.kind]
                        const isInvestment = entry.kind === 'investment'
                        const details = [entry.category, isInvestment ? entry.destination : null, entry.notes].filter(Boolean)
                        return (
                          <li key={entry.id} className="flex items-center gap-3 py-3">
                            <div
                              className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-navy-800 ${
                                isInvestment ? 'text-gold-500' : 'text-red-400'
                              }`}
                            >
                              <Icon size={18} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-gray-100">{entry.description}</p>
                              <p className="truncate text-xs text-gray-500">
                                {details.length > 0 ? details.join(' · ') : entryLabel(entry)}
                              </p>
                            </div>
                            <div className="flex-shrink-0 text-right">
                              <p className={`text-sm font-bold ${isInvestment ? 'text-gold-500' : 'text-red-400'}`}>
                                {isInvestment ? '' : '− '}
                                {formatBRL(entry.amount)}
                              </p>
                              <p className="text-xs text-gray-500">{isInvestment ? 'investido' : 'gasto'}</p>
                            </div>
                            <button
                              onClick={() => setEditing(entry)}
                              title="Editar este lançamento"
                              className="flex-shrink-0 rounded-lg p-2 text-gray-500 hover:bg-navy-700 hover:text-gold-500"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(entry)}
                              title="Excluir este lançamento"
                              className="flex-shrink-0 rounded-lg p-2 text-gray-500 hover:bg-navy-700 hover:text-red-400"
                            >
                              <Trash2 size={16} />
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {editing && (
        <EntryModal
          key={editing.id}
          entry={editing}
          categories={categoryOptions}
          destinations={destinationOptions}
          onClose={() => setEditing(null)}
          onSubmit={(payload) => updateEntry(editing.id, payload)}
        />
      )}

      {registerKind && (
        <EntryModal
          initialKind={registerKind}
          categories={categoryOptions}
          destinations={destinationOptions}
          onClose={() => setRegisterKind(null)}
          onSubmit={addEntry}
        />
      )}
    </div>
  )
}
