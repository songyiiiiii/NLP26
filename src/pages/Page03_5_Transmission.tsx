import { useEffect, useRef, useState } from 'react'

interface Props {
  onTransmissionComplete: () => void
}

interface DataPacket {
  curveIndex: number
  t: number
  speed: number
  color: string
  lost: boolean
  lostAt: number
}

interface City {
  name: string
  x: number
  y: number
}

const cities: City[] = [
  { name: 'NYC', x: 0.22, y: 0.18 }, { name: 'LON', x: 0.42, y: 0.13 },
  { name: 'TKY', x: 0.82, y: 0.22 }, { name: 'SHA', x: 0.76, y: 0.35 },
  { name: 'SGP', x: 0.72, y: 0.55 }, { name: 'SYD', x: 0.85, y: 0.72 },
  { name: 'DUB', x: 0.58, y: 0.42 }, { name: 'MOW', x: 0.52, y: 0.08 },
  { name: 'PAR', x: 0.44, y: 0.22 }, { name: 'BER', x: 0.48, y: 0.16 },
  { name: 'ROM', x: 0.50, y: 0.28 }, { name: 'MAD', x: 0.38, y: 0.32 },
  { name: 'CAI', x: 0.54, y: 0.38 }, { name: 'JNB', x: 0.56, y: 0.80 },
  { name: 'BOM', x: 0.64, y: 0.45 }, { name: 'BKK', x: 0.74, y: 0.48 },
  { name: 'HKG', x: 0.78, y: 0.40 }, { name: 'SEL', x: 0.80, y: 0.28 },
  { name: 'LAX', x: 0.10, y: 0.30 }, { name: 'SFO', x: 0.08, y: 0.24 },
  { name: 'CHI', x: 0.18, y: 0.20 }, { name: 'MEX', x: 0.14, y: 0.48 },
  { name: 'SAO', x: 0.28, y: 0.72 }, { name: 'BUE', x: 0.22, y: 0.78 },
  { name: 'TOR', x: 0.20, y: 0.14 }, { name: 'VAN', x: 0.06, y: 0.12 },
  { name: 'IST', x: 0.54, y: 0.24 }, { name: 'OSL', x: 0.48, y: 0.06 },
]

export default function Page03_5_Transmission({ onTransmissionComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [showPacketLoss, setShowPacketLoss] = useState(false)

  const packetsRef = useRef<DataPacket[]>(
    cities.map((_, i) => ({
      curveIndex: i,
      t: Math.random(),
      speed: 0.002 + Math.random() * 0.006,
      color: '#4a8fa8',
      lost: false,
      lostAt: 0,
    }))
  )

  // ── Mouse X → video scrubbing ──
  useEffect(() => {
    let rafId: number
    let mouseX = window.innerWidth / 2

    const onMouseMove = (e: MouseEvent) => { mouseX = e.clientX }
    window.addEventListener('mousemove', onMouseMove)

    const scrub = () => {
      const video = videoRef.current
      if (video && video.duration && !video.seeking) {
        const ratio = Math.max(0, Math.min(1, mouseX / window.innerWidth))
        const target = ratio * video.duration
        const delta = target - video.currentTime
        if (Math.abs(delta) > 0.05) {
          video.currentTime += delta * 0.12
        }
      }
      rafId = requestAnimationFrame(scrub)
    }
    rafId = requestAnimationFrame(scrub)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      cancelAnimationFrame(rafId)
    }
  }, [])

  // ── Packet loss trigger ──
  useEffect(() => {
    const interval = setInterval(() => {
      const pkts = packetsRef.current
      const idx = Math.floor(Math.random() * pkts.length)
      if (!pkts[idx].lost) {
        pkts[idx] = { ...pkts[idx], lost: true, lostAt: pkts[idx].t, color: '#c85050' }
        setShowPacketLoss(true)
        setTimeout(() => setShowPacketLoss(false), 1500)
        setTimeout(() => {
          pkts[idx] = { ...pkts[idx], lost: false, t: 0, color: '#4a8fa8' }
        }, 2000 + Math.random() * 2000)
      }
    }, 3000 + Math.random() * 3000)
    return () => clearInterval(interval)
  }, [])

  // ── Canvas network overlay ──
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number
    let pulsePhase = 0

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const animate = () => {
      const w = canvas.width
      const h = canvas.height
      const centerX = w / 2
      const centerY = h / 2

      ctx.clearRect(0, 0, w, h)

      // Pulse rings
      pulsePhase += 0.02
      for (let i = 0; i < 3; i++) {
        const r = ((pulsePhase * 60 + i * 90) % 260) + 30
        const alpha = Math.max(0, 1 - r / 290)
        ctx.beginPath()
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(74, 143, 168, ${alpha * 0.25})`
        ctx.lineWidth = 1
        ctx.stroke()
      }

      // Central node glow
      const coreGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 40)
      coreGradient.addColorStop(0, 'rgba(74, 143, 168, 0.6)')
      coreGradient.addColorStop(0.4, 'rgba(74, 143, 168, 0.2)')
      coreGradient.addColorStop(1, 'rgba(74, 143, 168, 0)')
      ctx.beginPath()
      ctx.arc(centerX, centerY, 40, 0, Math.PI * 2)
      ctx.fillStyle = coreGradient
      ctx.fill()

      // Inner core
      ctx.beginPath()
      ctx.arc(centerX, centerY, 8, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(200, 214, 229, 0.5)'
      ctx.fill()

      // Draw curves + data packets
      const pkts = packetsRef.current
      cities.forEach((city, i) => {
        const ex = city.x * w
        const ey = city.y * h

        const midX = (centerX + ex) / 2
        const midY = (centerY + ey) / 2
        const angle = (i / cities.length) * Math.PI * 2
        const cpx2 = midX + Math.cos(angle) * 80
        const cpy2 = midY + Math.sin(angle) * 80

        // Curve
        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.quadraticCurveTo(cpx2, cpy2, ex, ey)
        ctx.strokeStyle = 'rgba(74, 143, 168, 0.08)'
        ctx.lineWidth = 0.5
        ctx.stroke()

        // City node
        ctx.beginPath()
        ctx.arc(ex, ey, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(74, 143, 168, 0.4)'
        ctx.fill()

        // Data packet
        const pkt = pkts[i]
        pkt.t += pkt.speed

        if (pkt.lost && pkt.t > pkt.lostAt) {
          const lt = pkt.lostAt
          const bx = (1 - lt) * (1 - lt) * centerX + 2 * (1 - lt) * lt * cpx2 + lt * lt * ex
          const by = (1 - lt) * (1 - lt) * centerY + 2 * (1 - lt) * lt * cpy2 + lt * lt * ey
          ctx.beginPath()
          ctx.arc(bx, by, 3, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(200, 80, 80, 0.7)'
          ctx.fill()
          ctx.beginPath()
          ctx.arc(bx, by, 8, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(200, 80, 80, 0.15)'
          ctx.fill()
          return
        }

        if (pkt.t >= 1) {
          pkt.t = 0
          pkt.speed = 0.002 + Math.random() * 0.006
        }

        // Quadratic bezier position
        const t = pkt.t
        const bx = (1 - t) * (1 - t) * centerX + 2 * (1 - t) * t * cpx2 + t * t * ex
        const by = (1 - t) * (1 - t) * centerY + 2 * (1 - t) * t * cpy2 + t * t * ey

        ctx.beginPath()
        ctx.arc(bx, by, 2, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(200, 214, 229, 0.7)'
        ctx.fill()
        ctx.beginPath()
        ctx.arc(bx, by, 6, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(74, 143, 168, 0.12)'
        ctx.fill()
      })

      animId = requestAnimationFrame(animate)
    }

    animate()

    // Auto complete after 9s
    const completeTimer = setTimeout(() => onTransmissionComplete(), 9000)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
      clearTimeout(completeTimer)
    }
  }, [onTransmissionComplete])

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: '#060a10',
      fontFamily: 'var(--font-mono)',
      overflow: 'hidden',
      cursor: 'none',
    }}>
      {/* Video background — placeholder path for upcoming video */}
      <video
        ref={videoRef}
        loop
        muted
        playsInline
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
          opacity: 0.7,
          pointerEvents: 'none',
        }}
      >
        <source src="/transmission-bg.mp4" type="video/mp4" />
      </video>

      {/* Dark overlay to blend video with canvas */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(6, 10, 16, 0.35)',
        zIndex: 1,
        pointerEvents: 'none',
      }} />

      {/* Canvas network overlay */}
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}
      />

      {/* Text overlay — progress bar hidden, labels only */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 3,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '40px 48px',
        pointerEvents: 'none',
      }}>
        {/* Top left */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{
            fontSize: '13px',
            letterSpacing: '6px',
            color: '#4a8fa8',
            fontWeight: 400,
          }}>
            UPLINK ESTABLISHED
          </div>
          <div style={{
            fontSize: '9px',
            letterSpacing: '3px',
            color: 'rgba(74, 143, 168, 0.5)',
          }}>
            TRANSMITTING BEHAVIOR PACKET...
          </div>
        </div>

        {/* Bottom right */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end' }}>
          <div style={{
            fontSize: '11px',
            letterSpacing: '3px',
            color: 'rgba(74, 143, 168, 0.45)',
          }}>
            28 NODES RECEIVING
          </div>
          {showPacketLoss && (
            <div style={{
              fontSize: '9px',
              letterSpacing: '2px',
              color: 'rgba(200, 80, 80, 0.6)',
              animation: 'lossBlink 0.5s ease',
            }}>
              PACKET LOSS: 3.7%
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes lossBlink {
          0% { opacity: 0; }
          30% { opacity: 1; }
          70% { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  )
}
