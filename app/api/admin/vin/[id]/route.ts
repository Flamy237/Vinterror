import { NextResponse } from 'next/server';
import { query } from '../../../../lib/db'; // ✅ Chemin relatif direct à 4 niveaux
import mysql from 'mysql2/promise';
import { writeFile, unlink, mkdir } from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';

interface RouteContext {
  params: {
    id: string;
  };
}

// ==========================================
// Modifier un vin (PUT)
// ==========================================
export async function PUT(
  request: Request,
  { params }: RouteContext
) {
  try {
    const id = parseInt(params.id);
    let nom_vin, description_vin, prix, stock, id_categorie, photo;
    let imageFile = null;
    let existingImage = '';

    // Vérifier le Content-Type
    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      nom_vin = formData.get('nom_vin') as string;
      description_vin = formData.get('description_vin') as string;
      prix = parseFloat(formData.get('prix') as string);
      stock = parseInt(formData.get('stock') as string);
      id_categorie = parseInt(formData.get('id_categorie') as string);
      imageFile = formData.get('image') as File | null;
      existingImage = formData.get('existingImage') as string || '';
    } else {
      const data = await request.json();
      nom_vin = data.nom_vin;
      description_vin = data.description_vin;
      prix = data.prix;
      stock = data.stock;
      id_categorie = data.id_categorie;
      photo = data.photo || '';
      existingImage = data.existingImage || '';
    }

    console.log('📝 Modification vin ID:', id, { nom_vin, prix, stock });

    // Récupérer l'ancienne image via le pool global
    const oldVin = await query<mysql.RowDataPacket[]>(
      'SELECT photo FROM vin WHERE id_vin = ?',
      [id]
    );

    let imagePath = existingImage || '';

    if (imageFile && imageFile.size > 0) {
      // Traitement nouvelle image
      if (!imageFile.type.startsWith('image/')) {
        return NextResponse.json(
          { message: 'Le fichier doit être une image' },
          { status: 400 }
        );
      }

      if (imageFile.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { message: 'L\'image ne doit pas dépasser 5Mo' },
          { status: 400 }
        );
      }

      const timestamp = Date.now();
      const extension = imageFile.name.split('.').pop();
      const fileName = `vin_${timestamp}.${extension}`;
      
      const uploadDir = path.join(process.cwd(), 'public/uploads/vins');
      const filePath = path.join(uploadDir, fileName);
      
      if (!existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true });
      }

      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(filePath, buffer);
      
      imagePath = `/uploads/vins/${fileName}`;

      // Supprimer l'ancienne image du disque
      if (oldVin[0]?.photo) {
        const oldPath = path.join(process.cwd(), 'public', oldVin[0].photo);
        try {
          await unlink(oldPath);
        } catch (e) {}
      }
    }

    // Mise à jour de l'enregistrement dans la base de données
    await query(
      `UPDATE vin 
       SET nom_vin = ?, description_vin = ?, prix = ?, stock = ?, id_categorie = ?, photo = ?
       WHERE id_vin = ?`,
      [nom_vin, description_vin, prix, stock, id_categorie, imagePath, id]
    );

    return NextResponse.json({
      success: true,
      message: 'Vin modifié avec succès',
      imagePath
    });

  } catch (error) {
    console.error('❌ Erreur PUT:', error);
    return NextResponse.json(
      { message: 'Une erreur interne est survenue sur le serveur.' },
      { status: 500 }
    );
  }
}

// ==========================================
// Supprimer un vin (DELETE)
// ==========================================
export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  try {
    const id = parseInt(params.id);

    // Récupérer le chemin de la photo associée
    const vin = await query<mysql.RowDataPacket[]>(
      'SELECT photo FROM vin WHERE id_vin = ?',
      [id]
    );

    // Supprimer le fichier image du disque si présent
    if (vin[0]?.photo) {
      const imagePath = path.join(process.cwd(), 'public', vin[0].photo);
      try {
        await unlink(imagePath);
      } catch (e) {}
    }

    // Suppression de l'enregistrement
    await query('DELETE FROM vin WHERE id_vin = ?', [id]);

    return NextResponse.json({
      success: true,
      message: 'Vin supprimé avec succès'
    });

  } catch (error) {
    console.error('❌ Erreur DELETE:', error);
    return NextResponse.json(
      { message: 'Une erreur interne est survenue sur le serveur.' },
      { status: 500 }
    );
  }
}