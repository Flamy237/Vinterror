'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Toaster } from 'react-hot-toast'; // À retirer si déjà présent dans le layout global racine
import toast from 'react-hot-toast';
import './admin.css';

// ... (Conserve tes composants d'icônes SVG ici à l'identique)
const HomeIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);
const WineIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M8 22h8M12 11v11M8 4h8M6 2h12M8 8h8M6 2v6c0 4 6 4 6 4s6 0 6-4V2" />
  </svg>
);
const UsersIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const OrdersIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M3 9h18M9 21V9" />
  </svg>
);
const StatsIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2" />
    <circle cx="12" cy="16" r="5" />
    <path d="M12 11v5" />
  </svg>
);
const LogoutIcon = () => (
  <svg className="modal-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);
const CloseIcon = () => (
  <svg className="modal-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const MenuIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg className="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    {isOpen ? (
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
    ) : (
      <path d="M5 9L12 18L19 9" strokeLinecap="round" strokeLinejoin="round" />
    )}
  </svg>
);

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: HomeIcon },
  { name: 'Vins', href: '/admin/vins', icon: WineIcon },
  { name: 'Utilisateurs', href: '/admin/utilisateurs', icon: UsersIcon },
  { name: 'Commandes', href: '/admin/commandes', icon: OrdersIcon },
  { name: 'Statistiques', href: '/admin/statistiques', icon: StatsIcon },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  
  const [user, setUser] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true); // Bloque le flash de contenu non autorisé

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: ''
  });

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      router.replace('/login'); // Utilise .replace pour éviter un retour arrière vers une page bloquée
    } else {
      const userData = JSON.parse(currentUser);
      setUser(userData);
      setFormData({
        nom: userData.nom || '',
        prenom: userData.prenom || '',
        email: userData.email || '',
        telephone: userData.telephone || ''
      });
      setIsCheckingAuth(false);
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    setUser(null);
    setIsModalOpen(false);
    router.replace('/login');
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/users/${user.id_utilisateur}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (res.ok) {
        const updatedUser = { ...user, ...formData };
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        setUser(updatedUser);
        toast.success('Profil mis à jour avec succès');
        setIsModalOpen(false);
      } else {
        toast.error(data.message || 'Erreur lors de la mise à jour');
      }
    } catch (error) {
      toast.error('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // ✅ Évite les fuites de données pendant que le script vérifie l'auth
  if (isCheckingAuth || !user) {
    return (
      <div className="loading-container">
        <div className="wine-loader">
          <div className="loader-bottle"></div>
          <p>Chargement de votre cave...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <Toaster position="top-right" />
      
      <button 
        className={`menu-button ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Menu"
      >
        <div className="menu-button-inner">
          <MenuIcon isOpen={sidebarOpen} />
        </div>
      </button>

      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span>V</span>
          </div>
          <Link href="/">
            <img src="../assets/images/logo_vinterror.png" alt="VinTerror Logo" className="logo" />
          </Link>
        </div>

        <nav className="sidebar-nav">
          <ul>
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={isActive ? 'active' : ''}
                    onClick={() => {
                      if (window.innerWidth <= 768) {
                        setSidebarOpen(false);
                      }
                    }}
                  >
                    <Icon />
                    <span>{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="status-indicator"></div>
          <span>Système opérationnel</span>
        </div>
      </aside>

      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

      <header className="admin-navbar">
        <div className="navbar-left">
          <Link href="/">
            <img src="../assets/images/logo_vinterror.png" alt="VinTerror Logo" className="logo" />
          </Link>
        </div>

        <div className="user-menu">
          <button className="user-button" onClick={() => setIsModalOpen(true)}>
            <div className="user-avatar">
              <span>{user?.prenom?.[0] || ''}{user?.nom?.[0] || ''}</span>
            </div>
            <div className="user-info">
              <span className="user-name">{user?.prenom} {user?.nom}</span>
              <span className="user-role">Administrateur</span>
            </div>
          </button>
        </div>
      </header>

      <main className={`admin-main ${sidebarOpen ? 'sidebar-open' : ''}`}>
        {children}
      </main>

      {/* Modal de profil */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Mon Profil</h3>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                <CloseIcon />
              </button>
            </div>

            <div className="modal-body">
              <div className="profile-avatar-large">
                <span>{user?.prenom?.[0] || ''}{user?.nom?.[0] || ''}</span>
              </div>

              <form onSubmit={handleUpdateProfile} className="profile-form">
                <div className="form-group">
                  <label htmlFor="nom">Nom</label>
                  <input type="text" id="nom" name="nom" value={formData.nom} onChange={handleChange} required />
                </div>

                <div className="form-group">
                  <label htmlFor="prenom">Prénom</label>
                  <input type="text" id="prenom" name="prenom" value={formData.prenom} onChange={handleChange} required />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required />
                </div>

                <div className="form-group">
                  <label htmlFor="telephone">Téléphone</label>
                  <input type="tel" id="telephone" name="telephone" value={formData.telephone} onChange={handleChange} />
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>Annuler</button>
                  <button type="submit" className="btn-save" disabled={loading}>
                    {loading ? 'Mise à jour...' : 'Mettre à jour'}
                  </button>
                </div>
              </form>

              <div className="modal-divider"></div>

              <button className="modal-logout-btn" onClick={handleLogout}>
                <LogoutIcon />
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}