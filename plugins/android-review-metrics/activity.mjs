import { createHash } from 'node:crypto'

// Persist only known labels and counters. Error text and tool inputs stay out of reports.
const budgets = {
  'android-auto-reviewer': 30, 'review-orchestrator': 25, 'review-correctness': 35,
  'review-regression': 45, 'review-android': 30, 'review-performance': 35,
  'review-concurrency': 35, 'review-security': 35, 'review-architecture': 25,
  'review-testing': 20, 'review-supervisor': 40,
}
const tools = new Set(['read', 'glob', 'grep', 'shell', 'bash', 'skill', 'subagent', 'task', 'git_diff', 'git_show'])
const categories = [
  [/permission|denied|forbidden|eacces|403/, 'permission denied'],
  [/unauthorized|authentication|401/, 'authentication'],
  [/invalid (argument|input|parameter)|validation|400/, 'invalid arguments'],
  [/enoent|not found|bad revision|unknown revision|404/, 'missing source'],
  [/unsupported|unknown (tool|command)/, 'unsupported operation'],
  [/context.{0,15}(length|overflow|limit)|too many tokens/, 'context overflow'],
  [/rate.limit|429/, 'rate limit'],
  [/timeout|timed out|408|504/, 'timeout'],
  [/network|connection|transport|socket|fetch failed|502|503/, 'transport'],
]

export function category(error) {
  const description = typeof error === 'string' ? error :
    [error?.type, error?.code, error?.status, error?.message].join(' ')
  return categories.find(([pattern]) => pattern.test(description.toLowerCase()))?.[1] ?? 'unknown'
}

export function activity(start, lead) {
  const sessions = new Map()
  const history = []
  const counts = new Map()
  const failures = []
  function record(type, data, now) {
    const sid = data.sessionID
    let s = sessions.get(sid)
    if (type === 'session.step.started' && (!s || s.end != null)) {
      s = { agent: data.agent, start: now, calls: 0, seen: new Set(), repeats: 0, names: new Map(), status: 'unfinished' }
      s.agent = Object.hasOwn(budgets, data.agent) || ['android-reviewer','android-release-reviewer'].includes(data.agent) ? data.agent : 'other'
      sessions.set(sid, s)
      history.push(s)
    }
    if (!s) return
    const phase = s.agent === 'review-supervisor' ? 'verification' :
      sid !== lead
        ? 'analysis' : 'lead'
    const name = tools.has(data.name) ? data.name : 'other'
    const key = s.names.get(data.id) ?? name
    if (type === 'session.tool.input.started') s.names.set(data.id, name)
    const called = type === 'session.tool.called'
    const failed = type === 'session.tool.failed'
    if (called || failed) {
      const row = counts.get(key) ?? { calls: 0, errors: 0 }
      if (called) { row.calls++; s.calls++ }
      if (called && data.input != null && !['other','subagent','task'].includes(key) && s.agent !== 'review-supervisor') {
        const fingerprint = createHash('sha256').update(JSON.stringify([key,data.input])).digest('hex')
        if (s.seen.has(fingerprint)) s.repeats++
        s.seen.add(fingerprint)
      }
      if (failed) row.errors++
      counts.set(key, row)
    }
    if (type.startsWith('session.execution.') || type === 'session.deleted') {
      s.status = type.split('.').at(-1)
      s.end = now
      s.names.clear()
    }
    if (type.endsWith('.failed') || type === 'session.retry.scheduled') {
      failures.push([now - start, s.agent, phase, failed ? key : type.slice(8), category(data.error)])
    }
  }

  function report(end) {
    const lines = ['', '## Session timeline', '',
      '| Agent | Start ms | Elapsed ms | Execution | Calls / soft target | Repeats |',
      '|---|---:|---:|---|---:|---:|']
    for (const s of history) {
      const budget = budgets[s.agent]
      lines.push('| ' + [s.agent, s.start - start, (s.end ?? end) - s.start, s.status,
        s.calls + ' / ' + (budget ?? 'n/a') + (s.calls > budget ? ' (over)' : ''), s.repeats].join(' | ') + ' |')
    }
    lines.push('', '## Tools', '', '| Tool | Calls | Errors |', '|---|---:|---:|')
    for (const [tool, row] of counts) lines.push('| ' + [tool, row.calls, row.errors].join(' | ') + ' |')
    if (failures.length) lines.push('', '## Failures and retries', '',
      '| Offset ms | Agent | Role phase | Operation | Category |', '|---:|---|---|---|---|',
      ...failures.map(row => '| ' + row.join(' | ') + ' |'))
    return lines
  }
  function snapshot() {
    return history.map(({agent, start, end, status, calls}) => ({agent, start, end, status, calls}))
  }
  return { record, report, snapshot }
}
