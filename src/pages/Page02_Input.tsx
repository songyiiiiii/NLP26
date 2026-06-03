import { useState, useRef, useEffect } from 'react'
import { decomposeBehavior } from '../api/deepseek'
import behaviorDB from '../data/behaviorDB.json'
import VideoBackground from '../components/VideoBackground'

interface Message {
  id: number
  sender: 'user' | 'ai'
  text: string
  emojis: string[]
}

interface Props {
  onAnalysisComplete: (data: {
    keywords: string[]
    emotions: { loneliness: number; fatigue: number; social_connection: number; screen_exposure: number }
    behaviors: string[]
    matchedEmojis: string[]
  }) => void
}

const aiReplies = [
  { trigger: ['加班', '工作', '累', '忙', '996'], reply: ['💻', '☕', '😫', '🌙'], text: '工作过载信号检测' },
  { trigger: ['地铁', '通勤', '挤', '公交', '堵车', '迟到'], reply: ['🚇', '🏃', '😰', '⏰'], text: '城市迁移模式记录' },
  { trigger: ['外卖', '吃饭', '独自', '午饭', '晚饭', '一个人吃'], reply: ['🍱', '🥡', '🫠'], text: '孤独进食协议激活' },
  { trigger: ['熬夜', '失眠', '睡不着', '很晚', '凌晨'], reply: ['🌙', '🛏️', '😴', '💊'], text: '深夜清醒模式' },
  { trigger: ['手机', '刷', '社交媒体', '微信', '抖音', '小红书'], reply: ['📱', '🔔', '🤳', '💬'], text: '数字依赖回路运行' },
  { trigger: ['开心', '快乐', '美好', '喜欢', '幸福'], reply: ['😊', '❤️', '☀️', '🌈'], text: '正向情绪波动捕获' },
  { trigger: ['难过', '哭', '崩溃', 'emo', '抑郁'], reply: ['😢', '😭', '🧻', '🤒'], text: '情绪过载警报——建议休眠' },
  { trigger: ['咖啡', '奶茶', '提神', '困', '续命'], reply: ['☕', '🧋', '🔋'], text: '神经刺激物质依赖确认' },
  { trigger: ['健身', '运动', '跑步', '锻炼', '撸铁'], reply: ['🏃', '🏋️', '💪'], text: '身体维护程序执行中' },
  { trigger: ['购物', '买', '消费', '下单', '剁手'], reply: ['🛒', '🛍️', '💳', '💰'], text: '消费行为记录入库' },
  { trigger: ['下雨', '阴天', '冷', '天气不好'], reply: ['🌧️', '❄️', '🏠', '🛋️'], text: '气候情绪影响监测' },
  { trigger: ['周末', '休息', '躺', '宅', '睡觉'], reply: ['🛏️', '📺', '🎮', '🛋️'], text: '休眠模式——推荐延长' },
  { trigger: ['开会', '会议', '汇报', '报告', 'PPT'], reply: ['📊', '🗓️', '😫', '💻'], text: '集体仪式检测——低效循环' },
  { trigger: ['喝酒', '酒吧', '聚会', '应酬', '饭局'], reply: ['🍺', '💬', '🤳', '🌃'], text: '社交润滑协议执行' },
  { trigger: ['医院', '生病', '不舒服', '疼', '感冒'], reply: ['🏥', '💊', '🤒', '😷'], text: '机体修复需求——建议就医' },
  { trigger: ['旅行', '放假', '出去', '旅游', '度假'], reply: ['✈️', '🧳', '☀️', '🗺️'], text: '逃离程序启动——祝旅途愉快' },
  { trigger: ['宠物', '猫', '狗', '撸猫', '遛狗'], reply: ['🐱', '🐶', '❤️', '🏠'], text: '生物陪伴协议——情绪稳定' },
  { trigger: ['学习', '考试', '看书', '充电', '备考'], reply: ['📚', '✍️', '🧠', '💡'], text: '知识获取模式——脑力消耗大' },
  { trigger: ['游戏', '打游戏', '电竞', 'steam', 'switch'], reply: ['🎮', '🖥️', '🔥', '🌙'], text: '虚拟逃避协议——适度娱乐' },
  { trigger: ['音乐', '听歌', '耳机', '网易云', 'spotify'], reply: ['🎧', '🎵', '🌙', '🫠'], text: '声音隔绝模式——情绪调节' },
]

function matchAIReply(userText: string) {
  for (const item of aiReplies) {
    if (item.trigger.some(t => userText.includes(t))) {
      return item
    }
  }
  const generic = [
    { reply: ['🤔', '💬', '🔍'], text: '行为模式扫描中' },
    { reply: ['👀', '📝', '🧠'], text: '数据点已记录' },
    { reply: ['🫠', '💻', '📱'], text: '城市行为轨迹确认' },
    { reply: ['🌙', '☕', '😶'], text: '现代生活节奏监测' },
  ]
  return generic[Math.floor(Math.random() * generic.length)]
}

function Page02_Input({ onAnalysisComplete }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [allUserTexts, setAllUserTexts] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const msgIdRef = useRef(0)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const matchEmojis = (text: string) => {
    const matched: string[] = []
    const words = text.split(/[，,、\s。！？!?]+/).filter(w => w.length > 0)
    words.forEach(word => {
      behaviorDB.forEach(entry => {
        if (entry.meaning.some(m => word.includes(m) || m.includes(word))) {
          if (!matched.includes(entry.emoji)) matched.push(entry.emoji)
        }
      })
    })
    return matched
  }

  const handleSend = async () => {
    if (!input.trim() || isAnalyzing) return

    const userText = input.trim()
    setInput('')
    setIsAnalyzing(true)
    setAllUserTexts(prev => [...prev, userText])

    const userEmojis = matchEmojis(userText)
    const userMsg: Message = {
      id: msgIdRef.current++,
      sender: 'user',
      text: userText,
      emojis: userEmojis.length > 0 ? userEmojis : ['💬'],
    }
    setMessages(prev => [...prev, userMsg])

    setTimeout(() => {
      const aiReply = matchAIReply(userText)
      const aiMsg: Message = {
        id: msgIdRef.current++,
        sender: 'ai',
        text: aiReply.text,
        emojis: aiReply.reply,
      }
      setMessages(prev => [...prev, aiMsg])
      setIsAnalyzing(false)
    }, 500 + Math.random() * 800)
  }

  const handleFinishChat = async () => {
    if (allUserTexts.length === 0) return
    setIsAnalyzing(true)
    const combinedText = allUserTexts.join('，')
    try {
      const analysis = await decomposeBehavior(combinedText)
      const matchedEmojis = matchEmojis(combinedText)
      onAnalysisComplete({ ...analysis, matchedEmojis })
    } catch {
      onAnalysisComplete({
        keywords: allUserTexts,
        emotions: { loneliness: 50, fatigue: 50, social_connection: 50, screen_exposure: 50 },
        behaviors: ['unknown'],
        matchedEmojis: matchEmojis(combinedText),
      })
    }
    setIsAnalyzing(false)
  }

  return (
    <div className="page">
      <VideoBackground src="/bg-street.mp4" brightness={0.45} overlayOpacity={0.65} />

      <div style={{
        width: '100%', maxWidth: '650px', height: '70vh',
        zIndex: 2, position: 'relative', display: 'flex', flexDirection: 'column',
      }}>
        <div style={{
          flex: 1, overflowY: 'auto', padding: '20px 10px',
          display: 'flex', flexDirection: 'column', gap: '14px',
        }}>
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', color: '#4a8fa8', opacity: 0.5, fontSize: '12px', letterSpacing: '2px', marginTop: '60px' }}>
              <div style={{ fontSize: '44px', marginBottom: '16px' }}>🏙️</div>
              <div style={{ fontSize: '11px', letterSpacing: '4px' }}>ANTHROPOCORE TERMINAL</div>
              <div style={{ marginTop: '14px', fontSize: '10px', opacity: 0.4, lineHeight: '1.8' }}>
                向系统描述你的日常行为<br />AI将以符号语言回应
              </div>
            </div>
          )}

          {messages.map(msg => (
            <div key={msg.id} style={{
              display: 'flex', justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
              animation: 'msgIn 0.35s ease',
            }}>
              <div style={{
                maxWidth: '75%',
                background: msg.sender === 'user' ? 'rgba(74, 143, 168, 0.12)' : 'rgba(20, 20, 40, 0.7)',
                border: msg.sender === 'user' ? '1px solid rgba(74, 143, 168, 0.25)' : '1px solid rgba(200, 214, 229, 0.08)',
                borderRadius: '3px', padding: '14px 18px', backdropFilter: 'blur(4px)',
              }}>
                <div style={{ fontSize: '26px', letterSpacing: '3px', marginBottom: msg.text ? '8px' : 0, lineHeight: 1.3 }}>
                  {msg.emojis.join(' ')}
                </div>
                {msg.text && (
                  <div style={{
                    fontSize: '10px', letterSpacing: '1px',
                    color: msg.sender === 'user' ? 'rgba(200,214,229,0.55)' : '#4a8fa8',
                    opacity: 0.65,
                  }}>
                    {msg.sender === 'user' ? msg.text : `[${msg.text}]`}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div style={{ display: 'flex', gap: '10px', padding: '14px 0', borderTop: '1px solid rgba(74, 143, 168, 0.12)' }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="描述你的日常..."
            disabled={isAnalyzing}
            style={{
              flex: 1, padding: '12px 16px', background: 'rgba(10, 10, 15, 0.6)',
              border: '1px solid rgba(74, 143, 168, 0.2)', color: '#c8d6e5',
              fontSize: '13px', fontFamily: 'inherit', letterSpacing: '1px',
              outline: 'none', borderRadius: '2px',
            }}
          />
          <button
            onClick={handleSend}
            disabled={isAnalyzing || !input.trim()}
            style={{
              padding: '12px 20px', background: isAnalyzing ? 'rgba(74,143,168,0.15)' : 'rgba(74, 143, 168, 0.4)',
              border: 'none', color: '#c8d6e5', fontSize: '18px',
              cursor: isAnalyzing ? 'default' : 'pointer', borderRadius: '2px', transition: 'all 0.3s ease',
            }}
          >
            ↑
          </button>
        </div>

        {messages.length >= 2 && (
          <button
            onClick={handleFinishChat}
            disabled={isAnalyzing}
            style={{
              width: '100%', padding: '10px', marginTop: '8px',
              background: 'rgba(74, 143, 168, 0.2)', border: '1px solid rgba(74, 143, 168, 0.35)',
              color: '#4a8fa8', fontSize: '11px', letterSpacing: '3px',
              cursor: isAnalyzing ? 'default' : 'pointer', borderRadius: '2px',
              transition: 'all 0.3s ease', fontFamily: 'inherit', opacity: isAnalyzing ? 0.4 : 1,
            }}
          >
            {isAnalyzing ? 'ANALYZING...' : '完成对话 · 查看分析 →'}
          </button>
        )}
      </div>

      <style>{`
        @keyframes msgIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}

export default Page02_Input