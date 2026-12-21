import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { performance } from 'node:perf_hooks'

const read = path => JSON.parse(readFileSync(path, 'utf8'))
const cases = read('benchmarks/cases.json')
const [id, agent = 'android-reviewer'] = process.argv.slice(2)
const agents = ['android-reviewer', 'review-performance', 'review-orchestrator', 'android-release-reviewer', 'android-auto-reviewer']
const selected = cases.filter(([key]) => key === id || id === '--check')
if (!selected.length || !agents.includes(agent)) throw Error('Use --check or a case ID followed by an optional review agent')
if (new Set(cases.map(([key]) => key)).size !== 40 || cases.length !== 40) throw Error('Expected 40 unique fixtures')
const config = id === '--check' ? null : read('opencode.jsonc')
const allowed = new Set(['opencode/deepseek-v4.1-flash-free', 'opencode/nemotron-3-ultra-free', 'opencode/nemotron-3.5-lightning-free'])
if (config) {
  for (const item of [config, ...Object.values(config.agents), ...Object.values(config.commands)]) {
    if (!allowed.has(item.model)) throw Error('Only approved free models may run')
  }
  for (const group of ['agents', 'commands']) {
    for (const name of Object.keys(read('opencode.json')[group])) {
      if (!config[group][name]) throw Error('Missing local model for ' + name)
    }
  }
}
const model = config?.agents[agent].model
function runCli(cli, args, cwd, env, timeoutMs) {
  return new Promise(resolve => {
    const child = spawn(cli, args, {cwd, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe']})
    let stdout = '', stderr = '', error
    const stop = reason => {
      error ??= reason
      child.kill()
    }
    const timeout = setTimeout(() => stop('ETIMEDOUT'), timeoutMs)
    child.stdout.setEncoding('utf8').on('data', chunk => {
      stdout += chunk
      if (stdout.length > 8 * 1024 * 1024) stop('OUTPUT_LIMIT')
    })
    child.stderr.setEncoding('utf8').on('data', chunk => {
      stderr = (stderr + chunk).slice(-8192)
      if (!error && stderr.includes('Transport: EACCES')) {
        error = 'TRANSPORT_DENIED'
        // Allow the private server to release its database before terminating the CLI.
        setTimeout(() => child.kill(), 2500).unref()
      }
    })
    child.on('error', e => { error ??= e.code })
    child.on('close', status => {
      clearTimeout(timeout)
      resolve({status, error, stdout, stderr})
    })
  })
}
function fingerprint() {
  const hash = createHash('sha256')
  const files = ['AGENTS.md', 'opencode.json', 'opencode.jsonc', 'benchmarks/cases.json']
  for (const folder of ['agents', 'commands', 'skills']) {
    for (const name of readdirSync(folder).sort()) {
      files.push(folder === 'skills' ? join(folder, name, 'SKILL.md') : join(folder, name))
    }
  }
  for (const file of files) hash.update(file).update(readFileSync(file))
  return hash.digest('hex')
}
const root = mkdtempSync(join(tmpdir(), 'android-bench-'))
const git = (cwd, ...args) => execFileSync('git', args, {cwd, encoding: 'utf8', stdio: 'pipe'}).trim()
function commit(dir, message) {
  git(dir, 'add', '--all')
  const date = '2026-01-01T00:00:00Z'
  execFileSync('git', ['-c', 'user.name=Benchmark', '-c', 'user.email=test@example.invalid',
    'commit', '--no-gpg-sign', '-qm', message], {cwd: dir,
    env: {...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date}})
  return git(dir, 'rev-parse', 'HEAD')
}
try {
  for (const [key, before, after, expected, caller, file = 'Sample.kt'] of selected) {
    if (before === after || !before || !after || (key.startsWith('clean-') ? expected !== null : !expected)) throw Error(key)
    if (!['proguard-rules.pro', 'Sample.kt'].includes(file) || !/^[a-z]+-\d\d$/.test(key)) throw Error(key)
    const cwd = join(root, 'sample')
    mkdirSync(cwd)
    git(cwd, 'init', '-q', '-b', 'master')
    git(cwd, 'config', 'core.autocrlf', 'false')
    if (caller) writeFileSync(join(cwd, 'Caller.kt'), caller + '\n')
    writeFileSync(join(cwd, file), before + '\n')
    const base = commit(cwd, 'Base')
    git(cwd, 'switch', '-qc', 'change')
    writeFileSync(join(cwd, file), after + '\n')
    const tip = commit(cwd, 'Change')
    if (git(cwd, 'diff', '--name-only', 'master...HEAD') !== file) throw Error('Invalid diff for ' + key)
    if (id === '--check') {
      rmSync(cwd, {recursive: true})
      continue
    }
    // Keep sessions independent of existing credentials and model selections.
    const env = {...process.env, OPENCODE_CONFIG_DIR: process.cwd(),
      XDG_DATA_HOME: join(root,'data'), XDG_STATE_HOME: join(root,'state'),
      XDG_CACHE_HOME: join(root,'cache'), OPENCODE_CONFIG_CONTENT: JSON.stringify(config)}
    delete env.OPENCODE_CONFIG
    const prompt = 'Review against master. This is a synthetic Android source excerpt. Assume imports and external symbols are supplied. Report only changes supported by the fixture. Do not edit or publish.'
    const cli = process.platform === 'win32' ? join(env.APPDATA, 'npm/node_modules/@opencode/cli/bin/opencode.exe') : 'opencode'
    const configuration = fingerprint()
    const probe = await runCli(cli, ['debug', 'agents', '--standalone', '--print-logs'], cwd, env, 15000)
    if (probe.error || probe.status !== 0 || !probe.stdout.includes(agent)) {
      throw Error('OpenCode preflight failed before inference: ' + (probe.error ?? 'check opencode debug agents'))
    }
    const start = performance.now()
    const run = await runCli(cli, ['run', '--standalone', '--print-logs', '--agent', agent,
      '--model', model, '--format', 'json', prompt], cwd, env, 180000)
    const elapsedMs = Math.round(performance.now()-start)
    const failed = run.error || run.status !== 0 || !run.stdout.trim() || /"type"\s*:\s*"error"/.test(run.stdout)
    const status = run.error === 'ETIMEDOUT' ? 'timeout' : failed ? 'failed' : 'needs-grading'
    const result = {key, base, tip, agent, model, elapsedMs, status, configuration,
      exit: run.status, error: run.error, events: run.stdout}
    mkdirSync('benchmarks/results', {recursive:true})
    const path = 'benchmarks/results/' + key + '-' + agent + '-' + Date.now() + '.json'
    writeFileSync(path, JSON.stringify(result))
    console.log(path, status, result.error ?? '', elapsedMs + 'ms')
    if (failed) process.exitCode = 1
  }
  if (id === '--check') console.log('Verified all 40 fixture diffs. No inference requested.')
} finally {
  try {
    rmSync(root, {recursive:true, force:true, maxRetries: 6, retryDelay: 150})
  } catch (e) {
    console.warn('Temporary benchmark directory still in use', root, e.code)
    process.exitCode = 1
  }
}
