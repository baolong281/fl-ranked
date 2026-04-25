const DEFAULT_SIGNAL_SECRET = 'local-signal-secret-change-me'

export type RtcTokenPayload = {
  roomId: string
  participantId: string
  expiresAt: string
}

function getSignalSecret() {
  return process.env.SIGNAL_SHARED_SECRET || DEFAULT_SIGNAL_SECRET
}

function encodeBase64Url(value: string) {
  return Buffer.from(value, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)

  return Buffer.from(padded, 'base64').toString('utf8')
}

async function sign(value: string) {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(getSignalSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )

  const signature = await crypto.subtle.sign(
    'HMAC',
    cryptoKey,
    new TextEncoder().encode(value),
  )

  return Buffer.from(signature)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

export async function issueRtcToken(payload: RtcTokenPayload) {
  const encodedPayload = encodeBase64Url(JSON.stringify(payload))
  const signature = await sign(encodedPayload)

  return `${encodedPayload}.${signature}`
}

export async function verifyRtcToken(
  token: string,
  expected: Pick<RtcTokenPayload, 'roomId' | 'participantId'>,
) {
  const [encodedPayload, signature] = token.split('.')

  if (!encodedPayload || !signature) {
    return false
  }

  const expectedSignature = await sign(encodedPayload)
  if (expectedSignature !== signature) {
    return false
  }

  const payload = JSON.parse(decodeBase64Url(encodedPayload)) as RtcTokenPayload

  if (payload.roomId !== expected.roomId) {
    return false
  }

  if (payload.participantId !== expected.participantId) {
    return false
  }

  return new Date(payload.expiresAt).getTime() > Date.now()
}
