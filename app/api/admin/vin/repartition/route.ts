import { NextResponse } from 'next/server';
import { query } from '../../../../lib/db'; // ✅ Chemin relatif direct à 4 niveaux vers ton pool
import mysql from 'mysql2/promise';

export async function GET() {
  try {
    // Calculer le chiffre d'affaires cumulé par catégorie
    const ventes = await query<mysql.RowDataPacket[]>(`
      SELECT 
        cat.nom_categorie,
        COALESCE(SUM(lc.quantite * lc.prix_unitaire), 0) as total
      FROM commande c
      JOIN ligne_commande lc ON c.id_vente = lc.id_vente
      JOIN vin v ON lc.id_vin = v.id_vin
      JOIN categorie cat ON v.id_categorie = cat.id_categorie
      GROUP BY cat.id_categorie, cat.nom_categorie
    `);

    // Calcul du chiffre d'affaires global toutes catégories confondues
    const totalGeneral = ventes.reduce(
      (acc, curr) => acc + parseFloat(curr.total), 
      0
    );

    // Initialisation de la structure attendue par l'AdminDashboard
    const data = {
      rouge: 0,
      blanc: 0,
      rose: 0,
      champagne: 0
    };

    // Si nous avons des ventes enregistrées, on calcule les répartitions réelles
    if (totalGeneral > 0) {
      ventes.forEach((item) => {
        const pourcentage = Math.round((parseFloat(item.total) / totalGeneral) * 100);
        const cat = item.nom_categorie?.toLowerCase() || '';
        
        if (cat.includes('rouge')) data.rouge = pourcentage;
        else if (cat.includes('blanc')) data.blanc = pourcentage;
        else if (cat.includes('rosé') || cat.includes('rose')) data.rose = pourcentage;
        else if (cat.includes('champagne')) data.champagne = pourcentage;
      });
    }

    return NextResponse.json(data);

  } catch (error) {
    console.error('❌ Erreur API Répartition:', error);
    // En cas d'erreur de base de données, retour de secours équitable (25% partout)
    return NextResponse.json({
      rouge: 25,
      blanc: 25,
      rose: 25,
      champagne: 25
    });
  }
}