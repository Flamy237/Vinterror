import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import { Resend } from 'resend'; // 👈 1. Importation de Resend

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: 'vinterro',
});

// 2. Initialisation avec ta clé API sécurisée
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ message: "L'email est requis" }, { status: 400 });
    }

    const [users]: any = await pool.query('SELECT id_utilisateur FROM utilisateur WHERE email = ?', [email]);
    
    if (users.length === 0) {
      return NextResponse.json({ message: 'Code envoyé si le compte existe.' }, { status: 200 });
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query(
      'UPDATE utilisateur SET reset_token = ?, reset_token_expires = ? WHERE email = ?',
      [randomCode, expires, email]
    );

    // 👈 3. REMPLACE LE CONSOLE.LOG PAR LE VRAI ENVOI D'EMAIL
    try {
      await resend.emails.send({
        from: 'Vinterro <onboarding@resend.dev>', // Au début, Resend t'impose cette adresse de test
        to: email,
        subject: '🔐 Votre code de récupération Vinterro',
        html: `
          <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
            <h2 style="color: #800020; text-align: center;">VINTERRO</h2>
            <p>Bonjour,</p>
            <p>Vous avez demandé la réinitialisation de votre mot de passe. Voici votre code de vérification secret :</p>
            <div style="text-align: center; margin: 30px 0;">
              <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; background-color: #f1f5f9; padding: 10px 20px; border-radius: 4px; border: 1px dashed #cbd5e1; color: #334155;">
                ${randomCode}
              </span>
            </div>
            <p style="color: #64748b; font-size: 14px; text-align: center;">Ce code est strictement confidentiel et expire dans 15 minutes.</p>
          </div>
        `,
      });
      console.log(`✉️ Vrai email envoyé avec succès à ${email}`);
    } catch (mailError) {
      console.error("❌ Échec de l'envoi de l'email via Resend:", mailError);
      // On ne bloque pas l'utilisateur sur le front, mais on garde une trace du problème d'envoi
    }

    return NextResponse.json({ message: 'Code de vérification envoyé avec succès' }, { status: 200 });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'Erreur interne du serveur' }, { status: 500 });
  }
}