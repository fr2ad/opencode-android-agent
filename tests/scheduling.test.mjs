import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseScheduleRequest } from '../skills/android-scheduling/schedule.mjs'

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n')

test('scheduling is enabled and the command preserves the current review agent', () => {
  const shared = JSON.parse(read('opencode.json'))
  assert.equal(shared.experimental.schedules, true)
  const command = read('commands/android-schedule.md')
  assert.doesNotMatch(command, /^agent:/m)
  assert.match(command, /^description:/m)
  assert.ok(command.split('\n---\n')[1].trim().startsWith('Android scheduling request.'))
  assert.match(command, /android-scheduling/)
})

test('review agents can load scheduling and use native schedule tools', () => {
  const skill = read('skills/android-scheduling/SKILL.md')
  for (const tool of ['schedule_create', 'schedule_list', 'schedule_pause', 'schedule_resume', 'schedule_delete'])
    assert.ok(skill.includes('opencode.' + tool), tool)
  for (const term of ['10 pm', 'cron', 'current session', 'active agent', 'Android review request.', 'past'])
    assert.ok(skill.toLowerCase().includes(term.toLowerCase()), term)

  for (const agent of ['android-reviewer', 'android-auto-reviewer', 'review-orchestrator', 'review-performance', 'android-release-reviewer']) {
    const text = read('agents/' + agent + '.md')
    assert.ok(text.includes('skill, resource: "android-scheduling", effect: allow'), agent)
    for (const tool of ['create', 'list', 'pause', 'resume', 'delete'])
      assert.ok(text.includes(`opencode.schedule_${tool}`), agent + ': ' + tool)
    assert.match(text, /android-scheduling/, agent)
  }
})

test('natural language schedule requests become self-contained review prompts', () => {
  const noon = new Date(2026, 11, 22, 12, 0, 0)
  const quick = parseScheduleRequest('tell android-review to review MR !234 at 10 pm', noon)
  assert.equal(quick.command, 'android-review')
  assert.equal(quick.agent, 'android-reviewer')
  assert.equal(quick.name, 'android-review MR !234')
  assert.deepEqual(quick.when, { at: '2026-12-22T22:00' })
  assert.ok(quick.prompt.startsWith('Android review request.'))
  assert.match(quick.prompt, /MR !234/)

  const nextDay = parseScheduleRequest('review MR !234 at 10 pm', new Date(2026, 11, 22, 23, 0, 0))
  assert.deepEqual(nextDay.when, { at: '2026-12-23T22:00' })

  const tomorrow = parseScheduleRequest('review MR !234 tomorrow at 9:30 am', noon)
  assert.deepEqual(tomorrow.when, { at: '2026-12-23T09:30' })

  const deep = parseScheduleRequest('android-deep-review against develop every day at 10 pm', noon)
  assert.equal(deep.agent, 'review-orchestrator')
  assert.deepEqual(deep.when, { cron: '0 22 * * *' })
  assert.match(deep.prompt, /against develop/)

  const auto = parseScheduleRequest('android-auto-review depth deep focus on authentication in 2 hours', noon)
  assert.equal(auto.agent, 'android-auto-reviewer')
  assert.deepEqual(auto.when, { in: '2 hours' })
  assert.match(auto.prompt, /depth deep focus on authentication/)

  const performance = parseScheduleRequest('android-performance app/src/main every 30 minutes', noon)
  assert.equal(performance.agent, 'review-performance')
  assert.deepEqual(performance.when, { every: '30 minutes' })

  const release = parseScheduleRequest('android-release-review against origin/main at 22:30', noon)
  assert.equal(release.agent, 'android-release-reviewer')
  assert.deepEqual(release.when, { at: '2026-12-22T22:30' })
})

test('invalid or past schedules are rejected', () => {
  assert.throws(() => parseScheduleRequest('review MR !234'), /Missing schedule time/)
  assert.throws(() => parseScheduleRequest('review MR !234 today at 9 am', new Date(2026, 11, 22, 12, 0, 0)), /past/)
  assert.throws(() => parseScheduleRequest('android-review at 25:00', new Date(2026, 11, 22, 12, 0, 0)), /Invalid hour/)
  assert.throws(() => parseScheduleRequest('android-review at 10 pm'), /Missing review target/)
})
