import { Produit } from '../types/produit';
import { getToken } from './AuthService';

const API_URL = 'https://localhost:7087/produits';

export const getAll = async (): Promise<Produit[]> => {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Impossible de charger les produits");
    return await response.json();
  } catch (error) {
    console.error("Erreur dans getAll :", error);
    return [];
  }
};

export const getAllByEntrepriseId = async (entrepriseId: number): Promise<Produit[]> => {
  try {
    const response = await fetch(`${API_URL}/Entreprise/${entrepriseId}`);
    if (!response.ok) throw new Error("Impossible de charger les produits par entreprise");
    return await response.json();
  } catch (error) {
    console.error("Erreur dans getAllByEntrepriseId :", error);
    return [];
  }
};

export const getProduitById = async (id: number): Promise<Produit | undefined> => {
  try {
    const token = getToken();
    const response = await fetch(`${API_URL}/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    });
    if (!response.ok) throw new Error("Impossible de charger le produit");
    return await response.json();
  } catch (error) {
    console.error("Erreur dans getProduitById :", error);
    return undefined;
  }
};

export const ajouterProduit = async (produit: Produit): Promise<Produit | undefined> => {
  try {
    const token = getToken();
    const response = await fetch(`${API_URL}/add`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(produit),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Erreur ajout produit : ${JSON.stringify(errorData)}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Erreur dans ajouterProduit :", error);
    return undefined;
  }
};

export const updateProduit = async (id: number, produit: Produit): Promise<Produit | undefined> => {
  try {
    const token = getToken();
    const response = await fetch(`${API_URL}/update/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(produit),
    });

    if (!response.ok) throw new Error("Erreur mise à jour produit");

    return await response.json();
  } catch (error) {
    console.error("Erreur dans updateProduit :", error);
    return undefined;
  }
};

export const deleteProduit = async (id: number): Promise<boolean> => {
  try {
    const token = getToken();
    const response = await fetch(`${API_URL}/delete/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error("Erreur suppression produit");

    return true;
  } catch (error) {
    console.error("Erreur dans deleteProduit :", error);
    return false;
  }
};

