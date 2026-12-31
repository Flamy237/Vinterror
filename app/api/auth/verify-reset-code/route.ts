import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: 'vinterro',
});

export async function POST(request: Request) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json({ message: 'Données incomplètes' }, { status: 400 });
    }

    // 🔍 On cherche si l'utilisateur a ce code ET si le code n'est pas expiré
    const [users]: any = await pool.query(
      'SELECT id_utilisateur FROM utilisateur WHERE email = ? AND reset_token = ? AND reset_token_expires > NOW()',
      [email, code]
    );

    if (users.length === 0) {
      return NextResponse.json({ message: 'Code incorrect ou expiré' }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: 'Code valide' }, { status: 200 });

  } catch (error) {
    console.error('❌ Erreur Verify PIN API:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}