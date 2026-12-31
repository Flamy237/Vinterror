// app/api/admin/users/[id]/route.ts
import { NextResponse } from 'next/server';
import pool from '../../../../lib/db'; // ✅ Chemin relatif direct à 4 niveaux
import mysql from 'mysql2/promise';

interface RouteContext {
  params: {
    id: string;
  };
}

// ==========================================
// Mettre à jour le rôle (PUT)
// ==========================================
export async function PUT(request: Request, { params }: RouteContext) {
  let connection: mysql.PoolConnection | null = null;
  
  try {
    const id = parseInt(params.id);
    const { role } = await request.json();

    if (isNaN(id)) {
      return NextResponse.json({ message: 'Identifiant invalide' }, { status: 400 });
    }

    // Récupération d'une connexion dédiée du pool pour piloter la transaction
    connection = await pool.getConnection();

    // Vérifier si l'utilisateur existe
    const [users] = await connection.execute(
      'SELECT id_utilisateur FROM utilisateur WHERE id_utilisateur = ?',
      [id]
    ) as mysql.RowDataPacket[];

    if (users.length === 0) {
      connection.release();
      return NextResponse.json({ message: 'Utilisateur non trouvé' }, { status: 404 });
    }

    // Début de la transaction
    await connection.beginTransaction();

    try {
      if (role === 'admin') {
        // Vérifier s'il n'est pas déjà admin
        const [isAdmin] = await connection.execute(
          'SELECT id_admin FROM administrateur WHERE id_admin = ?',
          [id]
        ) as mysql.RowDataPacket[];

        if (isAdmin.length === 0) {
          await connection.execute(
            'INSERT INTO administrateur (id_admin, niveau_acces) VALUES (?, ?)',
            [id, 1]
          );
        }
      } else {
        // Retirer les droits admin
        await connection.execute(
          'DELETE FROM administrateur WHERE id_admin = ?',
          [id]
        );
      }

      await connection.commit();

      return NextResponse.json({ 
        success: true,
        message: 'Rôle mis à jour avec succès' 
      });

    } catch (transactionError) {
      await connection.rollback();
      throw transactionError;
    }

  } catch (error) {
    console.error('❌ Erreur PUT user:', error);
    return NextResponse.json(
      { message: 'Une erreur interne est survenue lors de la mise à jour du rôle.' },
      { status: 500 }
    );
  } finally {
    // ✅ Remise de la connexion dans le pool
    if (connection) connection.release();
  }
}

// ==========================================
// Supprimer un utilisateur (DELETE)
// ==========================================
export async function DELETE(request: Request, { params }: RouteContext) {
  let connection: mysql.PoolConnection | null = null;
  
  try {
    const id = parseInt(params.id);

    if (isNaN(id)) {
      return NextResponse.json({ message: 'Identifiant invalide' }, { status: 400 });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Supprimer les dépendances en cascade de manière séquentielle
      await connection.execute('DELETE FROM administrateur WHERE id_admin = ?', [id]);
      await connection.execute('DELETE FROM client WHERE id_client = ?', [id]);
      await connection.execute('DELETE FROM utilisateur WHERE id_utilisateur = ?', [id]);

      await connection.commit();

      return NextResponse.json({ 
        success: true,
        message: 'Utilisateur supprimé avec succès' 
      });

    } catch (transactionError) {
      await connection.rollback();
      throw transactionError;
    }

  } catch (error) {
    console.error('❌ Erreur DELETE user:', error);
    return NextResponse.json(
      { message: 'Une erreur interne est survenue lors de la suppression.' },
      { status: 500 }
    );
  } finally {
    // ✅ Remise de la connexion dans le pool
    if (connection) connection.release();
  }
}