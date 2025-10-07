import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { getAll, deleteProduit } from "../services/produitService"
import type { Produit } from "../types/produit"
import { Plus, Filter } from "lucide-react"
import "../styles/ProductListPage.css"
import ProduitCard from "../components/productCard"

const ProductListPage = () => {
  const [produits, setProduits] = useState<Produit[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchProduits()
  }, [])

  const fetchProduits = async () => {
    setIsLoading(true)
    try {
      const data = await getAll()
      console.log("Produits récupérés :", data)
      setProduits(data)
    } catch (error) {
      console.error("Erreur lors du chargement des produits:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm("Voulez-vous vraiment supprimer ce produit ?")) {
      try {
        await deleteProduit(id)
        await fetchProduits()
      } catch (error) {
        console.error("Erreur lors de la suppression:", error)
      }
    }
  }

  const handleViewMore = (id: number) => {
    // Logique à implémenter selon tes besoins
    console.log("Voir plus pour le produit:", id)
  }

  const filteredProduits = produits.filter(
    (produit) =>
      produit.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (produit.description && produit.description.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  return (
    <div className="product-list-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Mes Produits</h1>
            <p className="header-subtitle">
              {produits.length} produit{produits.length > 1 ? "s" : ""} disponible{produits.length > 1 ? "s" : ""}
            </p>
          </div>
          <Link to="/produits/ajouter" className="btn btn-primary">
            <Plus size={20} />
            <span>Ajouter un produit</span>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-container">
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <button className="btn btn-filter">
          <Filter size={18} />
          <span>Filtres</span>
        </button>
      </div>

      {/* Content */}
      <div className="content-section">
        {isLoading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Chargement des produits...</p>
          </div>
        ) : filteredProduits.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>Aucun produit trouvé</h3>
            <p>
              {searchTerm
                ? "Aucun produit ne correspond à votre recherche"
                : "Commencez par ajouter votre premier produit"}
            </p>
            {!searchTerm && (
              <Link to="/produits/ajouter" className="btn btn-primary">
                <Plus size={20} />
                <span>Ajouter un produit</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="produit-list">
            {filteredProduits.map((produit) => (
              <ProduitCard key={produit.id} produit={produit} onDelete={handleDelete} onViewMore={handleViewMore} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductListPage
