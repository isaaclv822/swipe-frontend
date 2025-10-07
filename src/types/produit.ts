export interface Produit {
    entrepriseNom: string;
    id?: number;
    nom: string;
    prix: number;
    description: string;
    media: string;
    vendeurId?: number; // on passe seulement l'ID
  }