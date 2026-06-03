import { useEffect, useState } from 'react'
import VideoBackground from '../components/VideoBackground'

function Page01_Scan({ onNavigate }: { onNavigate: (page: number) => void }) {
  const [visible, setVisible] = useState(false)
  const [titleChars, setTitleChars] = useState('')
  const fullTitle = 'CIVILIZATION WITHOUT WORDS'

  useEffect(() => {
    setTimeout(() => setVisible(true), 600)
    let i = 0
    const timer = setInterval(() => {
      setTitleChars(fullTitle.slice(0, i + 1))
      i++
      if (i >= fullTitle.length) clearInterval(timer)
    }, 70)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="page01" style={{ overflow: 'hidden' }}>
      <VideoBackground src="/bg-loop.mp4" brightness={0.5} overlayOpacity={0.6} />

      {/* 左侧主内容区 */}
      <div style={{
        position: 'absolute',
        left: '48px',
        top: '50%',
        transform: 'translateY(-55%)',
        zIndex: 5,
        maxWidth: '620px',
        opacity: visible ? 1 : 0,
        transition: 'opacity 1.5s ease 0.3s',
      }}>
        <div style={{
          fontSize: '10px',
          fontWeight: 500,
          letterSpacing: '5px',
          color: '#4a8fa8',
          marginBottom: '28px',
        }}>
          ANTHROPOCORE v.3026
        </div>

        <h1 style={{
          fontSize: '56px',
          fontWeight: 200,
          lineHeight: 1.15,
          letterSpacing: '-1px',
          color: '#c8d6e5',
          margin: 0,
          marginBottom: '24px',
          fontFamily: 'var(--font-mono)',
        }}>
          {titleChars}
          <span style={{
            animation: 'blink 1s step-end infinite',
            color: '#4a8fa8',
            fontWeight: 100,
          }}>|</span>
        </h1>

        <p style={{
          fontSize: '15px',
          lineHeight: 1.7,
          color: 'rgba(200, 214, 229, 0.45)',
          margin: 0,
          marginBottom: '36px',
          fontWeight: 300,
        }}>
          Human civilization reconstructed through symbols
          <br />
          and machine interpretation. A digital archaeology
          <br />
          of 21st-century urban behavior.
        </p>

        <div style={{ display: 'flex', gap: '14px' }}>
          <button
            onClick={() => onNavigate(2)}
            style={{
              padding: '12px 32px',
              background: 'rgba(74, 143, 168, 0.7)',
              border: 'none',
              color: '#0a0a0f',
              fontSize: '12px',
              fontWeight: 500,
              letterSpacing: '3px',
              cursor: 'pointer',
              borderRadius: '2px',
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)',
              fontFamily: 'inherit',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(74, 143, 168, 0.9)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(74, 143, 168, 0.7)'}
          >
            ENTER ARCHIVE
          </button>
          <button
            onClick={() => onNavigate(5)}
            style={{
              padding: '12px 32px',
              background: 'transparent',
              border: '1px solid rgba(200, 214, 229, 0.2)',
              color: '#c8d6e5',
              fontSize: '12px',
              letterSpacing: '3px',
              cursor: 'pointer',
              borderRadius: '2px',
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)',
              fontFamily: 'inherit',
            }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(200, 214, 229, 0.5)'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(200, 214, 229, 0.2)'}
          >
            SEE ANALYSIS
          </button>
        </div>
      </div>

      {/* 底部符号栏 */}
      <div style={{
        position: 'absolute',
        bottom: '40px',
        left: '48px',
        zIndex: 5,
        opacity: visible ? 1 : 0,
        transition: 'opacity 1.5s ease 0.6s',
      }}>
        <p style={{
          fontSize: '9px',
          letterSpacing: '3px',
          color: 'rgba(200, 214, 229, 0.25)',
          marginBottom: '16px',
          fontWeight: 300,
        }}>
          SYMBOLS FROM THE CONTEMPORARY URBAN LEXICON
        </p>
        <div style={{
          display: 'flex',
          gap: '28px',
          alignItems: 'center',
          fontSize: '16px',
          filter: 'grayscale(50%)',
          opacity: 0.3,
        }}>
          <span>🚇</span>
          <span>☕</span>
          <span>📱</span>
          <span>🌙</span>
          <span>💻</span>
          <span>🏢</span>
          <span>💬</span>
          <span>🛏️</span>
        </div>
      </div>

      {/* 右侧垂直标注 */}
      <div style={{
        position: 'absolute',
        right: '48px',
        top: '50%',
        transform: 'translateY(-50%) rotate(90deg)',
        zIndex: 5,
        fontSize: '9px',
        letterSpacing: '5px',
        color: 'rgba(200, 214, 229, 0.12)',
        whiteSpace: 'nowrap',
        opacity: visible ? 1 : 0,
        transition: 'opacity 1.5s ease 0.8s',
      }}>
        POST-LANGUAGE INTERFACE · SPECULATIVE DESIGN
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  )
}

export default Page01_Scan