'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { authNext } from '@/lib/auth-next'
import { Fingerprint } from 'lucide-react'
import { hasPasskeySupport, passkeyMessage } from '@/lib/passkeys'

export default function EmailLinkForm({ register = true, initialError = false, nextTarget }: { register?: boolean; initialError?: boolean; nextTarget?: string }) {
  const [email, setEmail] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [busy, setBusy] = useState<'email' | 'passkey' | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const [error, setError] = useState(initialError ? 'Il link non è valido, è scaduto o è già stato usato. Richiedine uno nuovo e aprilo nello stesso browser.' : '')
  const lock = useRef(false)
  useEffect(() => {
    if (!cooldown) return
    const timer = setTimeout(() => setCooldown(value => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])
  async function signInPasskey() {
    if (lock.current) return
    setError('')
    if (!hasPasskeySupport()) { setError('Questo browser non supporta le passkey. Continua con email.'); return }
    lock.current = true; setBusy('passkey')
    try {
      const { data, error } = await createClient().auth.signInWithPasskey()
      if (error) throw error
      if (!data?.session) throw new Error('session not created')
      location.assign(authNext(nextTarget ?? null, '/profilo'))
    } catch (issue) { setError(passkeyMessage(issue)); lock.current = false; setBusy(null) }
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (lock.current || cooldown) return
    lock.current = true; setBusy('email'); setError('')
    const address = email.trim()
    const next = authNext(nextTarget ?? null, register ? '/rivendica-scheda' : '/profilo')
    try {
      const { error } = await createClient().auth.signInWithOtp({ email: address, options: {
        shouldCreateUser: register,
        emailRedirectTo: `${location.origin}/api/auth/callback?next=${encodeURIComponent(next)}`,
        ...(register ? { data: { signup_intent: 'cantina_prelaunch' } } : {})
      } })
      if (error) throw error
      setSentTo(address); setCooldown(60)
    } catch (issue) {
      const message = issue instanceof Error ? issue.message : ''
      setError(/rate|limit|seconds/i.test(message) ? 'Troppi invii ravvicinati. Attendi prima di riprovare.' : 'Non è stato possibile inviare il link. Controlla l’indirizzo e riprova; se non hai un account scegli la registrazione.')
    } finally { lock.current = false; setBusy(null) }
  }
  return <section className="w-full max-w-lg bg-white rounded-2xl border border-gray-200 p-6 sm:p-8">
    <p className="text-sm font-semibold text-[#722F37] mb-3">{register ? 'PREAPERTURA · REGISTRAZIONE GRATUITA' : 'ACCESSO SICURO'}</p>
    <h1 className="text-3xl font-bold text-gray-900 mb-3">{register ? 'La tua cantina su Cantine.app' : 'Bentornato su Cantine.app'}</h1>
    <p className="text-base text-gray-600 mb-6">Ricevi un link personale per {register ? 'creare il tuo account o accedere' : 'accedere al tuo account'}. Non serve scegliere una password.{register && ' Dopo la conferma potrai attivare la passkey con l’impronta del tuo dispositivo.'}</p>
    {!register && <div className="mb-5 space-y-2"><button type="button" disabled={Boolean(busy)} onClick={signInPasskey} className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#722F37] text-white font-semibold p-3 disabled:opacity-60"><Fingerprint className="w-5 h-5" aria-hidden="true" /> {busy === 'passkey' ? 'Verifica in corso…' : 'Accedi con passkey / impronta'}</button><p className="text-xs text-gray-600 text-center">Usa l’impronta, il volto o il PIN se hai già configurato una passkey.</p><div className="flex items-center gap-3 pt-2 text-sm text-gray-500"><span className="flex-1 border-t border-gray-200" /> oppure con email <span className="flex-1 border-t border-gray-200" /></div></div>}
    <form onSubmit={submit} className="space-y-4">
      <label className="block text-base font-medium text-gray-900">Email del gestore
        <input type="email" autoComplete="email" inputMode="email" maxLength={254} required value={email} onChange={event => { setEmail(event.target.value); setSentTo('') }} placeholder="nome@cantina.it" className="mt-2 block w-full rounded-xl border border-gray-300 p-3 text-base" />
      </label>
      <p className="text-sm text-gray-600">Usiamo l’email per l’accesso e la gestione delle tue richieste. Nessuna iscrizione automatica a newsletter. La conferma dell’email non assegna la gestione di una cantina: ogni richiesta viene verificata.</p>
      <p className="text-sm"><Link href="/privacy" className="underline">Informativa privacy SHG S.r.l.</Link> · <Link href="/cookie" className="underline">Cookie</Link></p>
      <button disabled={Boolean(busy) || cooldown > 0} className="w-full rounded-xl bg-[#722F37] text-white font-semibold p-3 disabled:opacity-60">{busy === 'email' ? 'Invio in corso…' : cooldown ? `Puoi richiedere un altro link tra ${cooldown}s` : 'Continua con email'}</button>
    </form>
    {sentTo && <p role="status" className="mt-4 text-base text-gray-800">Richiesta ricevuta per <strong>{sentTo}</strong>. Controlla la posta, anche Spam e Promozioni. Apri il link nello stesso browser per completare l’accesso.</p>}
    {error && <p role="alert" className="mt-4 text-base text-red-700">{error}</p>}
    <p className="mt-6 text-sm"><Link href={(register ? '/login' : '/registrati') + (nextTarget ? '?next=' + encodeURIComponent(nextTarget) : '')} className="text-[#722F37] underline">{register ? 'Hai già un account? Accedi' : 'Non hai un account? Registrati gratis'}</Link></p>
    {!register && <p className="mt-3 text-sm"><Link href="/accesso-password" className="underline">Accedi con la password esistente o Google</Link></p>}
  </section>
}
