export function hasPasskeySupport() {
  return typeof window !== 'undefined' && window.isSecureContext &&
    typeof window.PublicKeyCredential !== 'undefined' && !!navigator.credentials
}

export function passkeyMessage(error: unknown) {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : ''
  if (code === 'passkey_disabled') return 'Le passkey non sono ancora disponibili. Puoi continuare con il link email.'
  if (code === 'webauthn_credential_exists') return 'Una passkey per questo dispositivo è già stata registrata.'
  if (code === 'too_many_passkeys') return 'Hai raggiunto il numero massimo di passkey. Rimuovine una dal profilo.'
  if (code === 'webauthn_credential_not_found') return 'Passkey non riconosciuta. Accedi con email e configurane una dal profilo.'
  if (code === 'webauthn_challenge_expired' || code === 'webauthn_challenge_not_found') return 'Richiesta scaduta. Riprova.'
  return 'Operazione non completata. Riprova oppure accedi tramite email.'
}
