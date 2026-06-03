import { useState, useRef, useEffect } from 'react'
import Page00_Boot from './pages/Page00_Boot'
import Page01_Scan from './pages/Page01_Scan'
import Page02_Input from './pages/Page02_Input'
import Page03_Compress from './pages/Page03_Compress'
import Page03_5_Transmission from './pages/Page03_5_Transmission'
import Page04_Scroll from './pages/Page04_Scroll'
import Page05_Misread from './pages/Page05_Misread'
import Page06_Mirror from './pages/Page06_Mirror'
import Page07_Archive from './pages/Page07_Archive'
import CursorTrail from './components/CursorTrail'
import './App.css'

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

export interface PageLog {
  page: number
  title: string
  dwellTime: number
  input?: string
}

const pageTitles = ['BOOT', 'SCAN', 'INPUT', 'COMPRESS', 'TRANSMISSION', 'SCROLL', 'MISREAD', 'MIRROR', 'ARCHIVE']

function App() {
  const [bootComplete, setBootComplete] = useState(false)
  const [currentPage, setCurrentPage] = useState(0)
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null)
  const [behaviorLog, setBehaviorLog] = useState<PageLog[]>([])
  const pageEnterTime = useRef(Date.now())
  const [transitioning, setTransitioning] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)

  // Refs for scroll handler (avoids stale closures)
  const currentPageRef = useRef(currentPage)
  currentPageRef.current = currentPage
  const transitioningRef = useRef(transitioning)
  transitioningRef.current = transitioning

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.12
      const playAudio = () => {
        audioRef.current?.play().catch(() => {})
        document.removeEventListener('click', playAudio)
      }
      document.addEventListener('click', playAudio)
      return () => document.removeEventListener('click', playAudio)
    }
  }, [])

  const goToPage = (page: number) => {
    if (page < 0 || page > 7) return
    if (page === currentPageRef.current && bootComplete) return

    setTransitioning(true)

    const now = Date.now()
    const dwellTime = Math.round((now - pageEnterTime.current) / 1000)

    const log: PageLog = {
      page: currentPageRef.current,
      title: pageTitles[currentPageRef.current + 1],
      dwellTime,
    }

    if (currentPageRef.current === 1 && analysisData) {
      log.input = analysisData.keywords.slice(0, 3).join(', ')
    }

    setBehaviorLog(prev => {
      const lastLog = prev[prev.length - 1]
      if (lastLog && lastLog.page === currentPageRef.current) {
        const updated = [...prev]
        updated[updated.length - 1] = log
        return updated
      }
      return [...prev, log]
    })

    pageEnterTime.current = now

    setTimeout(() => {
      setCurrentPage(page)
      setTransitioning(false)
    }, 400)
  }

  const goNext = () => goToPage(currentPageRef.current + 1)
  const goPrev = () => goToPage(currentPageRef.current - 1)

  const handleAnalysisComplete = (data: AnalysisData) => {
    setAnalysisData(data)
    goToPage(2)
  }

  const handleBootComplete = () => {
    setBootComplete(true)
    setCurrentPage(0)
    pageEnterTime.current = Date.now()
  }

  const handleArchiveLeave = () => {
    setBootComplete(false)
    setCurrentPage(0)
    setAnalysisData(null)
    setBehaviorLog([])
    pageEnterTime.current = Date.now()
  }

  // ── Scroll-based navigation ──
  useEffect(() => {
    if (!bootComplete) return

    let lastScroll = 0

    const handleWheel = (e: WheelEvent) => {
      if (transitioningRef.current) return

      // Walk up DOM to check if event target is inside a scrollable area
      let el = e.target as HTMLElement | null
      while (el) {
        const style = window.getComputedStyle(el)
        if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
          const canScroll = e.deltaY > 0
            ? el.scrollTop + el.clientHeight < el.scrollHeight - 1
            : el.scrollTop > 0
          if (canScroll) return // Let the scrollable container handle it
          break
        }
        el = el.parentElement
      }

      const now = Date.now()
      if (now - lastScroll < 900) return
      lastScroll = now

      if (e.deltaY > 0) {
        if (currentPageRef.current < 7) goToPage(currentPageRef.current + 1)
      } else {
        if (currentPageRef.current > 0) goToPage(currentPageRef.current - 1)
      }
    }

    window.addEventListener('wheel', handleWheel, { passive: true })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [bootComplete])

  // Boot screen (before normal page flow)
  if (!bootComplete) {
    return (
      <div className="app">
        <Page00_Boot onBootComplete={handleBootComplete} />
      </div>
    )
  }

  const renderPage = () => {
    const pageIndex = currentPage
    switch (pageIndex) {
      case 0:
        return <Page01_Scan onNavigate={goToPage} />
      case 1:
        return <Page02_Input onAnalysisComplete={handleAnalysisComplete} />
      case 2:
        return <Page03_Compress analysisData={analysisData} onContinue={goNext} />
      case 3:
        return <Page03_5_Transmission onTransmissionComplete={goNext} />
      case 4:
        return <Page04_Scroll />
      case 5:
        return <Page05_Misread />
      case 6:
        return (
          <Page06_Mirror
            behaviorLog={behaviorLog}
            currentPageVisitTime={Math.round((Date.now() - pageEnterTime.current) / 1000)}
            analysisData={analysisData}
            userInput={analysisData?.keywords?.slice(0, 3).join(', ')}
            onNavigate={goToPage}
          />
        )
      case 7:
        return (
          <Page07_Archive
            analysisData={analysisData}
            userInput={analysisData?.keywords?.slice(0, 3).join(', ')}
            onLeave={handleArchiveLeave}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="app">
      <audio ref={audioRef} loop preload="auto" style={{ display: 'none' }}>
        <source src="/ambient.mp3" type="audio/mpeg" />
      </audio>

      <CursorTrail />

      {transitioning && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1001,
          background: '#0a0a0f',
          pointerEvents: 'none',
        }}>
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '40px',
            height: '40px',
            border: '1px solid rgba(74, 143, 168, 0.3)',
            borderRadius: '50%',
            animation: 'loadingPulse 0.6s ease',
          }} />
        </div>
      )}

      {/* Top nav (skip BOOT title at index 0) */}
      <nav className="top-nav">
        <div className="nav-logo" onClick={() => goToPage(0)}>CWW</div>
        <div className="nav-links">
          {pageTitles.slice(1).map((title, i) => (
            <button
              key={title}
              className={`nav-link ${currentPage === i ? 'active' : ''}`}
              onClick={() => goToPage(i)}
            >
              {title}
            </button>
          ))}
        </div>
      </nav>

      {/* Page indicator */}
      <div className="page-indicator">
        {String(currentPage + 1).padStart(2, '0')} / 08
      </div>

      {/* Page content */}
      <div className="page-content">
        {renderPage()}
      </div>

      {/* Bottom nav (hidden on ARCHIVE — page 7) */}
      {currentPage !== 7 && (
        <div className="nav">
          <button onClick={goPrev} disabled={currentPage === 0}>← PREV</button>
          <button onClick={goNext} disabled={currentPage === 7}>NEXT →</button>
        </div>
      )}

      <style>{`
        @keyframes loadingPulse {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
          50% { opacity: 1; }
          100% { opacity: 0; transform: translate(-50%, -50%) scale(1.4); }
        }
      `}</style>
    </div>
  )
}

export default App
