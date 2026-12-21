export const depths = ['Fast', 'Standard', 'Deep', 'Release']

export const signalGroups = {
  fast: ['copy', 'display', 'clean'],
  standard: ['local-state', 'repository', 'coroutines', 'performance', 'behavior'],
  deep: ['authentication', 'payments', 'migrations', 'shared-contracts', 'security'],
  release: ['packaging', 'shrinking', 'variants'],
}

const aliases = new Map([
  ['auth', 'authentication'],
  ['login', 'authentication'],
  ['payment', 'payments'],
  ['billing', 'payments'],
  ['migration', 'migrations'],
  ['database-migration', 'migrations'],
  ['database-migrations', 'migrations'],
  ['shared-contract', 'shared-contracts'],
  ['contracts', 'shared-contracts'],
  ['public-api', 'shared-contracts'],
  ['trust-boundary', 'security'],
  ['state', 'local-state'],
  ['lifecycle', 'local-state'],
  ['ui-state', 'local-state'],
  ['data-layer', 'repository'],
  ['repository-behavior', 'repository'],
  ['coroutine', 'coroutines'],
  ['flow', 'coroutines'],
  ['concurrency', 'coroutines'],
  ['copy-change', 'copy'],
  ['text', 'copy'],
  ['cosmetic', 'clean'],
  ['no-behavior', 'clean'],
  ['build-config', 'packaging'],
  ['proguard', 'shrinking'],
  ['r8', 'shrinking'],
  ['flavor', 'variants'],
  ['flavors', 'variants'],
  ['variant', 'variants'],
  ['build-variants', 'variants'],
  ['manifest', 'variants'],
])

const specialistsBySignal = new Map([
  ['local-state', ['review-android']],
  ['repository', ['review-regression']],
  ['coroutines', ['review-concurrency']],
  ['performance', ['review-performance']],
  ['authentication', ['review-security']],
  ['payments', ['review-security']],
  ['security', ['review-security']],
  ['migrations', ['review-regression', 'review-architecture']],
  ['shared-contracts', ['review-regression', 'review-architecture']],
])

const depthNames = new Map([
  ['fast', 'Fast'],
  ['standard', 'Standard'],
  ['deep', 'Deep'],
  ['release', 'Release'],
])

function normalizeSignal(value) {
  const key = String(value).trim().toLowerCase().replace(/[_\s]+/g, '-')
  return aliases.get(key) ?? key
}

export function normalizeDepth(value) {
  const depth = depthNames.get(String(value).trim().toLowerCase())
  if (!depth) throw Error('Unknown review depth: ' + value + '. Use fast, standard, deep or release.')
  return depth
}

export function inferSignals(paths = []) {
  const inferred = new Set()
  for (const raw of paths) {
    const path = String(raw).replaceAll('\\', '/').toLowerCase()
    const file = path.split('/').pop()
    if (file === 'proguard-rules.pro' || file === 'consumer-proguard-rules.pro' || file.endsWith('.pro'))
      inferred.add('shrinking')
    if (file === 'build.gradle' || file === 'build.gradle.kts'
      || file === 'settings.gradle' || file === 'settings.gradle.kts'
      || file === 'gradle.properties' || file === 'libs.versions.toml'
      || path.startsWith('gradle/') || file === 'androidmanifest.xml')
      inferred.add('variants')
    if (file === 'strings.xml' || /\/res\/values[^/]*\/strings\.xml$/.test(path))
      inferred.add('display')
  }
  return [...inferred]
}

export function routeReview(options = {}) {
  const targetKind = options.targetKind ?? 'local'
  if (!['local', 'path', 'branch', 'commit'].includes(targetKind))
    throw Error('Unknown target kind: ' + targetKind)
  const base = options.base == null ? '' : String(options.base).trim()
  const override = options.override == null || options.override === '' ? null : normalizeDepth(options.override)
  const rawSignals = [
    ...(Array.isArray(options.signals) ? options.signals : []),
    ...inferSignals(Array.isArray(options.paths) ? options.paths : []),
  ]
  const normalizedSignals = []
  const groups = { fast: new Set(), standard: new Set(), deep: new Set(), release: new Set() }
  for (const raw of rawSignals) {
    const signal = normalizeSignal(raw)
    if (!signal) continue
    if (!normalizedSignals.includes(signal)) normalizedSignals.push(signal)
    let matched = false
    for (const [group, names] of Object.entries(signalGroups)) {
      if (!names.includes(signal)) continue
      groups[group].add(signal)
      matched = true
    }
    if (!matched) groups.standard.add('behavior')
  }

  const fastChanges = [...groups.fast].some(signal => signal !== 'clean')
  const required = {
    fast: fastChanges
      || (groups.standard.size === 0 && groups.deep.size === 0 && groups.release.size === 0),
    standard: groups.standard.size > 0,
    deep: groups.deep.size > 0,
    release: groups.release.size > 0,
  }
  const flags = {
    deep: required.deep,
    standard: required.standard && !required.deep,
    fast: required.fast && !required.standard && !required.deep,
    release: required.release,
  }

  let overrideRefused = false
  if (override === 'Fast') {
    if (flags.standard || flags.deep || (flags.release && !flags.fast)) overrideRefused = true
  } else if (override === 'Standard') {
    if (flags.deep) overrideRefused = true
    else if (!flags.standard) {
      flags.standard = true
      flags.fast = false
    }
  } else if (override === 'Deep') {
    flags.deep = true
    flags.standard = false
    flags.fast = false
  } else if (override === 'Release') {
    flags.release = true
    if (!fastChanges && groups.standard.size === 0 && groups.deep.size === 0) flags.fast = false
  }

  const workflows = []
  if (flags.deep) workflows.push('Deep')
  else if (flags.standard) workflows.push('Standard')
  else if (flags.fast) workflows.push('Fast')
  if (flags.release) workflows.push('Release')

  const specialistRoles = []
  for (const signal of normalizedSignals) {
    for (const role of specialistsBySignal.get(signal) ?? []) {
      if (!specialistRoles.includes(role)) specialistRoles.push(role)
    }
  }

  const roles = []
  const add = role => {
    if (!roles.includes(role)) roles.push(role)
  }
  if (flags.deep) {
    add('review-correctness')
    add('review-regression')
    for (const role of specialistRoles) add(role)
    if (flags.release) add('android-release-reviewer')
    add('review-supervisor')
  } else if (flags.standard) {
    add('review-correctness')
    for (const role of specialistRoles) add(role)
    if (flags.release) add('android-release-reviewer')
    add('review-supervisor')
  } else {
    if (flags.fast) add('android-reviewer')
    if (flags.release) add('android-release-reviewer')
  }

  const committed = targetKind === 'branch' || targetKind === 'commit'
  const needsBase = flags.release && (!committed || !base)
  const verification = flags.deep ? 'independent' : flags.standard ? 'targeted' : 'none'
  const overrideApplied = Boolean(override) && !overrideRefused
  const reasonParts = [
    'Signals: ' + (normalizedSignals.length ? normalizedSignals.join(', ') : 'no behavior signals'),
    'Workflows: ' + workflows.join(' + '),
  ]
  if (override) reasonParts.push(overrideRefused ? 'requested ' + override + ' refused' : 'override ' + override + ' applied')
  if (needsBase)
    reasonParts.push(committed
      ? 'Release audit requires a verified base ref'
      : 'Release audit requires a committed target with a verified base; local changes are not replaced with a committed comparison')

  return {
    targetKind,
    base: base || null,
    depth: workflows.join(' + '),
    depths: workflows,
    flags: { ...flags },
    required,
    roles,
    verification,
    needsBase,
    override,
    overrideApplied,
    overrideRefused,
    signals: normalizedSignals,
    reason: reasonParts.join('; '),
  }
}
