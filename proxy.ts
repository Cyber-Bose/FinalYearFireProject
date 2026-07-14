import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const userRole = request.cookies.get('user-role')?.value;

  // Paths requiring specific roles
  const isAdminPath = pathname.startsWith('/admin');
  const isUserPath = pathname.startsWith('/user');
  const isGuestPath = pathname.startsWith('/guest');
  const isAuthPath = pathname.startsWith('/login') || pathname.startsWith('/forgot-password') || pathname.startsWith('/get-started');

  // If trying to access admin pages
  if (isAdminPath) {
    if (!userRole) {
      return NextResponse.redirect(new URL('/get-started', request.url));
    }
    if (userRole !== 'admin') {
      if (userRole === 'user') {
        return NextResponse.redirect(new URL('/user', request.url));
      }
      return NextResponse.redirect(new URL('/guest', request.url));
    }
  }

  // If trying to access user pages
  if (isUserPath) {
    if (!userRole) {
      return NextResponse.redirect(new URL('/get-started', request.url));
    }
    if (userRole !== 'user') {
      if (userRole === 'admin') {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      return NextResponse.redirect(new URL('/guest', request.url));
    }
  }

  // If trying to access guest pages
  if (isGuestPath) {
    if (!userRole || userRole !== 'guest') {
      if (userRole === 'admin') {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      if (userRole === 'user') {
        return NextResponse.redirect(new URL('/user', request.url));
      }
      return NextResponse.redirect(new URL('/get-started', request.url));
    }
  }

  // If already authenticated and trying to access login/auth screens, redirect to their dashboards
  if (isAuthPath && userRole) {
    if (userRole === 'admin') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    if (userRole === 'user') {
      return NextResponse.redirect(new URL('/user', request.url));
    }
    if (userRole === 'guest') {
      return NextResponse.redirect(new URL('/guest', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/user/:path*', '/guest/:path*', '/login', '/forgot-password', '/get-started'],
};
