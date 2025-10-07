import type React from "react"

interface AutoPlayVideoProps {
  src: string
}

const AutoPlayVideo: React.FC<AutoPlayVideoProps> = ({ src }) => {
  return (
    <video
      src={src}
      autoPlay
      loop
      muted
      playsInline
      className="media-video"
      onError={(e) => console.error("Erreur de chargement de la vidéo", e)}
    />
  )
}

export default AutoPlayVideo
