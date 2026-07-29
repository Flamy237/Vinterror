'use client';



import { useState, useEffect } from 'react';

import VinCard from '@/app/components/admin/VinCard';

import VinForm from '@/app/components/admin/VinForm';

import { Categorie } from '@/app/types';

import toast from 'react-hot-toast';

import './vins.css';



// Composants d'icônes SVG

const SearchIcon = () => (

  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">

    <circle cx="11" cy="11" r="8" />

    <line x1="21" y1="21" x2="16.65" y2="16.65" />

  </svg>

);

const AddIcon = () => (

  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">

    <line x1="12" y1="5" x2="12" y2="19" />

    <line x1="5" y1="12" x2="19" y2="12" />

  </svg>

);

const FilterIcon = () => (

  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">

    <polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3" />

  </svg>

);

const CloseIcon = () => (

  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">

    <line x1="18" y1="6" x2="6" y2="18" />

    <line x1="6" y1="6" x2="18" y2="18" />

  </svg>

);

const EmptyIcon = () => (

  <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">

    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />

  </svg>

);



interface Vin {

  id: number;

  id_vin: number;

  nom: string;

  nom_vin: string;

  description: string;

  description_vin: string;

  prix: number;

  stock: number;

  image: string;

  photo: string;

  id_categorie: number;

  categorie?: string;

  nom_categorie?: string;

}



export default function VinsPage() {

  const [vins, setVins] = useState<Vin[]>([]);

  const [categories, setCategories] = useState<Categorie[]>([]);

  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [editingVin, setEditingVin] = useState<Vin | null>(null);

  const [searchTerm, setSearchTerm] = useState('');

  const [selectedCategorie, setSelectedCategorie] = useState<number | ''>('');

  const [mounted, setMounted] = useState(false);



  useEffect(() => {

    setMounted(true);

    fetchVins();

    fetchCategories();

  }, []);



  // Chargement synchrone direct avec la base de données

  const fetchVins = async () => {

    try {

      const res = await fetch('/api/admin/vin');

      if (!res.ok) throw new Error('Erreur chargement');

      const data = await res.json();

     

      const formattedVins = data.map((vin: any) => ({

        id: vin.id_vin,

        id_vin: vin.id_vin,

        nom: vin.nom_vin,

        nom_vin: vin.nom_vin,

        description: vin.description_vin ?? '',

        description_vin: vin.description_vin ?? '',

        prix: parseFloat(vin.prix) || 0,

        stock: parseInt(vin.stock) || 0,

        image: vin.photo ?? '',

        photo: vin.photo ?? '',

        id_categorie: vin.id_categorie,

        categorie: vin.nom_categorie,

        nom_categorie: vin.nom_categorie

      }));

     

      setVins(formattedVins);

    } catch (error) {

      toast.error('Erreur lors du chargement des vins');

    } finally {

      setLoading(false);

    }

  };



  const fetchCategories = async () => {

    try {

      const res = await fetch('/api/categories');

      if (!res.ok) throw new Error('Erreur chargement');

      const data = await res.json();

      setCategories(data);

    } catch (error) {

      toast.error('Erreur lors du chargement des catégories');

    }

  };



  const filteredVins = vins.filter((vin: Vin) => {

    const nom = vin.nom ?? '';

    const desc = vin.description ?? '';

    const matchesSearch = nom.toLowerCase().includes(searchTerm.toLowerCase()) ||

                          desc.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategorie = !selectedCategorie || vin.id_categorie === selectedCategorie;

    return matchesSearch && matchesCategorie;

  });



  const handleAdd = () => {

    setEditingVin(null);

    setIsModalOpen(true);

  };



  const handleEdit = (vin: Vin) => {

    setEditingVin(vin);

    setIsModalOpen(true);

  };



  // Suppression physique en base de données + rechargement

  const handleDelete = async (id: number) => {

    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce vin ?')) return;



    try {

      const res = await fetch(`/api/admin/vin/${id}`, {

        method: 'DELETE',

      });



      if (res.ok) {

        toast.success('Vin supprimé avec succès');

        // Synchronisation de l'état local immédiat

        setVins(prevVins => prevVins.filter(vin => vin.id !== id));

      } else {

        const data = await res.json();

        toast.error(data.message || 'Erreur lors de la suppression');

      }

    } catch (error) {

      toast.error('Erreur de connexion au serveur');

    }

  };



  // ✅ UNIQUE APPEL API : Reçoit le FormData de VinForm et l'envoie en BDD

  const handleSave = async (submitData: FormData) => {

    try {

      const currentId = editingVin?.id_vin || editingVin?.id;

      const url = editingVin ? `/api/admin/vin/${currentId}` : '/api/admin/vin';

      const method = editingVin ? 'PUT' : 'POST';



      const res = await fetch(url, {

        method,

        body: submitData, // Prise en compte directe de l'image physique uploadée

      });



      const data = await res.json();



      if (res.ok) {

        toast.success(editingVin ? 'Vin modifié avec succès' : 'Vin ajouté avec succès');

        setIsModalOpen(false);

        // Rafraîchissement global de l'UI basé sur les vraies lignes BDD

        await fetchVins();

      } else {

        toast.error(data.message || 'Erreur lors de l\'enregistrement');

      }

    } catch (error) {

      console.error(error);

      toast.error('Erreur de connexion au serveur');

    }

  };



  if (!mounted || loading) {

    return (

      <div className="loading-container">

        <div className="loading-spinner"></div>

        <p>Chargement des vins...</p>

      </div>

    );

  }



  return (

    <div className="vins-page">

      <div className="page-header">

        <h1>Gestion des Vins</h1>

        <button className="btn-add" onClick={handleAdd}>

          <AddIcon />

          Ajouter un vin

        </button>

      </div>



      <div className="filters-section">

        <div className="search-wrapper">

          <SearchIcon />

          <input

            type="text"

            placeholder="Rechercher un vin par nom ou description..."

            value={searchTerm}

            onChange={(e) => setSearchTerm(e.target.value)}

            className="search-input"

          />

        </div>



        <div className="filter-wrapper">

          <FilterIcon />

          <select

            className="filter-select"

            value={selectedCategorie}

            onChange={(e) => setSelectedCategorie(e.target.value ? parseInt(e.target.value) : '')}

          >

            <option value="">Toutes les catégories</option>

            {categories.map((cat) => (

              <option key={cat.id_categorie} value={cat.id_categorie}>

                {cat.nom_categorie}

              </option>

            ))}

          </select>

        </div>

      </div>



      <div className="results-info">

        <p>{filteredVins.length} vin(s) trouvé(s)</p>

      </div>



      {filteredVins.length === 0 ? (

        <div className="empty-state">

          <EmptyIcon />

          <h3>Aucun vin trouvé</h3>

          <p>Essayez de modifier vos critères de recherche ou ajoutez un nouveau vin</p>

          <button className="btn-add empty-btn" onClick={handleAdd}>

            <AddIcon />

            Ajouter un vin

          </button>

        </div>

      ) : (

        <div className="vins-grid">

          {filteredVins.map((vin) => (

            <VinCard

              key={vin.id}

              vin={vin}

              categories={categories}

              onEdit={handleEdit}

              onDelete={handleDelete}

            />

          ))}

        </div>

      )}



      {isModalOpen && (

        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>

          <div className="modal-content" onClick={(e) => e.stopPropagation()}>

            <div className="modal-header">

              <h3>{editingVin ? 'Modifier le vin' : 'Ajouter un vin'}</h3>

              <button className="modal-close" onClick={() => setIsModalOpen(false)}>

                <CloseIcon />

              </button>

            </div>

            <VinForm

              vin={editingVin}

              categories={categories}

              onSave={handleSave}

              onCancel={() => setIsModalOpen(false)}

            />

          </div>

        </div>

      )}

    </div>

  );

}