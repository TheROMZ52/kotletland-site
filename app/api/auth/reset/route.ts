import { NextResponse } from 'next/server'
import { createSupabase } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const password = typeof body?.password === 'string' ? body.password : ''
  if (password.length < 8 || password.length > 72) return NextResponse.json({ error: 'رمز عبور باید بین 8 تا 72 کاراکتر باشد.' }, { status: 400 })
  const supabase = await createSupabase()
  const { data } = await supabase.auth.getUser()
  if (!data.user) return NextResponse.json({ error: 'لینک ریست منقضی شده. دوباره درخواست بده.' }, { status: 401 })
  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    const weak = error.code === 'weak_password' || error.code === 'same_password' || /password/i.test(error.message)
    return NextResponse.json({ error: weak ? 'این رمز قابل قبول نیست؛ یه رمز قوی‌تر و متفاوت انتخاب کن.' : 'تغییر رمز انجام نشد.' }, { status: weak ? 400 : 503 })
  }
  return NextResponse.json({ ok: true })
}
