import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { PING, PONG, formatFailure, readMessage } from '../src/common/protocol.mjs'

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
