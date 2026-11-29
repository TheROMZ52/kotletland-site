import { NextResponse } from 'next/server'
import { getSiteUrl } from '@/lib/site'
import { createSupabase } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 320) return NextResponse.json({ error: 'ایمیل معتبر نیست.' }, { status: 400 })
  try {
    const supabase = await createSupabase()
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${getSiteUrl()}/auth/callback?next=/reset-password` })
  } catch {}
  // Same answer whether or not the account exists.
  return NextResponse.json({ ok: true })
}
