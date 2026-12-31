'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export function useVinsDB() {
  const [vins, setVins] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVins = async () => {
    try {
      const res = await fetch('/api/admin/vins');
      if (!res.ok) throw new Error('Erreur chargement');
      const data = await res.json();
      setVins(data);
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
      console.error('Erreur chargement catégories:', error);
    }
  };

  const addVin = async (vinData: any) => {
    try {
      const res = await fetch('/api/admin/vins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vinData)
      });

      const data = await res.json();

      if (res.ok) {
        toast.success('Vin ajouté avec succès');
        fetchVins();
        return { success: true, data };
      } else {
        toast.error(data.message || 'Erreur lors de l\'ajout');
        return { success: false };
      }
    } catch (error) {
      toast.error('Erreur lors de l\'ajout');
      return { success: false };
    }
  };

  const updateVin = async (id: number, vinData: any) => {
    try {
      const res = await fetch(`/api/admin/vins/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vinData)
      });

      const data = await res.json();

      if (res.ok) {
        toast.success('Vin modifié avec succès');
        fetchVins();
        return { success: true };
      } else {
        toast.error(data.message || 'Erreur lors de la modification');
        return { success: false };
      }
    } catch (error) {
      toast.error('Erreur lors de la modification');
      return { success: false };
    }
  };

  const deleteVin = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/vins/${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        toast.success('Vin supprimé avec succès');
        fetchVins();
        return { success: true };
      } else {
        const data = await res.json();
        toast.error(data.message || 'Erreur lors de la suppression');
        return { success: false };
      }
    } catch (error) {
      toast.error('Erreur lors de la suppression');
      return { success: false };
    }
  };

  useEffect(() => {
    fetchVins();
    fetchCategories();
  }, []);

  return {
    vins,
    categories,
    loading,
    addVin,
    updateVin,
    deleteVin,
    refresh: fetchVins
  };
}