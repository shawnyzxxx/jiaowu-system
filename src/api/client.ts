const BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? ''

async function parse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null
  if (!res.ok) {
    const msg = data && typeof (data as { error?: string }).error === 'string' ? (data as { error?: string }).error : `请求失败 (${res.status})`
    throw new Error(msg)
  }
  return data as T
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`)
  return parse<T>(res)
}

export async function apiPost<T>(path: string, body: FormData): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { method: 'POST', body })
  return parse<T>(res)
}

export async function apiPostJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  return parse<T>(res)
}
