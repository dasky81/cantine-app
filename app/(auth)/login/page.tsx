import EmailLinkForm from '@/components/EmailLinkForm'
import { authNext } from '@/lib/auth-next'
export const metadata = { title: 'Accedi con email o passkey — Cantine.app', robots: { index: false, follow: false } }
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const params = await searchParams
  const destination = typeof params.next === 'string' ? authNext(params.next, '/profilo') : undefined
  return <EmailLinkForm register={false} initialError={Boolean(params.error)} nextTarget={destination} />
}
