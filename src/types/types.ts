export interface CommentaireDTO {
  contenu: string;
  dateCreation: string;
  userId: string;
  publicationId?: number; // facultatif
}

export interface Commentaire {
  contenu: string;
  dateCreation: string;
  userId: number;
  publicationId: number;
}

export interface PNormale {
  id: number;
  userId: number;
  media: string;
  description?: string;
  hashtags: string[];
  date: string;
  brouillon: boolean;
  commentaires?: Commentaire[];
}

export interface PCommerciale extends PNormale {
  lienProduit?: string;
}

export type Publication = PNormale | PCommerciale;
