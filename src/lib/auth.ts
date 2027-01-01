import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { db } from './db'

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || 'dev-secret-change-me-in-production'
)

export type SessionPayload = {
  userId: string
  phone: string
  role: string
  pharmacyId?: string | null
}

export async function signToken(payload: SessionPayload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(secret)
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret)
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

export async function getSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get('ms_session')?.value
  if (!token) return null
  return await verifyToken(token)
}

export async function getCurrentUser() {
  const session = await getSession()
  if (!session) return null
  try {
    return await db.user.findUnique({ where: { id: session.userId } })
  } catch {
    return null
  }
}

export function setSessionCookie(token: string) {
  const oneWeek = 7 * 24 * 60 * 60
  return {
    name: 'ms_session',
    value: token,
    httpOnly: true,
    path: '/',
    maxAge: oneWeek,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
  }
}

export function clearSessionCookie() {
  return {
    name: 'ms_session',
    value: '',
    httpOnly: true,
    path: '/',
    maxAge: 0,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
  }
}
