'use client'

// De productvideo van één minuut op /werkwijze: de tien stappen met de echte schermen van ORBIT ENGINE.
// Gemaakt in tools/werkwijze-video. Tot de bezoeker op afspelen drukt, staat alleen de poster er en wordt
// er niets gedownload (preload none). Daarna speelt hij met geluid en de gewone bediening van de browser,
// met Nederlandse ondertitels die je onder het ondertitelknopje aanzet.
import { useRef, useState } from 'react'

type Props = {
  bron: string
  poster: string
  ondertitels: string
  label: string
  duur: string
  beschrijving: string
}

export function WerkwijzeVideo({ bron, poster, ondertitels, label, duur, beschrijving }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [gestart, setGestart] = useState(false)

  const start = () => {
    const el = video.current
    if (!el) return
    setGestart(true)
    el.controls = true
    void el.play().catch(() => {})
  }

  return (
    <div className={`ww-video-vlak${gestart ? ' is-gestart' : ''}`}>
      <video
        ref={video}
        className="ww-video-beeld"
        poster={poster}
        preload="none"
        playsInline
        aria-label={beschrijving}
        onPlay={() => setGestart(true)}
      >
        <source src={bron} type="video/mp4" />
        <track kind="subtitles" srcLang="nl" label="Nederlands" src={ondertitels} />
      </video>
      {!gestart && (
        <button type="button" className="ww-video-start" onClick={start} aria-label={`${label}, ${duur}`}>
          <span className="ww-video-pil">
            <span className="ww-video-knop" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4.5 2.9v10.2c0 .7.8 1.1 1.4.7l7.6-5.1a.8.8 0 0 0 0-1.4L5.9 2.2c-.6-.4-1.4 0-1.4.7Z" />
              </svg>
            </span>
            <span className="ww-video-label">{label}</span>
            <span className="ww-video-duur">{duur}</span>
          </span>
        </button>
      )}
    </div>
  )
}
