import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase-server'
import AuthErrorRecovery from '@/components/AuthErrorRecovery'
import PrelaunchInvite from '@/components/PrelaunchInvite'
import HeroSlideshow from '@/components/HeroSlideshow'
import HomepageClient from '@/components/HomepageClient'
import MeteoWidget from '@/components/MeteoWidget'
import Footer from '@/components/Footer'
import type { Cantina } from '@/lib/supabase'

export const metadata: Metadata = {
  title: "cantine.app — Scopri le cantine d'Italia",
  description:
    'Il motore di ricerca italiano per degustazioni, visite e scoperta del vino. Trova la cantina perfetta con la ricerca AI.',
  openGraph: {
    title: "cantine.app — Scopri le cantine d'Italia",
    description: 'Cerca per regione, vino, certificazione biologica e scopri le degustazioni.',
    siteName: 'cantine.app',
    locale: 'it_IT',
    type: 'website',
  },
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ error?: string; error_code?: string }> }) {
  const { error, error_code } = await searchParams
  if (error === 'access_denied' || error === 'server_error' || error_code === 'otp_expired') redirect('/login?error=link')

  let initialCantine: Cantina[] = []

  try {
    const supabase = await createServerClient()
    const { data } = await supabase
      .from('cantine')
      .select('*')
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(24)
    initialCantine = (data as Cantina[]) ?? []
  } catch {
    // DB not yet seeded — show empty state
  }

  return (
    <main className="flex flex-col min-h-screen">
      <AuthErrorRecovery />
      {/* 1. Hero con slideshow */}
      <PrelaunchInvite />
      <HeroSlideshow />

      {/* 2. Filtri + ricerca AI + griglia cantine */}
      <HomepageClient initialCantine={initialCantine} />

      {/* 3. Widget meteo */}
      <MeteoWidget />

      {/* 4. Footer */}
      <Footer />
    </main>
  )
}

