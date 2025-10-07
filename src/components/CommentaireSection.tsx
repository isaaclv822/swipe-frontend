import type React from "react"
import { useEffect, useState, useRef, useCallback } from "react"
import { commentaireService } from "../services/commentaireService"
import type { CommentaireDTO } from "../types/types"
import { MoreHorizontal, X } from "lucide-react"
import "../styles/CommentaireSection.css"

type Props = {
  publicationId: number
  userId: string
  userPhoto: string
  userName: string
  onClose: () => void // Nouvelle prop pour fermer la section
}

const CommentaireSection: React.FC<Props> = ({ publicationId, userId, userPhoto, userName, onClose }) => {
  const [commentaires, setCommentaires] = useState<CommentaireDTO[]>([])
  const [newComment, setNewComment] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [likedComments, setLikedComments] = useState<Set<number>>(new Set())

  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const COMMENTS_PER_PAGE = 10

  useEffect(() => {
    fetchCommentaires(true)
  }, [publicationId])

  const fetchCommentaires = async (reset = false) => {
    if (isLoading) return

    setIsLoading(true)
    try {
      const data = await commentaireService.getCommentairesByPublication(publicationId)

      if (reset) {
        setCommentaires(data.slice(0, COMMENTS_PER_PAGE))
        setPage(1)
        setHasMore(data.length > COMMENTS_PER_PAGE)
      } else {
        const startIndex = page * COMMENTS_PER_PAGE
        const newComments = data.slice(startIndex, startIndex + COMMENTS_PER_PAGE)
        setCommentaires((prev) => [...prev, ...newComments])
        setHasMore(data.length > startIndex + COMMENTS_PER_PAGE)
      }
    } catch (error) {
      console.error("Erreur chargement commentaires", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadMoreComments = useCallback(() => {
    if (hasMore && !isLoading) {
      setPage((prev) => prev + 1)
      fetchCommentaires(false)
    }
  }, [hasMore, isLoading, page])

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      e.stopPropagation() // Empêche la propagation vers le parent
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget
      if (scrollHeight - scrollTop <= clientHeight + 100) {
        loadMoreComments()
      }
    },
    [loadMoreComments],
  )

  const handleAddComment = async () => {
    if (!newComment.trim() || isSubmitting) return

    setIsSubmitting(true)
    const payload = {
      contenu: newComment.trim(),
      dateCreation: new Date().toISOString(),
      userId,
    }

    try {
      await commentaireService.addCommentaire(publicationId, payload)
      setNewComment("")
      await fetchCommentaires(true)

      // Scroll to top to see the new comment
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0
      }
    } catch (error) {
      console.error("Erreur ajout commentaire", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleAddComment()
    }
  }

  const toggleLike = (commentId: number) => {
    setLikedComments((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(commentId)) {
        newSet.delete(commentId)
      } else {
        newSet.add(commentId)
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

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.stopPropagation()
  }, [])

  return (
    <div className="commentaire-section">
      {/* Header */}
      <div className="comments-header">
        <button className="close-btn" onClick={onClose}>
          <X size={24} />
        </button>
        <div className="comments-count">
          {commentaires.length > 0 && (
            <span>
              {commentaires.length} commentaire{commentaires.length > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <button className="more-options">
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Comments List */}
      <div
        className="commentaire-list"
        ref={scrollRef}
        onScroll={handleScroll}
        onTouchMove={handleTouchMove}
        onWheel={(e) => e.stopPropagation()}
      >
        {commentaires.length === 0 && !isLoading ? (
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <p>Aucun commentaire pour le moment</p>
            <span>Soyez le premier à commenter !</span>
          </div>
        ) : (
          <>
            {commentaires.map((commentaire, index) => (
              <div
                key={`${commentaire.userId}-${index}`}
                className="commentaire-item"
                style={{
                  animationDelay: `${index * 0.1}s`,
                }}
              >
                <img
                  className="comment-avatar"
                  src={`https://i.pravatar.cc/150?u=${commentaire.userId}`}
                  alt="avatar"
                />
                <div className="commentaire-content">
                  <div className="comment-header">
                    <strong className="username">@utilisateur{commentaire.userId}</strong>
                    <span className="timestamp">{formatTimeAgo(commentaire.dateCreation)}</span>
                  </div>
                  <p className="comment-text">{commentaire.contenu}</p>
                  <div className="comment-footer">
                    <button className="reply-btn">Répondre</button>
                  </div>
                </div>
                <div className="comment-actions">
                  <button
                    className={`action-btn ${likedComments.has(index) ? "liked" : ""}`}
                    onClick={() => toggleLike(index)}
                  >
                    <span className="heart-icon">{likedComments.has(index) ? "❤️" : "🤍"}</span>
                    <span>{likedComments.has(index) ? "1" : ""}</span>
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

            {!hasMore && commentaires.length > 0 && (
              <div className="end-indicator">
                <span>Vous avez vu tous les commentaires</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Input Section */}
      <div className="commentaire-input">
        <img className="input-avatar" src={userPhoto || "/placeholder.svg"} alt="user" />
        <div className="input-container">
          <input
            ref={inputRef}
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ajouter un commentaire..."
            disabled={isSubmitting}
            maxLength={500}
          />
          <div className="input-actions">
            <span className="char-count">{newComment.length}/500</span>
            <button
              onClick={handleAddComment}
              disabled={!newComment.trim() || isSubmitting}
              className={`send-btn ${newComment.trim() ? "active" : ""}`}
            >
              {isSubmitting ? <div className="loading-spinner small"></div> : <span>📤</span>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CommentaireSection
