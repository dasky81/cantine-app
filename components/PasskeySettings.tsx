'use client'

import { useEffect, useRef, useState } from 'react'
import { Fingerprint, ShieldCheck } from 'lucide-react'
import type { PasskeyListItem } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase'
import { hasPasskeySupport, passkeyMessage } from '@/lib/passkeys'

export default function PasskeySettings() {
  const [keys, setKeys] = useState<PasskeyListItem[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const lock = useRef(false)

  useEffect(() => {
    let live = true
    async function list() {
      try {
        const { data, error } = await createClient().auth.passkey.list()
        if (error) throw error
        if (live) setKeys(data ?? [])
      } catch (issue) { if (live) setError(passkeyMessage(issue)) }
    }
    void list()
    return () => { live = false }
  }, [])

  async function refreshKeys() {
    const { data, error } = await createClient().auth.passkey.list()
    if (error) throw error
    setKeys(data ?? [])
  }

  async function add() {
    if (lock.current) return
    setMessage(''); setError(''); setConfirmId(null)
    if (!hasPasskeySupport()) { setError('Questo browser non supporta le passkey. L’accesso tramite email rimane disponibile.'); return }
    lock.current = true; setBusy(true)
    try {
      const { data, error } = await createClient().auth.registerPasskey()
      if (error) throw error
      if (!data?.id) throw new Error('registration incomplete')
      setMessage('Passkey attivata. Al prossimo accesso puoi usare l’impronta, il volto o il PIN del dispositivo.')
      await refreshKeys()
    } catch (issue) { setError(passkeyMessage(issue)) }
    finally { lock.current = false; setBusy(false) }
  }

  async function remove(id: string) {
    if (lock.current || confirmId !== id) return
    lock.current = true; setBusy(true); setMessage(''); setError('')
    try {
      const { error } = await createClient().auth.passkey.delete({ passkeyId: id })
      if (error) throw error
      setKeys(previous => previous?.filter(key => key.id !== id) ?? null)
      setMessage('Passkey rimossa. L’accesso via email resta disponibile.')
      await refreshKeys()
    } catch (issue) { setError(passkeyMessage(issue)) }
    finally { lock.current = false; setBusy(false); setConfirmId(null) }
  }

  return <section className="w-full bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 space-y-4" aria-label="Sicurezza e passkey">
    <div className="flex items-center gap-3">
      <span className="rounded-xl bg-[#722F37]/10 p-3 text-[#722F37]"><Fingerprint className="w-6 h-6" aria-hidden="true" /></span>
      <div><h2 className="text-xl font-bold text-gray-900">Passkey e impronta digitale</h2><p className="text-sm text-gray-600">Accedi in sicurezza senza password.</p></div>
    </div>
    <p className="text-sm text-gray-700">Usa il metodo di sblocco del tuo dispositivo: impronta, riconoscimento del volto, PIN o chiave di sicurezza. I tuoi dati biometrici non vengono inviati a Cantine.app. Potrai comunque accedere con email.</p>
    <button type="button" className="w-full sm:w-auto flex justify-center items-center gap-2 rounded-xl bg-[#722F37] text-white font-semibold px-4 py-3 disabled:opacity-60" disabled={busy} onClick={add}>
      <Fingerprint className="w-5 h-5" aria-hidden="true" /> {busy ? 'Operazione in corso…' : keys?.length ? 'Aggiungi una passkey' : 'Attiva la passkey'}
    </button>
    {keys?.length ? <ul className="divide-y divide-gray-100 border-t border-gray-100" aria-label="Passkey registrate">{keys.map(key => <li key={key.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0 flex items-start gap-2"><ShieldCheck className="shrink-0 w-5 h-5 text-[#722F37]" aria-hidden="true" /><div><p className="font-medium text-sm break-words">{key.friendly_name || 'Passkey'}</p><p className="text-xs text-gray-600">Registrata il {new Date(key.created_at).toLocaleDateString('it-IT')}</p></div></div>
      {confirmId === key.id ? <div className="flex flex-wrap gap-2"><button type="button" disabled={busy} onClick={() => remove(key.id)} className="text-sm font-semibold text-red-700 underline">Conferma rimozione</button><button type="button" disabled={busy} onClick={() => setConfirmId(null)} className="text-sm underline">Annulla</button></div> : <button type="button" disabled={busy} onClick={() => setConfirmId(key.id)} className="text-sm text-gray-600 underline">Rimuovi</button>}
    </li>)}</ul> : null}
    {message && <p role="status" className="text-sm text-green-800">{message}</p>}
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
  </section>
}
