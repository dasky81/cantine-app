'use client'

import { useEffect } from 'react'

export default function AuthErrorRecovery() {
  useEffect(() => {
    // Some email/OAuth failures arrive as a URL fragment, invisible to the server.
    const fragment = new URLSearchParams(location.hash.slice(1))
    if (fragment.get('error') === 'access_denied' || fragment.get('error') === 'server_error' || fragment.get('error_code') === 'otp_expired') {
      location.replace('/login?error=link')
    }
  }, [])
  return null
}
