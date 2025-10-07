import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { getProduitById, updateProduit } from "../services/produitService"
import type { Produit } from "../types/produit"
import { Upload, X, Save, AlertCircle, ImageIcon, ArrowLeft } from "lucide-react"
import "../styles/productForm.css"

const ProduitEditForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const [nom, setNom] = useState("")
  const [prix, setPrix] = useState("")
  const [description, setDescription] = useState("")
  const [media, setMedia] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isDragOver, setIsDragOver] = useState(false)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})

  useEffect(() => {
    if (id) {
      loadProduit()
    }
  }, [id])

  const loadProduit = async () => {
    try {
      const produit = await getProduitById(+id!)
      if (!produit) {
        alert("Produit introuvable.")
        navigate("/produits")
        return
      }

      setNom(produit.nom)
      setPrix(produit.prix.toString())
      setDescription(produit.description)
      setMedia(produit.media || null)
      setPreviewUrl(produit.media || null)
    } catch (error) {
      console.error("Erreur lors du chargement:", error)
      alert("Erreur lors du chargement du produit")
      navigate("/produits")
    } finally {
      setIsLoading(false)
    }
  }

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {}

    if (!nom.trim()) newErrors.nom = "Le nom est requis"
    if (!prix || Number.parseFloat(prix) <= 0) newErrors.prix = "Le prix doit être supérieur à 0"
    if (!description.trim()) newErrors.description = "La description est requise"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleFileChange = (selectedFile: File) => {
    if (selectedFile && selectedFile.type.startsWith("image/")) {
      setFile(selectedFile)
      setPreviewUrl(URL.createObjectURL(selectedFile))
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      handleFileChange(selectedFile)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) {
      handleFileChange(droppedFile)
    }
  }

  const removeImage = () => {
    setFile(null)
    setPreviewUrl(media) // Revenir à l'image originale
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsSubmitting(true)

    try {
      let updatedMedia = media

      if (file) {
        const formData = new FormData()
        formData.append("file", file)

        const uploadRes = await fetch(`https://localhost:7087/uploads?type=produits`, {
          method: "POST",
          body: formData,
        })

        if (!uploadRes.ok) {
          throw new Error("Échec de l'upload du fichier")
        }

        const uploadData = await uploadRes.json()
        updatedMedia = uploadData.url
      }

      const updatedProduit: Produit = {
        id: +id!,
        nom: nom.trim(),
        prix: Number.parseFloat(prix),
        description: description.trim(),
        media: updatedMedia!,
      }

      const res = await updateProduit(+id!, updatedProduit)

      if (res) {
        alert("Produit modifié avec succès !")
        navigate("/produits")
      } else {
        throw new Error("Erreur lors de la modification")
      }
    } catch (error) {
      console.error("Erreur:", error)
      alert("Une erreur est survenue. Veuillez réessayer.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="form-container">
        <div className="loading-container">
          <div className="loading-spinner large"></div>
          <p>Chargement du produit...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="form-container">
      <div className="form-header">
        <button onClick={() => navigate("/produits")} className="back-button">
          <ArrowLeft size={20} />
          <span>Retour</span>
        </button>
        <div>
          <h1>Modifier le produit</h1>
          <p>Modifiez les informations de votre produit</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="produit-form">
        {/* Nom du produit */}
        <div className="form-group">
          <label htmlFor="nom" className="form-label">
            Nom du produit *
          </label>
          <input
            id="nom"
            name="nom"
            type="text"
            value={nom}
            onChange={(e) => {
              setNom(e.target.value)
              if (errors.nom) setErrors((prev) => ({ ...prev, nom: "" }))
            }}
            className={`form-input ${errors.nom ? "error" : ""}`}
            maxLength={100}
          />
          {errors.nom && (
            <div className="error-message">
              <AlertCircle size={16} />
              <span>{errors.nom}</span>
            </div>
          )}
          <div className="char-count">{nom.length}/100</div>
        </div>

        {/* Prix */}
        <div className="form-group">
          <label htmlFor="prix" className="form-label">
            Prix (€) *
          </label>
          <div className="price-input-container">
            <input
              id="prix"
              name="prix"
              type="number"
              step="0.01"
              min="0"
              value={prix}
              onChange={(e) => {
                setPrix(e.target.value)
                if (errors.prix) setErrors((prev) => ({ ...prev, prix: "" }))
              }}
              className={`form-input price-input ${errors.prix ? "error" : ""}`}
            />
            <span className="currency-symbol">€</span>
          </div>
          {errors.prix && (
            <div className="error-message">
              <AlertCircle size={16} />
              <span>{errors.prix}</span>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="form-group">
          <label htmlFor="description" className="form-label">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value)
              if (errors.description) setErrors((prev) => ({ ...prev, description: "" }))
            }}
            rows={4}
            className={`form-textarea ${errors.description ? "error" : ""}`}
            maxLength={500}
          />
          {errors.description && (
            <div className="error-message">
              <AlertCircle size={16} />
              <span>{errors.description}</span>
            </div>
          )}
          <div className="char-count">{description.length}/500</div>
        </div>

        {/* Upload d'image */}
        <div className="form-group">
          <label className="form-label">Image du produit</label>
          <div
            className={`upload-area ${isDragOver ? "drag-over" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {previewUrl ? (
              <div className="image-preview-container">
                <img src={previewUrl || "/placeholder.svg"} alt="Aperçu" className="image-preview" />
                {file && (
                  <button type="button" onClick={removeImage} className="remove-image-btn">
                    <X size={20} />
                  </button>
                )}
                <div className="image-overlay">
                  <label htmlFor="media" className="change-image-btn">
                    <Upload size={20} />
                    <span>Changer l'image</span>
                  </label>
                </div>
              </div>
            ) : (
              <label htmlFor="media" className="upload-label">
                <div className="upload-content">
                  <ImageIcon size={48} className="upload-icon" />
                  <h3>Glissez votre image ici</h3>
                  <p>ou cliquez pour sélectionner</p>
                  <div className="upload-formats">JPG, PNG, WebP (max 5MB)</div>
                </div>
              </label>
            )}
            <input
              id="media"
              name="media"
              type="file"
              accept="image/*"
              onChange={handleInputChange}
              className="file-input"
            />
          </div>
        </div>

        {/* Boutons d'action */}
        <div className="form-actions">
          <button type="button" onClick={() => navigate("/produits")} className="cancel-button">
            Annuler
          </button>
          <button type="submit" disabled={isSubmitting} className={`submit-button ${isSubmitting ? "loading" : ""}`}>
            {isSubmitting ? (
              <>
                <div className="loading-spinner"></div>
                <span>Modification...</span>
              </>
            ) : (
              <>
                <Save size={20} />
                <span>Sauvegarder</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ProduitEditForm
