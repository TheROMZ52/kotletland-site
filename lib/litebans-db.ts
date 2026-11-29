import mysql from 'mysql2/promise'

// LiteBans lives in the game server's MySQL database. Read-only access, optional.
let pool: mysql.Pool | null = null

function getPool() {
  if (pool) return pool
  const url = process.env.LITEBANS_DATABASE_URL
  if (!url) throw new Error('LITEBANS_DATABASE_URL is not configured')
  const parsed = new URL(url)
  pool = mysql.createPool({
    host: parsed.hostname,
    port: Number(parsed.port || 3306),
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: decodeURIComponent(parsed.pathname.slice(1)),
    connectionLimit: 1,
    connectTimeout: 6000,
    waitForConnections: true
  })
  return pool
}

export const litebansDb = {
  async execute<T = any[]>(sql: string, params: any[] = []): Promise<[T, any]> {
    const [rows] = await getPool().execute(sql, params)
    return [rows as T, undefined]
  }
}
