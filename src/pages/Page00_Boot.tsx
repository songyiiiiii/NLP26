import { useState, useEffect, useRef } from 'react'

interface Props {
  onBootComplete: () => void
}

export default function Page00_Boot({ onBootComplete }: Props) {
  const [stage, setStage] = useState(0)
  const [glitchOffset, setGlitchOffset] = useState(0)
  const scanlinePos = useRef(0)

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []

    // Stage 0 → 1: 2.5s
    timers.push(setTimeout(() => setStage(1), 2500))
    // Stage 1 → 2: 2.5s
    timers.push(setTimeout(() => setStage(2), 5000))
    // Stage 2 → 3: 2.5s
    timers.push(setTimeout(() => setStage(3), 7500))
    // Stage 3 → boot complete: 3s
    timers.push(setTimeout(() => onBootComplete(), 10500))

    return () => timers.forEach(clearTimeout)
  }, [onBootComplete])

  // Stage 1 glitch jitter
  useEffect(() => {
    if (stage !== 1) return
    const interval = setInterval(() => {
      setGlitchOffset((Math.random() - 0.5) * 8)
    }, 80)
    return () => clearInterval(interval)
  }, [stage])

  // Stage 2 scanline
  useEffect(() => {
    if (stage !== 2) return
    let pos = 0
    const interval = setInterval(() => {
      pos += 6
      if (pos > 100) pos = 0
      scanlinePos.current = pos
      // force re-render by updating a dummy state...
      // Instead we use a direct DOM approach via a ref
      const el = document.getElementById('scanline-bar')
      if (el) el.style.top = pos + '%'
    }, 30)
    return () => clearInterval(interval)
  }, [stage])

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: '#000',
      zIndex: 2000,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'var(--font-mono)',
      overflow: 'hidden',
      cursor: 'none',
    }}>
      {/* Stage 0: Offline */}
      {stage === 0 && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px',
          opacity: 0.85,
          transition: 'opacity 0.8s ease',
        }}>
          <div style={{
            fontSize: '13px',
            letterSpacing: '6px',
            color: '#4a8fa8',
            fontWeight: 300,
          }}>
            CIVILIZATION WITHOUT WORDS
          </div>
          <div style={{
            fontSize: '9px',
            letterSpacing: '4px',
            color: 'rgba(74, 143, 168, 0.45)',
          }}>
            ARCHIVE NODE: <span style={{
              animation: 'offlineBlink 2s step-end infinite',
              color: 'rgba(74, 143, 168, 0.35)',
            }}>OFFLINE</span>
          </div>
        </div>
      )}

      {/* Stage 1: Recovering with glitch */}
      {stage === 1 && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '12px',
        }}>
          <div style={{
            fontSize: '13px',
            letterSpacing: '6px',
            color: '#4a8fa8',
            fontWeight: 300,
            opacity: 0.7,
          }}>
            CIVILIZATION WITHOUT WORDS
          </div>
          <div style={{
            fontSize: '11px',
            letterSpacing: '3px',
            color: '#4a8fa8',
            transform: `skewX(${glitchOffset * 0.3}deg) translateX(${glitchOffset}px)`,
            textShadow: glitchOffset > 3
              ? '2px 0 rgba(74,143,168,0.4), -2px 0 rgba(200,100,100,0.3)'
              : 'none',
            animation: 'flickerText 0.15s ease infinite',
          }}>
            RECOVERING SYMBOLIC MEMORY...
          </div>
          <div style={{
            width: '200px',
            height: '1px',
            background: 'rgba(74, 143, 168, 0.3)',
            marginTop: '8px',
            animation: 'progressPulse 1.5s ease-in-out infinite',
          }} />
        </div>
      )}

      {/* Stage 2: Linguistic collapse + scanline */}
      {stage === 2 && (
        <>
          <div
            id="scanline-bar"
            style={{
              position: 'absolute',
              left: 0,
              width: '100%',
              height: '2px',
              background: 'rgba(74, 143, 168, 0.5)',
              boxShadow: '0 0 12px rgba(74, 143, 168, 0.6), 0 0 40px rgba(74, 143, 168, 0.2)',
              zIndex: 10,
              pointerEvents: 'none',
              top: '0%',
            }}
          />
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
          }}>
            <div style={{
              fontSize: '10px',
              letterSpacing: '4px',
              color: '#4a8fa8',
              opacity: 0.5,
            }}>
              CIVILIZATION WITHOUT WORDS
            </div>
            <div style={{
              fontSize: '14px',
              letterSpacing: '2px',
              color: '#4a8fa8',
              fontWeight: 400,
              animation: 'intenseFlicker 0.2s ease infinite',
            }}>
              LINGUISTIC COLLAPSE DETECTED
            </div>
            <div style={{
              fontSize: '8px',
              letterSpacing: '3px',
              color: 'rgba(74, 143, 168, 0.3)',
              marginTop: '4px',
              animation: 'fadePulse 2s ease-in-out infinite',
            }}>
              SYMBOL CORRUPTION INDEX: 97.3%
            </div>
          </div>
        </>
      )}

      {/* Stage 3: Begin Excavation */}
      {stage === 3 && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          animation: 'fadeInUp 0.8s ease',
        }}>
          <div style={{
            fontSize: '22px',
            letterSpacing: '10px',
            color: '#4a8fa8',
            fontWeight: 200,
            textShadow: '0 0 40px rgba(74, 143, 168, 0.5), 0 0 80px rgba(74, 143, 168, 0.2)',
            animation: 'gentlePulse 2s ease-in-out infinite',
          }}>
            BEGIN EXCAVATION
          </div>
          <div style={{
            fontSize: '8px',
            letterSpacing: '5px',
            color: 'rgba(74, 143, 168, 0.25)',
            marginTop: '20px',
            opacity: 0.5,
          }}>
            ANTHROPOCORE v.3026 — ARCHIVE REACTIVATED
          </div>
        </div>
      )}

      <style>{`
        @keyframes offlineBlink {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 0.08; }
        }
        @keyframes flickerText {
          0%, 100% { opacity: 1; }
          30% { opacity: 0.3; }
          60% { opacity: 0.8; }
          85% { opacity: 0.2; }
        }
        @keyframes progressPulse {
          0%, 100% { opacity: 0.15; width: 120px; }
          50% { opacity: 0.5; width: 260px; }
        }
        @keyframes intenseFlicker {
          0%, 100% { opacity: 1; }
          15% { opacity: 0.1; }
          30% { opacity: 0.7; }
          45% { opacity: 0.05; }
          60% { opacity: 0.9; }
          75% { opacity: 0.2; }
        }
        @keyframes fadePulse {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.45; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes gentlePulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </div>
  )
}
