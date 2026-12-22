export const reviewCommands = new Map([
  ['android-review', {
    agent: 'android-reviewer',
    prompt: target => `Android review request. Review the Android code in this target and focus area:\n\n${target}\n\nIf the target is empty, review the current working tree, including staged and unstaged changes and relevant untracked source files.`,
  }],
  ['android-auto-review', {
    agent: 'android-auto-reviewer',
    prompt: target => `Android review request. Resolve the target once, assess the change behavior and affected contracts, select Fast, Standard, Deep or Release depth, and state the selected depth in one line before dispatching. Interpret the following as target, optional focus and optional depth override:\n\n${target}`,
  }],
  ['android-deep-review', {
    agent: 'review-orchestrator',
    prompt: target => `Android review request. Run the full supervised Android review workflow. Interpret the following as target and optional focus only. Empty means local changes.\n\n${target}`,
  }],
  ['android-performance', {
    agent: 'review-performance',
    prompt: target => `Android review request. Run a standalone, read-only Android performance review. Treat the following as the target and optional focus only. Empty means local changes.\n\n${target}`,
  }],
  ['android-release-review', {
    agent: 'android-release-reviewer',
    prompt: target => `Android review request. Review committed changes for release risks. Complete the required startup and failure-path audit and audit every affected Android module's effective keep rules against the diff inventory and source packages, including unchanged rule files. Optional target and focus:\n\n${target}`,
  }],
])

const commandAliases = [
  [/^\/?android-deep-review\b/i, 'android-deep-review'],
  [/^\/?android-auto-review\b/i, 'android-auto-review'],
  [/^\/?android-performance\b/i, 'android-performance'],
  [/^\/?android-release-review\b/i, 'android-release-review'],
  [/^\/?android-review\b/i, 'android-review'],
  [/^(?:deep\s+)?review\b/i, 'android-review'],
]

const pad = value => String(value).padStart(2, '0')
const localDate = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
const localTime = date => `${pad(date.getHours())}:${pad(date.getMinutes())}`

function parseClock(raw) {
  const match = String(raw).trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/)
  if (!match) throw Error('Invalid time of day: ' + raw)
  let hour = Number(match[1])
  const minute = Number(match[2] ?? 0)
  const suffix = match[3]
  if (minute > 59) throw Error('Invalid minutes: ' + raw)
  if (suffix === 'pm' && hour < 12) hour += 12
  if (suffix === 'am' && hour === 12) hour = 0
  if (hour > 23) throw Error('Invalid hour: ' + raw)
  return { hour, minute }
}

function parseTiming(text, now) {
  let match = text.match(/^(.*?)\s+in\s+((?:\d+(?:\.\d+)?)\s*(?:seconds?|minutes?|hours?|days?))\s*$/i)
  if (match) return { task: match[1].trim(), when: { in: match[2].replace(/\s+/g, ' ') } }

  match = text.match(/^(.*?)\s+every\s+((?:\d+(?:\.\d+)?)\s*(?:seconds?|minutes?|hours?|days?))\s*$/i)
  if (match) return { task: match[1].trim(), when: { every: match[2].replace(/\s+/g, ' ') } }

  match = text.match(/^(.*?)\s+(?:every\s+day|daily)\s+at\s+(.+)$/i)
  if (match) {
    const clock = parseClock(match[2])
    return { task: match[1].trim(), when: { cron: `${clock.minute} ${clock.hour} * * *` } }
  }

  match = text.match(/^(.*?)\s+(?:(tomorrow|today|tonight)\s+)?at\s+(.+)$/i)
  if (match) {
    const day = match[2]?.toLowerCase()
    const clock = parseClock(match[3])
    const base = new Date(now)
    if (day === 'tomorrow') base.setDate(base.getDate() + 1)
    const candidate = new Date(base)
    candidate.setHours(clock.hour, clock.minute, 0, 0)
    if (candidate <= now) {
      if (day === 'today' || day === 'tonight') throw Error('Time is in the past: ' + match[3])
      candidate.setDate(candidate.getDate() + 1)
    }
    return { task: match[1].trim(), when: { at: `${localDate(candidate)}T${localTime(candidate)}` } }
  }

  throw Error('Missing schedule time. Use at <time>, tomorrow at <time>, in <duration>, every <duration> or daily at <time>.')
}

function parseTask(raw) {
  let text = raw.trim().replace(/^tell\s+/i, '')
  let command = 'android-review'
  let matched = false
  for (const [pattern, name] of commandAliases) {
    const match = text.match(pattern)
    if (!match) continue
    command = name
    text = text.slice(match[0].length).trim()
    matched = true
    break
  }
  if (!matched && /^review\s+/i.test(text)) {
    command = 'android-review'
    text = text.replace(/^review\s+/i, '')
  }
  text = text.replace(/^to\s+/i, '').replace(/^review\s+/i, '').trim()
  if (!text) throw Error('Missing review target.')
  return { command, target: text }
}

export function parseScheduleRequest(request, now = new Date()) {
  const raw = String(request).trim()
  if (!raw) throw Error('Missing schedule request.')
  const { task, when } = parseTiming(raw, now)
  const { command, target } = parseTask(task)
  const info = reviewCommands.get(command)
  const name = `${command} ${target}`.replace(/\s+/g, ' ').slice(0, 80).trim()
  return {
    name,
    command,
    agent: info.agent,
    when,
    prompt: info.prompt(target),
  }
}
