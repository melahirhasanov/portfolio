import { useEffect, useRef, useState } from 'react'

/**
 * Əlüstü hazırda `frame-ancestors 'none'` və `X-Frame-Options: DENY` göndərir,
 * ona görə başqa saytın içində açılmır. Əlüstünün CSP-sində frame-ancestors
 * dəyərinə bu portfolionun ünvanı əlavə olunanda VITE_ELUSTU_EMBED=true qoy.
 */
const EMBED = import.meta.env.VITE_ELUSTU_EMBED === 'true'
const URL = 'https://elustu.netlify.app'

export function ElustuDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const [view, setView] = useState<'home' | 'search'>('home')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      prev?.focus()
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
      <div className="dialog-bar">
        <p id="dlg-title">
          <b>Əlüstü</b> <span>elustu.netlify.app</span>
        </p>
        <div className="dialog-actions">
          <a className="btn ghost" href={URL} target="_blank" rel="noopener noreferrer">
            Yeni pəncərədə aç ↗
          </a>
          <button ref={closeRef} className="btn" onClick={onClose}>
            Dəzgaha qayıt <kbd>Esc</kbd>
          </button>
        </div>
      </div>
      <div className="dialog-body">
        {EMBED ? (
          <>
            {!loaded && <p className="dialog-loading">Əlüstü açılır…</p>}
            <iframe
              title="Əlüstü — canlı sayt"
              src={URL}
              allow="geolocation"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => setLoaded(true)}
            />
          </>
        ) : (
          <div className="dialog-fallback">
            <div className="tabs" role="tablist" aria-label="Əlüstü səhifələri">
              <button role="tab" aria-selected={view === 'home'} onClick={() => setView('home')}>
                Ana səhifə
              </button>
              <button role="tab" aria-selected={view === 'search'} onClick={() => setView('search')}>
                Usta tap
              </button>
            </div>
            <img
              src={view === 'home' ? '/img/elustu-1.jpg' : '/img/elustu-2.jpg'}
              alt={view === 'home' ? 'Əlüstünün ana səhifəsi' : 'Əlüstüdə usta axtarışı xəritədə'}
            />
            <p>
              Əlüstü təhlükəsizlik üçün başqa saytların içində açılmır. Tam işləyən versiyanı yeni pəncərədə sına:{' '}
              <a href={URL} target="_blank" rel="noopener noreferrer">
                elustu.netlify.app
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
