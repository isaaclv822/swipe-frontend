export interface Avis {
  id: number;
  note: Float32Array;
  commentaire: string;
  utilisateurId: string;
  produitId: number;
  dateCreation: Date;
}