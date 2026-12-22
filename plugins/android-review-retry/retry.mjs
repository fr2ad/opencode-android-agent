export const retryDelayMs = 120_000

const connectionPattern = /connection|connect|network|socket|dns|fetch failed|econnrefused|econnreset|etimedout|enotfound|eai_again|ehostunreach|enetunreach|stream error|upstream|premature close|terminated|timed? ?out/i

export function isConnectionError(error = {}) {
  const status = Number(error.status)
  if (status === 408 || status === 425 || status === 429 || status >= 500) return true
  const type = String(error.type ?? '')
  if (['provider.transport', 'provider.timeout', 'provider.rate-limit'].includes(type)) return true
  return connectionPattern.test(String(error.message ?? ''))
}

export function retryDecision(event = {}, delay = retryDelayMs) {
  const current = event.decision ?? { retry: false }
  if (!current.retry && !isConnectionError(event.error)) return current
  return { retry: true, delay }
}
