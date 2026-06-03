import { useEffect, useRef } from 'react'
import VideoBackground from '../components/VideoBackground'

interface Props {
  analysisData: {
    keywords: string[]
    emotions: { loneliness: number; fatigue: number; social_connection: number; screen_exposure: number }
    behaviors: string[]
    matchedEmojis: string[]
  } | null
  onContinue: () => void
}

function DataRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const drops: { x: number; y: number; speed: number; char: string }[] = []
    const chars = '01アイウエオカキクケコ'
    for (let i = 0; i < 60; i++) {
      drops.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: 0.3 + Math.random() * 1.2,
        char: chars[Math.floor(Math.random() * chars.length)],
      })
    }

    const animate = () => {
      ctx.fillStyle = 'rgba(10,10,15,0.04)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = 'rgba(74,143,168,0.25)'
      ctx.font = '11px monospace'
      drops.forEach(d => {
        ctx.fillText(d.char, d.x, d.y)
        d.y += d.speed
        if (d.y > canvas.height) { d.y = -10; d.x = Math.random() * canvas.width }
      })
      requestAnimationFrame(animate)
    }
    animate()
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', opacity: 0.35 }}
    />
  )
}

function Page03_Compress({ analysisData, onContinue }: Props) {
  if (!analysisData) {
    return (
      <div className="page">
        <VideoBackground src="/bg-street.mp4" brightness={0.45} overlayOpacity={0.65} />
        <DataRain />
        <p style={{ color: '#4a8fa8', opacity: 0.5, zIndex: 2, position: 'relative' }}>等待行为输入...</p>
      </div>
    )
  }

  const { emotions, behaviors, matchedEmojis } = analysisData

  return (
    <div className="page">
      <VideoBackground src="/bg-street.mp4" brightness={0.45} overlayOpacity={0.65} />
      <DataRain />

      <div className="scan-interface" style={{ zIndex: 2, position: 'relative' }}>
        <div className="scan-header">BEHAVIOR SCAN IN PROGRESS</div>

        <div className="panels">
          <div className="panel">
            <div className="panel-title">EMOTION ANALYSIS</div>
            <div className="emotion-bar">
              <span>LONELINESS</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${emotions.loneliness}%` }} /></div>
              <span>{emotions.loneliness}%</span>
            </div>
            <div className="emotion-bar">
              <span>FATIGUE</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${emotions.fatigue}%` }} /></div>
              <span>{emotions.fatigue}%</span>
            </div>
            <div className="emotion-bar">
              <span>SOCIAL</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${emotions.social_connection}%` }} /></div>
              <span>{emotions.social_connection}%</span>
            </div>
            <div className="emotion-bar">
              <span>SCREEN</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${emotions.screen_exposure}%` }} /></div>
              <span>{emotions.screen_exposure}%</span>
            </div>
          </div>

          <div className="panel">
            <div className="panel-title">BEHAVIOR TAGS</div>
            <div className="tags">
              {behaviors.map((tag, i) => (
                <span key={i} className="tag">{tag.toUpperCase()}</span>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-title">SYMBOL MAPPING</div>
            <div className="emoji-display">
              {matchedEmojis.map((emoji, i) => (
                <span key={i} className="mapped-emoji">{emoji}</span>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={onContinue}
          style={{
            marginTop: '36px',
            padding: '10px 36px',
            background: 'rgba(74, 143, 168, 0.15)',
            border: '1px solid rgba(74, 143, 168, 0.3)',
            color: '#4a8fa8',
            fontSize: '11px',
            letterSpacing: '3px',
            cursor: 'pointer',
            borderRadius: '2px',
            fontFamily: 'inherit',
            transition: 'all 0.3s ease',
            zIndex: 2,
            position: 'relative',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(74, 143, 168, 0.3)'
            e.currentTarget.style.color = '#c8d6e5'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(74, 143, 168, 0.15)'
            e.currentTarget.style.color = '#4a8fa8'
          }}
        >
          CONTINUE →
        </button>
      </div>
    </div>
  )
}

export default Page03_Compress