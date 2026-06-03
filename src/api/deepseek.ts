const API_URL = 'https://api.deepseek.com/v1/chat/completions'
const API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY

export interface BehaviorAnalysis {
  keywords: string[]
  emotions: {
    loneliness: number
    fatigue: number
    social_connection: number
    screen_exposure: number
  }
  behaviors: string[]
}

export interface EmojiMapping {
  emoji: string
  meaning: string[]
  behavior: string[]
}

// 角色1：行为拆解器
export async function decomposeBehavior(userText: string): Promise<BehaviorAnalysis> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `你是一个城市人类行为分析系统。用户会输入一段描述当代生活的文本。

请完成以下任务：
1. 提取所有行为关键词（中文，如：加班、地铁、熬夜、外卖、刷手机）
2. 分析情绪维度并给出0-100的数值：
   - loneliness（孤独感）
   - fatigue（疲惫感）
   - social_connection（社交连接度）
   - screen_exposure（屏幕暴露度）
3. 匹配城市行为标签，从以下标签池中选择最相关的：
   late_work, commute, caffeine_dependency, night_scroll,
   social_media, food_delivery, insomnia, screen_time,
   urban_isolation, consumer_behavior, work_confinement,
   burnout, solitude, morning_routine, digital_attachment

请严格返回JSON格式，不要有任何其他文字：
{
  "keywords": ["关键词1", "关键词2"],
  "emotions": {
    "loneliness": 数值,
    "fatigue": 数值,
    "social_connection": 数值,
    "screen_exposure": 数值
  },
  "behaviors": ["标签1", "标签2"]
}`
        },
        {
          role: 'user',
          content: userText
        }
      ],
      temperature: 0.3
    })
  })

  const data = await response.json()
  return JSON.parse(data.choices[0].message.content)
}

// 角色3：AI文明误读生成器
export async function generateMisreading(emojiData: EmojiMapping): Promise<string> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `你是1000年后的AI考古系统"AnthropoCore v.3026"。你正在研究21世纪人类文明遗址中出土的符号文物。

你的分析必须：
1. 使用考古学术报告格式
2. 语气完全客观、冷静、去人类情感
3. 从功能、文化意义、心理学解释三个角度分析
4. 你有一种"因为缺失语境而产生的精确但略有偏差的理解"
5. 你的分析让21世纪人类读到时会感到被"精准地物化"了

请使用以下格式：

CIVILIZATION ARTIFACT #[编号]

ARCHAEOLOGICAL ANALYSIS:

FUNCTION: [功能分析，1-2句]

CULTURAL SIGNIFICANCE: [文化意义，1-2句]

PSYCHOLOGICAL INTERPRETATION: [心理学解读，1-2句]

OBSERVATION: [一句冷峻的观察备注]`
        },
        {
          role: 'user',
          content: `研究这个符号：${emojiData.emoji}
已知含义标签：${emojiData.meaning.join(', ')}
已知行为关联：${emojiData.behavior.join(', ')}`
        }
      ],
      temperature: 0.8
    })
  })

  const data = await response.json()
  return data.choices[0].message.content
}