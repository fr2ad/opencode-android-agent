import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { isConnectionError, retryDelayMs, retryDecision } from '../plugins/android-review-retry/retry.mjs'

test('connection and transient model failures wait two minutes before retrying', () => {
  assert.equal(retryDelayMs, 120_000)
  for (const error of [
    { type: 'provider.transport', message: 'fetch failed' },
    { type: 'provider.timeout', message: 'request timed out' },
    { type: 'provider.error', message: 'HTTP 503 upstream unavailable' },
    { type: 'provider.error', message: 'ECONNREFUSED' },
    { type: 'provider.unknown', message: 'socket closed' },
    { type: 'provider.rate-limit', message: 'rate limited', status: 429 },
    { type: 'provider.error', message: 'invalid gateway response', status: 504 },
  ]) {
    assert.equal(isConnectionError(error), true, error.type + ': ' + error.message)
    assert.deepEqual(retryDecision({ decision: { retry: false }, error }), { retry: true, delay: 120_000 })
  }
})

test('existing retryable model failures use the two-minute delay', () => {
  assert.deepEqual(
    retryDecision({ decision: { retry: true, delay: 1000 }, error: { type: 'provider.error', message: 'overloaded' } }),
    { retry: true, delay: 120_000 },
  )
})

test('non-retryable client errors are not retried', () => {
  for (const error of [
    { type: 'provider.invalid-request', message: 'bad request', status: 400 },
    { type: 'provider.auth', message: 'unauthorized', status: 401 },
    { type: 'provider.budget-limit', message: 'quota exceeded', status: 402 },
  ]) {
    assert.equal(isConnectionError(error), false, error.type)
    assert.deepEqual(retryDecision({ decision: { retry: false }, error }), { retry: false })
  }
})

test('retry plugin registers the session retry hook', () => {
  const server = readFileSync('plugins/android-review-retry/server.ts', 'utf8')
  assert.match(server, /id: "android-review-retry"/)
  assert.match(server, /ctx\.session\.hook\("retry"/)
  assert.match(server, /retryDecision/)
})

test('cap retry attempts and do not override terminal provider errors', () => {
  const transient = {error:{status:503}}
  assert.equal(retryDecision({...transient,attempt:3}).retry,true)
  assert.deepEqual(retryDecision({...transient,attempt:4,decision:{retry:true}}),{retry:false})
  for (const error of [{status:403,message:'connection denied'}, {type:'provider.auth'},
    {type:'provider.budget-limit',status:429}, {status:400,message:'upstream'}])
    assert.deepEqual(retryDecision({error,decision:{retry:true}}),{retry:false})
  assert.equal(retryDecision({...transient,decision:{retry:true,delay:150000}}).delay,150000)
  assert.equal(retryDecision({...transient,decision:{retry:true,delay:500000}}).retry,false)
})
