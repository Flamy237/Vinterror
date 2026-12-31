import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export async function POST(request: Request) {
  let connection;
  
  try {
    const { email } = await request.json();

    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'vinterro'
    });

    const [users] = await connection.execute(
      'SELECT id_utilisateur FROM utilisateur WHERE email = ?',
      [email]
    ) as mysql.RowDataPacket[];

    return NextResponse.json({
      exists: users.length > 0,
      userId: users.length > 0 ? users[0].id_utilisateur : null
    });

  } catch (error) {
    console.error('Erreur:', error);
    return NextResponse.json(
      { exists: false, userId: null, message: 'Erreur serveur' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}