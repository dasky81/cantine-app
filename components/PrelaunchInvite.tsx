import Link from 'next/link'
export default function PrelaunchInvite() {
  return <section className="bg-[#722F37] text-white px-4 py-12" aria-labelledby="prelaunch-heading"><div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8 items-center"><div>
    <p className="text-sm font-semibold tracking-widest mb-3">CANTINE.APP · PREAPERTURA</p>
    <h2 id="prelaunch-heading" className="text-3xl sm:text-4xl font-bold mb-4">Apri le porte della tua cantina.</h2>
    <p className="text-base leading-relaxed">Stiamo preparando il portale insieme ai produttori di tutta Italia. Registrati gratis con un link email e richiedi la gestione della tua scheda. Nessuna password obbligatoria.</p>
  </div><div className="space-y-4"><Link href="/registrati" className="inline-block rounded-xl bg-white text-[#722F37] px-6 py-4 font-bold text-base">Registra la tua cantina</Link><p className="text-sm leading-relaxed">Le schede consultabili sono parte della directory. La loro presenza non implica l’adesione del produttore. Le richieste dei gestori vengono controllate prima dell’assegnazione.</p><Link href="/per-gestori" className="underline text-base">Come funziona il prelancio</Link></div></div></section>
}
