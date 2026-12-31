'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import './admin.css';

// ==========================================
// Composants d'icônes SVG (Identiques)
// ==========================================
const RevenueIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 2v20M17 5H9.5M17 12h-5M17 19h-5" />
    <circle cx="12" cy="12" r="10" />
  </svg>
);
const OrdersIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M3 9h18M9 21V9" />
  </svg>
);
const UsersIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const WinesIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M8 22h8M12 11v11M8 4h8M6 2h12M8 8h8M6 2v6c0 4 6 4 6 4s6 0 6-4V2" />
  </svg>
);
const PendingIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

interface Order {
  id_vente: number;
  id_client: number;
  nom_client: string;
  date_vente: string;
  total: number;
  statut: string;
}

interface Stats {
  totalVentes: number;
  totalVins: number;
  totalClients: number;
  revenusMois: number;
  commandesEnAttente: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats>({
    revenusMois: 0,
    commandesEnAttente: 0,
    totalVentes: 0,
    totalVins: 0,
    totalClients: 0
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [salesData, setSalesData] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [categoryData, setCategoryData] = useState([
    { label: 'Rouge', value: 0, color: '#722F37' },
    { label: 'Blanc', value: 0, color: '#C4A484' },
    { label: 'Rosé', value: 0, color: '#FFB6C1' },
    { label: 'Champagne', value: 0, color: '#D4AF37' }
  ]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // ✅ Lancement en parallèle pour optimiser les performances réseau
      await Promise.all([
        fetchStats(),
        fetchRecentOrders(),
        fetchSalesData(),
        fetchCategoryDistribution()
      ]);

    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
      toast.error('Erreur lors du rafraîchissement des données');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Erreur chargement stats:', error);
    }
  };

  const fetchRecentOrders = async () => {
    try {
      const res = await fetch('/api/admin/commandes/recentes');
      if (res.ok) {
        const data = await res.json();
        setRecentOrders(data);
      } else {
        setRecentOrders([]);
      }
    } catch (error) {
      console.error('Erreur chargement commandes:', error);
      setRecentOrders([]);
    }
  };

  const fetchSalesData = async () => {
    try {
      const res = await fetch('/api/admin/ventes/recentes');
      if (res.ok) {
        const data = await res.json();
        // ✅ Extraction adaptative de l'objet { labels, data } ou du tableau brut
        if (data && Array.isArray(data.data)) {
          setSalesData(data.data);
        } else if (Array.isArray(data)) {
          setSalesData(data);
        }
      }
    } catch (error) {
      console.error('Erreur chargement ventes:', error);
    }
  };

  const fetchCategoryDistribution = async () => {
    try {
      const res = await fetch('/api/admin/vin/repartition');
      if (res.ok) {
        const data = await res.json();
        setCategoryData([
          { label: 'Rouge', value: data.rouge || 0, color: '#722F37' },
          { label: 'Blanc', value: data.blanc || 0, color: '#C4A484' },
          { label: 'Rosé', value: data.rose || 0, color: '#FFB6C1' },
          { label: 'Champagne', value: data.champagne || 0, color: '#D4AF37' }
        ]);
      }
    } catch (error) {
      console.error('Erreur chargement catégories:', error);
    }
  };

  const getStatusClass = (statut: string) => {
    const statusMap: Record<string, string> = {
      'livree': 'livree',
      'expediee': 'expediee',
      'validee': 'validee',
      'en_attente': 'en-attente',
      'en-attente': 'en-attente'
    };
    return statusMap[statut] || 'en-attente';
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatPrice = (price: any) => {
    if (price === null || price === undefined) return '0';
    const num = typeof price === 'number' ? price : parseFloat(price);
    if (isNaN(num)) return '0';
    return num.toLocaleString('fr-FR');
  };

  const getMonthName = () => {
    return new Date().toLocaleDateString('fr-FR', { month: 'long' });
  };

  const getDayLabels = () => {
    const jours = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const labels = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      labels.push(jours[d.getDay()]);
    }
    return labels;
  };

  const dayLabels = getDayLabels();
  
  // ✅ Protection stricte contre l'erreur "not iterable"
  const targetSalesArray = Array.isArray(salesData) ? salesData : [];
  const maxSaleValue = targetSalesArray.length > 0 ? Math.max(...targetSalesArray) : 0;

  if (loading) {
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
    <div className="dashboard">
      <div className="page-header">
        <h1>Tableau de bord</h1>
        <div className="header-date">
          {new Date().toLocaleDateString('fr-FR', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Statistiques */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon"><RevenueIcon /></div>
            <span className="stat-change positive">Ce mois</span>
          </div>
          <div className="stat-title">Revenus de {getMonthName()}</div>
          <div className="stat-value">{formatPrice(stats.revenusMois)} FCFA</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon"><PendingIcon /></div>
            <span className="stat-change alert">À traiter</span>
          </div>
          <div className="stat-title">Commandes en attente</div>
          <div className="stat-value">{stats.commandesEnAttente}</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon"><OrdersIcon /></div>
            <span className="stat-change positive">Cumulé</span>
          </div>
          <div className="stat-title">Total ventes</div>
          <div className="stat-value">{stats.totalVentes}</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon"><WinesIcon /></div>
            <span className="stat-change">En stock</span>
          </div>
          <div className="stat-title">Références de vins</div>
          <div className="stat-value">{stats.totalVins}</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <div className="stat-icon"><UsersIcon /></div>
            <span className="stat-change positive">Actifs</span>
          </div>
          <div className="stat-title">Nombre de clients</div>
          <div className="stat-value">{stats.totalClients}</div>
        </div>
      </div>

      {/* Graphiques */}
      <div className="charts-grid">
        <div className="chart-card">
          <h2>Évolution des ventes (7 derniers jours)</h2>
          <div className="chart-container">
            <div style={{ 
              height: '100%', 
              display: 'flex', 
              alignItems: 'flex-end', 
              gap: '1rem',
              padding: '1.5rem 0 0.5rem 0'
            }}>
              {targetSalesArray.map((value, i) => {
                const height = maxSaleValue > 0 ? (value / maxSaleValue) * 180 : 0;
                return (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ 
                      height: `${Math.max(height, 5)}px`, 
                      width: '100%', 
                      background: 'linear-gradient(180deg, var(--primary), var(--accent))',
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      position: 'relative'
                    }}>
                      {value > 0 && (
                        <span style={{
                          position: 'absolute',
                          top: '-22px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          fontSize: '0.7rem',
                          fontWeight: '600',
                          color: 'var(--gray-700)',
                          whiteSpace: 'nowrap'
                        }}>
                          {formatPrice(value)}
                        </span>
                      )}
                    </div>
                    <span style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--gray-500)', fontWeight: '500' }}>
                      {dayLabels[i]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="chart-card">
          <h2>Répartition du catalogue par type</h2>
          <div className="chart-container">
            <div style={{ 
              height: '100%', 
              display: 'flex', 
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '1.2rem',
              padding: '1rem'
            }}>
              {categoryData.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '90px', fontSize: '0.85rem', fontSpread: '500', fontWeight: '500', color: 'var(--gray-600)' }}>{item.label}</div>
                  <div style={{ flex: 1, height: '18px', background: 'var(--gray-200)', borderRadius: '9px', overflow: 'hidden' }}>
                    <div style={{ 
                      width: `${item.value}%`, 
                      height: '100%', 
                      background: item.color,
                      borderRadius: '9px',
                      transition: 'width 0.5s ease-out'
                    }}></div>
                  </div>
                  <div style={{ width: '45px', textAlign: 'right', fontSize: '0.85rem', fontWeight: '600', color: 'var(--gray-700)' }}>{item.value}%</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Commandes récentes */}
      <div className="recent-orders">
        <h2>Commandes récentes</h2>
        {recentOrders.length === 0 ? (
          <div className="empty-state">
            <p>Aucune transaction enregistrée récemment.</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Date</th>
                <th>Montant</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id_vente}>
                  <td>{order.nom_client || 'Client anonyme'}</td>
                  <td>{formatDate(order.date_vente)}</td>
                  <td style={{ fontWeight: '600' }}>{formatPrice(order.total)} FCFA</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(order.statut)}`}>
                      {order.statut?.replace('_', ' ') || 'en attente'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}