import { NextResponse } from 'next/server';
import { query } from '../../lib/db'; // ✅ Chemin relatif direct à 4 niveaux vers ton pool unifié
import mysql from 'mysql2/promise';

// ==========================================
// Récupérer la liste des catégories (GET)
// ==========================================
export async function GET() {
  try {
    // Récupération des catégories ordonnées par nom via le pool global
    const categories = await query<mysql.RowDataPacket[]>(
      'SELECT id_categorie, nom_categorie FROM categorie ORDER BY nom_categorie'
    );

    return NextResponse.json(categories);
    
  } catch (error) {
    console.error('❌ Erreur GET catégories:', error);
    return NextResponse.json(
      { message: 'Une erreur interne est survenue lors de la récupération des catégories.' },
      { status: 500 }
    );
  }
}