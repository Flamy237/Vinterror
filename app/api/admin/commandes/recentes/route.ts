// api/admin/commande/route.ts
import { NextResponse } from 'next/server';
import { query } from '../../../../lib/db'; // ✅ Sécurisé par chemin relatif direct (4 niveaux de dossier)
import mysql from 'mysql2/promise';

export async function GET() {
  try {
    // Exécution de la requête via la fonction utilitaire du pool
    // Typage explicite avec RowDataPacket[] car c'est un SELECT
    const commandes = await query<mysql.RowDataPacket[]>(`
      SELECT 
        c.id_vente,
        c.id_client,
        CONCAT(u.prenom, ' ', u.nom) as nom_client,
        c.date_vente,
        COALESCE(SUM(lc.quantite * lc.prix_unitaire), 0) as total,
        c.statut
      FROM commande c
      INNER JOIN utilisateur u ON c.id_client = u.id_utilisateur
      LEFT JOIN ligne_commande lc ON c.id_vente = lc.id_vente
      GROUP BY 
        c.id_vente, 
        c.id_client, 
        u.prenom, 
        u.nom, 
        c.date_vente, 
        c.statut
      ORDER BY c.date_vente DESC
      LIMIT 10
    `);

    // Retourne directement le résultat au format JSON
    return NextResponse.json(commandes);
  } catch (error) {
    console.error('❌ Erreur commandes:', error);
    return NextResponse.json(
      { message: 'Une erreur interne est survenue lors de la récupération des commandes.' },
      { status: 500 }
    );
  }
}