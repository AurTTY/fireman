import { SignJWT, jwtVerify } from 'jose';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { COOKIE_NAME } from '@/lib/auth';
import { SESSAO_INATIVIDADE_MS } from '@/lib/constants';

export const runtime = 'nodejs';

const PUBLIC_PATHS = ['/login', '/register'];

function getSecretKey() {
  return new TextEncoder().encode(
    process.env.JWT_SECRET || 'fallback-secret'
  );
}

function generateJti() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/auth') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));
  const token = request.cookies.get(COOKIE_NAME)?.value;

  if (isPublic) {
    if (token) {
      try {
        await jwtVerify(token, getSecretKey());
        return NextResponse.redirect(new URL('/dashboard', request.url));
      } catch {
        return NextResponse.next();
      }
    }
    return NextResponse.next();
  }

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    const lastActivity = (payload.lastActivity as number) || 0;

    if (Date.now() - lastActivity > SESSAO_INATIVIDADE_MS) {
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete(COOKIE_NAME);
      return response;
    }

    const newToken = await new SignJWT({
      id: payload.id,
      nome: payload.nome,
      email: payload.email,
      role: payload.role,
      equipe: payload.equipe,
      lastActivity: Date.now(),
      jti: generateJti(),
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('24h')
      .sign(getSecretKey());

    const response = NextResponse.next();
    response.cookies.set(COOKIE_NAME, newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60,
      path: '/',
    });
    response.headers.set('x-user-id', payload.id as string);
    response.headers.set('x-user-role', payload.role as string);
    return response;
  } catch {
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete(COOKIE_NAME);
    return response;
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
