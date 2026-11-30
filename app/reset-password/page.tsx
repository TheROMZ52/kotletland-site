import type { Metadata } from 'next'
import Link from 'next/link'
import { PasswordForm } from '@/components/password-form'
import { createSupabase } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'رمز جدید', robots: { index: false } }

export default async function ResetPasswordPage() {
  const supabase = await createSupabase()
  const { data } = await supabase.auth.getUser()
  if (!data.user) {
    return (
      <div className="container auth-wrap">
        <div className="auth-card">
          <h1>لینک معتبر نیست</h1>
          <p className="auth-lead">لینک ریست رمز منقضی شده یا قبلاً استفاده شده. دوباره درخواست بده.</p>
          <p className="auth-switch"><Link href="/forgot-password">درخواست لینک جدید</Link></p>
        </div>
      </div>
    )
  }
  return <div className="container auth-wrap"><PasswordForm mode="reset" /></div>
}
