import EmailLinkForm from '@/components/EmailLinkForm'
export const metadata = { title: 'Accedi con link email — Cantine.app', robots: { index: false, follow: false } }
export default function Page(){return <EmailLinkForm register={false}/> }
