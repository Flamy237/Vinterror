// app/api/admin/ventes/route.ts
import { NextResponse } from 'next/server';
import { query } from '../../../../lib/db'; // ✅ Chemin relatif direct à 4 niveaux
import mysql from 'mysql2/promise';

export async function GET() {
  try {
    // 1. Récupérer les ventes agrégées par date sur les 7 derniers jours
    const ventesDb = await query<mysql.RowDataPacket[]>(`
      SELECT 
        DATE_FORMAT(c.date_vente, '%Y-%m-%d') as date,
        COALESCE(SUM(lc.quantite * lc.prix_unitaire), 0) as total
      FROM commande c
      LEFT JOIN ligne_commande lc ON c.id_vente = lc.id_vente
      WHERE c.date_vente >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
      GROUP BY DATE(c.date_vente)
      ORDER BY date ASC
    `);

    // 2. Indexer les résultats de la base de données par leur date pour un accès O(1)
    const ventesMap = new Map<string, number>();
    ventesDb.forEach((row) => {
      ventesMap.set(row.date, parseFloat(row.total) || 0);
    });

    // 3. Générer la liste exacte des 7 derniers jours (jusqu'à aujourd'hui)
    const labels: string[] = [];
    const data: number[] = [];
    const options: Intl.DateTimeFormatOptions = { weekday: 'short' }; // Ex: "lun.", "mar."

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      
      // Format ISO standard pour mapper la clé (YYYY-MM-DD)
      const isoDate = d.toISOString().split('T')[0];
      
      // Format textuel lisible pour le graphique (Ex: Lun, Mar)
      const label = d.toLocaleDateString('fr-FR', options).replace('.', '');
      const formatLabel = label.charAt(0).toUpperCase() + label.slice(1);

      labels.push(formatLabel);
      data.push(ventesMap.get(isoDate) || 0); // Associe le total ou 0 s'il n'y a pas eu de vente
    }

    // 4. On renvoie les données et les labels pour construire proprement le graphique
    return NextResponse.json({
      labels,
      data
    });

  } catch (error) {
    console.error('❌ Erreur ventes des 7 derniers jours:', error);
    return NextResponse.json(
      { message: 'Impossible de générer le rapport des ventes.' },
      { status: 500 }
    );
  }
}