import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { PING, PONG, collectAnswerPart, formatFailure, readMessage } from '../src/common/protocol.mjs'

test('uses the echo protocol expected by the phone patch', () => {
  assert.deepEqual(PING, { type: 'ping', text: 'FLOYA_PING' })
  assert.equal(readMessage({ data: PONG }), 'FLOYA_PONG')
  assert.equal(readMessage(PONG), 'FLOYA_PONG')
})

test('preserves both documented error fields and tolerates missing details', () => {
  assert.equal(formatFailure('Disconnected', 1006), 'Disconnected (1006)')
  assert.equal(formatFailure({ data: 'Timed out', code: 204 }), 'Timed out (204)')
  assert.equal(formatFailure({ code: 1006 }), 'code 1006')
  assert.equal(formatFailure(undefined, undefined), 'no error details')
})

test('joins a long answer in order and preserves whitespace and Unicode', () => {
  const parts = []
  assert.equal(collectAnswerPart(parts, { index: 1, total: 3, text: '\nМир ' }), null)
  assert.equal(collectAnswerPart(parts, { index: 0, total: 3, text: 'Привет!' }), null)
  assert.equal(collectAnswerPart(parts, { index: 1, total: 3, text: '\nМир ' }), null)
  assert.equal(collectAnswerPart(parts, { index: 2, total: 3, text: '🌍' }), 'Привет!\nМир 🌍')
})

test('ignores malformed parts and bounds the assembled answer', () => {
  const parts = []
  assert.equal(collectAnswerPart(parts, { index: 0, total: 17, text: 'ignored' }), null)
  assert.equal(parts.length, 0)
  assert.equal(collectAnswerPart(parts, { index: 0, total: 2, text: '🌍'.repeat(1200) }), null)
  assert.equal(collectAnswerPart(parts, { index: 1, total: 3, text: 'ignored' }), null)
  assert.equal(collectAnswerPart(parts, { index: 1, total: 2, text: '!' }), null)
})
