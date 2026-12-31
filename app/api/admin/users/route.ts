// app/api/admin/users/route.ts
import { NextResponse } from 'next/server';
import { query } from '../../../../lib/db'; // ✅ Chemin relatif direct à 4 niveaux
import mysql from 'mysql2/promise'; // ✅ Version asynchrone unifiée pour les types

export async function GET() {
  try {
    // Récupération de la liste complète des utilisateurs avec rôles et adresses
    const users = await query<mysql.RowDataPacket[]>(`
      SELECT 
        u.id_utilisateur as id,
        u.nom,
        u.prenom,
        u.email,
        u.telephone,
        c.adresse,
        c.ville,
        c.pays,
        CASE WHEN a.id_admin IS NOT NULL THEN 'admin' ELSE 'client' END as role
      FROM utilisateur u
      LEFT JOIN client c ON u.id_utilisateur = c.id_client
      LEFT JOIN administrateur a ON u.id_utilisateur = a.id_admin
      ORDER BY u.id_utilisateur DESC
    `);

    // Renvoi de la liste au format JSON
    return NextResponse.json(users);

  } catch (error) {
    console.error('❌ Erreur GET users:', error);
    return NextResponse.json(
      { message: 'Une erreur interne est survenue lors du chargement des utilisateurs.' },
      { status: 500 }
    );
  }
}