import jwt from 'jsonwebtoken';
import { query } from './db';
import { Utilisateur } from '../types';
import mysql from 'mysql2';

const JWT_SECRET = process.env.JWT_SECRET || 'votre_secret_jwt_tres_long_et_securise';

export function generateToken(user: any) {
  return jwt.sign(
    { 
      id: user.id_utilisateur, 
      email: user.email,
      role: user.role || 'client',
      nom: user.nom,
      prenom: user.prenom
    }, 
    JWT_SECRET, 
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

// export async function hashPassword(password: string) {
//   return await bcrypt.hash(password, 10);
// }

// export async function comparePassword(password: string, hash: string) {
//   return await bcrypt.compare(password, hash);
// }

export async function getUserByEmail(email: string): Promise<(Utilisateur & { role: string }) | null> {
  try {
    // Chercher d'abord dans les admins
    const admins = await query<mysql.RowDataPacket[]>(
      `SELECT u.*, 'admin' as role FROM utilisateur u 
       INNER JOIN administrateur a ON u.id_utilisateur = a.id_admin 
       WHERE u.email = ?`,
      [email]
    );
    
    if (admins && admins.length > 0) {
      return admins[0] as Utilisateur & { role: string };
    }
    
    // Sinon chercher dans les clients
    const clients = await query<mysql.RowDataPacket[]>(
      `SELECT u.*, 'client' as role FROM utilisateur u 
       WHERE u.email = ?`,
      [email]
    );
    
    return clients && clients.length > 0 ? (clients[0] as Utilisateur & { role: string }) : null;
  } catch (error) {
    //j'ai modifier r//
    console.error('Erreu getUserByEmail:', error);
    return null;
  }
}