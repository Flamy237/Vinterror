import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export async function GET() {
  try {
    // Tester la connexion à la base de données
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'vinterro'
    });

    // Tester une requête simple
    const [rows] = await connection.execute('SELECT 1 + 1 as result');
    
    await connection.end();

    return NextResponse.json({
      success: true,
      message: 'Connexion API et BD réussie !',
      data: rows
    });
  } catch (error) {
    console.error('Erreur:', error);
    return NextResponse.json({
      success: false,
      message: 'Erreur de connexion',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    }, { status: 500 });
  }
}