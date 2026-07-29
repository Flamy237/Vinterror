'use client';

import { TrashIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import './UserTable.css';

interface User {
  id: number;
  nom?: string;
  prenom?: string;
  email: string;
  role: 'admin' | 'client' | string;
}

interface UserTableProps {
  users: User[];
  onUpdateRole: (id: number, newRole: string) => void;
  onDelete: (id: number) => void;
}

export default function UserTable({ users, onUpdateRole, onDelete }: UserTableProps) {
  
  // ✅ Génération sécurisée des initiales sans risque de crash
  const getInitials = (user: User) => {
    const p = user.prenom?.trim().charAt(0) || '';
    const n = user.nom?.trim().charAt(0) || '';
    
    if (!p && !n) {
      return user.email.charAt(0).toUpperCase();
    }
    return `${p}${n}`.toUpperCase();
  };

  return (
    <div className="user-table-container">
      <table className="user-table">
        <thead className="user-table-header">
          <tr>
            <th>Utilisateur</th>
            <th>Email</th>
            <th>Rôle</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="user-table-body">
          {users.map((user) => (
            <tr key={user.id} className="user-table-row">
              <td>
                <div className="user-info">
                  <div className="user-avatar">
                    <span>{getInitials(user)}</span>
                  </div>
                  <div>
                    <div className="user-name">
                      {user.prenom || user.nom 
                        ? `${user.prenom || ''} ${user.nom || ''}`.trim() 
                        : 'Utilisateur sans nom'}
                    </div>
                  </div>
                </div>
              </td>
              <td>{user.email}</td>
              <td>
                <span className={`role-badge role-badge-${user.role}`}>
                  {user.role === 'admin' ? 'Admin' : 'Client'}
                </span>
              </td>
              <td className="text-right">
                <div className="action-buttons">
                  <button
                    onClick={() => {
                      const nextRole = user.role === 'admin' ? 'client' : 'admin';
                      if (confirm(`Modifier le rôle de cet utilisateur vers : ${nextRole.toUpperCase()} ?`)) {
                        onUpdateRole(user.id, nextRole);
                      }
                    }}
                    className="action-btn action-btn-role"
                    title="Changer le rôle"
                  >
                    <ShieldCheckIcon className="icon-svg" style={{ width: '20px', height: '20px' }} />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Êtes-vous sûr de vouloir supprimer définitivement le compte lié à ${user.email} ?`)) {
                        onDelete(user.id);
                      }
                    }}
                    className="action-btn action-btn-delete"
                    title="Supprimer l'utilisateur"
                  >
                    <TrashIcon className="icon-svg" style={{ width: '20px', height: '20px' }} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
          
          {users.length === 0 && (
            <tr>
              <td colSpan={4} className="empty-state">
                <div className="empty-state-content">
                  <span className="empty-state-icon">👥</span>
                  <p>Aucun utilisateur trouvé.</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}