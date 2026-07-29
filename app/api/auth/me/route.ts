import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/app/lib/auth';
import { query } from '@/app/lib/db';
import mysql from 'mysql2';

export async function GET() {
  try {
    const cookieStore = cookies();
    const token = (await cookieStore).get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Token invalide' }, { status: 401 });
    }

    const users = await query<mysql.RowDataPacket[]>(
      `SELECT u.id_utilisateur, u.nom, u.prenom, u.email, u.telephone,
        CASE WHEN a.id_admin IS NOT NULL THEN 'admin' ELSE 'client' END as role
       FROM utilisateur u
       LEFT JOIN administrateur a ON u.id_utilisateur = a.id_admin
       WHERE u.id_utilisateur = ?`,
      [(decoded as any).id]
    );

    if (!users || users.length === 0) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 });
    }

    return NextResponse.json({ user: users[0] });
  } catch (error) {
    console.error('Erreur auth me:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}