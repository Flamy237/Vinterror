'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import './forgot-password.css';

// Icônes SVG
const ArrowLeftIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const MailIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-10 7L2 7" />
  </svg>
);

const CheckIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const LockIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<'email' | 'code' | 'newPassword' | 'success'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState(['', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Gestionnaire pour le code à 4 chiffres
  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) return; // Ne permettre qu'un seul chiffre
    
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus sur le champ suivant
    if (value && index < 3) {
      const nextInput = document.getElementById(`code-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleCodeKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      prevInput?.focus();
    }
  };

  // Étape 1 : Demande de réinitialisation et génération du code (Côté Serveur)
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (res.ok) {
        toast.success('Code de vérification envoyé !');
        setStep('code');
      } else {
        toast.error(data.message || "Une erreur est survenue");
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  // Étape 2 : Vérification sécurisée du code (Côté Serveur)
  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const enteredCode = code.join('');

    try {
      const res = await fetch('/api/auth/verify-reset-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: enteredCode })
      });

      const data = await res.json();

      if (res.ok) {
        toast.success('Code vérifié avec succès');
        setStep('newPassword');
      } else {
        toast.error(data.message || 'Code incorrect ou expiré');
      }
    } catch (error) {
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  // Étape 3 : Soumission du nouveau mot de passe en base de données
  const handleNewPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (newPassword.length < 6) {
      toast.error('Le mot de passe doit contenir au moins 6 caractères');
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }

    try {
      const enteredCode = code.join('');
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: enteredCode, newPassword })
      });

      const data = await res.json();

      if (res.ok) {
        toast.success('Mot de passe modifié avec succès');
        setStep('success');
      } else {
        toast.error(data.message || 'Échec de la modification');
      }
    } catch (error) {
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  // Optionnel : Renvoi sécurisé d'un nouveau code
  const handleResendCode = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (res.ok) {
        toast.success('Nouveau code envoyé par email !');
        setCode(['', '', '', '']);
      } else {
        toast.error("Échec du renvoi du code");
      }
    } catch (error) {
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-card">
        {/* Partie gauche - Thème vin */}
        <div className="forgot-theme">
          <div className="theme-overlay"></div>
          <div className="theme-content">
            <div className="wine-bottles-showcase">
              <div className="bottle-silhouette"></div>
              <div className="wine-glass-silhouette"></div>
            </div>
            <h1 className="theme-title">VINTERRO</h1>
            <p className="theme-subtitle">Récupération de mot de passe</p>
            <div className="wine-stain stain-1"></div>
            <div className="wine-stain stain-2"></div>
          </div>
        </div>

        {/* Partie droite - Formulaire */}
        <div className="forgot-form-section">
          <Link href="/login" className="back-link">
            <ArrowLeftIcon />
            Retour à la connexion
          </Link>

          <div className="form-header">
            <h2>
              {step === 'email' && 'Mot de passe oublié ?'}
              {step === 'code' && 'Vérification'}
              {step === 'newPassword' && 'Nouveau mot de passe'}
              {step === 'success' && 'Succès !'}
            </h2>
            <p>
              {step === 'email' && 'Entrez votre email pour recevoir un code de vérification'}
              {step === 'code' && `Nous avons envoyé un code à 4 chiffres à ${email}`}
              {step === 'newPassword' && 'Choisissez un nouveau mot de passe sécurisé'}
              {step === 'success' && 'Votre mot de passe a été modifié avec succès'}
            </p>
          </div>

          {/* Étape 1 : Email */}
          {step === 'email' && (
            <form onSubmit={handleEmailSubmit} className="forgot-form">
              <div className="input-group">
                <label htmlFor="email">Adresse email</label>
                <div className="input-wrapper">
                  <MailIcon />
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre@email.com"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Envoi en cours...' : 'Envoyer le code'}
              </button>
            </form>
          )}

          {/* Étape 2 : Code de vérification */}
          {step === 'code' && (
            <form onSubmit={handleCodeSubmit} className="forgot-form">
              <div className="code-group">
                <label>Code de vérification</label>
                <div className="code-inputs">
                  {code.map((digit, index) => (
                    <input
                      key={index}
                      id={`code-${index}`}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleCodeChange(index, e.target.value)}
                      onKeyDown={(e) => handleCodeKeyDown(index, e)}
                      className="code-input"
                      required
                    />
                  ))}
                </div>
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Vérification...' : 'Vérifier le code'}
              </button>

              <button 
                type="button" 
                className="resend-link"
                onClick={handleResendCode}
                disabled={loading}
              >
                Renvoyer le code
              </button>
            </form>
          )}

          {/* Étape 3 : Nouveau mot de passe */}
          {step === 'newPassword' && (
            <form onSubmit={handleNewPasswordSubmit} className="forgot-form">
              <div className="input-group">
                <label htmlFor="newPassword">Nouveau mot de passe</label>
                <div className="input-wrapper">
                  <LockIcon />
                  <input
                    type="password"
                    id="newPassword"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="confirmPassword">Confirmer le mot de passe</label>
                <div className="input-wrapper">
                  <LockIcon />
                  <input
                    type="password"
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Modification...' : 'Modifier le mot de passe'}
              </button>
            </form>
          )}

          {/* Étape 4 : Succès */}
          {step === 'success' && (
            <div className="success-message">
              <div className="success-icon">
                <CheckIcon />
              </div>
              <p>Votre mot de passe a été modifié avec succès</p>
              <Link href="/login" className="login-link-btn">
                Se connecter
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}