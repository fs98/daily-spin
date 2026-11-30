import { useState } from 'react'
import './MemeGif.css'

// Shows a meme's GIF straight from GIPHY, with a credit link back to it.
// The GIFs stay on GIPHY: we only store their IDs (the "gif" field in
// src/quotes/memes.json). If GIPHY can't load one, the GIF is left out.
function MemeGif({ id, description }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null

  return (
    <figure className="meme-gif">
      <img
        src={`https://media.giphy.com/media/${id}/giphy.gif`}
        alt={description}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
      <figcaption>
        <a href={`https://giphy.com/gifs/${id}`} target="_blank" rel="noreferrer">
          GIF via GIPHY
        </a>
      </figcaption>
    </figure>
  )
}

export default MemeGif
