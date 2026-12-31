// api/stats/route.ts
import { NextResponse } from 'next/server';
import { query } from '../../../lib/db'; // Ajuste le chemin relatif si besoin (ex: '../../lib/db')
import mysql from 'mysql2/promise';

export async function GET() {
  try {
    // Une seule requête SQL combinée pour récupérer l'intégralité des statistiques du tableau de bord
    const results = await query<mysql.RowDataPacket[]>(`
      SELECT 
        (SELECT COUNT(*) FROM vin) as totalVins,
        (SELECT COUNT(*) FROM commande) as totalVentes,
        (
          (SELECT COUNT(*) FROM utilisateur) - (SELECT COUNT(*) FROM administrateur)
        ) as totalClients,
        (
          SELECT COALESCE(SUM(lc.quantite * lc.prix_unitaire), 0)
          FROM commande c
          LEFT JOIN ligne_commande lc ON c.id_vente = lc.id_vente
          WHERE MONTH(c.date_vente) = MONTH(CURRENT_DATE())
            AND YEAR(c.date_vente) = YEAR(CURRENT_DATE())
        ) as revenusMois,
        (
          SELECT COUNT(*) 
          FROM commande 
          WHERE statut = 'en_attente' OR statut IS NULL
        ) as commandesEnAttente
    `);

    // Extraction des résultats (la requête renvoie un tableau contenant une seule ligne)
    const rawStats = results[0];

    const stats = {
      totalVentes: parseInt(rawStats?.totalVentes) || 0,
      totalVins: parseInt(rawStats?.totalVins) || 0,
      totalClients: Math.max(0, parseInt(rawStats?.totalClients) || 0),
      revenusMois: parseFloat(rawStats?.revenusMois) || 0,
      commandesEnAttente: parseInt(rawStats?.commandesEnAttente) || 0
    };

    return NextResponse.json(stats);

  } catch (error) {
    console.error('❌ Erreur lors de la récupération des statistiques:', error);
    
    // Retourne un statut 500 propre pour informer le client que le serveur rencontre un problème
    return NextResponse.json(
      { message: 'Impossible de charger les statistiques du tableau de bord.' },
      { status: 500 }
    );
  }
}