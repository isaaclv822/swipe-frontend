import type React from "react"
import { useEffect, useRef, useState, useCallback } from "react"
import { getAllPublications as fetchPublications } from "../services/publicationService"
import { getProduitById } from "../services/produitService"
import { usePanier } from "../contexts/PanierContext"
import AutoPlayVideo from "./AutoPlayVideo"
import CommentaireSection from "./CommentaireSection"
import AvisSection from "./AvisSection"
import Footer from "../components/Footer"
import { FaHeart, FaCommentDots, FaShare, FaPlus, FaCartPlus, FaStar, FaTag } from "react-icons/fa"
import { MdBookmarkAdd } from "react-icons/md"
import "../styles/VideoScrollViewer.css"
import "../styles/swipeAndToast.css"
import "../styles/commercialBadge.css"

interface BasePublication {
  id: number
  media: string
  description?: string
  hashtags: string[]
  date: string
  brouillon: boolean
  type: "normale" | "commerciale"
  userId: number
  likes?: number
  comments?: number
  shares?: number
  author?: {
    name: string
    avatar: string
    verified?: boolean
  }
}

interface PNormale extends BasePublication {
  commentaires?: any[]
}

interface PCommerciale extends BasePublication {
  produitId: number
}

type AnyPublication = PNormale | PCommerciale

const VideoScrollViewer: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [showCommentaires, setShowCommentaires] = useState(false)
  const [showAvis, setShowAvis] = useState(false)
  const [showFullDescription, setShowFullDescription] = useState(false)
  const [isScrolling, setIsScrolling] = useState(false)
  const [toastVisible, setToastVisible] = useState(false)

  // États pour le swipe horizontal
  const [swipeOffset, setSwipeOffset] = useState(0)
  const [isHorizontalSwipe, setIsHorizontalSwipe] = useState(false)
  const [swipeStarted, setSwipeStarted] = useState(false)

  // Références pour les positions de touch/mouse
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const mouseStartRef = useRef<{ x: number; y: number } | null>(null)
  const swipeDirectionRef = useRef<"horizontal" | "vertical" | null>(null)

  const shuffledRef = useRef<AnyPublication[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const scrollTimeoutRef = useRef<number | undefined>(undefined)

  const { ajouter } = usePanier()

  const currentUser = {
    id: "4ec29013-d874-4254-a329-2e45cfb66c43",
    photo: "https://i.pravatar.cc/100?img=7",
    nom: "Joakim",
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchPublications()
        if (Array.isArray(data)) {
          const withType = data.map((item: any) => ({
            ...item,
            type: item.produitId ? "commerciale" : "normale",
            likes: Math.floor(Math.random() * 10000),
            comments: Math.floor(Math.random() * 1000),
            shares: Math.floor(Math.random() * 500),
            author: {
              name: `User${Math.floor(Math.random() * 1000)}`,
              avatar: `https://i.pravatar.cc/100?img=${Math.floor(Math.random() * 20)}`,
              verified: Math.random() > 0.7,
            },
          }))
          const shuffled = shuffleArray(withType)
          shuffledRef.current = shuffled
          setCurrentIndex(0)
          setLoaded(true)
          document.body.style.overflow = "hidden"
        }
      } catch (error) {
        console.error("Erreur chargement publications:", error)
      }
    }

    fetchData()
  }, [])

  const changeVideo = useCallback(
    (direction: "up" | "down") => {
      if (isScrolling || isHorizontalSwipe) return

      setIsScrolling(true)
      setShowCommentaires(false)
      setShowAvis(false)
      setShowFullDescription(false)

      if (direction === "down" && currentIndex < shuffledRef.current.length - 1) {
        setCurrentIndex((prev) => prev + 1)
      } else if (direction === "up" && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1)
      }

      clearTimeout(scrollTimeoutRef.current)
      scrollTimeoutRef.current = window.setTimeout(() => {
        setIsScrolling(false)
      }, 300)
    },
    [currentIndex, isScrolling, isHorizontalSwipe],
  )

  // Gestion du scroll desktop
  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if (isHorizontalSwipe) return
      e.preventDefault()
      if (Math.abs(e.deltaY) > 10) {
        changeVideo(e.deltaY > 0 ? "down" : "up")
      }
    },
    [changeVideo, isHorizontalSwipe],
  )

  useEffect(() => {
    const container = containerRef.current
    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false })
      return () => container.removeEventListener("wheel", handleWheel)
    }
  }, [handleWheel])

  const current = shuffledRef.current[currentIndex]

  const truncateDescription = (text: string, maxLength = 100) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + "..."
  }

  const formatCount = (count: number) => {
    if (count >= 1000000) {
      return (count / 1000000).toFixed(1) + "M"
    } else if (count >= 1000) {
      return (count / 1000).toFixed(1) + "K"
    }
    return count.toString()
  }

  const handleCloseComments = () => {
    setShowCommentaires(false)
    document.body.style.overflow = "auto"
  }

  const ajouterProduitActuel = async () => {
    if (current && "produitId" in current && current.produitId) {
      try {
        const produit = await getProduitById(current.produitId)
        if (produit) {
          ajouter({
            id: produit.id ?? 0,
            nom: produit.nom,
            prix: produit.prix,
            image: produit.media,
            entreprise: produit.entrepriseNom || "Entreprise inconnue",
            quantite: 1,
          })
          setToastVisible(true)
          setTimeout(() => setToastVisible(false), 2000)
        }
      } catch (error) {
        console.error("Erreur ajout panier :", error)
      }
    }
  }

  // Gestion des gestes tactiles
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
    swipeDirectionRef.current = null
    setSwipeStarted(false)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return

    const touch = e.touches[0]
    const deltaX = touch.clientX - touchStartRef.current.x
    const deltaY = touch.clientY - touchStartRef.current.y

    // Déterminer la direction du swipe si pas encore fait
    if (!swipeDirectionRef.current && (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10)) {
      swipeDirectionRef.current = Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical"
    }

    // Si c'est un swipe horizontal sur une publication commerciale
    if (swipeDirectionRef.current === "horizontal" && current?.type === "commerciale" && deltaX > 0) {
      e.preventDefault()
      setIsHorizontalSwipe(true)
      setSwipeStarted(true)
      setSwipeOffset(Math.min(deltaX, 200))
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return

    const touch = e.changedTouches[0]
    const deltaX = touch.clientX - touchStartRef.current.x
    const deltaY = touch.clientY - touchStartRef.current.y

    // Si c'était un swipe horizontal
    if (swipeDirectionRef.current === "horizontal" && current?.type === "commerciale") {
      if (deltaX > 120) {
        ajouterProduitActuel()
      }

      // Reset des états
      setSwipeOffset(0)
      setIsHorizontalSwipe(false)
      setSwipeStarted(false)
    }
    // Si c'était un swipe vertical
    else if (swipeDirectionRef.current === "vertical") {
      const distance = deltaY
      const isUpSwipe = distance < -50
      const isDownSwipe = distance > 50

      if (isUpSwipe) {
        changeVideo("down")
      } else if (isDownSwipe) {
        changeVideo("up")
      }
    }

    touchStartRef.current = null
    swipeDirectionRef.current = null
  }

  // Gestion des gestes souris (pour desktop)
  const handleMouseDown = (e: React.MouseEvent) => {
    mouseStartRef.current = { x: e.clientX, y: e.clientY }
    swipeDirectionRef.current = null
    setSwipeStarted(false)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!mouseStartRef.current) return

    const deltaX = e.clientX - mouseStartRef.current.x
    const deltaY = e.clientY - mouseStartRef.current.y

    // Déterminer la direction du swipe si pas encore fait
    if (!swipeDirectionRef.current && (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10)) {
      swipeDirectionRef.current = Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical"
    }

    // Si c'est un swipe horizontal sur une publication commerciale
    if (swipeDirectionRef.current === "horizontal" && current?.type === "commerciale" && deltaX > 0) {
      setIsHorizontalSwipe(true)
      setSwipeStarted(true)
      setSwipeOffset(Math.min(deltaX, 200))
    }
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!mouseStartRef.current) return

    const deltaX = e.clientX - mouseStartRef.current.x

    // Si c'était un swipe horizontal
    if (swipeDirectionRef.current === "horizontal" && current?.type === "commerciale") {
      if (deltaX > 120) {
        ajouterProduitActuel()
      }

      // Reset des états
      setSwipeOffset(0)
      setIsHorizontalSwipe(false)
      setSwipeStarted(false)
    }

    mouseStartRef.current = null
    swipeDirectionRef.current = null
  }

  return (
    <div className="tiktok-container" ref={containerRef}>
      <div
        className="video-frame"
        data-commercial={current?.type === "commerciale"}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {loaded && current ? (
          <>
            {/* Contenu média */}
            <div
              className="media-container"
              style={{
                transform: `translateX(${swipeOffset}px)`,
                transition: swipeStarted ? "none" : "transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
              }}
            >
              {current.media?.endsWith(".mp4") ? (
                <AutoPlayVideo src={current.media} />
              ) : current.media ? (
                <img src={current.media || "/placeholder.svg"} alt="media" className="media-image" />
              ) : (
                <div className="media-placeholder">
                  <p>Média indisponible</p>
                </div>
              )}
            </div>

            {/* Pastille contenu commercial */}
            {current?.type === "commerciale" && (
              <div className="commercial-badge variant-sponsored">
                <FaTag size={12} />
                <span>Sponsorisé</span>
              </div>
            )}

            {/* Indicateur de swipe */}
            {current?.type === "commerciale" && swipeOffset > 30 && (
              <div
                className="swipe-indicator"
                style={{
                  opacity: Math.min(swipeOffset / 120, 1),
                  transform: `translateY(-50%) translateX(${Math.min(swipeOffset * 0.3, 60)}px)`,
                }}
              >
                <div className="swipe-icon">
                  <FaCartPlus size={20} />
                </div>
                <span>Glissez pour ajouter</span>
              </div>
            )}

            {/* Instruction pour les publications commerciales */}
            {current?.type === "commerciale" && !swipeStarted && (
              <div className="swipe-hint">
                <div className="swipe-hint-content">
                  <FaCartPlus size={16} />
                  <span>Glissez vers la droite pour ajouter au panier</span>
                </div>
              </div>
            )}

            {/* Actions à droite */}
            <div className="action-buttons">
              {/* Avatar utilisateur */}
              <div className="action-item">
                <div className="user-avatar-container">
                  <img src={current.author?.avatar || currentUser.photo} alt="avatar" className="user-avatar" />
                  <div className="follow-button">
                    <FaPlus size={8} />
                  </div>
                </div>
              </div>

              <div className="action-item">
                <div className="action-icon like-button">
                  <FaHeart size={20} />
                </div>
                <span className="action-count">{formatCount(current.likes || 0)}</span>
              </div>

              {current.type === "normale" ? (
                <>
                  <div className="action-item">
                    <div className="action-icon comment-button" onClick={() => setShowCommentaires(!showCommentaires)}>
                      <FaCommentDots size={20} />
                    </div>
                    <span className="action-count">{formatCount(current.comments || 0)}</span>
                  </div>

                  <div className="action-item">
                    <div className="action-icon share-button">
                      <FaShare size={20} />
                    </div>
                    <span className="action-count">{formatCount(current.shares || 0)}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="action-item">
                    <div className="action-icon cart-button" onClick={() => ajouterProduitActuel()}>
                      <FaCartPlus size={20} />
                    </div>
                  </div>

                  <div className="action-item">
                    <div className="action-icon star-button" onClick={() => setShowAvis(true)}>
                      <FaStar size={20} />
                    </div>
                  </div>

                  <div className="action-item">
                    <div className="action-icon bookmark-button">
                      <MdBookmarkAdd size={20} />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Informations de la publication */}
            <div className="publication-info">
              <div className="author-name">@{`User_${current.userId}` || "utilisateur"}</div>

              <div className="description">
                {showFullDescription ? (
                  <>
                    {current.description}
                    <button className="see-more-btn" onClick={() => setShowFullDescription(false)}>
                      voir moins
                    </button>
                  </>
                ) : (
                  <>
                    {current.description && current.description.length > 100 ? (
                      <>
                        {truncateDescription(current.description)}
                        <button className="see-more-btn" onClick={() => setShowFullDescription(true)}>
                          voir plus
                        </button>
                      </>
                    ) : (
                      current.description
                    )}
                  </>
                )}
              </div>

              <div className="hashtags">{current.hashtags?.join(" ")}</div>
            </div>

            {/* Indicateur de progression */}
            <div className="progress-indicator">
              {shuffledRef.current.map((_, index) => (
                <div key={index} className={`progress-dot ${index === currentIndex ? "active" : ""}`} />
              ))}
            </div>

            {/* Overlays */}
            {showCommentaires && (
              <div className="overlay-section">
                <CommentaireSection
                  publicationId={current.id}
                  userId={currentUser.id}
                  userPhoto={currentUser.photo}
                  userName={currentUser.nom}
                  onClose={handleCloseComments}
                />
              </div>
            )}

            {"produitId" in current && current.produitId && showAvis && (
              <div className="overlay-section">
                <AvisSection produitId={current.produitId} onClose={() => setShowAvis(false)} />
              </div>
            )}

            {/* Toast */}
            {toastVisible && (
              <div className="toast-container">
                <div className="toast-ajout-panier">
                  <div className="toast-icon">🛒</div>
                  <div className="toast-content">
                    <div className="toast-title">Produit ajouté !</div>
                    <div className="toast-subtitle">Consultez votre panier</div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="loading-container">
            <div className="loading-spinner" />
            <p>Chargement des publications...</p>
          </div>
        )}
      </div>

      {/* Footer réutilisable */}
      <Footer isVisible={!showCommentaires && !showAvis} />
    </div>
  )
}

function shuffleArray<T>(array: T[]): T[] {
  return array
    .map((value) => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value)
}

export default VideoScrollViewer
