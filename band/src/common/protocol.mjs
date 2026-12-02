export const PING = { type: 'ping', text: 'FLOYA_PING' }
export const PONG = 'FLOYA_PONG'
export const LINK_READY = 'FLOYA_LINK_READY'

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
