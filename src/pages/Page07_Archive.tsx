import { useState, useEffect, useRef, useMemo } from 'react'
import VideoBackground from '../components/VideoBackground'
import behaviorDB from '../data/behaviorDB.json'

interface AnalysisData {
  keywords: string[]
  emotions: { loneliness: number; fatigue: number; social_connection: number; screen_exposure: number }
  behaviors: string[]
  matchedEmojis: string[]
}

interface Props {
  analysisData?: AnalysisData | null
  userInput?: string
  onLeave: () => void
}

interface Classification {
  category: string
  subtype: string
  drift: number
  verdict: string
}

const verdicts = [
  'This organism mistook stimulation for meaning.',
  'Subject converted emotional needs into consumable symbols.',
  'The specimen\'s digital footprint suggests a life spent scrolling toward sleep.',
  'A being that learned to speak in pictograms before learning to speak to itself.',
  'Evidence suggests this human outsourced emotional regulation to handheld devices.',
  'The subject\'s primary habitat was the interval between notifications.',
  'Post-mortem analysis reveals severe atrophy of the attention organ.',
  'This organism experienced reality primarily through a 6.1-inch interface.',
  'Subject demonstrated remarkable adaptation to chronic low-grade digital anxiety.',
  'The specimen lived as though being watched — because it was, constantly, by itself.',
  'A life organized around the consumption and production of symbols without referents.',
  'This human\'s emotional range was compressed into 2,823 standardized pictograms.',
]

function generateClassification(behaviors: string[]): Classification {
  const b = behaviors.map(s => s.toLowerCase())
  const drift = +(Math.random() * 24 - 8).toFixed(1)

  if (b.some(s => s.includes('late') || s.includes('work') || s.includes('caffeine') || s.includes('加班'))) {
    return { category: 'LATE PLATFORM CIVILIAN', subtype: 'CAFFEINE-DEPENDENT WORK UNIT', drift: +Math.abs(drift), verdict: verdicts[0] }
  }
  if (b.some(s => s.includes('night') || s.includes('scroll') || s.includes('insomnia') || s.includes('熬夜') || s.includes('失眠'))) {
    return { category: 'NOCTURNAL SCROLLER', subtype: 'CIRCADIAN-DISRUPTED OBSERVER', drift: +Math.abs(drift), verdict: verdicts[2] }
  }
  if (b.some(s => s.includes('social') || s.includes('digital') || s.includes('media') || s.includes('手机'))) {
    return { category: 'DIGITAL SYMBIOTE', subtype: 'SCREEN-ATTACHED ORGANISM', drift: +Math.abs(drift), verdict: verdicts[4] }
  }
  if (b.some(s => s.includes('solitude') || s.includes('isolation') || s.includes('lonely') || s.includes('孤独'))) {
    return { category: 'ISOLATED OBSERVER', subtype: 'URBAN SOLITUDE CARRIER', drift: -Math.abs(drift), verdict: verdicts[1] }
  }
  if (b.some(s => s.includes('consum') || s.includes('shop') || s.includes('buy') || s.includes('购物') || s.includes('消费'))) {
    return { category: 'COMMERCIAL ORGANISM', subtype: 'CONSUMPTION-DRIVEN ENTITY', drift: +Math.abs(drift), verdict: verdicts[3] }
  }
  if (b.some(s => s.includes('burnout') || s.includes('exhaust') || s.includes('累') || s.includes('崩溃'))) {
    return { category: 'EXHAUSTED SPECIMEN', subtype: 'ENERGY-DEPLETED SUBJECT', drift: -Math.abs(drift), verdict: verdicts[5] }
  }
  return { category: 'STANDARD URBAN SUBJECT', subtype: 'GENERIC PLATFORM DWELLER', drift: +drift, verdict: verdicts[Math.floor(Math.random() * verdicts.length)] }
}

function EmojiGridCanvas({ userEmojis, stage }: { userEmojis: string[]; stage: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const allEmojis = useMemo(() => {
    const emojis = behaviorDB.map(e => e.emoji)
    // Ensure user emojis are included
    const grid: string[] = []
    const cols = 20
    const rows = 15
    const total = cols * rows
    for (let i = 0; i < total; i++) {
      if (i < userEmojis.length) {
        grid.push(userEmojis[i])
      } else {
        grid.push(emojis[Math.floor(Math.random() * emojis.length)])
      }
    }
    // Shuffle
    for (let i = grid.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[grid[i], grid[j]] = [grid[j], grid[i]]
    }
    return grid
  }, [userEmojis])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const w = canvas.width
    const h = canvas.height
    const cols = 20
    const rows = 15
    const cellW = w / cols
    const cellH = h / rows

    let animId: number

    const animate = () => {
      ctx.clearRect(0, 0, w, h)

      allEmojis.forEach((emoji, i) => {
        const col = i % cols
        const row = Math.floor(i / cols)
        const x = col * cellW + cellW / 2
        const y = row * cellH + cellH / 2

        const isUserEmoji = userEmojis.includes(emoji)
        const alpha = stage >= 1
          ? (isUserEmoji ? 0.6 : 0.06 + Math.random() * 0.02)
          : 0.03

        ctx.font = `${cellW * 0.55}px serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = isUserEmoji
          ? `rgba(74, 143, 168, ${alpha + 0.2})`
          : `rgba(74, 143, 168, ${alpha})`
        ctx.fillText(emoji, x, y)
      })

      if (stage < 2) {
        animId = requestAnimationFrame(animate)
      }
    }

    animate()
    return () => cancelAnimationFrame(animId)
  }, [allEmojis, userEmojis, stage])

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={600}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 2,
        opacity: stage >= 1 ? 1 : 0.15,
        transition: 'opacity 3s ease',
        pointerEvents: 'none',
      }}
    />
  )
}

export default function Page07_Archive({ analysisData, onLeave }: Props) {
  const [stage, setStage] = useState(0)
  const [showContent, setShowContent] = useState(false)

  const archiveId = useMemo(() =>
    String(Math.floor(1000 + Math.random() * 9000)),
  [])

  const primaryEmoji = analysisData?.matchedEmojis?.[0]
    ?? behaviorDB[Math.floor(Math.random() * behaviorDB.length)].emoji
  const secondaryEmojis = (analysisData?.matchedEmojis?.slice(1)?.length ?? 0) > 0
    ? analysisData!.matchedEmojis.slice(1, 6)
    : Array.from({ length: 5 }, () => behaviorDB[Math.floor(Math.random() * behaviorDB.length)].emoji)

  const classification = useMemo(() =>
    generateClassification(analysisData?.behaviors ?? []),
  [analysisData])

  useEffect(() => {
    const t1 = setTimeout(() => setShowContent(true), 800)
    const t2 = setTimeout(() => setStage(1), 12000)
    const t3 = setTimeout(() => setStage(2), 18000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [])

  return (
    <div style={{
      position: 'relative',
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      background: '#060a10',
      fontFamily: 'var(--font-mono)',
      color: '#c8d6e5',
    }}>
      <VideoBackground src="/bg-street.mp4" brightness={0.25} overlayOpacity={0.78} />
      <EmojiGridCanvas userEmojis={[primaryEmoji, ...secondaryEmojis]} stage={stage} />

      {/* Main content layer */}
      <div style={{
        position: 'absolute',
        inset: 0,
        zIndex: 3,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
        opacity: showContent ? 1 : 0,
        transition: 'opacity 2s ease',
      }}>
        {/* Header */}
        <div style={{
          fontSize: '11px',
          letterSpacing: '5px',
          color: '#4a8fa8',
          marginBottom: '48px',
          textAlign: 'center',
        }}>
          CIVILIZATION ARCHIVE — ENTRY #A-{archiveId}
        </div>

        {/* Part 1: Symbol Portrait */}
        {stage === 0 && (
          <>
            <div style={{
              fontSize: '64px',
              marginBottom: '8px',
              filter: 'drop-shadow(0 0 30px rgba(74, 143, 168, 0.4))',
              transition: 'all 0.8s ease',
            }}>
              {primaryEmoji}
            </div>
            <div style={{
              fontSize: '7px',
              letterSpacing: '3px',
              color: 'rgba(74, 143, 168, 0.35)',
              marginBottom: '28px',
            }}>
              PRIMARY SYMBOL
            </div>

            <div style={{
              display: 'flex',
              gap: '12px',
              fontSize: '28px',
              marginBottom: '8px',
              opacity: 0.5,
            }}>
              {secondaryEmojis.map((e, i) => (
                <span key={i}>{e}</span>
              ))}
            </div>
            <div style={{
              fontSize: '7px',
              letterSpacing: '3px',
              color: 'rgba(74, 143, 168, 0.25)',
              marginBottom: '60px',
            }}>
              SECONDARY PATTERNS
            </div>

            {/* Part 2: Classification */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              marginBottom: '48px',
              alignItems: 'center',
            }}>
              <div style={{
                fontSize: '8px',
                letterSpacing: '2px',
                color: 'rgba(74, 143, 168, 0.4)',
              }}>
                CATEGORY
              </div>
              <div style={{
                fontSize: '16px',
                letterSpacing: '4px',
                color: '#4a8fa8',
                fontWeight: 400,
              }}>
                {classification.category}
              </div>
              <div style={{
                fontSize: '9px',
                letterSpacing: '2px',
                color: 'rgba(200, 214, 229, 0.3)',
                marginTop: '4px',
              }}>
                SUBTYPE: {classification.subtype}
              </div>
              <div style={{
                fontSize: '9px',
                letterSpacing: '2px',
                color: classification.drift > 0 ? 'rgba(200, 120, 120, 0.4)' : 'rgba(120, 160, 200, 0.4)',
              }}>
                BEHAVIORAL DRIFT: {classification.drift > 0 ? '+' : ''}{classification.drift}%
              </div>
            </div>

            {/* Part 3: Verdict */}
            <div style={{
              maxWidth: '500px',
              textAlign: 'center',
              marginBottom: '60px',
            }}>
              <div style={{
                fontSize: '7px',
                letterSpacing: '3px',
                color: 'rgba(74, 143, 168, 0.3)',
                marginBottom: '10px',
              }}>
                ARCHAEOLOGICAL CONCLUSION
              </div>
              <div style={{
                fontSize: '12px',
                lineHeight: '1.9',
                color: 'rgba(200, 214, 229, 0.5)',
                fontStyle: 'italic',
                letterSpacing: '0.5px',
              }}>
                "{classification.verdict}"
              </div>
            </div>
          </>
        )}

        {/* Stage 1: Archived text */}
        {stage >= 1 && (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            animation: 'fadeInSlow 2s ease',
            gap: '16px',
          }}>
            <div style={{
              fontSize: '48px',
              opacity: 0.2,
              filter: 'grayscale(80%)',
              transition: 'all 2s ease',
            }}>
              {primaryEmoji}
            </div>
          </div>
        )}

        {/* Stage 2: Final text + leave button */}
        {stage >= 2 && (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '30px',
            animation: 'fadeInSlow 2s ease',
          }}>
            <div style={{
              fontSize: '12px',
              letterSpacing: '6px',
              color: 'rgba(74, 143, 168, 0.3)',
            }}>
              ARCHIVED. THE SYMBOLS REMAIN.
            </div>
            <button
              onClick={onLeave}
              style={{
                padding: '12px 36px',
                background: 'rgba(74, 143, 168, 0.15)',
                border: '1px solid rgba(74, 143, 168, 0.3)',
                color: '#4a8fa8',
                fontSize: '11px',
                letterSpacing: '4px',
                cursor: 'pointer',
                borderRadius: '2px',
                fontFamily: 'inherit',
                transition: 'all 0.4s ease',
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
              LEAVE ARCHIVE
            </button>
          </div>
        )}
      </div>

      {/* Vignette overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        zIndex: 4,
        pointerEvents: 'none',
        background: 'radial-gradient(ellipse at center, transparent 50%, rgba(6,10,16,0.7) 100%)',
      }} />

      <style>{`
        @keyframes fadeInSlow {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  )
}
