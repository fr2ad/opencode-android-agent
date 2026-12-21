import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { routeReview } from '../skills/android-review-routing/routing.mjs'

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n')

test('clean and isolated display changes route to one fast reviewer', () => {
  for (const options of [
    { signals: ['clean'] },
    { signals: ['copy'] },
    { signals: ['display'] },
    { paths: ['app/src/main/res/values/strings.xml'] },
  ]) {
    const decision = routeReview(options)
    assert.equal(decision.depth, 'Fast')
    assert.deepEqual(decision.roles, ['android-reviewer'])
    assert.equal(decision.verification, 'none')
    assert.equal(decision.needsBase, false)
  }
})

test('small high-risk edits route to Deep and are never silently downgraded', () => {
  const expected = [
    ['authentication', 'review-security'],
    ['payments', 'review-security'],
    ['security', 'review-security'],
    ['migrations', 'review-architecture'],
    ['shared-contracts', 'review-architecture'],
  ]
  for (const [signal, specialist] of expected) {
    const decision = routeReview({ targetKind: 'local', signals: [signal] })
    assert.deepEqual(decision.depths, ['Deep'], signal)
    assert.equal(decision.depth, 'Deep')
    assert.equal(decision.verification, 'independent')
    assert.ok(decision.roles.includes('review-correctness'), signal)
    assert.ok(decision.roles.includes('review-regression'), signal)
    assert.ok(decision.roles.includes(specialist), signal)
    assert.ok(decision.roles.includes('review-supervisor'), signal)
    assert.ok(!decision.roles.includes('android-reviewer'), signal)
  }
})

test('mixed scopes preserve every applicable workflow and specialist', () => {
  const deepMixed = routeReview({ signals: ['local-state', 'authentication'] })
  assert.deepEqual(deepMixed.depths, ['Deep'])
  for (const role of ['review-correctness', 'review-regression', 'review-android', 'review-security', 'review-supervisor'])
    assert.ok(deepMixed.roles.includes(role), role)

  const fastRelease = routeReview({
    targetKind: 'branch',
    base: 'origin/develop',
    paths: ['app/src/main/res/values/strings.xml', 'app/proguard-rules.pro'],
  })
  assert.deepEqual(fastRelease.depths, ['Fast', 'Release'])
  assert.equal(fastRelease.depth, 'Fast + Release')
  assert.deepEqual(fastRelease.roles, ['android-reviewer', 'android-release-reviewer'])
  assert.equal(fastRelease.needsBase, false)

  const standardRelease = routeReview({
    targetKind: 'branch',
    base: 'origin/develop',
    signals: ['coroutines'],
    paths: ['app/build.gradle.kts'],
  })
  assert.deepEqual(standardRelease.depths, ['Standard', 'Release'])
  assert.equal(standardRelease.verification, 'targeted')
  for (const role of ['review-correctness', 'review-concurrency', 'android-release-reviewer', 'review-supervisor'])
    assert.ok(standardRelease.roles.includes(role), role)

  const deepRelease = routeReview({
    targetKind: 'commit',
    base: 'abc123',
    signals: ['shared-contracts'],
    paths: ['app/proguard-rules.pro'],
  })
  assert.deepEqual(deepRelease.depths, ['Deep', 'Release'])
  assert.equal(deepRelease.verification, 'independent')
  for (const role of ['review-correctness', 'review-regression', 'review-architecture', 'android-release-reviewer', 'review-supervisor'])
    assert.ok(deepRelease.roles.includes(role), role)
})

test('release routing requires a committed target and verified base', () => {
  const local = routeReview({ targetKind: 'local', signals: ['shrinking'] })
  assert.deepEqual(local.depths, ['Release'])
  assert.equal(local.needsBase, true)
  assert.match(local.reason, /committed target/)
  assert.match(local.reason, /not replaced/)

  const path = routeReview({
    targetKind: 'path',
    paths: ['app/src/main/res/values/strings.xml', 'app/proguard-rules.pro'],
  })
  assert.deepEqual(path.depths, ['Fast', 'Release'])
  assert.equal(path.needsBase, true)
  assert.ok(path.roles.includes('android-release-reviewer'))

  const missingBranch = routeReview({ targetKind: 'branch', base: null, signals: ['packaging'] })
  assert.equal(missingBranch.needsBase, true)
  assert.match(missingBranch.reason, /verified base/)
  const readyBranch = routeReview({ targetKind: 'branch', base: 'origin/main', signals: ['packaging'] })
  assert.equal(readyBranch.needsBase, false)
  assert.deepEqual(readyBranch.roles, ['android-release-reviewer'])

  const missingCommit = routeReview({ targetKind: 'commit', signals: ['variants'] })
  assert.equal(missingCommit.needsBase, true)
  const readyCommit = routeReview({ targetKind: 'commit', base: 'first-parent', signals: ['variants'] })
  assert.equal(readyCommit.needsBase, false)

  const localOverride = routeReview({ targetKind: 'local', signals: ['clean'], override: 'release' })
  assert.deepEqual(localOverride.depths, ['Release'])
  assert.equal(localOverride.needsBase, true)
  assert.equal(localOverride.overrideApplied, true)
})

test('explicit depth overrides can raise depth but cannot lower required risk', () => {
  const deepOnClean = routeReview({ signals: ['clean'], override: 'deep' })
  assert.deepEqual(deepOnClean.depths, ['Deep'])
  assert.equal(deepOnClean.overrideApplied, true)
  assert.equal(deepOnClean.overrideRefused, false)
  for (const role of ['review-correctness', 'review-regression', 'review-supervisor'])
    assert.ok(deepOnClean.roles.includes(role), role)

  const standardOnClean = routeReview({ signals: ['clean'], override: 'standard' })
  assert.deepEqual(standardOnClean.depths, ['Standard'])
  assert.equal(standardOnClean.verification, 'targeted')

  const releaseOnClean = routeReview({
    targetKind: 'branch',
    base: 'origin/main',
    signals: ['clean'],
    override: 'release',
  })
  assert.deepEqual(releaseOnClean.depths, ['Release'])
  assert.equal(releaseOnClean.needsBase, false)
  assert.deepEqual(releaseOnClean.roles, ['android-release-reviewer'])

  const deepOnRelease = routeReview({
    targetKind: 'branch',
    base: 'origin/main',
    signals: ['shrinking'],
    override: 'deep',
  })
  assert.deepEqual(deepOnRelease.depths, ['Deep', 'Release'])
  assert.equal(deepOnRelease.overrideApplied, true)
  assert.equal(deepOnRelease.overrideRefused, false)

  const fastOnStandard = routeReview({ signals: ['local-state'], override: 'fast' })
  assert.deepEqual(fastOnStandard.depths, ['Standard'])
  assert.equal(fastOnStandard.overrideRefused, true)
  assert.equal(fastOnStandard.overrideApplied, false)
  assert.ok(!fastOnStandard.roles.includes('android-reviewer'))

  const fastOnDeep = routeReview({ signals: ['authentication'], override: 'fast' })
  assert.deepEqual(fastOnDeep.depths, ['Deep'])
  assert.equal(fastOnDeep.overrideRefused, true)
  assert.ok(fastOnDeep.roles.includes('review-security'))

  const fastOnRelease = routeReview({
    targetKind: 'branch',
    base: 'origin/main',
    signals: ['packaging'],
    override: 'fast',
  })
  assert.deepEqual(fastOnRelease.depths, ['Release'])
  assert.equal(fastOnRelease.overrideRefused, true)
  assert.ok(fastOnRelease.roles.includes('android-release-reviewer'))

  const standardOnDeep = routeReview({ signals: ['shared-contracts'], override: 'standard' })
  assert.deepEqual(standardOnDeep.depths, ['Deep'])
  assert.equal(standardOnDeep.overrideRefused, true)

  assert.throws(() => routeReview({ override: 'turbo' }), /Unknown review depth/)
})

test('auto review command and agent wiring preserve explicit commands', () => {
  const shared = JSON.parse(read('opencode.json'))
  assert.equal(shared.agents['android-auto-reviewer'].model, 'company/analysis')
  assert.equal(shared.agents['review-orchestrator'].model, 'company/analysis')
  assert.equal(shared.agents['android-reviewer'].model, 'company/analysis')
  assert.equal(shared.agents['android-release-reviewer'].model, 'company/code')

  const command = read('commands/android-auto-review.md')
  assert.match(command, /^agent: android-auto-reviewer$/m)
  assert.ok(command.split('\n---\n')[1].trim().startsWith('Android review request.'))

  const expectedCommands = {
    'android-review': 'android-reviewer',
    'android-deep-review': 'review-orchestrator',
    'android-performance': 'review-performance',
    'android-release-review': 'android-release-reviewer',
  }
  for (const [name, agent] of Object.entries(expectedCommands)) {
    assert.match(read('commands/' + name + '.md'), new RegExp('^agent: ' + agent + '$', 'm'), name)
  }

  const agent = read('agents/android-auto-reviewer.md')
  assert.match(agent, /^mode: primary$/m)
  for (const skill of ['android-review-protocol', 'android-review-context', 'android-review-routing'])
    assert.ok(agent.includes('resource: "' + skill + '", effect: allow'), skill)
  for (const role of [
    'android-reviewer', 'android-release-reviewer', 'review-correctness', 'review-regression',
    'review-android', 'review-concurrency', 'review-performance', 'review-security',
    'review-architecture', 'review-testing', 'review-supervisor',
  ]) {
    assert.ok(shared.agents[role], role)
    assert.ok(agent.includes('action: subagent, resource: ' + role + ', effect: allow'), role)
  }
  assert.ok(agent.includes('action: edit, resource: "*", effect: deny'))

  const skill = read('skills/android-review-routing/SKILL.md')
  for (const term of ['Fast', 'Standard', 'Deep', 'Release', 'depth <fast|standard|deep|release>', 'Missing'])
    assert.ok(skill.toLowerCase().includes(term.toLowerCase()), term)
})
