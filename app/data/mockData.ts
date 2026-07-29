import { Categorie } from '../types'; // Import du type

export const defaultVins = [
  {
    id: 1,
    nom: 'Château Margaux 2015',
    description: 'Un grand vin rouge de Bordeaux, élégant et complexe',
    prix: 120.00,
    stock: 10,
    categorie: 'Rouge',
    id_categorie: 1,
    image: 'https://images.unsplash.com/photo-1586370434639-0fe43b2d32a6?w=300'
  },
  {
    id: 2,
    nom: 'Puligny-Montrachet 2018',
    description: 'Grand vin blanc de Bourgogne, minéral et floral',
    prix: 85.00,
    stock: 5,
    categorie: 'Blanc',
    id_categorie: 2,
    image: 'https://images.unsplash.com/photo-1586370434639-0fe43b2d32a6?w=300'
  },
  {
    id: 3,
    nom: 'Dom Pérignon 2012',
    description: 'Champagne de prestige, bulles fines et élégantes',
    prix: 180.00,
    stock: 3,
    categorie: 'Champagne',
    id_categorie: 4,
    image: 'https://images.unsplash.com/photo-1586370434639-0fe43b2d32a6?w=300'
  },
  {
    id: 4,
    nom: 'Château d\'Yquem 2010',
    description: 'Liquoreux exceptionnel, notes de miel et d\'agrumes',
    prix: 250.00,
    stock: 2,
    categorie: 'Blanc',
    id_categorie: 2,
    image: 'https://images.unsplash.com/photo-1586370434639-0fe43b2d32a6?w=300'
  },
   {
    id: 5,
    nom: 'joovyker 2016 ',
    description: 'Liquoreux exceptionnel, notes de miel et d\'agrumes',
    prix: 250.00,
    stock: 14,
    categorie: 'rouge',
    id_categorie: 4,
    image: 'https://images.unsplash.com/photo-1586370434639-0fe43b2d32a6?w=300'
  }
];

// Maintenant Categorie est reconnu car importé
export const defaultCategories: Categorie[] = [
  { id_categorie: 1, nom_categorie: 'Rouge' },
  { id_categorie: 2, nom_categorie: 'Blanc' },
  { id_categorie: 3, nom_categorie: 'Rosé' },
  { id_categorie: 4, nom_categorie: 'Champagne' },
  { id_categorie: 5, nom_categorie: 'Vin de France' }
];

export const defaultUsers = [
  {
    id: 1,
    nom: 'Admin',
    prenom: 'Super',
    email: 'admin@vinterror.com',
    password: 'admin123',
    role: 'admin'
  }
];

export const defaultStats = {
  totalVentes: 156,
  totalVins: 24,
  totalClients: 89,
  revenusMois: 4560.00,
  commandesEnAttente: 8
};