/** Talks to the support system of the main Nexvor site. All calls are best effort and never throw. */
function config() {
  const base = process.env.NEXVOR_MAIN_SITE_URL
  const secret = process.env.NEXVOR_INTEGRATION_SECRET
  return base && secret ? { base: base.replace(/\/$/, ''), secret } : null
}

async function post(path: string, payload: Record<string, unknown>) {
  const cfg = config()
  if (!cfg) return null
  try {
    const response = await fetch(`${cfg.base}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-integration-secret': cfg.secret },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(7000)
    })
    const data = await response.json().catch(() => ({}))
    return { ok: response.ok, status: response.status, data }
  } catch {
    return null
  }
}

export type MainTicketInput = { userId: string; username: string; firstName: string; lastName: string; age: number; telegram: string; subject: string; message: string }

/** Returns the main-site ticket id, or null when the main site could not be reached. */
export async function createMainTicket(input: MainTicketInput): Promise<string | null> {
  const result = await post('/api/integrations/minecraft/tickets', input)
  return result?.ok && typeof result.data?.ticketId === 'string' ? result.data.ticketId : null
}

export async function sendMainMessage(mainTicketId: string, userId: string, body: string) {
  const result = await post(`/api/integrations/minecraft/tickets/${encodeURIComponent(mainTicketId)}/messages`, { userId, body })
  return Boolean(result?.ok)
}
