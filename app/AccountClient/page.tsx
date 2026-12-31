'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { defaultUsers } from '../data/mockData';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const [users] = useLocalStorage('users', defaultUsers);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      const user = users.find((u: any) => 
        u.email === formData.email && u.password === formData.password
      );

      if (user && user.role === 'admin') {
        localStorage.setItem('currentUser', JSON.stringify(user));
        toast.success('Connexion réussie !');
        router.push('/admin');
      } else {
        toast.error('Email ou mot de passe incorrect');
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Partie gauche - Thème vin */}
        <div className="login-theme">
          <div className="theme-overlay"></div>
          <div className="theme-content">
           
            
            {/* <div className="wine-bottle">
              <div className="bottle-neck"></div>
              <div className="bottle-body">
                <img src="'/assets/images/bouteille-vin(2).png'" alt="" />
                <div className="wine-level"></div>
              </div>
              <div className="bottle-label">
                
                <span>V</span>
              </div>
            </div> */}

            <div className="wine-glass">
               <img src="../assets/images/bouteille-vin.png" alt="VinTerror Logo"  />
            </div>

             <a href="/">
                        <img src="../assets/images/logo_vinterror.png" alt="VinTerror Logo" className="logo-form" />
                    </a>
            <p className="theme-subtitle">"A Chaque vin dégusté, une histoire à raconter"</p>
{/*             
            <div className="vine-decoration">
              <div className="vine-leaf leaf-1"></div>
              <div className="vine-leaf leaf-2"></div>
              <div className="vine-leaf leaf-3"></div>
              <div className="vine-leaf leaf-4"></div>
              <div className="vine-tendril"></div>
            </div> */}

            <div className="wine-stain stain-1"></div>
            <div className="wine-stain stain-2"></div>
          </div>
        </div>

        {/* Partie droite - Formulaire */}
        <div className="login-form-section">
          <div className="form-header">
            <h2>Bienvenue</h2>
            <p>Connectez-vous a votre histoire</p>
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
                  placeholder="Entrer votre email"
                  required
                />
               
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="password" aria-placeholder='entrer votre mot de passe'>Mot de passe</label>
              <div className="input-wrapper">
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                />
               
              </div>
            </div>

            <div className="form-options">
              <label className="checkbox-container">
                <input type="checkbox" />
                <span className="checkbox-text">Se souvenir de moi</span>
              </label>
              <Link href="/forgot-password" className="forgot-link">
                Mot de passe oublié?
              </Link>
            </div>

            <button 
              type="submit" 
              className="login-button"
              disabled={loading}
            >
              {loading ? (
                <span className="loading-spinner"></span>
              ) : (
                'Se connecter'
              )}
            </button>

            <div className="register-link">
              <p>
                Pas encore de compte ?{' '}
                <a href="/registerClient">Créer un compte</a>
              </p>
            </div>

            <div className="demo-credentials">
              <p>
                <span className="demo-label">© 2025:</span>
                <span className="demo-value">vinterror.</span>
                <span className="demo-separator">/</span>
                <span className="demo-value">Tous droits réservés.</span>
              </p>
            </div>
          </form>

          <div className="form-footer">
            <p>© 2025 VINTERROR. Tous droits réservés.</p>
          </div>
        </div>
      </div>
    </div>
  );
}