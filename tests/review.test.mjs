import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n')
const shared = JSON.parse(read('opencode.json'))
const context = read('skills/android-review-context/SKILL.md')
const protocol = read('skills/android-review-protocol/SKILL.md')

test('all commands resolve and specialist budgets cover every delegated role', () => {
  const lead = read('agents/review-orchestrator.md')
  assert.match(lead, /resource: "android-review-context", effect: allow/)
  for (const file of readdirSync('commands')) {
    const match = read('commands/' + file).match(/^agent: (.+)$/m)
    if (!match) continue
    const agent = match[1]
    assert.ok(shared.agents[agent])
    assert.match(read('agents/' + agent + '.md'), /^mode: (primary|all)$/m)
  }
  for (const file of readdirSync('agents')) {
    const id = file.slice(0, -3)
    assert.ok(shared.agents[id])
    if (!id.startsWith('review-')) continue
    assert.equal(context.split('| ' + id + ' |').length, 2, id)
    if (id === 'review-orchestrator') continue
    assert.ok(lead.includes('resource: ' + id + ', effect: allow'))
    const child = read('agents/' + file)
    for (const action of ['edit', 'subagent', 'shell']) {
      assert.ok(child.includes('action: ' + action + ', resource: "*", effect: deny'), id)
    }
    assert.match(child, /soft budget/)
  }
})

test('local overrides cover every route and use free OpenCode models', {
  skip: !existsSync('opencode.jsonc')
}, () => {
  const local = JSON.parse(read('opencode.jsonc'))
  for (const group of ['agents', 'commands']) {
    for (const name of Object.keys(shared[group])) assert.ok(local[group][name], name)
  }
  for (const entry of [local, ...Object.values(local.agents), ...Object.values(local.commands)]) {
    assert.match(entry.model, /^opencode\/(deepseek|nemotron)[a-z0-9.-]+-free$/)
  }
  for (const cmd of Object.values(local.commands)) assert.equal(cmd.model, local.agents[cmd.agent].model)
  assert.equal(local.model, local.agents.build.model)
})

test('policy inspection works for standalone, embedded, pinned and missing ai-core', t => {
  const dir = mkdtempSync(join(tmpdir(), 'android-policy-'))
  t.after(() => rmSync(dir, {recursive: true, force: true}))
  const git = (...args) => execFileSync('git', args, {cwd: dir, encoding: 'utf8', stdio: 'pipe'}).trim()
  const commit = (...prefix) => {
    git(...prefix, '-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid',
      'commit', '--no-gpg-sign', '-qm', 'fixture')
    return git(...prefix, 'rev-parse', 'HEAD')
  }
  const inspect = tip => git('--no-pager', 'ls-tree', '--end-of-options', tip, '--', '.ai/core', 'manifest.json')
  const core = ['-C', '.ai/core', '--git-dir=.git']
  const show = ['show', '--no-ext-diff', '--no-textconv', '--end-of-options']
  const policy = sha => git('--no-pager', ...core, ...show, sha + ':manifest.json')
  for (const command of ['git --no-pager ls-tree --end-of-options TIP -- .ai/core manifest.json',
    ['git', '--no-pager', ...core, ...show, 'CORE:manifest.json'].join(' ')]) {
    assert.ok(protocol.includes(command))
    const pattern = command.replace('TIP', '*').replace('CORE:manifest.json', '*:*')
    for (const role of ['android-reviewer','android-release-reviewer','review-performance','review-orchestrator','review-supervisor']) {
      assert.ok(read('agents/' + role + '.md').includes('resource: "' + pattern + '", effect: allow'), role)
    }
  }
  git('init', '-q')
  writeFileSync(join(dir, 'App.kt'), 'class App')
  git('add', 'App.kt')
  assert.equal(inspect(commit()), '')
  mkdirSync(join(dir, '.ai/core'), {recursive: true})
  const manifest = join(dir, '.ai/core/manifest.json')
  writeFileSync(manifest, '{"platform":"ai-core","version":1}')
  git('add', '.ai/core')
  const embedded = commit()
  assert.match(inspect(embedded), /^040000 tree /)
  assert.match(git('--no-pager', ...show, embedded + ':.ai/core/manifest.json'), /"version":1/)
  git('rm', '--cached', '-r', '.ai/core')
  git('init', '-q', '.ai/core')
  git(...core, 'add', 'manifest.json')
  const pinned = commit(...core)
  git('update-index', '--add', '--cacheinfo', '160000,' + pinned + ',.ai/core')
  const tip = commit()
  writeFileSync(manifest, '{"platform":"ai-core","version":2}')
  git(...core, 'add', 'manifest.json')
  assert.notEqual(commit(...core), pinned)
  const row = inspect(tip)
  assert.match(row, /^160000 commit /)
  assert.match(policy(row.split(/\s+/)[2]), /"version":1/)
  assert.throws(() => policy('0'.repeat(pinned.length)))
})
