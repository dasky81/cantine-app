import Link from 'next/link'
import { redirect } from 'next/navigation'
import PasskeySettings from '@/components/PasskeySettings'
import { createServerClient } from '@/lib/supabase-server'
import { authNext } from '@/lib/auth-next'

export const metadata = { title: 'Configura la passkey — Cantine.app', robots: { index: false, follow: false } }
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams
  const destination = authNext(typeof params.next === 'string' ? params.next : null, '/profilo')
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !user.email_confirmed_at) redirect('/login?next=' + encodeURIComponent(destination))
  return <div className="w-full max-w-lg space-y-4">
    <div className="text-center"><h1 className="text-3xl font-bold text-gray-900">Il tuo account è pronto</h1><p className="text-gray-600 mt-2">Configura un accesso più rapido oppure continua con la tua email.</p></div>
    <PasskeySettings />
    <Link href={destination} className="block w-full text-center border border-[#722F37] text-[#722F37] rounded-xl px-4 py-3 font-semibold">Continua al sito</Link>
  </div>
}
