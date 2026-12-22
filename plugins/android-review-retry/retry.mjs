export const retryDelayMs = 120_000

const connectionPattern = /connection|connect|network|socket|dns|fetch failed|econnrefused|econnreset|etimedout|enotfound|eai_again|ehostunreach|enetunreach|stream error|upstream|premature close|terminated|timed? ?out/i

function terminal(error) {
  const status = Number(error.status)
  return ['provider.auth','provider.invalid-request','provider.budget-limit'].includes(error.type)
    || (status >= 400 && status < 500 && ![408,425,429].includes(status))
}

export function isConnectionError(error = {}) {
  if (terminal(error)) return false
  const status = Number(error.status)
  if (status === 408 || status === 425 || status === 429 || status >= 500) return true
  const type = String(error.type ?? '')
  if (['provider.transport', 'provider.timeout', 'provider.rate-limit'].includes(type)) return true
  return connectionPattern.test(String(error.message ?? ''))
}

export function retryDecision(event = {}, delay = retryDelayMs) {
  const current = event.decision ?? { retry: false }
  const attempt = event.attempt
  if (terminal(event.error ?? {}) || (Number.isInteger(attempt) && attempt > 3)) return { retry: false }
  if (!current.retry && !isConnectionError(event.error)) return current
  // Honor longer host backoff without scheduling an unbounded wait.
  const wait = Math.max(delay, Number.isFinite(current.delay) ? current.delay : 0)
  return wait > 180_000 ? { retry: false } : { retry: true, delay: wait }
}
