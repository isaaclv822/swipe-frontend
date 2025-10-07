import type React from "react"
import { Link } from "react-router-dom"
import { Home, Plus, ShoppingCart, User, Bookmark } from "lucide-react"
import "../styles/Footer.css"

interface FooterProps {
  className?: string
  isVisible?: boolean
}

const Footer: React.FC<FooterProps> = ({ className = "", isVisible = true }) => {
  return (
    <div className={`footer-container ${className} ${!isVisible ? "footer-hidden" : ""}`}>
      <div className="footer-nav">
        <Link to="/accueil" className="nav-item">
          <Home size={18} />
          <span>Accueil</span>
        </Link>

        <Link to="/panier" className="nav-item">
          <ShoppingCart size={18} />
          <span>Panier</span>
        </Link>

        <Link to="/ajouter" className="add-publication-btn">
          <Plus size={18} />
        </Link>

        <Link to="/profil" className="nav-item">
          <User size={18} />
          <span>Profil</span>
        </Link>

        <Link to="/wishlist" className="nav-item">
          <Bookmark size={18} />
          <span>Wishlist</span>
        </Link>
      </div>
    </div>
  )
}

export default Footer
