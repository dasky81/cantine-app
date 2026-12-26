import EmailLinkForm from '@/components/EmailLinkForm'
import { authNext } from '@/lib/auth-next'
export const metadata = { title: 'Registrati al prelancio — Cantine.app', robots: { index: false, follow: false } }
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const params = await searchParams
  const destination = typeof params.next === 'string' ? authNext(params.next, '/rivendica-scheda') : undefined
  return <EmailLinkForm register={true} initialError={Boolean(params.error)} nextTarget={destination} />
}
