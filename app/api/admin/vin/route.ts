import { NextResponse } from 'next/server';
import { query } from '../../../lib/db'; // ✅ Connecté à ton lib/db.ts réparé
import mysql from 'mysql2/promise';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';
import { revalidatePath } from 'next/cache';

// ✅ Force Next.js à charger les données en direct de MySQL (vinterro) sans passer par le cache
export const dynamic = 'force-dynamic';

// ==========================================
// Créer / Ajouter un nouveau vin (POST)
// ==========================================
export async function POST(request: Request) {
  try {
    let nom_vin, description_vin, prix, stock, id_categorie, photo;
    let imageFile = null;

    // Vérifier le Content-Type pour savoir comment lire les données
    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      // Cas 1: C'est du FormData (formulaire classique avec fichier image)
      const formData = await request.formData();
      nom_vin = formData.get('nom_vin') as string;
      description_vin = formData.get('description_vin') as string;
      prix = parseFloat(formData.get('prix') as string);
      stock = parseInt(formData.get('stock') as string);
      id_categorie = parseInt(formData.get('id_categorie') as string);
      
      // Support robuste pour récupérer le fichier
      imageFile = (formData.get('image') || formData.get('photo')) as File | null;
      photo = typeof formData.get('photo') === 'string' ? (formData.get('photo') as string) : '';
    } else {
      // Cas 2: C'est du JSON pur
      const data = await request.json();
      nom_vin = data.nom_vin;
      description_vin = data.description_vin;
      prix = data.prix;
      stock = data.stock;
      id_categorie = data.id_categorie;
      photo = data.photo || data.image || '';
    }

    console.log('📝 Données reçues pour création:', { nom_vin, prix, stock, id_categorie });

    // Validation des données obligatoires avant d'attaquer MySQL
    if (!nom_vin || !description_vin || isNaN(prix) || isNaN(stock) || isNaN(id_categorie)) {
      return NextResponse.json(
        { message: 'Tous les champs sont requis et doivent être valides.' },
        { status: 400 }
      );
    }

    let imagePath = photo;

    // Traitement et sauvegarde physique du fichier image
    if (imageFile && imageFile.size > 0 && typeof imageFile.arrayBuffer === 'function') {
      console.log('📸 Fichier image détecté:', imageFile.name, imageFile.size);

      if (!imageFile.type.startsWith('image/')) {
        return NextResponse.json(
          { message: 'Le fichier doit être une image valide.' },
          { status: 400 }
        );
      }

      if (imageFile.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { message: 'L\'image ne doit pas dépasser 5Mo.' },
          { status: 400 }
        );
      }

      const timestamp = Date.now();
      const extension = imageFile.name.split('.').pop();
      const fileName = `vin_${timestamp}.${extension}`;
      
      // Définition du chemin dans le dossier public/ pour éviter le bug des images 404
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'vins');
      const filePath = path.join(uploadDir, fileName);
      
      if (!existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true });
      }

      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(filePath, buffer);
      
      imagePath = `/uploads/vins/${fileName}`;
      console.log('✅ Image enregistrée avec succès dans le dossier public:', imagePath);
    }

    // Insertion directe dans ta table 'vin' de ta vraie base 'vinterro'
    const result = await query<mysql.ResultSetHeader>(
      `INSERT INTO vin (nom_vin, description_vin, prix, stock, id_categorie, photo)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nom_vin, description_vin, prix, stock, id_categorie, imagePath || null]
    );

    console.log('🎉 [MySQL] Vin correctement inséré ! ID généré :', result.insertId);

    // Force Next.js à actualiser instantanément l'interface graphique du catalogue admin
    revalidatePath('/admin/vins');

    return NextResponse.json({
      success: true,
      message: 'Vin inséré avec succès en base de données',
      id: result.insertId,
      imagePath
    }, { status: 201 });

  } catch (error) {
    console.error('❌ Erreur POST vin:', error);
    return NextResponse.json(
      { message: 'Erreur serveur: ' + (error instanceof Error ? error.message : 'Erreur inconnue') },
      { status: 500 }
    );
  }
}

// ==========================================
// Récupérer la liste complète des vins (GET)
// ==========================================
export async function GET() {
  try {
    // Récupération en temps réel avec jointure pour afficher le nom de la catégorie
    const vins = await query<mysql.RowDataPacket[]>(`
      SELECT v.*, c.nom_categorie 
      FROM vin v
      LEFT JOIN categorie c ON v.id_categorie = c.id_categorie
      ORDER BY v.id_vin DESC
    `);

    return NextResponse.json(vins);

  } catch (error) {
    console.error('❌ Erreur GET tous les vins:', error);
    return NextResponse.json(
      { message: 'Une erreur interne est survenue lors de la récupération des vins.' },
      { status: 500 }
    );
  }
}