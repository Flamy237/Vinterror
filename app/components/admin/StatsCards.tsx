'use client';

import {
  BanknotesIcon,
  ShoppingBagIcon,
  UsersIcon,
  CubeIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import './StatsCards.css';

interface DashboardStats {
  revenusMois: number | string;
  commandesEnAttente: number;
  totalVentes: number;
  totalVins: number;
  totalClients: number;
}

interface StatsCardsProps {
  stats: DashboardStats;
}

export default function StatsCards({ stats }: StatsCardsProps) {
  
  // ✅ Formateur sécurisé pour éviter les crashs sur la conversion numérique
  const formatPrice = (price: number | string) => {
    if (price === null || price === undefined) return '0';
    const num = typeof price === 'number' ? price : parseFloat(price);
    if (isNaN(num)) return '0';
    return Math.floor(num).toLocaleString('fr-FR');
  };

  const cards = [
    {
      title: 'Revenus du mois',
      value: `${formatPrice(stats.revenusMois)} FCFA`,
      icon: BanknotesIcon, // ✅ Remplacement par une icône de billets universelle
      color: 'green',
    },
    {
      title: 'Commandes en attente',
      value: stats.commandesEnAttente?.toString() || '0',
      icon: ClockIcon,
      color: 'yellow',
    },
    {
      title: 'Total ventes',
      value: stats.totalVentes?.toString() || '0',
      icon: ShoppingBagIcon,
      color: 'blue',
    },
    {
      title: 'Vins en stock',
      value: stats.totalVins?.toString() || '0',
      icon: CubeIcon,
      color: 'purple',
    },
    {
      title: 'Clients',
      value: stats.totalClients?.toString() || '0',
      icon: UsersIcon,
      color: 'indigo',
    },
  ];

  return (
    <div className="stats-grid">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div key={index} className={`stat-card stat-card-${card.color}`}>
            <div className="stat-header">
              <div className={`stat-icon stat-icon-${card.color}`}>
                {/* ✅ Application d'une taille explicite pour éviter les bugs d'affichage */}
                <Icon style={{ width: '24px', height: '24px' }} className="icon-svg" />
              </div>
            </div>
            <div className="stat-content">
              <h3 className="stat-title">{card.title}</h3>
              <p className="stat-value">{card.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}