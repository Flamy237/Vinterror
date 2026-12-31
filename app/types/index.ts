export interface Utilisateur {
  id_utilisateur: number;
  nom: string;
  prenom: string;
  email: string;
  mot_de_passe: string;
  telephone: string;
  role?: 'admin' | 'client';
}

export interface Client extends Utilisateur {
  adresse: string;
  ville: string;
  pays: string;
}

export interface Administrateur extends Utilisateur {
  niveau_acces: number;
}

export interface Vin {
  id_vin: number;
  nom_vin: string;
  description_vin: string;
  prix: number;
  stock: number;
  photo: string;
  //  categorie: string; // Simple string
  id_categorie: number;
  nom_categorie?: string;
}
// export type Categorie = string;
export interface Categorie
{
  id_categorie: number;
  nom_categorie: string;
}

export interface Commande {
  id_vente: number;
  id_client: number;
  id_admin?: number;
  date_vente: string;
  statut?: string;
}

export interface LigneCommande {
  id_ligne: number;
  id_vente: number;
  id_vin: number;
  quantite: number;
  prix_unitaire: number;
}

export interface Stats {
  totalVentes: number;
  totalVins: number;
  totalClients: number;
  revenusMois: number;
  commandesEnAttente: number;
}