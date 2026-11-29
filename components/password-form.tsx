'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export function PasswordForm({ mode }: { mode: 'forgot' | 'reset' }) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const isForgot = mode === 'forgot'

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setMessage(null)
    if (!isForgot) {
      if (password.length < 8 || password.length > 72) return setMessage({ kind: 'err', text: 'رمز عبور باید بین 8 تا 72 کاراکتر باشد.' })
      if (password !== confirm) return setMessage({ kind: 'err', text: 'رمز و تکرارش یکی نیستند.' })
    }
    setBusy(true)
    try {
      const response = await fetch(isForgot ? '/api/auth/forgot' : '/api/auth/reset', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(isForgot ? { email: email.trim() } : { password })
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) return setMessage({ kind: 'err', text: data.error || 'مشکلی پیش آمد. دوباره امتحان کن.' })
      if (isForgot) return setMessage({ kind: 'ok', text: 'اگه این ایمیل حساب داشته باشه، لینک تعیین رمز جدید براش فرستاده شد. اسپم رو هم نگاه کن.' })
      router.push('/account')
      router.refresh()
    } catch {
      setMessage({ kind: 'err', text: 'اتصال برقرار نشد.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-card">
      <h1>{isForgot ? 'فراموشی رمز عبور' : 'رمز جدید'}</h1>
      <p className="auth-lead">{isForgot ? 'ایمیل حسابت رو بنویس تا لینک تعیین رمز جدید برات بفرستیم. حساب‌ها با سایت اصلی نکسور مشترکه.' : 'یک رمز جدید برای حسابت انتخاب کن.'}</p>
      <form onSubmit={submit} className="form">
        {isForgot ? (
          <div className="field"><label htmlFor="email">ایمیل</label><input id="email" dir="ltr" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        ) : (
          <>
            <div className="field"><label htmlFor="password">رمز جدید</label><input id="password" dir="ltr" type="password" autoComplete="new-password" minLength={8} maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
            <div className="field"><label htmlFor="confirm">تکرار رمز</label><input id="confirm" dir="ltr" type="password" autoComplete="new-password" minLength={8} maxLength={72} value={confirm} onChange={(e) => setConfirm(e.target.value)} required /></div>
          </>
        )}
        <button className="btn btn-primary btn-block" disabled={busy} type="submit">{busy ? 'کمی صبر کن…' : isForgot ? 'ارسال لینک' : 'ذخیره‌ی رمز'}</button>
      </form>
      {message && <div className={`notice notice-${message.kind}`} role={message.kind === 'err' ? 'alert' : 'status'}>{message.text}</div>}
      <p className="auth-switch"><Link href="/login">بازگشت به ورود</Link></p>
    </div>
  )
}
