import { getToken } from './AuthService';

export interface AvisDTO {
  contenu: string;
  note: number;
  userId: string;
  produitId: number;
  dateCreation: string;
}

export const getAvisByProduitId = async (produitId: number): Promise<AvisDTO[]> => {
  const response = await fetch(`https://localhost:7087/avis/produit/${produitId}`);
  if (!response.ok) throw new Error("Erreur récupération avis");
  return await response.json();
};

export const addAvis = async (avis: AvisDTO): Promise<any> => {
  const token = getToken();
  const response = await fetch(`https://localhost:7087/avis/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(avis)
  });

  if (!response.ok) throw new Error("Erreur ajout avis");
  return await response.json();
};
