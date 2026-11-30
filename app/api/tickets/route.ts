import { after, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { notifyAdmins } from '@/lib/notifications'
import { createMainTicket, sendMainMessage } from '@/lib/main-tickets'
import { notifyMainBot } from '@/lib/notify-bot'

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'وارد حساب شو.' }, { status: 401 })
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'درخواست نامعتبر است.' }, { status: 400 })
  const { subject, message, ticketId } = body
  const cleanSubject = typeof subject === 'string' ? subject.trim().slice(0, 120) : ''
  const cleanMessage = typeof message === 'string' ? message.trim().slice(0, 4000) : ''
  if (cleanSubject.length < 3) return NextResponse.json({ error: 'موضوع را بنویس.' }, { status: 400 })
  if (cleanMessage.length < 10) return NextResponse.json({ error: 'توضیح را کامل‌تر بنویس.' }, { status: 400 })
  if (ticketId) {
    if (!Number.isInteger(Number(ticketId))) return NextResponse.json({ error: 'تیکت پیدا نشد.' }, { status: 404 })
    const [owned] = await db.execute<any[]>('SELECT id, subject, main_ticket_id FROM support_tickets WHERE id = ? AND user_id = ? LIMIT 1', [Number(ticketId), user.id])
    if (!owned[0]) return NextResponse.json({ error: 'تیکت پیدا نشد.' }, { status: 404 })
    await db.execute('INSERT INTO ticket_messages (ticket_id, user_id, message) VALUES (?, ?, ?)', [Number(ticketId), user.id, cleanMessage])
    await db.execute("UPDATE support_tickets SET status = 'open' WHERE id = ?", [Number(ticketId)])
    await notifyAdmins('پاسخ جدید تیکت', `کاربر ${user.username} به تیکت #${ticketId} پاسخ داد.`, 'ticket', `/admin?ticket=${ticketId}`)
    if (owned[0].main_ticket_id) {
      const sent = await sendMainMessage(owned[0].main_ticket_id, user.id, cleanMessage)
      if (!sent) after(() => notifyMainBot({ event: 'reply', ticketId: Number(ticketId), username: user.username, subject: owned[0].subject, message: cleanMessage }))
    } else {
      after(() => notifyMainBot({ event: 'reply', ticketId: Number(ticketId), username: user.username, subject: owned[0].subject, message: cleanMessage }))
    }
    return NextResponse.json({ ok: true })
  }
  const firstName = typeof body.firstName === 'string' ? body.firstName.trim().slice(0, 60) : ''
  const lastName = typeof body.lastName === 'string' ? body.lastName.trim().slice(0, 60) : ''
  const telegram = typeof body.telegram === 'string' ? body.telegram.trim().replace(/^@/, '') : ''
  const age = Number(body.age)
  if (!firstName || !lastName || !Number.isInteger(age) || age < 13 || age > 110) return NextResponse.json({ error: 'نام، نام خانوادگی و سن (از ۱۳ سال به بالا) را درست وارد کن.' }, { status: 400 })
  if (!/^[A-Za-z0-9_]{4,32}$/.test(telegram)) return NextResponse.json({ error: 'آیدی تلگرام معتبر نیست (بدون @، حداقل ۴ کاراکتر).' }, { status: 400 })
  const [recent] = await db.execute<any[]>("SELECT COUNT(*) AS count FROM support_tickets WHERE user_id = ? AND created_at > now() - INTERVAL 1 HOUR", [user.id])
  if (Number(recent[0]?.count ?? 0) >= 5) return NextResponse.json({ error: 'تیکت‌های زیادی ثبت کردی. کمی بعد دوباره تلاش کن.' }, { status: 429 })
  const [open] = await db.execute<any[]>("SELECT COUNT(*) AS count FROM support_tickets WHERE user_id = ? AND status <> 'closed'", [user.id])
  if (Number(open[0]?.count ?? 0) >= 10) return NextResponse.json({ error: 'چند تیکت باز داری. اول اونا رو پیگیری کن.' }, { status: 429 })
  const [result] = await db.execute<any>('INSERT INTO support_tickets (user_id, subject, message) VALUES (?, ?, ?)', [user.id, cleanSubject, cleanMessage])
  await db.execute('INSERT INTO ticket_messages (ticket_id, user_id, message) VALUES (?, ?, ?)', [result.insertId, user.id, cleanMessage])
  await notifyAdmins('تیکت پشتیبانی جدید', `${user.username} یک تیکت جدید با موضوع «${cleanSubject}» ثبت کرد.`, 'ticket', `/admin?ticket=${result.insertId}`)
  const mainTicketId = await createMainTicket({ userId: user.id, username: user.username, firstName, lastName, age, telegram, subject: cleanSubject, message: cleanMessage })
  if (mainTicketId) await db.execute('UPDATE support_tickets SET main_ticket_id = ? WHERE id = ?', [mainTicketId, result.insertId])
  else after(() => notifyMainBot({ event: 'created', ticketId: Number(result.insertId), username: user.username, subject: cleanSubject, message: cleanMessage }))
  return NextResponse.json({ ok: true, ticketId: result.insertId })
}

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'وارد حساب شو.' }, { status: 401 })
  const [tickets] = await db.execute<any[]>('SELECT id, subject, status, created_at, updated_at FROM support_tickets WHERE user_id = ? ORDER BY updated_at DESC', [user.id])
  const [messages] = await db.execute<any[]>('SELECT m.id, m.ticket_id, m.message, m.created_at, u.username, u.role FROM ticket_messages m JOIN users u ON u.id = m.user_id JOIN support_tickets t ON t.id = m.ticket_id WHERE t.user_id = ? ORDER BY m.created_at ASC', [user.id])
  return NextResponse.json({ tickets, messages })
}
