import { useState, useEffect, useRef } from 'react'
import VideoBackground from '../components/VideoBackground'

interface PageLog {
  page: number
  title: string
  dwellTime: number
  input?: string
}

interface AnalysisData {
  keywords: string[]
  emotions: {
    loneliness: number
    fatigue: number
    social_connection: number
    screen_exposure: number
  }
  behaviors: string[]
  matchedEmojis: string[]
}

interface Props {
  behaviorLog: PageLog[]
  currentPageVisitTime: number
  analysisData?: AnalysisData | null
  userInput?: string
  onNavigate: (page: number) => void
}

// ==================== 判词生成 ====================
function generateVerdict(logs: PageLog[], userInput?: string): string {
  const maxDwell = Math.max(...logs.map(l => l.dwellTime))
  const dominantPage = logs.find(l => l.dwellTime === maxDwell)

  const verdicts: Record<string, string[]> = {
    observer: [
      'Subject demonstrates pronounced observational detachment. Behavioral markers suggest a cognitive preference for surveillance over participation — a textbook late-capitalism spectator profile.',
      'Extended visual cortex engagement detected. This specimen prioritized observation over interaction, consistent with the "digital flâneur" archetype of early 21st-century urbanism.',
      'Scanning patterns indicate high openness to symbolic information but low social reciprocity. The subject consumed 3.7x more data than they produced.',
    ],
    interactive: [
      'Linguistic output analysis reveals elevated self-disclosure tendencies. The subject used verbal communication as an emotional regulation mechanism — a hallmark of the "confession economy" era.',
      'Input behavior suggests the subject viewed the machine as a confessional device. This parasocial bonding with non-sentient systems was characteristic of pre-AI civilizations.',
      'High text-to-symbol conversion engagement. The subject appeared to find comfort in being translated into pictograms — an early form of post-language identity dissolution.',
    ],
    immersed: [
      'Balanced temporal distribution across all modules suggests a comprehensive behavioral audit. The subject submitted willingly to full-spectrum observation — Stockholm syndrome with the panopticon.',
      'Uniform engagement across all six observation chambers. This specimen exhibited no avoidance behavior, suggesting either complete trust in the system or profound indifference to being watched.',
      'The subject navigated the entire archive without resistance. Such docility in the face of total surveillance was a defining characteristic of 21st-century digital subjects.',
    ],
  }

  let category: 'observer' | 'interactive' | 'immersed'

  if (dominantPage?.page === 1 && maxDwell > 60) {
    category = 'interactive'
  } else if (dominantPage?.page === 0 || dominantPage?.page === 3 || dominantPage?.page === 4) {
    category = 'observer'
  } else {
    category = 'immersed'
  }

  const pool = verdicts[category]
  let verdict = pool[Math.floor(Math.random() * pool.length)]

  if (userInput) {
    const themes = [
      { words: ['加班', '工作', '996', '上班', '同事'], suffix: ' Work-related cortisol signature confirmed.' },
      { words: ['孤独', '一个人', '独处', '寂寞', '安静'], suffix: ' Social bond deficiency pattern detected.' },
      { words: ['地铁', '通勤', '堵车', '挤', '迟到'], suffix: ' Urban mobility stress imprint recorded.' },
      { words: ['外卖', '吃', '奶茶', '咖啡', '喝'], suffix: ' Oral gratification dependency noted.' },
      { words: ['手机', '刷', '抖音', '微信', '小红书'], suffix: ' Digital attachment circuitry active.' },
      { words: ['失眠', '熬夜', '睡不着', '凌晨', '很晚'], suffix: ' Circadian rhythm dysfunction confirmed.' },
    ]
    const match = themes.find(t => t.words.some(w => userInput.includes(w)))
    if (match) verdict += match.suffix
  }

  return verdict
}

// ==================== 雷达图 ====================
function RadarChart({ emotions, totalDwellTime }: { emotions?: AnalysisData['emotions']; totalDwellTime: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const size = 260
    canvas.width = size
    canvas.height = size
    const cx = size / 2
    const cy = size / 2
    const radius = 90

    const engagement = Math.min(100, Math.round((totalDwellTime / 300) * 100))
    const values = emotions
      ? [emotions.loneliness, emotions.fatigue, emotions.social_connection, emotions.screen_exposure, engagement]
      : [40, 50, 30, 60, 45]

    const labels = ['LONELINESS', 'FATIGUE', 'SOCIAL', 'SCREEN', 'ENGAGE']
    const count = 5

    const draw = () => {
      ctx.clearRect(0, 0, size, size)

      // 同心网格
      for (let r = 1; r <= 3; r++) {
        ctx.beginPath()
        for (let i = 0; i <= count; i++) {
          const angle = (Math.PI * 2 * i) / count - Math.PI / 2
          const x = cx + Math.cos(angle) * radius * (r / 3)
          const y = cy + Math.sin(angle) * radius * (r / 3)
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.strokeStyle = `rgba(74, 143, 168, ${0.08 + r * 0.04})`
        ctx.lineWidth = 1
        ctx.stroke()
      }

      // 轴线
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count - Math.PI / 2
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius)
        ctx.strokeStyle = 'rgba(74, 143, 168, 0.12)'
        ctx.stroke()
      }

      // 数据填充
      ctx.beginPath()
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count - Math.PI / 2
        const val = values[i] / 100
        const x = cx + Math.cos(angle) * radius * val
        const y = cy + Math.sin(angle) * radius * val
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fillStyle = 'rgba(74, 143, 168, 0.12)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(74, 143, 168, 0.5)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // 顶点 + 标签
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count - Math.PI / 2
        const val = values[i] / 100
        const x = cx + Math.cos(angle) * radius * val
        const y = cy + Math.sin(angle) * radius * val

        ctx.beginPath()
        ctx.arc(x, y, 4, 0, Math.PI * 2)
        ctx.fillStyle = '#4a8fa8'
        ctx.fill()

        const labelX = cx + Math.cos(angle) * (radius + 28)
        const labelY = cy + Math.sin(angle) * (radius + 28)
        ctx.fillStyle = 'rgba(200, 214, 229, 0.4)'
        ctx.font = '9px Inter, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(labels[i], labelX, labelY)

        // 数值
        const valX = cx + Math.cos(angle) * (radius * val + 16)
        const valY = cy + Math.sin(angle) * (radius * val + 16)
        ctx.fillStyle = 'rgba(74, 143, 168, 0.7)'
        ctx.font = '8px monospace'
        ctx.fillText(`${values[i]}`, valX, valY)
      }
    }

    draw()
  }, [emotions, totalDwellTime])

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '260px',
        height: '260px',
        filter: 'drop-shadow(0 0 20px rgba(74, 143, 168, 0.15))',
      }}
    />
  )
}

// ==================== 粒子场 ====================
function ParticleField({ stage }: { stage: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<{ x: number; y: number; vx: number; vy: number; size: number; baseVx: number; baseVy: number; alpha: number; life: number; maxLife: number; color: string }[]>([])
  const burstTriggered = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const maxParticles = 200

    if (particlesRef.current.length === 0) {
      for (let i = 0; i < maxParticles; i++) {
        particlesRef.current.push({
          x: Math.random() * canvas.width,
          y: canvas.height + Math.random() * 20,
          vx: (Math.random() - 0.5) * 0.3,
          vy: -(Math.random() * 0.5 + 0.2),
          baseVx: (Math.random() - 0.5) * 0.3,
          baseVy: -(Math.random() * 0.5 + 0.2),
          size: Math.random() * 2 + 0.5,
          alpha: Math.random() * 0.5 + 0.2,
          life: Math.random() * 300,
          maxLife: Math.random() * 300 + 200,
          color: '#4a8fa8',
        })
      }
    }

    let animId: number

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      particlesRef.current.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        p.life++

        if (p.life >= p.maxLife || p.y < -40 || p.y > canvas.height + 40 || p.x < -40 || p.x > canvas.width + 40) {
          p.x = Math.random() * canvas.width
          p.y = canvas.height + 10
          p.life = 0
          p.maxLife = Math.random() * 300 + 200
          p.vx = p.baseVx
          p.vy = p.baseVy
          p.color = '#4a8fa8'
        }

        const lifeRatio = 1 - p.life / p.maxLife
        const alpha = p.alpha * lifeRatio

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba')
        if (p.color.startsWith('#')) {
          ctx.fillStyle = `rgba(74, 143, 168, ${alpha})`
        }
        ctx.fill()

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(74, 143, 168, ${alpha * 0.08})`
        ctx.fill()
      })

      // 连线
      const pts = particlesRef.current
      for (let i = 0; i < pts.length; i += 4) {
        for (let j = i + 1; j < pts.length; j += 4) {
          const dx = pts[i].x - pts[j].x
          const dy = pts[i].y - pts[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 80) {
            ctx.beginPath()
            ctx.moveTo(pts[i].x, pts[i].y)
            ctx.lineTo(pts[j].x, pts[j].y)
            ctx.strokeStyle = `rgba(74, 143, 168, ${(1 - dist / 80) * 0.04})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }

      animId = requestAnimationFrame(animate)
    }

    animate()

    return () => cancelAnimationFrame(animId)
  }, [])

  // 爆发效果
  useEffect(() => {
    if (stage === 3 && !burstTriggered.current) {
      burstTriggered.current = true
      const cx = window.innerWidth / 2
      const cy = window.innerHeight / 2

      particlesRef.current.forEach(p => {
        const dx = p.x - cx
        const dy = p.y - cy
        const dist = Math.sqrt(dx * dx + dy * dy) || 1
        const speed = 3 + Math.random() * 6
        p.vx = (dx / dist) * speed + (Math.random() - 0.5) * 2
        p.vy = (dy / dist) * speed + (Math.random() - 0.5) * 2
        p.color = '#d8e8f0'
        p.life = 0
        p.maxLife = 200 + Math.random() * 150
      })

      setTimeout(() => {
        particlesRef.current.forEach(p => {
          p.baseVx = (Math.random() - 0.5) * 0.3
          p.baseVy = -(Math.random() * 0.5 + 0.2)
          p.vx = p.baseVx
          p.vy = p.baseVy
          p.color = '#4a8fa8'
        })
      }, 2000)
    }
  }, [stage])

  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }} />
}

// ==================== 主页面 ====================
function Page06_Mirror({ behaviorLog, currentPageVisitTime, analysisData, userInput, onNavigate }: Props) {
  const [stage, setStage] = useState(0)
  const [visibleLines, setVisibleLines] = useState(0)
  const [showEpilogue, setShowEpilogue] = useState(false)

  const fullLog = [
    ...behaviorLog,
    { page: 5, title: 'CIVILIZATION MIRROR', dwellTime: currentPageVisitTime },
  ].filter((log, i, arr) => {
    const firstIndex = arr.findIndex(l => l.page === log.page)
    return i === firstIndex
  })

  const totalDwellTime = fullLog.reduce((s, l) => s + l.dwellTime, 0)

  const behaviorToEmoji: Record<string, string> = {
    'CIVILIZATION SCAN': '🔍',
    'BEHAVIOR INPUT': '⌨️',
    'SEMANTIC COMPRESSION': '🧬',
    'URBAN BEHAVIOR SCROLL': '🗺️',
    'AI CIVILIZATION MISREADING': '📜',
    'CIVILIZATION MIRROR': '🪞',
  }

  const dwellToEmoji = (seconds: number): string => {
    if (seconds < 5) return '👀'
    if (seconds < 15) return '🤔'
    if (seconds < 30) return '🔬'
    return '🫠'
  }

  const verdict = generateVerdict(fullLog, userInput)

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    timers.push(setTimeout(() => setStage(1), 2000))
    timers.push(setTimeout(() => { setStage(2); setVisibleLines(0) }, 5000))
    timers.push(setTimeout(() => setStage(3), 9000))
    timers.push(setTimeout(() => setStage(4), 16000))
    timers.push(setTimeout(() => setShowEpilogue(true), 21000))
    return () => timers.forEach(clearTimeout)
  }, [])

  // Auto-navigate to ARCHIVE after epilogue
  useEffect(() => {
    if (showEpilogue) {
      const timer = setTimeout(() => onNavigate(7), 5000)
      return () => clearTimeout(timer)
    }
  }, [showEpilogue, onNavigate])

  useEffect(() => {
    if (stage === 2 && visibleLines < fullLog.length) {
      const timer = setTimeout(() => setVisibleLines(prev => prev + 1), 600)
      return () => clearTimeout(timer)
    }
  }, [stage, visibleLines, fullLog.length])

  return (
    <div className="page" style={{
      justifyContent: 'center',
      transition: 'opacity 2s ease',
      opacity: stage === 4 ? 0 : 1,
    }}>
      <VideoBackground src="/bg-street.mp4" brightness={0.22} overlayOpacity={0.82} />
      <ParticleField stage={stage} />

      {/* 扫描脉冲环 */}
      {stage >= 1 && stage < 4 && (
        <div style={{
          position: 'absolute', width: '340px', height: '340px', borderRadius: '50%',
          border: '1px solid rgba(74, 143, 168, 0.08)',
          zIndex: 3, pointerEvents: 'none',
          animation: 'scanPulse 3s ease-in-out infinite',
        }} />
      )}

      {/* Stage 0: 观察声明 */}
      {stage >= 0 && (
        <div style={{
          fontSize: '14px', letterSpacing: '8px', color: '#4a8fa8',
          opacity: stage === 0 ? 0.85 : 0.12, transition: 'opacity 2s ease',
          marginBottom: '16px', zIndex: 3, position: 'relative',
          textShadow: '0 0 30px rgba(74, 143, 168, 0.3)',
        }}>
          YOU HAVE BEEN OBSERVED.
        </div>
      )}

      {/* 判词 */}
      {stage >= 1 && (
        <div style={{
          maxWidth: '600px',
          textAlign: 'center',
          marginBottom: '40px',
          opacity: stage === 1 ? 0.7 : 0.1,
          transition: 'opacity 2s ease',
          zIndex: 3,
          position: 'relative',
        }}>
          <div style={{
            fontSize: '10px',
            letterSpacing: '3px',
            color: '#4a8fa8',
            opacity: 0.35,
            marginBottom: '10px',
          }}>
            BEHAVIORAL VERDICT
          </div>
          <div style={{
            fontSize: '12px',
            lineHeight: '1.8',
            color: '#c8d6e5',
            opacity: 0.6,
            fontStyle: 'italic',
            letterSpacing: '0.5px',
          }}>
            "{verdict}"
          </div>
        </div>
      )}

      {/* 雷达图 + 日志并排 */}
      {stage >= 1 && stage < 4 && (
        <div style={{
          display: 'flex',
          gap: '60px',
          alignItems: 'center',
          zIndex: 3,
          position: 'relative',
          opacity: stage === 1 ? 0.8 : stage === 2 ? 0.6 : 0.1,
          transition: 'opacity 1.5s ease',
        }}>
          {/* 雷达图 */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <div style={{ fontSize: '8px', letterSpacing: '2px', color: '#4a8fa8', opacity: 0.3 }}>
              BEHAVIOR PROFILE
            </div>
            <RadarChart emotions={analysisData?.emotions} totalDwellTime={totalDwellTime} />
            <div style={{ fontSize: '8px', color: '#4a8fa8', opacity: 0.25 }}>
              TOTAL OBSERVATION: {totalDwellTime}s
            </div>
          </div>

          {/* 日志 */}
          <div style={{
            display: 'flex', flexDirection: 'column', gap: '4px',
            minWidth: '280px',
          }}>
            <div style={{
              fontSize: '10px', letterSpacing: '3px', color: '#4a8fa8',
              opacity: 0.4, marginBottom: '14px', textAlign: 'center',
            }}>
              OBSERVATION LOG
            </div>
            {fullLog.map((log, i) => (
              <div key={i} style={{
                fontSize: '10px', letterSpacing: '2px', color: '#4a8fa8', opacity: 0.45,
                fontFamily: 'var(--font-mono)',
                animation: `fadeIn 0.4s ease ${i * 0.25}s both`,
                padding: '5px 0',
                borderBottom: '1px solid rgba(74, 143, 168, 0.05)',
                display: 'flex',
                justifyContent: 'space-between',
                gap: '12px',
              }}>
                <span>{`P${String(log.page + 1).padStart(2, '0')} ${log.title}`}</span>
                <span style={{ opacity: 0.5 }}>{log.dwellTime}s</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stage 2: 符号序列 */}
      {stage >= 2 && (
        <div style={{
          display: 'flex', gap: '14px', fontSize: '34px', marginTop: '40px',
          opacity: stage === 2 ? 0.85 : 0.08, transition: 'opacity 1.5s ease',
          zIndex: 3, position: 'relative',
        }}>
          {fullLog.slice(0, visibleLines).map((log, i) => (
            <span key={i} style={{
              animation: `popIn 0.4s ease ${i * 0.6}s both`,
              display: 'inline-block',
              filter: 'drop-shadow(0 0 10px rgba(74, 143, 168, 0.35))',
            }}>
              {behaviorToEmoji[log.title] || '•'}
              <span style={{ fontSize: '11px', marginLeft: '2px', opacity: 0.4 }}>
                {dwellToEmoji(log.dwellTime)}
              </span>
            </span>
          ))}
        </div>
      )}

      {/* Stage 3: 最终文字 + 粒子爆发 */}
      {stage >= 3 && (
        <div style={{
          fontSize: '26px', fontWeight: 100, letterSpacing: '10px', color: '#d8e8f0',
          opacity: stage === 3 ? 1 : 0, transition: 'opacity 3s ease',
          textAlign: 'center', lineHeight: '2.2', zIndex: 3, position: 'relative',
          textShadow: '0 0 80px rgba(74, 143, 168, 0.5), 0 0 160px rgba(74, 143, 168, 0.2)',
        }}>
          HUMAN BEHAVIOR<br />IS ALREADY<br />A LANGUAGE.
        </div>
      )}

      {/* Stage 4: 系统熄灭 */}
      {stage === 4 && (
        <div style={{
          position: 'absolute', bottom: '80px', fontSize: '8px',
          letterSpacing: '5px', color: '#4a8fa8', opacity: 0.1, zIndex: 3,
          animation: 'flicker 4s ease-in-out infinite',
        }}>
          SYSTEM ENTERING LOW-POWER STATE...
        </div>
      )}

      {/* 彩蛋 */}
      {showEpilogue && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: '11px',
          letterSpacing: '4px',
          color: 'rgba(200, 214, 229, 0.06)',
          zIndex: 3,
          transition: 'opacity 4s ease',
          animation: 'fadeInSlow 4s ease',
        }}>
          but the symbols remained.
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateX(-12px); }
          to { opacity: 0.45; transform: translateX(0); }
        }
        @keyframes popIn {
          from { opacity: 0; transform: scale(0); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes scanPulse {
          0%, 100% { box-shadow: 0 0 20px rgba(74,143,168,0.04) inset; }
          50% { box-shadow: 0 0 70px rgba(74,143,168,0.1) inset; }
        }
        @keyframes flicker {
          0%, 100% { opacity: 0.1; }
          50% { opacity: 0.2; }
        }
        @keyframes fadeInSlow {
          from { opacity: 0; }
          to { opacity: 0.06; }
        }
      `}</style>
    </div>
  )
}

export default Page06_Mirror