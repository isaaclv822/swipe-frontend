import { Link } from "react-router-dom"
import type { Produit } from "../types/produit"
import { Edit, Trash2, Eye } from "lucide-react"
import "../styles/ProductCard.css"

interface Props {
  produit: Produit
  onDelete: (id: number) => void
  onViewMore?: (id: number) => void
}

const ProduitCard = ({ produit, onDelete, onViewMore }: Props) => {
  const handleViewMore = () => {
    if (onViewMore && produit.id) {
      onViewMore(produit.id)
    }
  }

  return (
    <div className="produit-card">
      {/* Image Section */}
      <div className="produit-image-container">
        <img
          src={produit.media}
          alt={produit.nom}
          className="produit-image"
        />
      </div>

      {/* Content Section */}
      <div className="produit-content">
        <div className="produit-info">
          <h3 className="produit-nom">{produit.nom}</h3>
          <div className="produit-prix">
            <span className="prix-value">{produit.prix}€</span>
          </div>
        </div>

        <div className="produit-actions">
          <button onClick={handleViewMore} className="btn btn-voir-plus" title="Voir plus">
            <Eye size={16} />
            <span>Voir plus</span>
          </button>
          <Link to={`/produits/modifier/${produit.id}`} className="btn btn-modifier" title="Modifier">
            <Edit size={16} />
            <span>Modifier</span>
          </Link>
          <button onClick={() => produit.id && onDelete(produit.id)} className="btn btn-supprimer" title="Supprimer">
            <Trash2 size={16} />
            <span>Supprimer</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProduitCard
