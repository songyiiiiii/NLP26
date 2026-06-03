import { useRef, useEffect, useState, useCallback, useMemo } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import VideoBackground from '../components/VideoBackground'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN

const globalNodes = [
  { lng: 116.4074, lat: 39.9042, emoji: '🚇', label: 'BEIJING', count: 1247 },
  { lng: 121.4737, lat: 31.2304, emoji: '☕', label: 'SHANGHAI', count: 893 },
  { lng: 114.0579, lat: 22.5431, emoji: '💻', label: 'SHENZHEN', count: 2104 },
  { lng: 113.2644, lat: 23.1291, emoji: '📱', label: 'GUANGZHOU', count: 3456 },
  { lng: 104.0657, lat: 30.6598, emoji: '🌙', label: 'CHENGDU', count: 987 },
  { lng: 139.6917, lat: 35.6895, emoji: '🏢', label: 'TOKYO', count: 2890 },
  { lng: 126.9780, lat: 37.5665, emoji: '🔥', label: 'SEOUL', count: 1890 },
  { lng: 103.8198, lat: 1.3521, emoji: '🫠', label: 'SINGAPORE', count: 2345 },
  { lng: 100.5018, lat: 13.7563, emoji: '😫', label: 'BANGKOK', count: 1567 },
  { lng: 72.8777, lat: 19.0760, emoji: '🛏️', label: 'MUMBAI', count: 2100 },
  { lng: 77.2090, lat: 28.6139, emoji: '📱', label: 'DELHI', count: 3200 },
  { lng: 55.2708, lat: 25.2048, emoji: '💻', label: 'DUBAI', count: 1567 },
  { lng: 37.6173, lat: 55.7558, emoji: '❄️', label: 'MOSCOW', count: 987 },
  { lng: 13.4050, lat: 52.5200, emoji: '🎧', label: 'BERLIN', count: 876 },
  { lng: 2.3522, lat: 48.8566, emoji: '😶', label: 'PARIS', count: 1234 },
  { lng: -0.1276, lat: 51.5074, emoji: '🌧️', label: 'LONDON', count: 1567 },
  { lng: -74.0060, lat: 40.7128, emoji: '🔔', label: 'NEW YORK', count: 3456 },
  { lng: -118.2437, lat: 34.0522, emoji: '☀️', label: 'LOS ANGELES', count: 2100 },
  { lng: -87.6298, lat: 41.8781, emoji: '🍱', label: 'CHICAGO', count: 1345 },
  { lng: -43.1729, lat: -22.9068, emoji: '😰', label: 'RIO', count: 1876 },
  { lng: -58.3816, lat: -34.6037, emoji: '😤', label: 'BUENOS AIRES', count: 1456 },
  { lng: 151.2093, lat: -33.8688, emoji: '🏋️', label: 'SYDNEY', count: 987 },
  { lng: 144.9631, lat: -37.8136, emoji: '☕', label: 'MELBOURNE', count: 876 },
  { lng: 31.2357, lat: 30.0444, emoji: '🤯', label: 'CAIRO', count: 1567 },
  { lng: -99.1332, lat: 19.4326, emoji: '🥱', label: 'MEXICO CITY', count: 2100 },
  { lng: 18.4241, lat: -33.9249, emoji: '💊', label: 'CAPE TOWN', count: 654 },
  { lng: 106.8456, lat: -6.2088, emoji: '🛒', label: 'JAKARTA', count: 2345 },
  { lng: -46.6333, lat: -23.5505, emoji: '🍺', label: 'SAO PAULO', count: 1987 },
]

const localEmojis = ['😫','☕','💻','📱','😴','🫠','😶','❤️','🔔','😰','🏃','🍱','🎧','💬','😊','🔥','😢','🤳','🧋','🛏️','💀','🥱','🤯','😤','😭']

/* ═══════════════════════════════════════════════
   HUD SUB-COMPONENTS
   ═══════════════════════════════════════════════ */

function Scanlines() {
  return (
    <div className="hud-scanlines" style={{
      position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none', overflow: 'hidden',
    }} />
  )
}

function NoiseOverlay() {
  return (
    <div className="hud-noise" style={{
      position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none', opacity: 0.028,
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
      backgroundSize: '128px 128px',
    }} />
  )
}

function Vignette() {
  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none',
      background: 'radial-gradient(circle at 50% 48%, transparent 30%, rgba(0,0,0,0.45) 65%, rgba(0,0,0,0.88) 100%)',
    }} />
  )
}

function CornerBrackets() {
  const B = ({ rot, top, left, right, bottom }: { rot: number; top?: boolean; left?: boolean; right?: boolean; bottom?: boolean }) => (
    <div style={{
      position: 'absolute',
      top: top ? '24px' : undefined, left: left ? '24px' : undefined,
      right: right ? '24px' : undefined, bottom: bottom ? '24px' : undefined,
      width: '28px', height: '28px', zIndex: 4, pointerEvents: 'none',
      borderStyle: 'solid', borderColor: 'rgba(74,143,168,0.2)',
      borderWidth: '1px 1px 0 0', transform: `rotate(${rot}deg)`,
    }} />
  )
  return (
    <>
      <B rot={0} top left />
      <B rot={90} top right />
      <B rot={-90} left bottom />
      <B rot={180} right bottom />
    </>
  )
}

function RadarRings() {
  const R = 260 // radius
  const cx = R + 20
  const cy = R + 20
  const size = (R + 30) * 2
  return (
    <div style={{
      position: 'absolute', top: '50%', left: '50%',
      transform: 'translate(-50%, -50%)',
      width: `${size}px`, height: `${size}px`,
      zIndex: 3, pointerEvents: 'none',
      marginTop: '-10px',
    }}>
      {/* Outermost ring - slow CW */}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
        style={{ position: 'absolute', inset: 0, animation: 'ringRotateCW 72s linear infinite' }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(74,143,168,0.2)" strokeWidth="1" />
        <circle cx={cx} cy={cy} r={R - 6} fill="none" stroke="rgba(74,143,168,0.12)" strokeWidth="0.5"
          strokeDasharray="10 28" />
        {Array.from({ length: 48 }).map((_, i) => {
          const angle = (i / 48) * Math.PI * 2
          const x1 = cx + Math.cos(angle) * (R - 10)
          const y1 = cy + Math.sin(angle) * (R - 10)
          const x2 = cx + Math.cos(angle) * R
          const y2 = cy + Math.sin(angle) * R
          const isMajor = i % 4 === 0
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={isMajor ? 'rgba(74,143,168,0.45)' : 'rgba(74,143,168,0.18)'}
            strokeWidth={isMajor ? 1.2 : 0.5} />
        })}
      </svg>

      {/* Middle ring - CCW */}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
        style={{ position: 'absolute', inset: 0, animation: 'ringRotateCCW 50s linear infinite' }}>
        <circle cx={cx} cy={cy} r={R * 0.75} fill="none" stroke="rgba(74,143,168,0.16)" strokeWidth="0.8"
          strokeDasharray="4 16" />
        <circle cx={cx} cy={cy} r={R * 0.75 + 5} fill="none" stroke="rgba(74,143,168,0.08)" strokeWidth="0.5"
          strokeDasharray="1 10" />
      </svg>

      {/* Inner ring - CW fast */}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
        style={{ position: 'absolute', inset: 0, animation: 'ringRotateCW 35s linear infinite' }}>
        <circle cx={cx} cy={cy} r={R * 0.5} fill="none" stroke="rgba(74,143,168,0.22)" strokeWidth="1"
          strokeDasharray="3 8 3 24" />
      </svg>

      {/* Static crosshair + inner ring */}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
        style={{ position: 'absolute', inset: 0 }}>
        <circle cx={cx} cy={cy} r={R * 0.35} fill="none" stroke="rgba(74,143,168,0.12)" strokeWidth="0.6" />
        <line x1={cx} y1={cy - R - 5} x2={cx} y2={cy + R + 5}
          stroke="rgba(74,143,168,0.06)" strokeWidth="0.5" />
        <line x1={cx - R - 5} y1={cy} x2={cx + R + 5} y2={cy}
          stroke="rgba(74,143,168,0.06)" strokeWidth="0.5" />
      </svg>
    </div>
  )
}

function TargetReticle({ active }: { active: boolean }) {
  return (
    <div style={{
      position: 'absolute', top: '50%', left: '50%',
      transform: 'translate(-50%, -50%)',
      width: '70px', height: '70px', zIndex: 4, pointerEvents: 'none',
      opacity: active ? 0.7 : 0.08,
      transition: 'opacity 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
      marginTop: '-10px',
    }}>
      <svg width="70" height="70" viewBox="0 0 70 70">
        <circle cx="35" cy="35" r="30" fill="none"
          stroke={active ? 'rgba(200,80,80,0.55)' : 'rgba(74,143,168,0.3)'}
          strokeWidth="0.8" strokeDasharray="5 10"
          style={{ animation: active ? 'reticlePulse 1.5s ease-in-out infinite' : 'none' }} />
        <line x1="35" y1="2" x2="35" y2="16" stroke={active ? 'rgba(200,80,80,0.65)' : 'rgba(74,143,168,0.3)'} strokeWidth="0.8" />
        <line x1="35" y1="54" x2="35" y2="68" stroke={active ? 'rgba(200,80,80,0.65)' : 'rgba(74,143,168,0.3)'} strokeWidth="0.8" />
        <line x1="2" y1="35" x2="16" y2="35" stroke={active ? 'rgba(200,80,80,0.65)' : 'rgba(74,143,168,0.3)'} strokeWidth="0.8" />
        <line x1="54" y1="35" x2="68" y2="35" stroke={active ? 'rgba(200,80,80,0.65)' : 'rgba(74,143,168,0.3)'} strokeWidth="0.8" />
      </svg>
    </div>
  )
}

function SystemLog({ entries }: { entries: string[] }) {
  return (
    <div style={{
      fontFamily: 'var(--font-mono)', fontSize: '8px', letterSpacing: '1px',
      color: 'rgba(74,143,168,0.55)', lineHeight: '1.8',
    }}>
      {entries.map((e, i) => (
        <div key={i} style={{
          opacity: 0.35 + (1 - i / entries.length) * 0.2,
          animation: `logFade 0.4s ease ${i * 0.12}s both`,
        }}>
          <span style={{ color: 'rgba(74,143,168,0.25)', marginRight: '6px' }}>
            {String(new Date().getHours()).padStart(2, '0')}:{String(new Date().getMinutes() - entries.length + i).padStart(2, '0')}:{String(Math.floor(Math.random() * 60)).padStart(2, '0')}
          </span>
          {e}
        </div>
      ))}
    </div>
  )
}

function CircularGauge({ value, max, label, size = 52 }: { value: number; max: number; label: string; size?: number }) {
  const ratio = value / max
  const circumference = (size / 2 - 5) * Math.PI * 2
  const offset = circumference * (1 - ratio)
  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={size / 2 - 5} fill="none"
          stroke="rgba(74,143,168,0.1)" strokeWidth="2" />
        <circle cx={size / 2} cy={size / 2} r={size / 2 - 5} fill="none"
          stroke={ratio > 0.7 ? 'rgba(200,100,100,0.5)' : 'rgba(74,143,168,0.4)'}
          strokeWidth="2" strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        <text x={size / 2} y={size / 2} textAnchor="middle" dominantBaseline="central"
          fill="rgba(200,214,229,0.7)" fontSize="10" fontFamily="var(--font-mono)">
          {String(value).padStart(2, '0')}
        </text>
      </svg>
      <div style={{ fontSize: '6px', letterSpacing: '1.5px', color: 'rgba(74,143,168,0.35)', marginTop: '3px' }}>
        {label}
      </div>
    </div>
  )
}

function SpectrumBar({ bars = 40 }: { bars?: number }) {
  const [heights, setHeights] = useState<number[]>(() =>
    Array.from({ length: bars }, () => 0.08 + Math.random() * 0.4)
  )
  useEffect(() => {
    const t = setInterval(() => {
      setHeights(prev => prev.map(h => {
        const delta = (Math.random() - 0.5) * 0.25
        return Math.max(0.05, Math.min(1, h + delta))
      }))
    }, 180)
    return () => clearInterval(t)
  }, [bars])
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '24px' }}>
      {heights.map((h, i) => (
        <div key={i} style={{
          width: '3px',
          height: `${h * 100}%`,
          background: h > 0.6 ? 'rgba(200,120,120,0.5)' : 'rgba(74,143,168,0.35)',
          transition: 'height 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
          opacity: 0.4 + h * 0.6,
        }} />
      ))}
    </div>
  )
}

function HotspotMiniMap() {
  const hotspots = [
    { x: 52, y: 38, r: 3.5, alpha: 0.7 },
    { x: 55, y: 42, r: 4.5, alpha: 0.85 },
    { x: 49, y: 44, r: 3, alpha: 0.6 },
    { x: 18, y: 36, r: 3.5, alpha: 0.75 },
    { x: 15, y: 50, r: 2.5, alpha: 0.5 },
    { x: 80, y: 38, r: 3, alpha: 0.55 },
    { x: 70, y: 40, r: 2.5, alpha: 0.5 },
  ]
  return (
    <svg width="100%" height="100%" viewBox="0 0 100 65" style={{ opacity: 0.65 }}>
      <ellipse cx="50" cy="33" rx="48" ry="28" fill="none" stroke="rgba(74,143,168,0.14)" strokeWidth="0.5" />
      <ellipse cx="50" cy="33" rx="42" ry="24" fill="none" stroke="rgba(74,143,168,0.07)" strokeWidth="0.3" />
      <line x1="50" y1="5" x2="50" y2="60" stroke="rgba(74,143,168,0.05)" strokeWidth="0.3" />
      <line x1="2" y1="33" x2="98" y2="33" stroke="rgba(74,143,168,0.05)" strokeWidth="0.3" />
      {hotspots.map((h, i) => (
        <g key={i}>
          <circle cx={h.x} cy={h.y} r={h.r} fill="none" stroke="rgba(200,100,80,0.4)" strokeWidth="0.6"
            style={{ animation: `hotspotPulse ${2 + i * 0.4}s ease-in-out infinite` }} />
          <circle cx={h.x} cy={h.y} r={h.r * 0.35} fill="rgba(200,100,80,0.55)" opacity={h.alpha} />
        </g>
      ))}
      {[20, 40, 60, 80].map(x => (
        <line key={`v${x}`} x1={x} y1="5" x2={x} y2="60" stroke="rgba(74,143,168,0.04)" strokeWidth="0.3" />
      ))}
      {[20, 40].map(y => (
        <line key={`h${y}`} x1="5" y1={y} x2="95" y2={y} stroke="rgba(74,143,168,0.04)" strokeWidth="0.3" />
      ))}
    </svg>
  )
}

/* ═══════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════ */

function Page04_Scroll() {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const [viewState, setViewState] = useState<'globe' | 'city'>('globe')
  const [selectedNode, setSelectedNode] = useState<typeof globalNodes[0] | null>(null)
  const [hoveredNode, setHoveredNode] = useState<typeof globalNodes[0] | null>(null)
  const localMarkersRef = useRef<mapboxgl.Marker[]>([])
  const animationFrameRef = useRef<number | null>(null)
  const [systemTime, setSystemTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setSystemTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const totalSignals = useMemo(() => globalNodes.reduce((s, d) => s + d.count, 0), [])

  const logEntries = useMemo(() => [
    '信号采集链路 · 运行中',
    `全域追踪节点 ${globalNodes.length} 座城市`,
    `聚合信号强度 ${(totalSignals / 1000).toFixed(1)}K`,
    '上行链路 · 正常',
    '延迟 047ms · 丢包 0.02%',
    '行为模式 · 已识别',
    '城市压力指数 +2.4σ',
    '全球情绪趋势 · 下降',
    '情绪压缩比 1:14.7',
    `节点同步率 98.3%`,
    `持续运行 ${String(Math.floor(Math.random() * 72)).padStart(2, '0')}H ${String(Math.floor(Math.random() * 60)).padStart(2, '0')}M`,
    `异常检测 ${Math.random() > 0.7 ? '· 阳性' : '· 阴性'}`,
  ], [totalSignals])

  const clearLocalMarkers = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    localMarkersRef.current.forEach(m => m.remove())
    localMarkersRef.current = []
  }, [])

  const spawnLocalEmojis = useCallback((centerLng: number, centerLat: number) => {
    clearLocalMarkers()
    const m = map.current
    if (!m) return

    const markers: { marker: mapboxgl.Marker; lng: number; lat: number; baseLng: number; baseLat: number; speed: number; amplitude: number; phase: number; verticalSpeed: number; verticalAmp: number; opacity: number }[] = []

    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2
      const dist = 0.005 + Math.random() * 0.035
      const offsetLng = Math.cos(angle) * dist
      const offsetLat = Math.sin(angle) * dist * 0.7
      const emoji = localEmojis[Math.floor(Math.random() * localEmojis.length)]
      const lng = centerLng + offsetLng
      const lat = centerLat + offsetLat
      const baseOpacity = 0.25 + Math.random() * 0.45
      const depth = 0.3 + Math.random() * 0.7

      const el = document.createElement('div')
      el.innerHTML = `<span style="font-size:${14 + Math.random() * 22}px;filter:drop-shadow(0 0 ${4 + depth * 6}px rgba(74,143,168,${0.4 + depth * 0.3}));opacity:${baseOpacity}">${emoji}</span>`
      el.style.cssText = 'pointer-events:none;transition:opacity 2s ease;'

      const marker = new mapboxgl.Marker({ element: el, anchor: 'center' })
        .setLngLat([lng, lat])
        .addTo(m)

      localMarkersRef.current.push(marker)
      markers.push({
        marker, lng, lat,
        baseLng: lng, baseLat: lat,
        speed: 0.15 + Math.random() * 0.4,
        amplitude: 0.002 + Math.random() * 0.008,
        phase: Math.random() * Math.PI * 2,
        verticalSpeed: 0.1 + Math.random() * 0.3,
        verticalAmp: 0.001 + Math.random() * 0.005,
        opacity: baseOpacity,
      })
    }

    let startTime = performance.now()
    const animate = (time: number) => {
      const elapsed = (time - startTime) / 1000
      markers.forEach(data => {
        const newLng = data.baseLng + Math.sin(elapsed * data.speed + data.phase) * data.amplitude
        const newLat = data.baseLat + Math.cos(elapsed * data.verticalSpeed + data.phase) * data.verticalAmp
        data.marker.setLngLat([newLng, newLat])
      })
      animationFrameRef.current = requestAnimationFrame(animate)
    }
    animationFrameRef.current = requestAnimationFrame(animate)
  }, [clearLocalMarkers])

  useEffect(() => {
    if (!mapContainer.current) return

    const m = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/navigation-night-v1',
      center: [104.0, 30.0],
      zoom: 2.2,
      pitch: 45,
      bearing: 0,
      projection: 'globe',
      attributionControl: false,
    })

    map.current = m

    const flyToCity = (node: typeof globalNodes[0]) => {
      setViewState('city')
      setSelectedNode(node)
      setHoveredNode(null)
      m.flyTo({
        center: [node.lng, node.lat],
        zoom: 15,
        pitch: 60,
        bearing: Math.random() * 40 - 20,
        duration: 3500,
      })
      setTimeout(() => {
        spawnLocalEmojis(node.lng, node.lat)
      }, 3600)
    }

    m.on('load', () => {
      m.setFog({
        'color': 'rgb(1, 1, 6)',
        'high-color': 'rgb(4, 12, 28)',
        'horizon-blend': 0.4,
        'space-color': 'rgb(0, 0, 4)',
        'star-intensity': 0.9,
      })

      globalNodes.forEach(node => {
        const el = document.createElement('div')
        el.className = 'globe-node'
        el.innerHTML = `
          <div class="node-wrapper" style="position:relative;display:flex;align-items:center;justify-content:center;">
            <span class="node-emoji">${node.emoji}</span>
            <div class="node-pulse-ring"></div>
          </div>`
        el.style.cssText = 'cursor:pointer;transition:transform 0.4s cubic-bezier(0.22,1,0.36,1);'

        new mapboxgl.Marker({
          element: el,
          anchor: 'center',
          offset: [0, 0],
        }).setLngLat([node.lng, node.lat]).addTo(m)

        el.addEventListener('click', (e) => {
          e.stopPropagation()
          flyToCity(node)
        })

        el.addEventListener('mouseenter', () => {
          el.style.transform = 'scale(2.2)'
          const emojiEl = el.querySelector('.node-emoji') as HTMLElement
          if (emojiEl) {
            emojiEl.style.cssText = 'font-size:20px;filter:drop-shadow(0 0 16px rgba(200,120,100,0.8)) drop-shadow(0 0 36px rgba(200,120,100,0.35))'
          }
          const ring = el.querySelector('.node-pulse-ring') as HTMLElement
          if (ring) ring.style.opacity = '0.8'
          setHoveredNode(node)
        })

        el.addEventListener('mouseleave', () => {
          el.style.transform = 'scale(1)'
          const emojiEl = el.querySelector('.node-emoji') as HTMLElement
          if (emojiEl) {
            emojiEl.style.cssText = 'font-size:18px;filter:drop-shadow(0 0 5px rgba(200,214,229,0.4))'
          }
          const ring = el.querySelector('.node-pulse-ring') as HTMLElement
          if (ring) ring.style.opacity = '0'
          setHoveredNode(null)
        })
      })
    })

    m.on('click', () => {
      if (viewState === 'globe') {
        flyToCity(globalNodes[0])
      }
    })

    return () => {
      clearLocalMarkers()
      m.remove()
    }
  }, [])

  const resetToGlobe = () => {
    setViewState('globe')
    setSelectedNode(null)
    setHoveredNode(null)
    clearLocalMarkers()
    map.current?.flyTo({
      center: [104.0, 30.0],
      zoom: 2.2,
      pitch: 45,
      bearing: 0,
      duration: 2500,
    })
  }

  const displayNode = hoveredNode || selectedNode
  const isTargeted = viewState === 'city' && !!displayNode

  return (
    <div className="page" style={{ overflow: 'hidden', background: '#010408' }}>
      <VideoBackground src="/bg-street.mp4" brightness={0.1} overlayOpacity={0.9} />

      {/* ── MAP LAYER + GLOBE GLOW ── */}
      <div ref={mapContainer} className="map-container" style={{ position: 'absolute', inset: 0, zIndex: 2 }} />

      {/* ── HUD OVERLAY SYSTEM ── */}
      <Scanlines />
      <NoiseOverlay />
      <Vignette />
      <CornerBrackets />
      <RadarRings />
      <TargetReticle active={isTargeted} />

      {/* ═══ TOP STATUS BAR ═══ */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '38px',
        borderBottom: '1px solid rgba(74,143,168,0.1)',
        background: 'linear-gradient(to bottom, rgba(6,10,16,0.92) 0%, rgba(6,10,16,0.5) 75%, transparent 100%)',
        backdropFilter: 'blur(6px)',
      }}>
        <div style={{ position: 'absolute', left: '32px', fontSize: '8px', letterSpacing: '4px', color: 'rgba(74,143,168,0.4)', fontFamily: 'var(--font-mono)' }}>
          GESN · 全球情绪监控网络
        </div>

        <div style={{ display: 'flex', gap: '0', alignItems: 'center' }}>
          {[
            ['信号强度', `${(totalSignals / 1000).toFixed(1)}K`, '#c8d6e5'],
            ['活跃节点', String(globalNodes.length), '#c8d6e5'],
            ['趋势', '▼ 13.7%', '#c87070'],
            ['延迟', '047ms', '#c8d6e5'],
            ['链路', '正常', '#5a9fa8'],
          ].map(([label, value, color], i) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
              {i > 0 && <div style={{ width: '1px', height: '14px', background: 'rgba(74,143,168,0.1)', margin: '0 20px' }} />}
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '7px', letterSpacing: '2px', color: 'rgba(74,143,168,0.32)', marginBottom: '2px' }}>
                  {label}
                </div>
                <div style={{
                  fontSize: '14px', fontWeight: 300, color,
                  fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums',
                  letterSpacing: '1px',
                }}>
                  {value}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ position: 'absolute', right: '32px', fontSize: '8px', letterSpacing: '2px', color: 'rgba(74,143,168,0.32)', fontFamily: 'var(--font-mono)' }}>
          {systemTime.toISOString().slice(0, 19).replace('T', ' ')} Z
        </div>
      </div>

      {/* ═══ LEFT PANEL ═══ */}
      <div style={{
        position: 'absolute', left: '20px',
        top: 'calc(50% + 10px)', transform: 'translateY(-50%)',
        zIndex: 9, width: '160px',
        display: 'flex', flexDirection: 'column', gap: '14px',
        pointerEvents: 'none',
      }}>
        {/* Hotspot mini map */}
        <div style={{
          padding: '10px',
          border: '1px solid rgba(74,143,168,0.1)',
          background: 'rgba(6,10,16,0.35)',
          backdropFilter: 'blur(12px)',
        }}>
          <div style={{
            fontSize: '7px', letterSpacing: '2px', color: 'rgba(74,143,168,0.35)',
            marginBottom: '8px', paddingBottom: '6px',
            borderBottom: '1px solid rgba(74,143,168,0.06)',
          }}>
            ▸ 全球热点
          </div>
          <div style={{ height: '90px' }}>
            <HotspotMiniMap />
          </div>
          <div style={{
            fontSize: '7px', letterSpacing: '1px', color: 'rgba(200,120,100,0.4)',
            marginTop: '6px', display: 'flex', justifyContent: 'space-between',
            fontFamily: 'var(--font-mono)',
          }}>
            <span>活跃 7</span>
            <span>休眠 21</span>
          </div>
        </div>

        {/* Gauges */}
        <div style={{
          padding: '10px',
          border: '1px solid rgba(74,143,168,0.1)',
          background: 'rgba(6,10,16,0.35)',
          backdropFilter: 'blur(12px)',
          display: 'flex', justifyContent: 'space-around',
        }}>
          <CircularGauge value={63} max={100} label="负载" />
          <CircularGauge value={28} max={60} label="压力" />
          <CircularGauge value={91} max={120} label="警报" />
        </div>
      </div>

      {/* ═══ RIGHT PANEL: SYSTEM LOG ═══ */}
      <div style={{
        position: 'absolute', right: '20px',
        top: 'calc(50% + 10px)', transform: 'translateY(-50%)',
        zIndex: 9, width: '210px',
      }}>
        <div style={{
          padding: '10px',
          border: '1px solid rgba(74,143,168,0.1)',
          background: 'rgba(6,10,16,0.35)',
          backdropFilter: 'blur(12px)',
        }}>
          <div style={{
            fontSize: '7px', letterSpacing: '2px', color: 'rgba(74,143,168,0.35)',
            marginBottom: '8px', paddingBottom: '6px',
            borderBottom: '1px solid rgba(74,143,168,0.06)',
          }}>
            ▸ 系统日志
          </div>
          <SystemLog entries={logEntries} />
        </div>
      </div>

      {/* ═══ BOTTOM-RIGHT: TACTICAL WINDOW ═══ */}
      {displayNode && (
        <div style={{
          position: 'absolute', right: '20px', bottom: '74px',
          zIndex: 11, width: '240px',
          border: '1px solid rgba(74,143,168,0.15)',
          background: 'rgba(4,8,14,0.55)',
          backdropFilter: 'blur(16px)',
          padding: '14px 18px',
          animation: 'panelSlideIn 0.35s cubic-bezier(0.22,1,0.36,1)',
        }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginBottom: '12px', paddingBottom: '8px',
            borderBottom: '1px solid rgba(74,143,168,0.1)',
          }}>
            <div style={{ fontSize: '8px', letterSpacing: '3px', color: '#c87060', opacity: 0.7 }}>
              ▸ 目标锁定
            </div>
            <div style={{
              fontSize: '7px', letterSpacing: '1px', color: 'rgba(74,143,168,0.3)',
              fontFamily: 'var(--font-mono)',
            }}>
              ID:{String(displayNode.count % 10000).padStart(4, '0')}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
            <span style={{ fontSize: '44px', filter: 'drop-shadow(0 0 12px rgba(200,120,100,0.4))' }}>
              {displayNode.emoji}
            </span>
            <div>
              <div style={{ fontSize: '15px', letterSpacing: '3px', color: '#c8d6e5', marginBottom: '4px' }}>
                {displayNode.label}
              </div>
              <div style={{ fontSize: '8px', color: 'rgba(74,143,168,0.4)', fontFamily: 'var(--font-mono)' }}>
                {displayNode.lng.toFixed(4)}°E &nbsp;{displayNode.lat.toFixed(4)}°N
              </div>
            </div>
          </div>

          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 20px',
            fontSize: '8px', fontFamily: 'var(--font-mono)',
          }}>
            <div>
              <div style={{ color: 'rgba(74,143,168,0.3)', fontSize: '6px', letterSpacing: '1px' }}>信号功率</div>
              <div style={{ color: '#c8d6e5', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ flex: 1, height: '2px', background: 'rgba(74,143,168,0.08)' }}>
                  <div style={{ width: '78%', height: '100%', background: 'rgba(74,143,168,0.5)' }} />
                </div>
                78%
              </div>
            </div>
            <div>
              <div style={{ color: 'rgba(74,143,168,0.3)', fontSize: '6px', letterSpacing: '1px' }}>信号密度</div>
              <div style={{ color: '#c8d6e5', marginTop: '2px' }}>{displayNode.count.toLocaleString()}</div>
            </div>
            <div>
              <div style={{ color: 'rgba(74,143,168,0.3)', fontSize: '6px', letterSpacing: '1px' }}>面积比率</div>
              <div style={{ color: '#c8d6e5', marginTop: '2px' }}>{(displayNode.count / 34.56).toFixed(1)}/km²</div>
            </div>
            <div>
              <div style={{ color: 'rgba(74,143,168,0.3)', fontSize: '6px', letterSpacing: '1px' }}>模式类型</div>
              <div style={{ color: '#c8d6e5', marginTop: '2px' }}>城市行为</div>
            </div>
            <div>
              <div style={{ color: 'rgba(74,143,168,0.3)', fontSize: '6px', letterSpacing: '1px' }}>变化趋势</div>
              <div style={{ color: '#c87070', marginTop: '2px' }}>▲ +12.4%</div>
            </div>
            <div>
              <div style={{ color: 'rgba(74,143,168,0.3)', fontSize: '6px', letterSpacing: '1px' }}>追踪状态</div>
              <div style={{ color: '#5a9fa8', marginTop: '2px' }}>活跃</div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ BOTTOM BAR ═══ */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 10,
        height: '46px',
        borderTop: '1px solid rgba(74,143,168,0.08)',
        background: 'linear-gradient(to top, rgba(6,10,16,0.9) 0%, rgba(6,10,16,0.4) 70%, transparent 100%)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '0 32px', gap: '48px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '6px', letterSpacing: '2px', color: 'rgba(74,143,168,0.28)', fontFamily: 'var(--font-mono)' }}>FREQ</span>
          <SpectrumBar bars={40} />
          <span style={{ fontSize: '6px', letterSpacing: '2px', color: 'rgba(74,143,168,0.28)', fontFamily: 'var(--font-mono)' }}>Hz</span>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '7px', letterSpacing: '2px', color: 'rgba(74,143,168,0.28)', marginBottom: '2px' }}>
            监控模式
          </div>
          <div style={{ fontSize: '8px', letterSpacing: '1px', color: 'rgba(74,143,168,0.38)', fontFamily: 'var(--font-mono)' }}>
            {viewState === 'globe' ? '全球 · 被动扫描' : `${selectedNode?.label || '城市'} · 主动追踪`}
          </div>
        </div>

        <div style={{ fontSize: '7px', letterSpacing: '2px', color: 'rgba(74,143,168,0.18)', fontFamily: 'var(--font-mono)' }}>
          {viewState === 'globe'
            ? '点击节点追踪 · 滚轮缩放 · 拖拽轨道'
            : '滚轮缩放 · 拖拽平移 · GLOBE 返回'}
        </div>
      </div>

      {/* ═══ GLOBE RETURN BUTTON ═══ */}
      {viewState === 'city' && (
        <button
          onClick={resetToGlobe}
          style={{
            position: 'absolute', top: '50px', right: '24px', zIndex: 11,
            padding: '6px 14px',
            background: 'rgba(6,10,16,0.6)',
            border: '1px solid rgba(74,143,168,0.18)',
            color: 'rgba(74,143,168,0.55)',
            fontSize: '8px', letterSpacing: '3px',
            cursor: 'pointer', fontFamily: 'inherit',
            backdropFilter: 'blur(8px)',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(200,120,100,0.55)'
            e.currentTarget.style.color = 'rgba(200,120,100,0.8)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(74,143,168,0.18)'
            e.currentTarget.style.color = 'rgba(74,143,168,0.55)'
          }}
        >
          ◂ GLOBE
        </button>
      )}

      {/* ═══ GLOBAL STYLES ═══ */}
      <style>{`
        .mapboxgl-ctrl-bottom-left,
        .mapboxgl-ctrl-bottom-right {
          display: none;
        }

        .node-emoji {
          font-size: 18px;
          filter: drop-shadow(0 0 5px rgba(200,214,229,0.4));
          transition: all 0.4s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .globe-node {
          cursor: pointer;
          transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
        }

        /* Node pulse ring */
        .node-pulse-ring {
          position: absolute;
          width: 28px; height: 28px;
          border-radius: 50%;
          border: 1px solid rgba(200,120,100,0.4);
          opacity: 0;
          transition: opacity 0.5s ease;
          animation: nodeRingPulse 2s ease-in-out infinite;
          pointer-events: none;
        }

        /* Globe glow effect */
        .map-container::after {
          content: '';
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          border-radius: 50%;
          box-shadow: inset 0 0 200px 60px rgba(10, 20, 40, 0.5),
                            0 0 80px 20px rgba(10, 25, 50, 0.3);
        }

        /* Scanlines */
        .hud-scanlines {
          background: repeating-linear-gradient(
            to bottom,
            transparent 0px,
            transparent 2px,
            rgba(255,255,255,0.012) 2px,
            rgba(255,255,255,0.012) 4px
          );
          animation: scanlineDrift 8s linear infinite;
        }

        /* Mapbox canvas - sci-fi enhancement */
        .mapboxgl-canvas {
          filter: contrast(1.3) saturate(0.6) brightness(0.9);
        }

        @keyframes scanlineDrift {
          from { background-position: 0 0; }
          to { background-position: 0 40px; }
        }

        @keyframes ringRotateCW {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes ringRotateCCW {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }

        @keyframes reticlePulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.9; }
        }

        @keyframes nodeRingPulse {
          0%, 100% { transform: scale(1); opacity: 0; }
          50% { transform: scale(1.8); opacity: 0.6; }
        }

        @keyframes panelSlideIn {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes logFade {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes hotspotPulse {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </div>
  )
}

export default Page04_Scroll
