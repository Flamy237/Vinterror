'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import './registerClient.css';

// Icônes SVG personnalisées
const UserIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const MailIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-10 7L2 7" />
  </svg>
);

const LockIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const CheckIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const LoadingSpinner = () => (
  <svg className="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2v4M12 22v-4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M22 12h-4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
);

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'client'
  });
  
  // États pour les erreurs
  const [errors, setErrors] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    confirmPassword: '',
    general: ''
  });
  
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    
    // Effacer l'erreur du champ quand l'utilisateur tape
    setErrors({
      ...errors,
      [e.target.name]: '',
      general: ''
    });
  };

  const validateForm = () => {
    const newErrors = {
      nom: '',
      prenom: '',
      email: '',
      password: '',
      confirmPassword: '',
      general: ''
    };
    let isValid = true;

    if (!formData.nom) {
      newErrors.nom = 'Le nom est requis';
      isValid = false;
    }

    if (!formData.prenom) {
      newErrors.prenom = 'Le prénom est requis';
      isValid = false;
    }

    if (!formData.email) {
      newErrors.email = 'L\'email est requis';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email invalide';
      isValid = false;
    }

    if (!formData.password) {
      newErrors.password = 'Le mot de passe est requis';
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
      isValid = false;
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Veuillez confirmer le mot de passe';
      isValid = false;
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation côté client
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nom: formData.nom,
          prenom: formData.prenom,
          email: formData.email,
          password: formData.password,
          role: formData.role
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success('✅ Compte créé avec succès !');
        setTimeout(() => {
          router.push('/login');
        }, 1500);
      } else {
        // Gérer les erreurs de l'API
        if (data.message === 'Cet email est déjà utilisé') {
          setErrors({
            ...errors,
            email: 'Cet email est déjà utilisé'
          });
        } else {
          setErrors({
            ...errors,
            general: data.message || 'Erreur lors de la création'
          });
        }
      }
    } catch (error) {
      setErrors({
        ...errors,
        general: 'Erreur de connexion au serveur'
      });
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
              <img src="../assets/images/bouteille-vin.png" alt="VinTerror Logo" />
            </div>
            <a href="/">
              <img src="../assets/images/logo_vinterror.png" alt="VinTerror Logo" className="logo-form" />
            </a>
            <p className="theme-subtitle">"A Chaque vin dégusté une histoire à raconter"</p>
            <div className="wine-stain stain-1"></div>
            <div className="wine-stain stain-2"></div>
          </div>
        </div>

        {/* Partie droite - Formulaire d'inscription */}
        <div className="register-form-section">
          <div className="form-header">
            <h2>Devenir Sommelier</h2>
            <p>Créez votre espace personnel</p>
          </div>

          {errors.general && (
            <div className="error-general">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="name-row">
              <div className="input-group">
                <label htmlFor="nom">Nom</label>
                <div className="input-wrapper">
                  <UserIcon />
                  <input
                    type="text"
                    id="nom"
                    name="nom"
                    value={formData.nom}
                    onChange={handleChange}
                    placeholder="Votre nom"
                    className={errors.nom ? 'error' : ''}
                  
                  />
                </div>
                {errors.nom && <span className="error-message">{errors.nom}</span>}
              </div>

              <div className="input-group">
                <label htmlFor="prenom">Prénom</label>
                <div className="input-wrapper">
                  <UserIcon />
                  <input
                    type="text"
                    id="prenom"
                    name="prenom"
                    value={formData.prenom}
                    onChange={handleChange}
                    placeholder="Votre prénom"
                    className={errors.prenom ? 'error' : ''}
                   
                  />
                </div>
                {errors.prenom && <span className="error-message">{errors.prenom}</span>}
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="email">Email</label>
              <div className="input-wrapper">
                <MailIcon />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="votre@email.com"
                  className={errors.email ? 'error' : ''}
                 
                />
              </div>
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            <div className="input-group">
              <label htmlFor="password">Mot de passe</label>
              <div className="input-wrapper">
                <LockIcon />
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={errors.password ? 'error' : ''}
                  
                />
              </div>
              {errors.password && <span className="error-message">{errors.password}</span>}
            </div>

            <div className="input-group">
              <label htmlFor="confirmPassword">Confirmer</label>
              <div className="input-wrapper">
                <CheckIcon />
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={errors.confirmPassword ? 'error' : ''}
                 
                />
              </div>
              {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
            </div>

            {/* Champ caché pour le rôle admin */}
            <input type="hidden" name="role" value="admin" />

            <button 
              type="submit" 
              className="register-button"
              disabled={loading}
            >
              {loading ? <LoadingSpinner /> : 'Créer mon compte'}
            </button>

            <div className="login-link">
              <p>
                Déjà un compte ? <Link href="/login">Se connecter</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}