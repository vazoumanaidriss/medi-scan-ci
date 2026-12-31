import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken } from '@/lib/auth'

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Routes protégées : espace pharmacien / admin
  if (pathname.startsWith('/pharmacien')) {
    const token = req.cookies.get('ms_session')?.value
    if (!token) {
      const url = new URL('/auth/signin', req.url)
      url.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(url)
    }

    const payload = await verifyToken(token)
    if (!payload || (payload.role !== 'pharmacien' && payload.role !== 'admin')) {
      return NextResponse.redirect(new URL('/auth/signin', req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/pharmacien/:path*'],
}
