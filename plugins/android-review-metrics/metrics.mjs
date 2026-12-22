import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createHash, randomUUID } from 'node:crypto'
import { lstat, mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

import { activity } from './activity.mjs'

export const version = 'v0.7.1'
const git = promisify(execFile)
const reviews = new Map([
  ['android-reviewer', 'android-review'],
  ['android-auto-reviewer', 'android-auto-review'],
  ['review-orchestrator', 'android-deep-review'],
  ['review-performance', 'android-performance'],
  ['android-release-reviewer', 'android-release-review'],
])
const outcomes = ['succeeded', 'failed', 'interrupted']
export const types = [
  'session.deleted', 'session.inbox.enqueued', 'session.execution.started',
  'session.step.started', 'session.step.ended', 'session.step.failed', 'session.text.ended',
  'session.tool.input.started', 'session.tool.called', 'session.tool.failed', 'session.retry.scheduled',
  ...outcomes.map(value => 'session.execution.' + value),
]

async function checkout(directory) {
  async function run(...args) {
    const { stdout } = await git('git', ['--no-optional-locks', ...args], { cwd: directory, timeout: 5000 })
    return stdout.trim()
  }
  const root = await run('rev-parse', '--show-toplevel')
  const head = await run('rev-parse', '--verify', 'HEAD').catch(() => 'unborn')
  const branch = await run('symbolic-ref', '--quiet', '--short', 'HEAD').catch(() => 'detached-' + head.slice(0, 12))
  return { root, head, branch }
}

const slug = value => value.replace(/[^\p{L}\p{N}._-]+/gu, '-').slice(0, 80) || 'unknown'
const safe = value => String(value).replace(/[|\r\n<>\x60]/g, '-')
const hash = value => createHash('sha256').update(value).digest('hex').slice(0, 16)

export function mergeRequestID(text) {
  const value = String(text ?? '')
  const match = value.match(/\bMR\s*!?\s*(\d+)\b/i)
    ?? value.match(/(?:^|[\s(])!(\d+)\b/)
    ?? value.match(/\/merge_requests\/(\d+)\b/)
  return match ? match[1] : null
}

async function cleanupMergeRequestFiles(root, mr) {
  const pattern = new RegExp('^\\.mr' + mr + '(?:[._-].*)?$', 'i')
  let names
  try {
    names = await readdir(root)
  } catch {
    return
  }
  for (const name of names) {
    if (!pattern.test(name)) continue
    const path = join(root, name)
    try {
      if ((await lstat(path)).isFile()) await unlink(path)
    } catch {
      // Best-effort cleanup of review helper files.
    }
  }
}

function findings(text) {
  if (!/^## Review Summary\s*$/mi.test(text)) return null
  return ['Critical', 'Major', 'Minor'].map(name => {
    const section = text.split(/^## /m).find(part => part.startsWith(name))
    if (!section) return 'n/a'
    const count = section.match(/^[-*+]\s+/gm)?.length
    return count ?? (/^None\.?\s*$/mi.test(section) ? 0 : 'n/a')
  })
}

async function privateDirectory(root) {
  const dir = join(root, '.android-reviews')
  await mkdir(dir, { recursive: true, mode: 0o700 })
  if (!(await lstat(dir)).isDirectory()) throw Error('Unsafe .android-reviews directory')
  const ignore = join(dir, '.gitignore')
  try {
    await writeFile(ignore, '*\n', { flag: 'wx' })
  } catch (e) {
    if (e.code !== 'EEXIST' || !(await lstat(ignore)).isFile() || (await readFile(ignore, 'utf8')).trim() !== '*')
      throw Error('Existing .android-reviews/.gitignore must ignore all local reports')
  }

  return dir
}

async function checkpoint(run, outcome = 'running') {
  if (!run.invoked) return
  const dir = await privateDirectory(run.repo.root)
  const file = join(dir, 'recovery-' + hash(run.id) + '.json')
  if (outcome === 'deleted' || (outcome === 'succeeded' && run.coverage === 'COMPLETED')) {
    await unlink(file).catch(error => { if (error.code !== 'ENOENT') throw error })
    return
  }
  const temp = join(dir, randomUUID() + '.tmp')
  const snapshot = { version, command: run.command, session: hash(run.lead), head: run.repo.head,
    start: run.start, outcome, coverage: run.coverage ?? 'unknown', executions: run.activity.snapshot() }
  await writeFile(temp, JSON.stringify(snapshot), {flag: 'wx', mode: 0o600})
  try {
    await rename(temp, file)
  } catch (error) {
    await unlink(temp).catch(() => {})
    throw error
  }
}

async function save(run, end, outcome) {
  const { root, branch, head } = run.repo
  const dir = await privateDirectory(root)
  if (run.mr) await cleanupMergeRequestFiles(root, run.mr)
  const date = new Date(end)
  const local = new Date(end - date.getTimezoneOffset() * 60000).toISOString()
  const target = run.mr ? 'mr-' + run.mr : slug(branch)
  const file = [local.slice(0, 19).replaceAll(':', '-'), target, run.command, hash(run.id)].join('_') + '.md'
  const lines = [
    '# Android review performance', '',
    '| Review | Value |', '|---|---|',
    '| Android review version | ' + version + ' |',
    '| Command | /' + run.command + ' |',
    '| Checkout branch | ' + safe(branch) + ' |',
    ...(run.mr ? ['| Reviewed MR | !' + safe(run.mr) + ' |'] : []),
    '| Checkout HEAD at start | ' + head + ' |',
    '| Finished (UTC) | ' + date.toISOString() + ' |',
    '| Observed duration | ' + ((end - run.start) / 1000).toFixed(2) + ' s |',
    '| Reported coverage | ' + (run.coverage ?? 'unknown') + ' |',
    '| Execution | ' + outcome + ' |',
    '| Findings (critical / major / minor) | ' + (run.counts?.join(' / ') ?? 'n/a') + ' |',
    '| Repeated read requests / reads | ' + (run.reads - run.uniqueReads.size) + ' / ' + run.reads + ' |',
    '', '## Observed agent activity', '',
    '| Agent | Model | Steps | Calls | Tool errors | Retries | Input | Cached reads | Output | Reasoning |',
    '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|',
  ]
  const rows = [...run.rows.values()]
  const total = {agent: 'Total', model: '—', steps: 0, calls: 0, errors: 0, retries: 0,
    tokens: [0,0,0,0], measured: [0,0,0,0]}
  for (const row of rows) {
    for (const k of ['steps', 'calls', 'errors', 'retries']) total[k] += row[k]
    row.tokens.forEach((value,i) => { total.tokens[i] += value; total.measured[i] += row.measured[i] })
  }
  for (const row of [...rows, total]) {
    lines.push('| ' + [safe(row.agent), safe(row.model), row.steps, row.calls, row.errors, row.retries,
      ...row.tokens.map((n,i) => !row.measured[i] ? 'n/a' : row.measured[i] === row.steps ? n : n + ' (' + row.measured[i] + '/' + row.steps + ' steps)')].join(' | ') + ' |')
  }
  lines.push(...run.activity.report(end))
  lines.push('', 'Token columns cover observed model steps only. Missing usage is marked n/a.',
    'Repeated reads count identical read arguments across agents except the independent supervisor. Results may differ.',
    'Execution status describes the session. It does not certify coverage or finding accuracy.', '')
  try {
    await writeFile(join(dir, file), lines.join('\n'), {flag: 'wx', mode: 0o600})
  } catch (e) {
    if (e.code !== 'EEXIST') throw e
  }
}

// Each location receives the whole server stream. Only the owning location writes.
export function observe(ctx) {
  const active = new Map()
  const pending = new Map()
  const current = new Map()
  const here = location => location && resolve(location.directory) === resolve(ctx.location.directory)
    && location.workspaceID === ctx.location.workspaceID
  return async ({ type, data, created, location, id }) => {
    if (location && !here(location)) return
    const sid = data.sessionID
    if (type === 'session.inbox.enqueued') {
      const text = data.item?.payload?.text
      if (typeof text === 'string' && text.trimStart().startsWith('Android review request.'))
        pending.set(sid, { start: created, id, invoked: true, mr: mergeRequestID(text) })
      return
    }
    if (type === 'session.execution.started' && !pending.has(sid)) pending.set(sid, { start: created, id })
    let run = active.get(sid)
    if (type === 'session.step.started') {
      const firstStep = !run
      if (!run) {
        if (!reviews.has(data.agent) && !data.agent.startsWith('review-')) return
        const info = await ctx.session.get({ sessionID: sid })
        if (!here(info.location)) return
        if (info.parentID) {
          run = active.get(info.parentID)
          if (!run) return
        } else {
          const command = reviews.get(data.agent)
          if (!command) return
          const pendingRun = pending.get(sid) ?? {start: created, id}
          run = { ...pendingRun, lead: sid, command, mr: pendingRun.mr ?? null,
            repo: await checkout(info.location.directory), rows: new Map(), reads: 0,
            uniqueReads: new Set(), readCalls: new Set(), activity: activity(pendingRun.start, sid) }
        }
        active.set(sid, run)
      }
      run.activity.record(type, data, created)
      const model = data.model.providerID + '/' + data.model.id + (data.model.variant ? '#' + data.model.variant : '')
      const key = data.agent + ':' + model
      if (!run.rows.has(key)) run.rows.set(key, {agent: data.agent, model, steps: 0, calls: 0,
        errors: 0, retries: 0, tokens: [0,0,0,0], measured: [0,0,0,0]})
      const row = run.rows.get(key)
      row.steps++
      current.set(sid, row)
      if (firstStep) await checkpoint(run)
      return
    }
    run?.activity.record(type, data, created)
    const outcome = type.split('.')[2]
    if (type === 'session.deleted' || (type.startsWith('session.execution.') && outcomes.includes(outcome))) {
      pending.delete(sid)
      active.delete(sid)
      current.delete(sid)
      if (run && run.lead !== sid) await checkpoint(run)
      if (run?.lead === sid) {
        for (const [child, owner] of active) if (owner === run) {
          current.delete(child)
          active.delete(child)
        }
        if (type !== 'session.deleted' && (run.counts || run.invoked)) await save(run, created, outcome)
        await checkpoint(run, type === 'session.deleted' ? 'deleted' : outcome)
      }
      return
    }
    const row = current.get(sid)
    if (!row) return
    if (type === 'session.text.ended' && sid === run.lead) {
      const counts = findings(data.text)
      if (counts) {
        run.counts = counts
        run.coverage = data.text.match(/^## Review Summary\s*\nCoverage: (COMPLETED|PARTIAL|BLOCKED)\s*$/m)?.[1]
      }
    }
    if (type === 'session.tool.input.started' && data.name === 'read') run.readCalls.add(data.id)
    if (type === 'session.tool.called') {
      row.calls++
      if (run.readCalls.delete(data.id) && row.agent !== 'review-supervisor') {
        run.reads++
        run.uniqueReads.add(hash(JSON.stringify(data.input)))
      }
    }
    if (type === 'session.tool.failed') row.errors++
    if (type === 'session.retry.scheduled') row.retries++
    if (type === 'session.step.ended' || type === 'session.step.failed') {
      const usage = data.tokens
      const values = [usage?.input, usage?.cache?.read, usage?.output, usage?.reasoning]
      values.forEach((value, i) => {
        if (!Number.isFinite(value)) return
        row.measured[i]++
        row.tokens[i] += value
      })
    }
  }
}
