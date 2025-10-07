import React, { useEffect, useState } from 'react';
import '../styles/PublicationForm.css';
import { createPublication } from '../services/publicationService';
import { getToken } from "../services/AuthService";
import { jwtDecode } from "jwt-decode";
import { getAllByEntrepriseId } from '../services/produitService';
import { Produit } from '../types/produit';

const PublicationForm: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [isCommerciale, setIsCommerciale] = useState(false);
  const [produits, setProduits] = useState<Produit[]>([]);
  const [produitId, setProduitId] = useState<number | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [entrepriseId, setEntrepriseId] = useState<number | null>(null);
  const [utilisateur, setUtilisateur] = useState<any>(null);

  useEffect(() => {
    const token = getToken();
    if (token) {
      const decoded: any = jwtDecode(token);
      const id = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];
      const nom = decoded["given_name"] || decoded["name"];
      const email = decoded["email"];
      const entrepriseIdFromToken = decoded["entrepriseId"]; // à ajouter côté backend si besoin

      setUserId(id);
      setEntrepriseId(entrepriseIdFromToken || null);
      setUtilisateur({ nom, email });
    }
  }, []);

  // useEffect(() => {
  //   if (isCommerciale && entrepriseId) {
  //     fetch(`https://localhost:7087/produits/entreprise/${entrepriseId}`)
  //       .then(res => res.json())
  //       .then(data => setProduits(data))
  //       .catch(err => console.error("Erreur chargement produits:", err));
  //   }

  // }, [isCommerciale, entrepriseId]);

  useEffect(() => {
    const chargerProduits = async () => {
      if (isCommerciale && entrepriseId) {
        try {
          const data = await getAllByEntrepriseId(entrepriseId);
          setProduits(data);
        } catch (err) {
          console.error("Erreur chargement produits:", err);
        }
      }
    };

    chargerProduits();
  }, [isCommerciale, entrepriseId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return alert("Aucun fichier sélectionné");

    if (isCommerciale && !produitId) {
      alert("Veuillez sélectionner un produit.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append('file', file);

      const uploadRes = await fetch('https://localhost:7087/uploads?type=publications', {
        method: 'POST',
        body: formData
      });

      if (!uploadRes.ok) {
        alert("Erreur lors de l'upload du fichier.");
        return;
      }

      const uploadData = await uploadRes.json();
      const mediaUrl = uploadData.url;

      const payload: any = {
        media: mediaUrl,
        description,
        hashtags: hashtags.split(',').map(h => h.trim()),
        date: new Date().toISOString(),
        brouillon: false,
        userId
      };

      if (isCommerciale && produitId) {
        payload.produitId = produitId;
        payload.entrepriseId = entrepriseId;
      }

      await createPublication(payload, isCommerciale);

      alert("✅ Publication ajoutée !");
      setFile(null);
      setDescription('');
      setHashtags('');
      setIsCommerciale(false);
      setProduitId(null);
    } catch (error: any) {
      console.error("❌ Erreur création publication :", error);
      alert("Erreur : " + error.message);
    }
  };

  return (
    <form className="publication-form" onSubmit={handleSubmit}>
      <h2>Nouvelle publication</h2>

      {utilisateur && (
        <div style={{ marginBottom: "1rem", fontWeight: "bold" }}>
          Connecté en tant que : {utilisateur.nom} ({utilisateur.email})
          {entrepriseId && (
            <p style={{ color: "green" }}>
              Entreprise liée ✅
            </p>
          )}
        </div>
      )}

      <input type="file" accept="video/*,image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} required />
      <input type="text" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
      <input type="text" placeholder="Hashtags (séparés par des virgules)" value={hashtags} onChange={(e) => setHashtags(e.target.value)} />

      {entrepriseId ? (
        <>
          <label>
            <input type="checkbox" checked={isCommerciale} onChange={(e) => setIsCommerciale(e.target.checked)} />
            Publication commerciale
          </label>

          {isCommerciale && (
            <select value={produitId ?? ''} 
            onChange={(e) => {
              const value = e.target.value;
              setProduitId(value !== '' ? Number(value) : null);
            }}
            required>
              <option value="" disabled>-- Sélectionnez un produit --</option>
              {produits.map(p => (
                <option key={p.id} value={p.id}>{p.nom}</option>
              ))}
            </select>
          )}
        </>
      ) : (
        <p style={{ color: "gray", fontStyle: "italic" }}>
          Seuls les utilisateurs liés à une entreprise peuvent créer des publications commerciales.
        </p>
      )}

      <button type="submit">Publier</button>
    </form>
  );
};

export default PublicationForm;
