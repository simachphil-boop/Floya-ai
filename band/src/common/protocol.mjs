export const PING = { type: 'ping', text: 'FLOYA_PING' }
export const PONG = 'FLOYA_PONG'
export const LINK_READY = 'FLOYA_LINK_READY'
const MAX_ANSWER_PARTS = 16
const MAX_ANSWER_LENGTH = 1200

export function collectAnswerPart(parts, reply) {
  const { index, total, text } = reply
  if (!Number.isInteger(total) || total < 2 || total > MAX_ANSWER_PARTS ||
      !Number.isInteger(index) || index < 0 || index >= total ||
      typeof text !== 'string' || !text || text.length > MAX_ANSWER_LENGTH * 2) {
    return null
  }
  if (parts.length && parts.length !== total) return null
  parts.length = total
  if (parts[index] !== undefined && parts[index] !== text) return null
  parts[index] = text
  for (let i = 0; i < total; i++) {
    if (parts[i] === undefined) return null
  }
  const answer = parts.join('')
  return Array.from(answer).length <= MAX_ANSWER_LENGTH ? answer : null
}

export function formatFailure(data, code) {
  const details = data && typeof data === 'object' ? data : {}
  const message = typeof data === 'string' ? data : details.data || details.message
  const errorCode = code == null ? details.code : code
  if (message && errorCode != null) return message + ' (' + errorCode + ')'
  if (message) return message
  if (errorCode != null) return 'code ' + errorCode
  return 'no error details'
}

export function readMessage(event) {
  return typeof event === 'string' ? event : event && event.data
}
