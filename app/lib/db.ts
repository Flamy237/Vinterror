import mysql from 'mysql2/promise';

// Création du pool de connexion MySQL basé sur tes paramètres d'origine
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '', 
  database: 'vinterro', // ✅ Ajusté sur ton vrai nom sans le "r" en trop
  port: parseInt(process.env.MYSQL_PORT || '3306')
});

/**
 * Fonction générique query utilisée dans tout ton projet
 */
export async function query<T>(sql: string, values: any[] = []): Promise<T> {
  const [results] = await pool.execute(sql, values);
  return results as T;
}