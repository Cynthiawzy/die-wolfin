import { notifyMeSignup, type NotifyMeReason } from '@/lib/shopify-admin'
import { isValidCountryCode } from '@/lib/countries'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REASONS: NotifyMeReason[] = ['country', 'sold-out']

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ ok: false, error: 'Invalid request body.' }, { status: 400 })
  }

  const { email, productHandle, reason, country } = (body ?? {}) as Record<string, unknown>

  if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
    return Response.json({ ok: false, error: 'A valid email is required.' }, { status: 400 })
  }
  if (typeof productHandle !== 'string' || !productHandle) {
    return Response.json({ ok: false, error: 'productHandle is required.' }, { status: 400 })
  }
  if (typeof reason !== 'string' || !REASONS.includes(reason as NotifyMeReason)) {
    return Response.json({ ok: false, error: 'reason must be "country" or "sold-out".' }, { status: 400 })
  }
  if (typeof country !== 'string' || !isValidCountryCode(country)) {
    return Response.json({ ok: false, error: 'A valid country is required.' }, { status: 400 })
  }

  const result = await notifyMeSignup({
    email,
    productHandle,
    reason: reason as NotifyMeReason,
    country,
  })

  if (!result.ok) {
    return Response.json(result, { status: 502 })
  }
  return Response.json(result)
}
