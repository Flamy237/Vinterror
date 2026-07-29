'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import './login.css';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  // 👁️ État pour afficher/masquer le mot de passe
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('currentUser', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);
        
        // 1. On applique le cookie de session de manière explicite
        document.cookie = `token=${data.token}; path=/; max-age=86400; SameSite=Lax;`;

        toast.success('Connexion réussie !');
        
        // 2. 🚀 Redirection native forcée pour que le middleware intercepte immédiatement le cookie
        setTimeout(() => {
          const params = new URLSearchParams(window.location.search);
          const callbackUrl = params.get('callbackUrl') || '/admin'; 
          
          window.location.href = callbackUrl;
        }, 300);

      } else {
        toast.error(data.message || 'Email ou mot de passe incorrect');
      }
    } catch (error) {
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Partie gauche - Thème vin */}
        <div className="login-theme">
          <div className="theme-overlay"></div>
          <div className="theme-content">
            <div className="wine-glass">
              <img src="/assets/images/bouteille-vin.png" alt="Bouteille de vin" />
            </div>
            <Link href="/">
              <img src="/assets/images/logo_vinterror.png" alt="VInterro Logo" className="logo-form" />
            </Link>
            <p className="theme-subtitle">"À chaque vin dégusté, une histoire à raconter"</p>
            <div className="wine-stain stain-1"></div>
            <div className="wine-stain stain-2"></div>
          </div>
        </div>

        {/* Partie droite - Formulaire de connexion */}
        <div className="login-form-section">
          <div className="form-header">
            <h2>Bienvenue</h2>
            <p>Connectez-vous à votre espace</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <label htmlFor="email">Email</label>
              <div className="input-wrapper">
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@vinterro.com"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="password">Mot de passe</label>
              <div className="input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="password-input"
                  required
                />
                {/* 👁️ Bouton de l'œil parfaitement positionné */}
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                  {showPassword ? (
                    /* Icône Œil barré (Masquer) */
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    /* Icône Œil ouvert (Afficher) */
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="checkbox-container">
                <input type="checkbox" />
                <span className="checkbox-text">Se souvenir de moi</span>
              </label>
              <Link href="/forgot-password" className="forgot-link">
                Mot de passe oublié ?
              </Link>
            </div>

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>

            <div className="demo-credentials">
              <p>
                <span className="demo-label">© 2026 :</span> <span className="demo-value">vinterro.</span> <span className="demo-separator">/</span> <span className="demo-value">Tous droits réservés.</span>
              </p>
            </div>

            <div className="register-link">
              <p>
                Pas encore de compte ? <Link href="/register">Créer un compte</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}