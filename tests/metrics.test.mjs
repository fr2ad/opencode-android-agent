import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, mkdirSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { observe, types, version } from '../plugins/android-review-metrics/metrics.mjs'

const model = { providerID: 'opencode', id: 'deepseek-v4.1-flash-free' }
const report = '## Review Summary\nPrivate report body\n## Critical (blocker)\nNone.\n## Major\n- first\n- second\n## Minor\nNone.'
function project(t) {
  const directory = mkdtempSync(join(tmpdir(), 'review-test-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  const git = (...args) => execFileSync('git', args, {cwd:directory,encoding:'utf8'}).trim()
  git('init','-q','-b','fix/ocr-crash')
  git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','--allow-empty','--no-gpg-sign','-qm','test')
  const location = {directory}
  const out = join(directory, '.android-reviews')
  const files = () => readdirSync(out).filter(f => f.endsWith('.md'))
  const receive = observe({location, session:{get:async ({sessionID}) => ({
    location, parentID: sessionID === 'child' ? 'lead' : undefined,
  })}})
  let sequence = 0
  const send = (type, data = {}, sessionID = 'lead') => {
    type = 'session.' + type
    assert.ok(types.includes(type))
    return receive({type, location, id:'evt_' + (++sequence), created:Date.UTC(2026, 8, 24, 12) + sequence * 10,
      data:{sessionID,...data}})
  }
  return {out, files, send, git}
}

test('one private file per command, even when the branch and timestamp match', async t => {
  const {out, files, send, git} = project(t)
  const reviewCommands = [
    'android-review.md', 'android-deep-review.md', 'android-performance.md',
    'android-release-review.md', 'android-auto-review.md',
  ]
  for (const file of reviewCommands) {
    const command = readFileSync(join('commands',file),'utf8').replaceAll('\r\n','\n')
    const agent = command.match(/^agent: (.+)$/m)[1]
    const text = command.split('\n---\n')[1].trim()
    assert.ok(text.startsWith('Android review request.'))
    await send('inbox.enqueued',{item:{type:'user',payload:{text}}})
    await send('execution.started')
    await send('step.started',{agent,model})
    await send('execution.succeeded')
  }
  assert.equal(files().length,reviewCommands.length)
  for (const file of files()) assert.match(file, /^\d{4}-\d\d-\d\dT.*_fix-ocr-crash_android-.*\.md$/)
  assert.equal(git('status','--porcelain','-uall'),'')
  assert.equal(readFileSync(join(out,'.gitignore'),'utf8'),'*\n')
})

test('merge request reviews name the file by MR number and remove MR helper files', async t => {
  const {out, files, send} = project(t)
  const root = join(out, '..')
  for (const name of ['.mr494.json', '.mr494-notes.json', '.mr494-lastreview.txt'])
    writeFileSync(join(root, name), 'fixture')
  writeFileSync(join(root, '.mr500.json'), 'keep')
  await send('inbox.enqueued', {item: {payload: {text: 'Android review request. Review MR !494.'}}})
  await send('execution.started')
  await send('step.started', {agent: 'android-auto-reviewer', model})
  await send('text.ended', {text: report})
  await send('execution.succeeded')
  assert.equal(files().length, 1)
  assert.match(files()[0], /^\d{4}-\d\d-\d\dT.*_mr-494_android-auto-review_[a-f0-9]{16}\.md$/)
  assert.ok(!files()[0].includes('fix-ocr-crash'))
  const md = readFileSync(join(out, files()[0]), 'utf8')
  assert.match(md, /\| Checkout branch \| fix\/ocr-crash \|/)
  assert.match(md, /\| Reviewed MR \| !494 \|/)
  assert.equal(existsSync(join(root, '.mr494.json')), false)
  assert.equal(existsSync(join(root, '.mr494-notes.json')), false)
  assert.equal(existsSync(join(root, '.mr494-lastreview.txt')), false)
  assert.equal(existsSync(join(root, '.mr500.json')), true)
})

test('child activity rolls up once and a publication follow-up adds no file', async t => {
  const {out, files, send} = project(t)
  await send('execution.started')
  await send('step.started',{agent:'review-orchestrator',model:{...model,id:'nemotron-3-ultra-free'}})
  await send('step.started',{agent:'review-performance',model},'child')
  await send('tool.called',{input:{command:'SECRET'}},'child')
  await send('tool.failed',{},'child')
  await send('retry.scheduled',{},'child')
  await send('step.ended',{tokens:{input:80,output:25,cache:{read:70},reasoning:3}},'child')
  await send('execution.succeeded',{},'child')
  for (const id of ['a','b']) {
    await send('tool.input.started',{name:'read', id})
    await send('tool.called',{id,input:{path:'SECRET'}})
  }
  await send('text.ended',{text:report})
  await send('step.ended',{tokens:{input:10,output:30,cache:{read:5},reasoning:2}})
  await send('execution.succeeded')
  await send('execution.started')
  await send('step.started',{agent:'review-orchestrator',model})
  await send('text.ended',{text:'Posted comment'})
  await send('execution.succeeded')
  assert.equal(files().length,1)
  const md = readFileSync(join(out,files()[0]),'utf8')
  assert.match(version, /^v\d+\.\d+\.\d+$/)
  assert.ok(md.includes('| Android review version | ' + version + ' |'))
  assert.match(md,/review-performance .* 1 \| 1 \| 1 \| 1 \| 80 \| 70 \| 25 \| 3/)
  assert.match(md,/0 \/ 2 \/ 0/)
  assert.match(md,/reads \| 1 \/ 2/)
  assert.match(md,/Total .* 2 \| 3 \| 1 \| 1 \| 90 \| 75 \| 55 \| 5/)
  assert.doesNotMatch(md,/SECRET|Private report body/)
})

test('detached HEAD, missing usage and interrupted runs remain identifiable', async t => {
  const {out, files, send, git} = project(t)
  git('switch','--detach','-q')
  for (let i=0; i<2; i++) {
    await send('inbox.enqueued',{item:{payload:{text:'Android review request.'}}})
    await send('step.started',{agent:'android-reviewer',model})
    await send('execution.interrupted')
  }
  assert.equal(files().length,2)
  assert.ok(files()[0].includes('detached-' + git('rev-parse','HEAD').slice(0,12)))
  const md = readFileSync(join(out,files()[0]),'utf8')
  assert.match(md,/interrupted/)
  assert.match(md,/n\/a/)
})

test('refuse a redirected output directory', async t => {
  const {out, send} = project(t)
  const target = out + '-other'
  mkdirSync(target)
  try {
    symlinkSync(target, out, process.platform === 'win32' ? 'junction' : 'dir')
  } catch (error) {
    if (error.code === 'EPERM') return t.skip('Host disallows creating symlinks')
    throw error
  }
  await send('step.started',{agent:'android-reviewer',model})
  await send('text.ended',{text:report})
  await assert.rejects(send('execution.succeeded'), /Unsafe|EEXIST/)
  assert.deepEqual(readdirSync(target), [])
})

test('preserve existing ignore rules and refuse unprotected output', async t => {
  const {out, send} = project(t)
  mkdirSync(out)
  writeFileSync(join(out,'.gitignore'),'!*.md')
  await send('step.started',{agent:'android-reviewer',model})
  await send('text.ended',{text:report})
  await assert.rejects(send('execution.succeeded'), /must ignore/)
  assert.deepEqual(readdirSync(out), ['.gitignore'])
  assert.equal(readFileSync(join(out,'.gitignore'),'utf8'),'!*.md')
})

test('classify failed tools, preserve partial usage and distinguish unfinished work', async t => {
  const {out, files, send} = project(t)
  await send('inbox.enqueued',{item:{payload:{text:'Android review request.'}}})
  await send('step.started',{agent:'android-auto-reviewer',model})
  await send('step.ended',{tokens:{input:80,output:12}})
  await send('step.started',{agent:'android-auto-reviewer',model})
  await send('step.failed',{tokens:{input:0},error:{status:429}})
  await send('step.started',{agent:'review-regression',model},'child')
  for (let id=0; id<31; id++) await send('tool.called',{name:'SECRET',id})
  await send('tool.input.started',{name:'shell',id:1},'child')
  await send('tool.called',{id:1},'child')
  await send('tool.failed',{id:1,error:{message:'permission denied SECRET'}},'child')
  await send('execution.failed',{error:{type:'provider.timeout',message:'SECRET'}})
  const md = readFileSync(join(out,files()[0]),'utf8')
  for (const fragment of ['80 | n/a | 12 (1/2 steps) | n/a', '31 / 30 (over)',
    'unfinished | 1 / 45','shell | 1 | 1','analysis | shell | permission denied',
    'execution.failed | timeout','step.failed | rate limit']) assert.ok(md.includes(fragment),fragment)
  assert.doesNotMatch(md,/SECRET/)
})

test('track identical searches per specialist without storing arguments', async t => {
  const {out, files, send} = project(t)
  await send('inbox.enqueued',{item:{payload:{text:'Android review request.'}}})
  await send('step.started',{agent:'android-auto-reviewer',model})
  await send('step.started',{agent:'review-supervisor',model},'child')
  for (const sid of ['lead','child']) for (const id of [1,2])
    await send('tool.called',{name:'grep',id,input:{pattern:'SECRET'}},sid)
  await send('execution.succeeded')
  const md = readFileSync(join(out,files()[0]),'utf8')
  assert.ok(md.includes('2 / 30 | 1 |'))
  assert.ok(md.includes('2 / 40 | 0 |'))
  assert.doesNotMatch(md,/SECRET/)
})

test('retain atomic recovery metadata across interruption without leaking review evidence', async t => {
  const {out, send, files} = project(t)
  const snapshots = () => readdirSync(out).filter(f => f.endsWith('.json'))
  for (const [status, coverage] of [['interrupted','BLOCKED'],['succeeded','PARTIAL'],['succeeded','COMPLETED']]) {
    const before = existsSync(out) ? snapshots() : []
    await send('inbox.enqueued',{item:{payload:{text:'Android review request. SECRET'}}})
    await send('step.started',{agent:'android-auto-reviewer',model})
    const file = join(out,snapshots().find(f => !before.includes(f)))
    await send('step.started',{agent:'review-regression',model},'child')
    await send('execution.succeeded',{},'child')
    const snapshot = () => JSON.parse(readFileSync(file,'utf8'))
    assert.equal(snapshot().executions[1].status,'succeeded')
    await send('text.ended',{text:report.replace('Private','Coverage: ' + coverage + '\nPrivate')})
    await send('execution.' + status)
    assert.equal(existsSync(file),coverage !== 'COMPLETED')
    if (existsSync(file)) {
      assert.equal(snapshot().outcome,status)
      assert.equal(snapshot().coverage,coverage)
      assert.doesNotMatch(readFileSync(file,'utf8'),/SECRET|Private|child/)
    }
    assert.ok(files().some(f => readFileSync(join(out,f),'utf8').includes('Reported coverage | ' + coverage)))
    assert.equal(readdirSync(out).some(f => f.endsWith('.tmp')),false)
  }
})
