import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyJWT, getSessionCookie } from '@/lib/auth'

// Paths that don't require authentication
const publicPaths = ['/login', '/signup', '/api/auth/login', '/api/auth/signup']

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  
  // Skip middleware for public paths
  if (publicPaths.some(publicPath => path.startsWith(publicPath))) {
    return NextResponse.next()
  }

  try {
    // Get session token from cookie
    const sessionToken = await getSessionCookie()
    
    if (!sessionToken) {
      // For API routes, return JSON error
      if (path.startsWith('/api')) {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        )
      } else {
        // For page routes, redirect to login
        return NextResponse.redirect(new URL('/login', request.url))
      }
    }

    // Verify JWT token
    const payload = await verifyJWT(sessionToken)
    
    if (!payload) {
      // For API routes, return JSON error
      if (path.startsWith('/api')) {
        return NextResponse.json(
          { error: 'Invalid or expired token' },
          { status: 401 }
        )
      } else {
        // For page routes, redirect to login
        return NextResponse.redirect(new URL('/login', request.url))
      }
    }

    // Add user info to request headers
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-user-id', payload.userId)
    requestHeaders.set('x-user-role', payload.role)

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  } catch (error) {
    console.error('Middleware error:', error)
    return NextResponse.json(
      { error: 'Authentication error' },
      { status: 401 }
    )
  }
}

// Configure which routes to run middleware on
export const config = {
  matcher: ['/dashboard/:path*', '/creator-dashboard/:path*', '/admin/:path*', '/api/:path*'],
}
