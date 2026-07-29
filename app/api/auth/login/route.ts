import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs'; // 🔐 Pour la comparaison sécurisée

const JWT_SECRET = process.env.JWT_SECRET || 'votre_secret_jwt_temporaire';

// Configuration du Pool de connexion pour économiser les ressources de la BD vinterro
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'vinterro',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    console.log('🔐 Tentative de connexion sécurisée pour:', email);

    // 1. Récupération de l'utilisateur avec son rôle
    const [users] = await pool.execute(
      `SELECT u.*, 
        CASE WHEN a.id_admin IS NOT NULL THEN 'admin' ELSE 'client' END as role
       FROM utilisateur u
       LEFT JOIN administrateur a ON u.id_utilisateur = a.id_admin
       WHERE u.email = ?`,
      [email]
    ) as mysql.RowDataPacket[];

    if (users.length === 0) {
      return NextResponse.json(
        { message: 'Email ou mot de passe incorrect' },
        { status: 401 }
      );
    }

    const user = users[0];

    // 2. Vérification sécurisée du mot de passe haché avec bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.mot_de_passe);
    
    // 💡 NOTE DE TRANSITION : Si tes mots de passe actuels en base sont encore en clair, 
    // utilise temporairement : const isPasswordValid = (user.mot_de_passe === password);
    // Mais passe à bcrypt dès que la route register est prête !

    if (!isPasswordValid) {
      console.log('❌ Mot de passe incorrect');
      return NextResponse.json(
        { message: 'Email ou mot de passe incorrect' },
        { status: 401 }
      );
    }

    console.log('✅ Mot de passe valide. Rôle:', user.role);

    // 3. Génération du Jeton JWT
    const token = jwt.sign(
      {
        id: user.id_utilisateur,
        email: user.email,
        role: user.role,
        nom: user.nom,
        prenom: user.prenom
      },
      JWT_SECRET,
      { expiresIn: '1d' } // 24 heures suffisent largement pour une session admin
    );

    // Nettoyage de l'objet utilisateur pour le frontend
    const { mot_de_passe, ...userWithoutPassword } = user;
    const userForFrontend = {
      ...userWithoutPassword,
      id: userWithoutPassword.id_utilisateur
    };

    // 4. Création de la réponse avec injection du Cookie Sécurisé pour le Middleware
    const response = NextResponse.json({
      success: true,
      user: userForFrontend,
      token
    });

    // Configuration du cookie de session (Invisible en JS, transmis au Middleware automatiquement)
    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true, // Protège contre les attaques XSS (le JS du front ne peut pas le voler)
      secure: process.env.NODE_ENV === 'production', // Uniquement en HTTPS en production
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 // 24 heures en secondes
    });

    return response;

  } catch (error) {
    console.error('❌ Erreur serveur sur la route login:', error);
    return NextResponse.json(
      { message: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}