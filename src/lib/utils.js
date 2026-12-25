import { useEffect } from 'react'

/** localStorage that never throws (private mode, blocked storage, quota). */
export const storage = {
  get(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key)
      return raw ? JSON.parse(raw) : fallback
    } catch {
      return fallback
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* ignore */
    }
  },
}

/** Same-origin JSON POST with a timeout. Resolves to { ok, status, data }. */
export async function postJson(url, body) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    })
    let data = {}
    try {
      data = await res.json()
    } catch {
      /* non-JSON (e.g. local vite dev without functions) */
    }
    return { ok: res.ok && data.ok !== false, status: res.status, data }
  } catch {
    return { ok: false, status: 0, data: { error: 'Network error. Please check your connection and try again.' } }
  }
}

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `Astrál Beauty | ${title}` : 'Astrál Beauty — Redefining Beauty Standards'
  }, [title])
}

export const cx = (...c) => c.filter(Boolean).join(' ')

export const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i
