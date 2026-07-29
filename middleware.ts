import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose'; // ✅ Compatible Edge Runtime

const JWT_SECRET = process.env.JWT_SECRET || 'votre_secret_jwt_temporaire';

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // 1. Laisser passer les routes publiques
  if (pathname.startsWith('/api/auth') || pathname === '/login') {
    return NextResponse.next();
  }

  // 2. Protection des pages d'interface /admin
  if (pathname.startsWith('/admin')) {
    if (!token) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      // ✅ Encodage de la clé secrète pour jose
      const secretKey = new TextEncoder().encode(JWT_SECRET);
      const { payload } = await jwtVerify(token, secretKey);

      if (!payload || payload.role !== 'admin') {
        console.log('⚠️ Accès refusé : Rôle insuffisant ou token invalide');
        return NextResponse.redirect(new URL('/login', request.url));
      }
    } catch (error) {
      console.error('❌ Erreur Middleware Edge JWT:', error);
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // 3. Protection des routes API d'administration (/api/admin)
  if (pathname.startsWith('/api/admin')) {
    if (!token) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    try {
      const secretKey = new TextEncoder().encode(JWT_SECRET);
      const { payload } = await jwtVerify(token, secretKey);

      if (!payload || payload.role !== 'admin') {
        return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
      }
    } catch (error) {
      return NextResponse.json({ error: 'Token invalide ou expiré' }, { status: 401 });
    }
  }

  return NextResponse.next();
}

// 4. Définition des routes observées
export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*', '/api/auth/me']
};