import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

function authorized(request: Request) {
  const expected = process.env.NEXVOR_INTEGRATION_SECRET || ''
  const received = request.headers.get('x-integration-secret') || ''
  if (!expected || !received) return false
  const a = Buffer.from(received)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

// The main site tells us an admin answered (or closed) a ticket that started on this site.
export async function POST(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  const input = await request.json().catch(() => null)
  const mainTicketId = typeof input?.mainTicketId === 'string' ? input.mainTicketId : ''
  if (!/^[0-9a-f-]{36}$/i.test(mainTicketId)) return NextResponse.json({ error: 'invalid' }, { status: 400 })

  const [rows] = await db.execute<any[]>('SELECT id, user_id, subject FROM support_tickets WHERE main_ticket_id = ? LIMIT 1', [mainTicketId])
  const ticket = rows[0]
  if (!ticket) return NextResponse.json({ error: 'not found' }, { status: 404 })

  const body = typeof input.body === 'string' ? input.body.trim().slice(0, 4000) : ''
  if (body) {
    const [admins] = await db.execute<any[]>("SELECT id FROM users WHERE role = 'admin' ORDER BY created_at ASC LIMIT 1")
    const authorId = admins[0]?.id ?? ticket.user_id
    const text = admins[0] ? body : `[پاسخ پشتیبانی] ${body}`
    await db.execute('INSERT INTO ticket_messages (ticket_id, user_id, message) VALUES (?, ?, ?)', [ticket.id, authorId, text])
    await db.execute("UPDATE support_tickets SET status = 'pending' WHERE id = ? AND status <> 'closed'", [ticket.id])
    await db.execute('INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)', [ticket.user_id, 'پاسخ جدید به تیکتت', `برای «${String(ticket.subject).slice(0, 80)}» پاسخ جدیدی ثبت شد.`, 'ticket', '/account'])
  }
  if (input.status === 'closed') await db.execute("UPDATE support_tickets SET status = 'closed' WHERE id = ?", [ticket.id])
  return NextResponse.json({ ok: true })
}
