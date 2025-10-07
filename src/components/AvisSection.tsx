import type React from "react"
import { useEffect, useState, useRef, useCallback } from "react"
import { getToken } from "../services/AuthService"
import { jwtDecode } from "jwt-decode"
import { getAvisByProduitId, addAvis } from "../services/avisService"
import { X, MoreHorizontal, Star, Send } from "lucide-react"
import "../styles/AvisSection.css"

interface Avis {
  contenu: string
  note: number
  userId: string
  dateCreation: string
  produitId: number
}

interface AvisSectionProps {
  produitId: number
  onClose: () => void
}

const AvisSection: React.FC<AvisSectionProps> = ({ produitId, onClose }) => {
  const [avisList, setAvisList] = useState<Avis[]>([])
  const [nouvelAvis, setNouvelAvis] = useState("")
  const [note, setNote] = useState<number>(5)
  const [userId, setUserId] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [likedAvis, setLikedAvis] = useState<Set<number>>(new Set())
  const [hoveredStar, setHoveredStar] = useState<number>(0)

  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const AVIS_PER_PAGE = 8

  useEffect(() => {
    const token = getToken()
    if (token) {
      const decoded: any = jwtDecode(token)
      const id = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"]
      setUserId(id)
    }
  }, [])

  useEffect(() => {
    fetchAvis(true)
  }, [produitId])

  const fetchAvis = async (reset = false) => {
    if (isLoading) return

    setIsLoading(true)
    try {
      const data = await getAvisByProduitId(produitId)

      if (reset) {
        setAvisList(data.slice(0, AVIS_PER_PAGE))
        setPage(1)
        setHasMore(data.length > AVIS_PER_PAGE)
      } else {
        const startIndex = page * AVIS_PER_PAGE
        const newAvis = data.slice(startIndex, startIndex + AVIS_PER_PAGE)
        setAvisList((prev) => [...prev, ...newAvis])
        setHasMore(data.length > startIndex + AVIS_PER_PAGE)
      }
    } catch (error) {
      console.error("Erreur chargement avis", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadMoreAvis = useCallback(() => {
    if (hasMore && !isLoading) {
      setPage((prev) => prev + 1)
      fetchAvis(false)
    }
  }, [hasMore, isLoading, page])

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      e.stopPropagation()
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget
      if (scrollHeight - scrollTop <= clientHeight + 100) {
        loadMoreAvis()
      }
    },
    [loadMoreAvis],
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nouvelAvis.trim() || isSubmitting) return

    setIsSubmitting(true)
    const newAvis: Avis = {
      contenu: nouvelAvis.trim(),
      note,
      userId,
      produitId,
      dateCreation: new Date().toISOString(),
    }

    try {
      await addAvis(newAvis)
      setNouvelAvis("")
      setNote(5)
      await fetchAvis(true)

      // Scroll to top to see the new review
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0
      }
    } catch (error: any) {
      console.error("Erreur lors de l'ajout de l'avis :", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleLike = (avisIndex: number) => {
    setLikedAvis((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(avisIndex)) {
        newSet.delete(avisIndex)
      } else {
        newSet.add(avisIndex)
      }
      return newSet
    })
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) return "À l'instant"
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}min`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}j`
    return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })
  }

  const renderStars = (rating: number, interactive = false, size = 16) => {
    return Array.from({ length: 5 }, (_, index) => {
      const starValue = index + 1
      const isFilled = interactive
        ? hoveredStar > 0
          ? starValue <= hoveredStar
          : starValue <= note
        : starValue <= rating

      return (
        <Star
          key={index}
          size={size}
          className={`star ${isFilled ? "filled" : "empty"} ${interactive ? "interactive" : ""}`}
          fill={isFilled ? "#ffd700" : "none"}
          color={isFilled ? "#ffd700" : "rgba(255, 255, 255, 0.4)"}
          onClick={interactive ? () => setNote(starValue) : undefined}
          onMouseEnter={interactive ? () => setHoveredStar(starValue) : undefined}
          onMouseLeave={interactive ? () => setHoveredStar(0) : undefined}
        />
      )
    })
  }

  const getAverageRating = (): string => {
    if (avisList.length === 0) return "0.0"
    const sum = avisList.reduce((acc, avis) => acc + avis.note, 0)
    return (sum / avisList.length).toFixed(1)
  }

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.stopPropagation()
  }, [])

  return (
    <div className="avis-section">
      {/* Header */}
      <div className="avis-header">
        <button className="close-btn" onClick={onClose}>
          <X size={24} />
        </button>
        <div className="avis-info">
          <div className="avis-count">
            {avisList.length > 0 && (
              <span>
                {avisList.length} avis{avisList.length > 1 ? "" : ""}
              </span>
            )}
          </div>
          {avisList.length > 0 && (
            <div className="average-rating">
              <div className="stars-display">{renderStars(Number.parseFloat(getAverageRating()))}</div>
              <span className="rating-text">{getAverageRating()}/5</span>
            </div>
          )}
        </div>
        <button className="more-options">
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="avis-form">
        <div className="form-content">
          <div className="textarea-container">
            <textarea
              ref={textareaRef}
              value={nouvelAvis}
              onChange={(e) => setNouvelAvis(e.target.value)}
              placeholder="Partagez votre expérience..."
              disabled={isSubmitting}
              maxLength={500}
              rows={3}
            />
            <div className="form-footer">
              <div className="rating-input">
                <span className="rating-label">Note :</span>
                <div className="stars-input">{renderStars(note, true, 20)}</div>
              </div>
              <div className="form-actions">
                <span className="char-count">{nouvelAvis.length}/500</span>
                <button
                  type="submit"
                  disabled={!nouvelAvis.trim() || isSubmitting}
                  className={`submit-btn ${nouvelAvis.trim() ? "active" : ""}`}
                >
                  {isSubmitting ? <div className="loading-spinner small"></div> : <Send size={18} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Avis List */}
      <div
        className="avis-list"
        ref={scrollRef}
        onScroll={handleScroll}
        onTouchMove={handleTouchMove}
        onWheel={(e) => e.stopPropagation()}
      >
        {avisList.length === 0 && !isLoading ? (
          <div className="empty-state">
            <div className="empty-icon">⭐</div>
            <p>Aucun avis pour le moment</p>
            <span>Soyez le premier à donner votre avis !</span>
          </div>
        ) : (
          <>
            {avisList.map((avis, index) => (
              <div
                key={`${avis.userId}-${index}`}
                className="avis-item"
                style={{
                  animationDelay: `${index * 0.1}s`,
                }}
              >
                <img className="avis-avatar" src={`https://i.pravatar.cc/150?u=${avis.userId}`} alt="avatar" />
                <div className="avis-content">
                  <div className="avis-header-info">
                    <div className="user-info">
                      <strong className="username">@utilisateur{avis.userId.slice(0, 6)}</strong>
                      <span className="timestamp">{formatTimeAgo(avis.dateCreation)}</span>
                    </div>
                    <div className="rating-display">
                      {renderStars(avis.note, false, 14)}
                      <span className="rating-number">{avis.note}</span>
                    </div>
                  </div>
                  <p className="avis-text">{avis.contenu}</p>
                </div>
                <div className="avis-actions">
                  <button
                    className={`action-btn ${likedAvis.has(index) ? "liked" : ""}`}
                    onClick={() => toggleLike(index)}
                  >
                    <span className="heart-icon">{likedAvis.has(index) ? "❤️" : "🤍"}</span>
                    <span>{likedAvis.has(index) ? "1" : ""}</span>
                  </button>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="loading-indicator">
                <div className="loading-spinner"></div>
                <span>Chargement...</span>
              </div>
            )}

            {!hasMore && avisList.length > 0 && (
              <div className="end-indicator">
                <span>Vous avez vu tous les avis</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default AvisSection
