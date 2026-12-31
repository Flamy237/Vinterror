'use client';

import { useState, useEffect } from 'react';
import UserTable from '@/app/components/admin/UserTable';
import { Utilisateur } from '@/app/types';
import toast from 'react-hot-toast';
import './utilisateurs.css';

// Composants Icones et Spinner
const SearchIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const FilterIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3" />
  </svg>
);

const LoadingSpinner = () => (
  <div className="loading-spinner">
    <div className="spinner"></div>
  </div>
);

export default function UtilisateursPage() {
  const [users, setUsers] = useState<Utilisateur[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (!res.ok) throw new Error('Erreur chargement');
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      toast.error('Erreur lors du chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (id: number, newRole: string) => {
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      });

      if (res.ok) {
        toast.success('Rôle mis à jour avec succès');
        
        // ✅ Correction ici : alignement propre et typage pour supprimer le soulignement rouge de prevUsers
       setUsers((prevUsers: any[]) => 
  prevUsers.map(user => user.id === id ? { ...user, role: newRole } : user)
);
      } else {
        const data = await res.json();
        toast.error(data.message || 'Erreur lors de la mise à jour');
      }
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        toast.success('Utilisateur supprimé avec succès');
        
        // ✅ Correction ici : alignement propre pour le filtrage local
        setUsers((prevUsers: any[]) => prevUsers.filter(user => user.id !== id));
      } else {
        const data = await res.json();
        toast.error(data.message || 'Erreur lors de la suppression');
      }
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  // Sécurisation contre les valeurs null/undefined
  const filteredUsers = users.filter(user => {
    const nom = user.nom ?? '';
    const prenom = user.prenom ?? '';
    const email = user.email ?? '';
    
    const matchesSearch = `${nom} ${prenom} ${email}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
      
    const matchesRole = !selectedRole || user.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  if (loading) {
    return (
      <div className="loading-container">
        <LoadingSpinner />
        <p>Chargement des utilisateurs...</p>
      </div>
    );
  }

  return (
    <div className="utilisateurs-page">
      {/* En-tête */}
      <div className="page-header">
        <h1>Gestion des Utilisateurs</h1>
        <div className="header-stats">
          <div className="stat-badge">
            <span className="stat-label">Total</span>
            <span className="stat-value">{users.length}</span>
          </div>
          <div className="stat-badge">
            <span className="stat-label">Admins</span>
            <span className="stat-value">{users.filter(u => u.role === 'admin').length}</span>
          </div>
          <div className="stat-badge">
            <span className="stat-label">Clients</span>
            <span className="stat-value">{users.filter(u => u.role === 'client').length}</span>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="filters-section">
        <div className="search-wrapper">
          <SearchIcon />
          <input
            type="text"
            placeholder="Rechercher un utilisateur par nom, prénom ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-wrapper">
          <FilterIcon />
          <select
            className="filter-select"
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
          >
            <option value="">Tous les rôles</option>
            <option value="admin">Administrateurs</option>
            <option value="client">Clients</option>
          </select>
        </div>
      </div>

      {/* Résultats */}
      <div className="results-info">
        <p>{filteredUsers.length} utilisateur(s) trouvé(s)</p>
      </div>

      {/* Tableau des utilisateurs */}
      {filteredUsers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>Aucun utilisateur trouvé</h3>
          <p>Essayez de modifier vos critères de recherche</p>
        </div>
      ) : (
        <UserTable
          users={filteredUsers}
          onUpdateRole={handleUpdateRole}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}