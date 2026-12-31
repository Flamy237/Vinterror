import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs' // 👈 Assure-toi que l'import correspond à ta bibliothèque (ex: 'bcrypt' ou 'bcryptjs')

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: 'vinterro',
});

export async function POST(request: Request) {
  try {
    const { email, code, newPassword } = await request.json();

    if (!email || !code || !newPassword) {
      return NextResponse.json({ message: 'Données incomplètes' }, { status: 400 });
    }

    // 1. Re-vérifier la validité du code
    const [users]: any = await pool.query(
      'SELECT id_utilisateur FROM utilisateur WHERE email = ? AND reset_token = ? AND reset_token_expires > NOW()',
      [email, code]
    );

    if (users.length === 0) {
      return NextResponse.json({ message: 'Action non autorisée ou code expiré' }, { status: 400 });
    }

    // 2. 🔒 Hachage sécurisé du nouveau mot de passe
    console.log('🔐 Hachage du nouveau mot de passe...');
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds); 

    // 3. Mettre à jour le mot de passe haché et nettoyer les tokens
    await pool.query(
      'UPDATE utilisateur SET mot_de_passe = ?, reset_token = NULL, reset_token_expires = NULL WHERE email = ?',
      [hashedPassword, email]
    );

    console.log(`✅ Mot de passe modifié et haché avec succès pour ${email}`);

    return NextResponse.json({ message: 'Mot de passe modifié avec succès' }, { status: 200 });

  } catch (error) {
    console.error('❌ Erreur Reset Password API:', error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}