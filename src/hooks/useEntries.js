import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { MISSING_SETUP_CODES } from '../lib/salesApi'

// Gastos e investimentos pessoais (tabela personal_entries, criada por supabase/gastos.sql).
export function useEntries() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // true enquanto o supabase/gastos.sql não foi rodado: a tela avisa em vez de quebrar.
  const [missingSetup, setMissingSetup] = useState(false)

  const fetchEntries = useCallback(async () => {
    const { data, error } = await supabase
      .from('personal_entries')
      .select('*')
      .order('entry_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(5000)

    if (error) {
      if (MISSING_SETUP_CODES.includes(error.code)) setMissingSetup(true)
      else setError(error.message)
    } else {
      setEntries(data)
      setMissingSetup(false)
      setError('')
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchEntries()
  }, [fetchEntries])

  async function addEntry(entry) {
    const { error } = await supabase.from('personal_entries').insert(entry)
    if (error) throw new Error(error.message)
    await fetchEntries()
  }

  async function updateEntry(id, entry) {
    const { error } = await supabase.from('personal_entries').update(entry).eq('id', id)
    if (error) throw new Error(error.message)
    await fetchEntries()
  }

  async function deleteEntry(id) {
    const { error } = await supabase.from('personal_entries').delete().eq('id', id)
    if (error) throw new Error(error.message)
    await fetchEntries()
  }

  return { entries, loading, error, missingSetup, refetch: fetchEntries, addEntry, updateEntry, deleteEntry }
}
