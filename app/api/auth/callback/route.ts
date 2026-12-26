import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { supabasePublishableKey, supabaseUrl } from '@/lib/supabase-config'
import { authNext, authSuccessPath, authFailurePath } from '@/lib/auth-next'
import type { Database } from '@/lib/database.types'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const next = authNext(searchParams.get('next'), '/profilo')

  if (code) {
    const cookieStore = await cookies()
    const supabase = createServerClient<Database>(
      supabaseUrl,
      supabasePublishableKey,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          },
        },
      }
    )
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(new URL(authSuccessPath(next), request.url))
    }
  }

  return NextResponse.redirect(new URL(authFailurePath(next), request.url))
}

