'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import './register.css';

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

const EyeIcon = ({ show }: { show: boolean }) => (
  show ? (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '1.25rem', height: '1.25rem' }}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '1.25rem', height: '1.25rem' }}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
  )
);

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'admin'
  });
  
  const [errors, setErrors] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    confirmPassword: '',
    general: ''
  });
  
  const [loading, setLoading] = useState(false);

  // 👁️ Gestion des yeux d'affichage indépendants
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    
    setErrors({
      ...errors,
      [e.target.name]: '',
      general: ''
    });
  };

  const validateForm = () => {
    const newErrors = { nom: '', prenom: '', email: '', password: '', confirmPassword: '', general: '' };
    let isValid = true;

    if (!formData.nom) { newErrors.nom = 'Le nom est requis'; isValid = false; }
    if (!formData.prenom) { newErrors.prenom = 'Le prénom est requis'; isValid = false; }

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
    } else {
      // 🔒 Validation stricte identique au backend
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!passwordRegex.test(formData.password)) {
        newErrors.password = 'Exige : 8 car. min, 1 majuscule, 1 minuscule, 1 chiffre et 1 car. spécial (@$!%*?&)';
        isValid = false;
      }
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
    if (!validateForm()) return;

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
        if (data.message === 'Cet email est déjà utilisé') {
          setErrors({ ...errors, email: 'Cet email est déjà utilisé' });
        } else {
          setErrors({ ...errors, general: data.message || 'Erreur lors de la création' });
        }
      }
    } catch (error) {
      setErrors({ ...errors, general: 'Erreur de connexion au serveur' });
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

        {/* Partie droite - Formulaire d'inscription */}
        <div className="register-form-section">
          <div className="form-header">
            <h2>Devenir Sommelier</h2>
            <p>Créez votre espace personnel</p>
          </div>

          {errors.general && <div className="error-general">{errors.general}</div>}

          <form onSubmit={handleSubmit}>
            <div className="name-row">
              <div className="input-group">
                <label htmlFor="nom">Nom</label>
                <div className="input-wrapper">
                  <UserIcon />
                  <input type="text" id="nom" name="nom" value={formData.nom} onChange={handleChange} placeholder="Votre nom" className={errors.nom ? 'error' : ''} />
                </div>
                {errors.nom && <span className="error-message">{errors.nom}</span>}
              </div>

              <div className="input-group">
                <label htmlFor="prenom">Prénom</label>
                <div className="input-wrapper">
                  <UserIcon />
                  <input type="text" id="prenom" name="prenom" value={formData.prenom} onChange={handleChange} placeholder="Votre prénom" className={errors.prenom ? 'error' : ''} />
                </div>
                {errors.prenom && <span className="error-message">{errors.prenom}</span>}
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="email">Email</label>
              <div className="input-wrapper">
                <MailIcon />
                <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} placeholder="votre@email.com" className={errors.email ? 'error' : ''} />
              </div>
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            <div className="input-group">
              <label htmlFor="password">Mot de passe</label>
              <div className="input-wrapper password-wrapper">
                <LockIcon />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`${errors.password ? 'error' : ''} password-input`}
                />
                <button type="button" className="password-toggle-btn" onClick={() => setShowPassword(!showPassword)}>
                  <EyeIcon show={showPassword} />
                </button>
              </div>
              {errors.password && <span className="error-message">{errors.password}</span>}
            </div>

            <div className="input-group">
              <label htmlFor="confirmPassword">Confirmer</label>
              <div className="input-wrapper password-wrapper">
                <CheckIcon />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`${errors.confirmPassword ? 'error' : ''} password-input`}
                />
                <button type="button" className="password-toggle-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <EyeIcon show={showConfirmPassword} />
                </button>
              </div>
              {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
            </div>

            <input type="hidden" name="role" value="admin" />

            <button type="submit" className="register-button" disabled={loading}>
              {loading ? <LoadingSpinner /> : 'Créer mon compte'}
            </button>

            <div className="login-link">
              <p>Déjà un compte ? <Link href="/login">Se connecter</Link></p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}