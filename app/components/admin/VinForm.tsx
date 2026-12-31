'use client';



import { useState, useRef } from 'react';

import './VinForm.css';
interface Categorie {

  id_categorie: number;

  nom_categorie: string;

}
interface VinFormProps {

  vin?: any;

  categories: Categorie[];

  onSave: (submitData: FormData) => Promise<void> | void;

  onCancel: () => void;

}



export default function VinForm({ vin, categories, onSave, onCancel }: VinFormProps) {

  const [formData, setFormData] = useState({

    nom: vin?.nom || vin?.nom_vin || '',

    description: vin?.description || vin?.description_vin || '',

    prix: vin?.prix?.toString() || '0',

    stock: vin?.stock?.toString() || '0',

    id_categorie: vin?.id_categorie || (categories[0]?.id_categorie || 1),

    imageFile: null as File | null

  });



  const [imagePreview, setImagePreview] = useState<string | null>(vin?.image || vin?.photo || null);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);



  const validate = () => {

    const newErrors: Record<string, string> = {};

   

    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';

    if (!formData.description.trim()) newErrors.description = 'La description est requise';

   

    const prix = parseFloat(formData.prix);

    if (isNaN(prix) || prix <= 0) newErrors.prix = 'Le prix doit être supérieur à 0';

   

    const stock = parseInt(formData.stock);

    if (isNaN(stock) || stock < 0) newErrors.stock = 'Le stock ne peut pas être négatif';

   

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;

  };



  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {

    const file = e.target.files?.[0];

    if (file) {

      if (!file.type.startsWith('image/')) {

        setErrors({ ...errors, image: 'Le fichier doit être une image' });

        return;

      }



      if (file.size > 5 * 1024 * 1024) {

        setErrors({ ...errors, image: 'L\'image ne doit pas dépasser 5Mo' });

        return;

      }



      const previewUrl = URL.createObjectURL(file);

      setImagePreview(previewUrl);

      setFormData({ ...formData, imageFile: file });

      setErrors({ ...errors, image: '' });

    }

  };



  const handleRemoveImage = () => {

    setImagePreview(null);

    setFormData({ ...formData, imageFile: null });

    if (fileInputRef.current) {

      fileInputRef.current.value = '';

    }

  };



  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();



    if (loading) return;

    if (!validate()) return;



    setLoading(true);



    try {

      // Construction du FormData à envoyer au parent

      const submitData = new FormData();

     

      submitData.append('nom_vin', formData.nom);

      submitData.append('description_vin', formData.description);

      submitData.append('prix', formData.prix);

      submitData.append('stock', formData.stock);

      submitData.append('id_categorie', formData.id_categorie.toString());

     

      if (formData.imageFile) {

        submitData.append('image', formData.imageFile);

      }

     

      if (vin && (vin.image || vin.photo)) {

        submitData.append('existingImage', vin.image || vin.photo);

      }



      // Envoi du FormData au gestionnaire de la page principale

      await onSave(submitData);



    } catch (error) {

      console.error('Erreur lors de la soumission :', error);

      setErrors({ ...errors, general: 'Erreur lors du traitement du formulaire' });

    } finally {

      setLoading(false);

    }

  };



  return (

    <form onSubmit={handleSubmit} className="vin-form">

      {errors.general && (

        <div className="error-general">{errors.general}</div>

      )}



      <div className="form-group">

        <label htmlFor="nom">Nom du vin</label>

        <input

          type="text"

          id="nom"

          value={formData.nom}

          onChange={(e) => setFormData({...formData, nom: e.target.value})}

          className={errors.nom ? 'error' : ''}

          placeholder="Ex: Château Margaux 2015"

          disabled={loading}

        />

        {errors.nom && <span className="error-message">{errors.nom}</span>}

      </div>



      <div className="form-group">

        <label htmlFor="description">Description</label>

        <textarea

          id="description"

          value={formData.description}

          onChange={(e) => setFormData({...formData, description: e.target.value})}

          className={errors.description ? 'error' : ''}

          rows={4}

          placeholder="Description du vin..."

          disabled={loading}

        />

        {errors.description && <span className="error-message">{errors.description}</span>}

      </div>



      <div className="form-row">

        <div className="form-group">

          <label htmlFor="prix">Prix (FCFA)</label>

          <input

            type="text"

            id="prix"

            value={formData.prix}

            onChange={(e) => {

              const value = e.target.value.replace(/[^\d.]/g, '');

              setFormData({...formData, prix: value});

            }}

            className={errors.prix ? 'error' : ''}

            placeholder="0.00"

            disabled={loading}

          />

          {errors.prix && <span className="error-message">{errors.prix}</span>}

        </div>



        <div className="form-group">

          <label htmlFor="stock">Stock</label>

          <input

            type="text"

            id="stock"

            value={formData.stock}

            onChange={(e) => {

              const value = e.target.value.replace(/\D/g, '');

              setFormData({...formData, stock: value});

            }}

            className={errors.stock ? 'error' : ''}

            placeholder="0"

            disabled={loading}

          />

          {errors.stock && <span className="error-message">{errors.stock}</span>}

        </div>

      </div>



      <div className="form-group">

        <label htmlFor="categorie">Catégorie</label>

        <select

          id="categorie"

          value={formData.id_categorie}

          onChange={(e) => setFormData({...formData, id_categorie: parseInt(e.target.value)})}

          disabled={loading}

        >

          {categories.map((cat) => (

            <option key={cat.id_categorie} value={cat.id_categorie}>

              {cat.nom_categorie}

            </option>

          ))}

        </select>

      </div>



      <div className="form-group">

        <label htmlFor="image">Image du vin</label>

        <div className="image-upload-container">

          <input

            type="file"

            id="image"

            ref={fileInputRef}

            accept="image/*"

            onChange={handleImageChange}

            style={{ display: 'none' }}

            disabled={loading}

          />

          <button

            type="button"

            className="file-input-label"

            onClick={() => fileInputRef.current?.click()}

            disabled={loading}

          >

            <span>{formData.imageFile ? "Changer l'image" : "Choisir une image"}</span>

          </button>

          {errors.image && <span className="error-message">{errors.image}</span>}

        </div>

        <p className="file-hint">Formats acceptés : JPG, PNG, GIF. Max 5Mo</p>

      </div>



      {imagePreview && (

        <div className="image-preview-container">

          {/* eslint-disable-next-line @next/next/no-img-element */}

          <img src={imagePreview} alt="Aperçu" className="image-preview" />

          {!loading && (

            <button

              type="button"

              onClick={handleRemoveImage}

              className="remove-image-btn"

              disabled={loading}

            >

              ×

            </button>

          )}

        </div>

      )}



      <div className="form-actions">

        <button

          type="button"

          onClick={onCancel}

          className="btn-cancel"

          disabled={loading}

        >

          Annuler

        </button>

        <button

          type="submit"

          className="btn-save"

          disabled={loading}

        >

          {loading ? 'Enregistrement...' : (vin ? 'Modifier' : 'Ajouter')}

        </button>

      </div>

    </form>

  );

}