import type { Metadata } from 'next'
import { PasswordForm } from '@/components/password-form'

export const metadata: Metadata = { title: 'فراموشی رمز', robots: { index: false } }

export default function ForgotPasswordPage() {
  return <div className="container auth-wrap"><PasswordForm mode="forgot" /></div>
}
