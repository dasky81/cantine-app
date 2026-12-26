export function authNext(value: string | null, fallback = '/rivendica-scheda') {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\r\n]/.test(value)) return fallback
  try {
    const url = new URL(value, 'https://cantine.app')
    if (url.origin !== 'https://cantine.app') return fallback
    if (['/profilo', '/benvenuto'].includes(url.pathname)) return url.pathname
    if (url.pathname === '/rivendica-scheda') {
      const id = url.searchParams.get('cantina')
      return id && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id)
        ? `/rivendica-scheda?cantina=${id}` : '/rivendica-scheda'
    }
  } catch {}
  return fallback
}

// Offer optional passkey enrolment on winery registration without changing the claim target.
export function authSuccessPath(value: string | null) {
  const next = authNext(value, '/profilo')
  return next.startsWith('/rivendica-scheda') ? '/configura-passkey?next=' + encodeURIComponent(next) : next
}

export function authFailurePath(value: string | null) {
  return '/login?error=link&next=' + encodeURIComponent(authNext(value, '/profilo'))
}
