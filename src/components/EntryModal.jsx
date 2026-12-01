import { useState } from 'react'
import Modal from './Modal'
import { EXPENSE_CATEGORIES, INVESTMENT_CATEGORIES } from '../lib/gastos'
import { moneyToInput, parseMoney, todayISO } from '../lib/sales'

const inputClass =
  'w-full rounded-lg border border-navy-600 bg-navy-800 px-3 py-2 text-gray-100 outline-none focus:border-gold-500'
const labelClass = 'mb-1 block text-sm font-semibold text-gray-300'

function Optional() {
  return <span className="font-normal text-gray-500"> (opcional)</span>
}

const KINDS = [
  { key: 'expense', label: 'Gasto' },
  { key: 'investment', label: 'Investimento' },
]

// Lança um gasto ou investimento novo ou, se `entry` for passada, edita esse lançamento.
// `categories` e `destinations` vêm do que você já lançou, para sugerir os mesmos nomes de novo.
export default function EntryModal({
  initialKind = 'expense',
  entry = null,
  categories = [],
  destinations = [],
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(entry)
  const [kind, setKind] = useState(entry ? entry.kind : initialKind)
  const [description, setDescription] = useState(entry?.description ?? '')
  const [amount, setAmount] = useState(entry ? moneyToInput(entry.amount) : '')
  const [category, setCategory] = useState(entry?.category ?? '')
  const [destination, setDestination] = useState(entry?.destination ?? '')
  const [entryDate, setEntryDate] = useState(() => entry?.entry_date ?? todayISO())
  const [notes, setNotes] = useState(entry?.notes ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const isInvestment = kind === 'investment'
  const defaults = isInvestment ? INVESTMENT_CATEGORIES : EXPENSE_CATEGORIES
  const suggestions = [...new Set([...categories.filter((c) => c.kind === kind).map((c) => c.name), ...defaults])]

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const value = parseMoney(amount)
    if (!description.trim()) return setError(isInvestment ? 'Diga em que você investiu.' : 'Diga com o que foi o gasto.')
    if (!Number.isFinite(value) || value <= 0) return setError('Informe um valor maior que zero.')
    if (!entryDate) return setError('Informe quando foi.')

    setSaving(true)
    try {
      await onSubmit({
        kind,
        description: description.trim(),
        amount: value,
        category: category.trim() || null,
        destination: isInvestment ? destination.trim() || null : null,
        entry_date: entryDate,
        notes: notes.trim() || null,
      })
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={isEditing ? `Editar ${isInvestment ? 'investimento' : 'gasto'}` : 'Novo lançamento'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {isEditing ? (
          <p className="inline-block rounded-lg bg-navy-800 px-3 py-1.5 text-sm font-semibold text-gold-500">
            {isInvestment ? 'Investimento' : 'Gasto'}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-navy-800 p-1">
            {KINDS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setKind(key)}
                className={`rounded-lg px-2 py-2 text-sm font-semibold ${
                  kind !== key
                    ? 'text-gray-300 hover:bg-navy-700'
                    : key === 'expense'
                      ? 'bg-red-400 text-navy-950'
                      : 'bg-gold-500 text-navy-950'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <p className="text-xs text-gray-500">
          {isInvestment
            ? 'Dinheiro do lucro que você colocou para render: reserva, renda fixa, ações, cartas...'
            : 'Dinheiro do lucro que você usou para viver ou comprar algo seu.'}
        </p>

        <div>
          <label className={labelClass}>{isInvestment ? 'Em que você investiu?' : 'Com o que foi o gasto?'}</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={isInvestment ? 'Ex: Aporte do mês' : 'Ex: Mercado, conta de luz, jantar'}
            autoFocus
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Quanto?</label>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0,00"
              inputMode="decimal"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Quando foi?</label>
            <input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} className={inputClass} />
          </div>
        </div>

        <div className={`grid grid-cols-1 gap-4 ${isInvestment ? 'sm:grid-cols-2' : ''}`}>
          <div>
            <label className={labelClass}>
              Categoria
              <Optional />
            </label>
            <input
              list="entry-categories"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder={isInvestment ? 'Ex: Renda fixa' : 'Ex: Alimentação'}
              autoComplete="off"
              className={inputClass}
            />
            <datalist id="entry-categories">
              {suggestions.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          {isInvestment && (
            <div>
              <label className={labelClass}>
                Onde investiu?
                <Optional />
              </label>
              <input
                list="entry-destinations"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Ex: Tesouro Selic, Nubank"
                autoComplete="off"
                className={inputClass}
              />
              <datalist id="entry-destinations">
                {destinations.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>
          )}
        </div>

        <div>
          <label className={labelClass}>
            Observação
            <Optional />
          </label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Algo para lembrar depois"
            className={inputClass}
          />
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className={`w-full rounded-xl py-3 font-semibold disabled:opacity-60 ${
            isInvestment ? 'bg-gold-500 text-navy-950 hover:bg-gold-400' : 'bg-red-400 text-navy-950 hover:bg-red-300'
          }`}
        >
          {saving ? 'Salvando...' : isEditing ? 'Salvar alterações' : isInvestment ? 'Lançar investimento' : 'Lançar gasto'}
        </button>
      </form>
    </Modal>
  )
}
