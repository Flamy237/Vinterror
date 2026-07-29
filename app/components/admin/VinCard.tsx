'use client';

import Image from 'next/image';
import { EditIcon, DeleteIcon } from './icons';
import './VinCard.css';

interface Categorie {
  id_categorie: number;
  nom_categorie: string;
}

interface Vin {
  id: number;
  id_vin?: number;
  nom: string;
  nom_vin?: string;
  description: string;
  description_vin?: string;
  prix: number | string;
  stock: number;
  id_categorie: number;
  image?: string;
  photo?: string;
  categorie?: string;
  nom_categorie?: string;
}

interface VinCardProps {
  vin: Vin;
  categories: Categorie[];
  onEdit: (vin: any) => void;
  onDelete: (id: number) => void;
}

export default function VinCard({ vin, categories, onEdit, onDelete }: VinCardProps) {
  // Recherche sécurisée de la catégorie
  const category = categories.find(c => c.id_categorie === vin.id_categorie);
  
  const getStockClass = () => {
    if (vin.stock === 0) return 'rupture';
    if (vin.stock < 10) return 'faible';
    return 'normal';
  };

  // Sécurisation du prix pour éviter le crash .toFixed() sur un string
  const formatPrice = (price: number | string) => {
    const num = typeof price === 'number' ? price : parseFloat(price);
    if (isNaN(num)) return '0';
    return Math.floor(num).toLocaleString('fr-FR');
  };

  return (
    <div className="vin-card">
      {/* ✅ Ajout d'un fond blanc (background) et padding pour que la bouteille entière respire */}
      <div className="vin-card-image" style={{ position: 'relative', height: '220px', width: '100%', background: '#ffffff', padding: '0.5rem', boxSizing: 'border-box' }}>
        {vin.image ? (
          <Image
            src={vin.image}
            alt={vin.nom}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            /* 🛠️ MODIFICATION ICI : 'contain' au lieu de 'cover' */
            style={{ objectFit: 'contain' }}
            priority={false}
          />
        ) : (
          <div className="image-placeholder">
            <span>🍷</span>
          </div>
        )}
        <span className="vin-card-category">
          {category?.nom_categorie || vin.categorie || 'Non classé'}
        </span>
      </div>

      <div className="vin-card-content">
        <h3 className="vin-card-title">{vin.nom}</h3>
        <p className="vin-card-description">{vin.description}</p>

        <div className="vin-card-footer">
          <div className="vin-card-price">{formatPrice(vin.prix)} FCFA</div>
          <div className={`vin-card-stock ${getStockClass()}`}>
            {vin.stock > 0 ? `${vin.stock} en stock` : 'Rupture de stock'}
          </div>
        </div>

        <div className="vin-card-actions">
          <button
            onClick={() => onEdit(vin)}
            className="action-btn edit-btn"
            title="Modifier ce vin"
          >
            <EditIcon />
          </button>
          <button
            onClick={() => {
              if (confirm(`Voulez-vous vraiment supprimer "${vin.nom}" du catalogue ?`)) {
                onDelete(vin.id);
              }
            }}
            className="action-btn delete-btn"
            title="Supprimer ce vin"
          >
            <DeleteIcon />
          </button>
        </div>
      </div>
    </div>
  );
}