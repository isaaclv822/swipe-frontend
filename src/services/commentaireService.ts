import axios from 'axios';
import { CommentaireDTO } from '../types/types';

const API_BASE = 'https://localhost:7087/commentaires';

export const commentaireService = {
  async getCommentairesByPublication(publicationId: number) {
    const response = await axios.get<CommentaireDTO[]>(`${API_BASE}/publication/${publicationId}`);
    return response.data;
  },

  async addCommentaire(publicationId: number, commentaire: Omit<CommentaireDTO, 'publicationId'>) {
    const token = localStorage.getItem('token'); // 🔐 récupère ton JWT
    const response = await axios.post(`${API_BASE}/add/${publicationId}`, commentaire, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}` // 🔐 envoie le token
      }
    });
    return response.data;
  },

  async deleteCommentaire(id: number) {
    const token = localStorage.getItem('token');
    return await axios.delete(`${API_BASE}/delete/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }
};
