import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

// Configuration du Pool de connexion pour la base de données vinterro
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
  let connection;
  
  try {
    console.log('🔵 ÉTAPE 1: Réception de la requête d\'inscription');
    const body = await request.json();
    const { nom, prenom, email, password, role } = body;

    console.log('🔵 ÉTAPE 2: Validation des champs et de la sécurité du mot de passe');
    if (!nom || !prenom || !email || !password) {
      return NextResponse.json(
        { message: 'Tous les champs sont requis' },
        { status: 400 }
      );
    }

    // 🔒 Expression régulière : 8 caractères min, 1 majuscule, 1 minuscule, 1 chiffre, 1 caractère spécial
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!passwordRegex.test(password)) {
      console.log('❌ Échec de la validation : Mot de passe trop faible');
      return NextResponse.json(
        { message: 'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial (@$!%*?&).' },
        { status: 400 }
      );
    }

    console.log('🔵 ÉTAPE 3: Récupération d\'une connexion du Pool');
    connection = await pool.getConnection();

    console.log('🔵 ÉTAPE 4: Vérification de l\'existence de l\'email');
    const [existingUsers] = await connection.execute(
      'SELECT id_utilisateur FROM utilisateur WHERE email = ?',
      [email]
    ) as mysql.RowDataPacket[];

    if (existingUsers.length > 0) {
      console.log('❌ Email déjà utilisé:', email);
      return NextResponse.json(
        { message: 'Cet email est déjà utilisé' },
        { status: 400 }
      );
    }

    // 🔐 ÉTAPE SÉCURITÉ: Hachage du mot de passe robuste avant de l'enregistrer en base
    console.log('🔐 Hachage du mot de passe...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    console.log('🔵 ÉTAPE 5: Début de la transaction SQL');
    await connection.beginTransaction();

    try {
      console.log('🔵 ÉTAPE 6: Insertion dans la table utilisateur');
      const [result] = await connection.execute(
        `INSERT INTO utilisateur (nom, prenom, email, mot_de_passe, telephone) 
         VALUES (?, ?, ?, ?, ?)`,
        [nom, prenom, email, hashedPassword, ''] // Injection du mot de passe sécurisé
      ) as mysql.ResultSetHeader[];

      const userId = result.insertId;
      console.log('✅ Utilisateur créé avec ID:', userId);

      console.log('🔵 ÉTAPE 7: Attribution du rôle lié');
      if (role === 'admin') {
        await connection.execute(
          `INSERT INTO administrateur (id_admin, niveau_acces) VALUES (?, ?)`,
          [userId, 1]
        );
        console.log('✅ Rôle Administrateur enregistré');
      } else {
        await connection.execute(
          `INSERT INTO client (id_client, adresse, ville, pays) VALUES (?, ?, ?, ?)`,
          [userId, '', '', '']
        );
        console.log('✅ Rôle Client enregistré');
      }

      console.log('🔵 ÉTAPE 8: Validation finale (Commit)');
      await connection.commit();
      console.log('✅ Inscription validée en base de données');

      return NextResponse.json({
        success: true,
        message: role === 'admin' ? 'Compte administrateur créé' : 'Compte créé',
        userId
      });

    } catch (error) {
      console.log('❌ Erreur lors des insertions, annulation complète (Rollback)');
      await connection.rollback();
      throw error;
    }

  } catch (error) {
    console.error('❌ ERREUR API REGISTER:', error);
    return NextResponse.json(
      { message: 'Erreur serveur: ' + (error instanceof Error ? error.message : 'Erreur inconnue') },
      { status: 500 }
    );
  } finally {
    if (connection) {
      connection.release();
      console.log('🔵 Connexion relâchée dans le pool');
    }
  }
}