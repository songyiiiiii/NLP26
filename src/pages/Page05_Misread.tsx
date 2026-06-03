import { useState, useMemo, useRef } from 'react'
import behaviorDB from '../data/behaviorDB.json'
import VideoBackground from '../components/VideoBackground'

interface SymbolEntry {
  emoji: string
  hexcode: string
  meaning: string[]
  emotion: string[]
  behavior: string[]
  urban_layer: string
  day_phase: string
}

interface DictionaryEntry {
  designation: string
  function: string
  culturalContext: string
  psychologicalInterpretation: string
  observation: string
}

function generateDictionaryEntry(entry: SymbolEntry): DictionaryEntry {
  const { meaning, emotion, behavior, urban_layer, day_phase } = entry
  const primaryMeaning = meaning[0] || '未知'
  const secondaryMeaning = meaning[1] || primaryMeaning
  const primaryEmotion = emotion[0] || '中性'
  const primaryBehavior = behavior[0] || '未知'
  const secondaryBehavior = behavior[1] || primaryBehavior

  const behaviorCN: Record<string, string> = {
    late_work: '夜间生产力维持',
    night_scroll: '被动信息摄取',
    insomnia: '睡眠周期紊乱',
    solitude: '自主隔离状态',
    caffeine_dependency: '化学性能增强',
    morning_routine: '日间激活序列',
    commute: '大规模迁徙仪式',
    urban_mobility: '领土性位移',
    screen_time: '视网膜光子固着',
    work_confinement: '空间-经济性囚禁',
    social_media: '同侪验证网络',
    digital_attachment: '设备共生依赖',
    burnout: '认知资源耗竭',
    rest: '系统休眠',
    food_delivery: '远程维生资源获取',
    consumer_behavior: '资源交换模式',
    social_exhaustion: '交互疲劳综合征',
    stress_relief: '压力耗散行为',
    emotional_breakdown: '情感系统崩溃',
    validation_seeking: '外部认可觅食',
    time_pressure: '时间稀缺应激',
    performance_pressure: '生产力指标焦虑',
    health_anxiety: '身体监控强迫',
    self_care: '自主维护协议',
    body_discipline: '物理形态优化',
    escape: '现实脱离',
    hustle: '加速劳动投入',
    busy: '过度排程状态',
    social_drinking: '化学媒介社交',
    social_mask: '人格投射机制',
    social_obligation: '互惠在场义务',
    information_overload: '数据饱和事件',
    sleep_deprivation: '休息赤字累积',
    boreout: '刺激匮乏性萎缩',
    financial_stress: '资源稀缺焦虑',
    hurry: '加速位移',
    anger: '敌意释放',
    anxiety: '威胁预期循环',
    sick: '生物维护模式',
    lying_flat: '雄心放弃姿态',
    home_isolation: '居所禁闭',
    urban_isolation: '密度介导孤独',
    connectivity_anxiety: '网络分离性焦虑',
    battery_anxiety: '能量耗尽警觉',
    notification_loop: '间歇性奖励确认',
    problem_solving: '认知障碍消解',
    organizing: '空间分类学排序',
    study: '信息内化',
    self_improvement: '能力升级追求',
    creativity: '新颖性生成',
    domestic_labor: '栖息地维护',
    retail_therapy: '获取性情绪修复',
    pet_companion: '跨物种共栖',
    solitude_relief: '孤独缓解',
    business_travel: '职业性位移',
    celebration: '日历锚定式喜悦表达',
    outdoor: '外部环境暴露',
    mood_low: '情感基线下降',
    mood_high: '情感基线上升',
    give_up: '努力终止',
    digital_detox: '自主断连',
    convenience_seeking: '努力最小化驱动',
  }

  const term1 = behaviorCN[primaryBehavior] || primaryBehavior.replace(/_/g, ' ')
  const term2 = secondaryBehavior ? (behaviorCN[secondaryBehavior] || secondaryBehavior.replace(/_/g, ' ')) : term1

  // ══════════════════════════════════════════
  // 中文模板 — 公元3026年考古报告风格
  // ══════════════════════════════════════════

  const templates: Record<string, {
    designation: string[]
    function: string[]
    culturalContext: string[]
    psychInterpretation: string[]
    observation: string[]
  }> = {
    transport: {
      designation: [
        `城市迁徙胶囊：${primaryMeaning}型`,
        `领土性位移标记——${primaryMeaning}协议`,
        `大规模流动符印·${primaryMeaning}变体`,
        `动能位移符号：${primaryMeaning}类`,
        `通勤者精神烙印——${primaryMeaning}序列`,
      ],
      function: [
        `该符号编码了主体参与每日大规模迁徙模式——即所谓的"通勤"行为。${primaryMeaning}标记指示了该个体处于"在途人类"的临时状态——一种悬浮于起点节点与终点节点之间的阈限存在。${secondaryMeaning && secondaryMeaning !== primaryMeaning ? `次级编码暗示了与${secondaryMeaning}相关的行为子程序。` : ''}`,
        `该符号作为城市蜂巢内的时空坐标广播信号发挥作用。${primaryMeaning}字形向其他单元宣告：此有机体正在执行其预定的位移日常。`,
      ],
      culturalContext: [
        `在21世纪早期城市文明中，成年人类将8-15%的清醒时间投入于${primaryMeaning}。这种仪式性的大规模移动被接受为一种不可避免的日常——一种集体催眠，数以百万计的生物体同步涌向经济集中区域。${term1}模式如此普遍，以至于整个城市建筑都围绕它塑形。${primaryMeaning}构成了一种文明的"必要之恶"。`,
        `${primaryMeaning}现象代表了前人工智能文明最大的低效行为之一：将生物处理器通过物理方式运输到集中式计算站点。尽管该物种已发展出原始的远程通讯技术，他们仍然在文化上坚信物理共存对于生产性劳动的必要性——这在我们看来，是一种深刻的认知失调。`,
      ],
      psychInterpretation: [
        `从精神考古学角度看，${primaryMeaning}占据了一个介于自愿与强迫之间的模糊地带。受试者报告称，在位移过程中，${primaryEmotion}为其主导情感状态，然而他们日复一日、年复一年地持续这一行为。这暗示了一种深度内化的社会契约——在其中，移动的自由被矛盾地体验为一种义务。`,
        `${term1}行为揭示了人类心理的一项根本性矛盾：对${secondaryMeaning || '移动'}的驱力与对静止的渴望之间的永恒张力。受试者经历了21世纪心理学家所谓的"通勤性解离"——一种由重复性${primaryMeaning}日常所诱发的类催眠状态。`,
      ],
      observation: [
        `他们将短暂生命中8-15%的时间消耗在睡眠地点与工作地点之间的往返途中，并视之为正常。`,
        `一个具备了即时数字通讯能力的物种，竟选择每日两次物理性地迁移自己的身体——令人费解。`,
        `${primaryMeaning}仪式消耗了平均人类寿命中约1.3年的时间，却几乎从未被质疑。`,
        `这些有机体甘愿用其清醒存在的10%换取在劳动场所物理性出席的权利。`,
        `分析确认：通勤从来无关距离——它是一种在家居身份与劳动身份之间进行精神转换的仪式。`,
      ],
    },

    labor: {
      designation: [
        `生产力维持符号：${primaryMeaning}`,
        `认知劳动单元——${primaryMeaning}类`,
        `经济产出标记·${primaryMeaning}变体`,
        `劳动-身份烙印：${primaryMeaning}协议`,
        `职业地位象征——${primaryMeaning}序列`,
      ],
      function: [
        `该符号作为生产力导向认知的心理锚定点发挥作用。${primaryMeaning}标记表示了该个体参与了该物种所称的"工作"——一种以认知或物理产出交换资源代币的结构化行为。${secondaryMeaning && secondaryMeaning !== primaryMeaning ? `双功能编码亦追踪了${secondaryMeaning}模式。` : ''}`,
        `该符号同时作为自我激励标记和社会广播信号运行：该有机体当前处于${primaryMeaning}模式，不可用于非生产性活动。${term1}模式通过数字与物理环境中的重复展示得到强化。`,
      ],
      culturalContext: [
        `${primaryMeaning}概念是21世纪人类身份认同的核心。与早期文明以血缘或部落定义个体的方式不同，这个时代主要透过${term1}来定义自我。${primaryBehavior.replace(/_/g, ' ')}范式创造了一种文明范围内的对"可量化产出"的痴迷，其通过被称为"KPI"和"绩效考核"的原始指标来测量。`,
        `历史记录表明，${primaryMeaning}占用了城市居民平均清醒时间的35-50%。这种模式——被考古学家称为"工作中心主义"——如此深入地嵌入文化意识，以至于主体在脱离其${term1}角色时，经历了深刻的身份认同瓦解。`,
      ],
      psychInterpretation: [
        `${primaryMeaning}符号揭示了一种以${primaryEmotion}为主导的、与生产性劳动相关联的心理状态。受试者将外部的生产力要求内化为个人的道德义务——一种我们如今称之为"劳动内射"的现象。${term1}模式同时是身份认同的来源，也是${secondaryBehavior ? (behaviorCN[secondaryBehavior] || secondaryBehavior.replace(/_/g, ' ')) : '心理压力'}的原因。`,
        `从认知角度来看，${primaryMeaning}诱导了一种注意力窄化现象，这既是对策，也是心理陷阱。${term2 || term1}循环创造了自我强化的回路：受试者为了缓解因工作产生的焦虑而工作，这产生了更多工作，进而产生更多焦虑。`,
      ],
      observation: [
        `这些生物自愿将自己限制在坐姿中，每日8-12小时，以换取他们称之为"薪水"的代币。`,
        `该物种将自我价值等同于生产性产出——这是一个规模惊人的哲学谬误。`,
        `证据表明，他们害怕闲置甚于疲惫，将休息视为道德上的失败，而非生物学上的必要。`,
        `${primaryMeaning}装置在平均寿命内榨取了一个个体约90,000小时的意识体验。`,
        `他们建造了能够自动完成${primaryMeaning}的机器，然后利用节省出来的时间去执行更多的${primaryMeaning}。`,
      ],
    },

    consumption: {
      designation: [
        `商业交换标记：${primaryMeaning}`,
        `资源获取符号——${primaryMeaning}类`,
        `消费行为烙印·${primaryMeaning}变体`,
        `物质摄取记号：${primaryMeaning}协议`,
        `经济流转象征——${primaryMeaning}序列`,
      ],
      function: [
        `该符号标记了该文明代谢交换系统中的参与行为。${primaryMeaning}标记表示该有机体正在从事获取、摄入或处理物质资源的活动。${secondaryMeaning && secondaryMeaning !== primaryMeaning ? `${secondaryMeaning}子模式暗示了复合消费行为。` : ''}`,
        `该符号作为个体经济系统中的交易日志条目运行。每一次${primaryMeaning}事件都代表了21世纪城市生活中资源分配网络的一个决策点。`,
      ],
      culturalContext: [
        `消费是该时代的主导文化活动。${primaryMeaning}模式反映了一个身份透过获取行为建构的文明——一种我们如今称为"商品-身份合成"的系统。${term1}行为如此常态化，以至于受试者用消费词汇来描述非物质体验："消费内容""购买想法"。`,
        `${primaryMeaning}仪式通常作为情绪补偿机制发挥作用。考古证据显示，${primaryEmotion}状态与增高的${term1}频率之间存在强相关——受试者购买商品并非出于实用目的，而是为了心理调节。`,
      ],
      psychInterpretation: [
        `${primaryMeaning}冲动揭示了一种以${primaryEmotion}驱动的心理机制：将获取行为作为情绪调节手段。这一模式——我们称之为"获取疗法"——通过${term1}行为短暂缓解了负面情感状态。这种缓解效果具有可预测的短暂性，需要反复激活。`,
        `${term2 || term1}循环构成了一条享乐跑步机：${primaryMeaning}带来短暂的${primaryEmotion}缓解，随后回到基线，接着重新寻求${primaryMeaning}。这一循环如此可靠，以至于21世纪的经济系统完全围绕其可预测性来构建。`,
      ],
      observation: [
        `该物种的主要情绪调节策略涉及用代币交换他们日后会丢弃的物品。`,
        `${primaryMeaning}带来的满足感衰减如此迅速——通常在48小时内——然而该行为持续了数千年，引人深思。`,
        `他们在很少使用的空间中堆积物品，我们如今将这一行为归类为"筑巢功能障碍"。`,
        `分析揭示，73%的${primaryMeaning}事件是情绪驱动的，而非需求驱动——一个由感受而非计算所统治的物种。`,
        `${primaryMeaning}循环驱动了该文明70%的经济，同时也为其最终的资源崩溃埋下了伏笔。`,
      ],
    },

    social: {
      designation: [
        `同侪验证信号：${primaryMeaning}`,
        `社交纽带符号——${primaryMeaning}类`,
        `人际交换标记·${primaryMeaning}变体`,
        `互惠识别记号：${primaryMeaning}协议`,
        `社交网络节点——${primaryMeaning}序列`,
      ],
      function: [
        `该符号服务于该物种的主要生存机制：社会连接。${primaryMeaning}标记作为一种数字化的梳理手势运行——一种在个体之间交换的微验证，用以维持联盟纽带。${secondaryMeaning && secondaryMeaning !== primaryMeaning ? `${secondaryMeaning}维度使多渠道社交信号成为可能。` : ''}`,
        `该符号在我们如今认知为"注意力经济"的系统中运行——一个${primaryMeaning}同时作为货币和商品的系统。这个符文的每一次展示都同时是一个连接邀约和一个认可请求。`,
      ],
      culturalContext: [
        `人类是一种强制性社会灵长类动物，其生存依赖于群体成员身份。${primaryMeaning}现象将这一生物命令扩展到数字空间，创造出考古学家所称的"延伸社会表型"——通过技术中介表达的社会行为。${term1}成为了关系维护的主导模式。`,
        `${primaryMeaning}模式源自一种文明范围内的悖论：史无前例的技术连接力伴随着被报告的深刻孤独感。${term1}行为试图弥合这一鸿沟——一种数字化的替代品，用以弥补城市化已经解体的部落亲密感。`,
      ],
      psychInterpretation: [
        `${primaryMeaning}冲动起源于大脑的社会奖赏回路。每一次${term1}交换触发多巴胺释放，构建了我们如今理解的一种原始生物化学强化循环。与该符号相关联的${primaryEmotion}情感反映了社会评价的高风险本质——对于一个历史生存取决于群体接纳的物种而言。`,
        `从精神考古学角度看，${primaryMeaning}代表了一种以${primaryEmotion}为基调的、试图解决"社会内稳态"的尝试——维持最佳社会连接水平的驱力。${term2 || term1}模式揭示了所需的脆弱校准：过少的${primaryMeaning}产生孤独，过多则产生${emotion[1] || '耗竭'}。`,
      ],
      observation: [
        `这些生物需要持续不断的同侪认可证据来维持心理平衡——这一脆弱性令我们深感困惑。`,
        `该物种将40%的清醒时间用于寻求或回应来自他们鲜少在物理空间中见到之人的社交信号。`,
        `他们开发了能同时向数千人广播${primaryMeaning}的技术，却报告称比只认识几十人的祖先更感孤独。`,
        `令人注目：生存竟依赖于这种程度的相互验证——作为优势物种，这是一种脆弱的心理构造。`,
        `他们的社会纽带同时是他们最大的力量和最可利用的弱点。`,
      ],
    },

    loneliness: {
      designation: [
        `隔离恢复烙印：${primaryMeaning}`,
        `孤独状态标记——${primaryMeaning}类`,
        `撤退协议符号·${primaryMeaning}变体`,
        `居所禁闭符文：${primaryMeaning}协议`,
        `自主充能象征——${primaryMeaning}序列`,
      ],
      function: [
        `该符号标记了从社会参与中的撤退——即该物种所称的"独处时间"。${primaryMeaning}状态代表了对外部刺激的有意识降低，作为心理重置机制发挥作用。${secondaryMeaning && secondaryMeaning !== primaryMeaning ? `${secondaryMeaning}编码暗示了复合撤退模式。` : ''}`,
        `该符号作为边界信号运行：该有机体当前暂不可用于社会交换，将能量重新导向内部维护。${term1}行为兼具保护性和潜在病理性，取决于持续时长和频率。`,
      ],
      culturalContext: [
        `在21世纪的高密度城市环境中，${primaryMeaning}代表了一种奢侈品。该物种本为小群体生活而演化，却建造了容纳数百万人的巨型城市。${term1}成为了一种对抗城市存在中慢性过度刺激的必要反制措施。`,
        `${primaryMeaning}模式在文化上是矛盾的。它同时被浪漫化（作为"自我关爱"或"内省"）和被污名化（作为"不合群"或"孤僻"）。这种张力反映了一个未能解决其灵长类社交布线与其现代环境条件之间矛盾的文明。`,
      ],
      psychInterpretation: [
        `从心理学角度看，${primaryMeaning}作为一种${primaryEmotion}状态的恢复机制发挥作用。人类的神经系统——原本为间歇性刺激而演化——被持续的城市感官输入所淹没。${term1}是有机体试图恢复基线唤醒水平的尝试——一种自我施行的感觉剥夺疗法。`,
        `${term2 || term1}模式揭示了我们如今所称的"社交电池耗尽"——一种社会表演的认知成本超出可用资源的状态。与${primaryMeaning}相关联的${primaryEmotion}情感并不必然是负面的；它通常代表了受试者主动寻求的一种恢复性${emotion[1] || '平静'}。`,
      ],
      observation: [
        `一个为紧密部落生活而演化的物种，在其最后的几个世纪中，竟选择在自我施加的隔绝中度过越来越多的时间。`,
        `他们建造了容纳两千万人的城市，然后撤退到30平方米的居所中，以从其创造的密度中恢复。`,
        `${primaryMeaning}状态是他们神经系统的无声抗议——一种对其自身智力所构建环境的反叛。`,
        `反讽：历史上技术连接最多的一代人，也报告了最高程度的自主选择孤独。`,
        `这些有机体需要化学辅助（咖啡因）来参与社交，需要另一种化学辅助（酒精）来从中脱离——一种意味深长的代谢矛盾。`,
      ],
    },

    emotion: {
      designation: [
        `情感状态符文：${primaryMeaning}`,
        `心理状态标记——${primaryMeaning}类`,
        `情绪表达烙印·${primaryMeaning}变体`,
        `内部状态广播记号：${primaryMeaning}协议`,
        `情感压缩符号——${primaryMeaning}序列`,
      ],
      function: [
        `该符号作为一种压缩的情感广播发挥作用——即该物种所称的"表情"。${primaryMeaning}标记将复杂的内部状态编码为单一的视觉符文，使得在数字网络中实现快速的情感通讯成为可能。${secondaryMeaning && secondaryMeaning !== primaryMeaning ? `${secondaryMeaning}变体扩展了情感频谱表达范围。` : ''}`,
        `该符号作为心理释放阀运行。通过将${primaryMeaning}作为象征性标记外化，有机体实现了部分情绪调节——一个我们称为"情感外化"的过程。${term1}模式在该文明的通讯网络中每天重复数十亿次。`,
      ],
      culturalContext: [
        `${primaryMeaning}符文是一个文明范围内情感速记系统的一部分。人类不通过需要认知努力和脆弱性的语言来表达内部状态，而是开发了一套标准化的、包含约200个情感指示符的图形词汇系统。这一系统降低了情感表达的带宽，同时提高了其频率。`,
        `在文化层面，${primaryMeaning}代表了情感的工业化。复杂的内部体验被分类、标记并赋予视觉符号——一个我们如今识别为"情感商品化"的过程。${term1}标记被策略性地部署，通常带有经过计算的社会意图，而非真实的情感表达。`,
      ],
      psychInterpretation: [
        `${primaryMeaning}信号为我们提供了对21世纪生活中${primaryEmotion}主导心理底层的洞察。从我们的角度看，引人注目的是，负价标记（${primaryEmotion}、${emotion[1] || '痛苦'}、${emotion[2] || '耗竭'}）相对于正价标记的出现频率——约3:1的文明范围内情感比率。`,
        `${term2 || term1}表达模式揭示了我们如今所称的"情感压缩综合征"——将丰富的情感体验简化为一组标准化的数字符号。具有讽刺意味的是，这些有机体越频繁地用这些符号传达情感，其情感词汇就越贫乏。`,
      ],
      observation: [
        `他们将浩瀚的情感光谱简化为约200个图形符号，然后困惑为何感到被误解。`,
        `对化石化通讯记录的分析揭示，在城市人口中，负价情感标记以3:1的比例超过正价标记。`,
        `该物种在20万年间发展出一套复杂的情感语言，然后自愿将其压缩为可以用拇指选择的符号。`,
        `引人注目：他们能同时向数百万人表达${primaryMeaning}，却感到无人真正理解自己。`,
        `他们最深刻的情感生活——其意识体验的核心部分——被企业设计的标准化图标所中介。`,
      ],
    },
  }

  const layer = templates[urban_layer] || templates['emotion']

  const seed = parseInt(entry.hexcode.replace(/\s/g, '').slice(0, 4), 16) || 0

  function pick(arr: string[], offset: number): string {
    return arr[(seed + offset) % arr.length]
  }

  const dayPhaseContext: Record<string, string> = {
    morning: '该模式最常见于早期晨间时段（约06:00-09:00），与个体的日间激活序列高度耦合。',
    morning_peak: '该模式在晨间位移窗口达到表达峰值，大致对应当地时间07:00-09:00，与大规模通勤潮高度同步。',
    midday: '该模式在日间中期达到活动高峰，与生产力期望的最大值期相吻合。',
    evening: '该模式集中于劳动后黄昏时段（约18:00-22:00），此时受试者从生产模式向非生产模式转换。',
    late_night: '该模式在深夜时段（22:00-03:00）最为显著，此时社会监控系统处于离线状态，个体的抑制控制降低。',
    all_day: '该模式未显示出显著的时间性变化——一种在该物种行为库中持续运行的背景进程。',
  }

  const designation = pick(layer.designation, 0)
  const funcText = pick(layer.function, 0)
  const culturalText = pick(layer.culturalContext, 0) + '。' + (dayPhaseContext[day_phase] || '')
  const psychText = pick(layer.psychInterpretation, 0)
  const observation = pick(layer.observation, 0)

  return {
    designation,
    function: funcText,
    culturalContext: culturalText,
    psychologicalInterpretation: psychText,
    observation,
  }
}

function Page05_Misread() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const allSymbols = useMemo(() => behaviorDB as SymbolEntry[], [])
  const selected = allSymbols[selectedIndex]

  const dictEntry = useMemo(() => {
    if (!selected) return null
    return generateDictionaryEntry(selected)
  }, [selected])

  const handleSelect = (index: number) => {
    setSelectedIndex(index)
  }

  const getLayerColor = (layer: string): string => {
    const colors: Record<string, string> = {
      transport: '#5a9fb8',
      labor: '#b8865a',
      consumption: '#8ab85a',
      social: '#b85a9f',
      loneliness: '#5a6fb8',
      emotion: '#b85a5a',
    }
    return colors[layer] || '#4a8fa8'
  }

  const layerLabel: Record<string, string> = {
    transport: '交通',
    labor: '劳动',
    consumption: '消费',
    social: '社交',
    loneliness: '孤独',
    emotion: '情绪',
  }

  const phaseLabel: Record<string, string> = {
    morning: '清晨',
    morning_peak: '早高峰',
    midday: '日间',
    evening: '傍晚',
    late_night: '深夜',
    all_day: '全时段',
  }

  return (
    <div className="page" style={{
      justifyContent: 'flex-start',
      paddingTop: '60px',
      paddingBottom: '40px',
      overflow: 'hidden',
    }}>
      <VideoBackground src="/bg-street.mp4" brightness={0.3} overlayOpacity={0.75} />

      {/* Header */}
      <div style={{
        fontSize: '12px', letterSpacing: '6px', color: '#4a8fa8', opacity: 0.45,
        marginBottom: '32px', zIndex: 2, position: 'relative',
        textAlign: 'center',
      }}>
        后人类符号辞典 · ANTHROPOCORE v.3026
      </div>

      {/* Three-column layout */}
      <div style={{
        display: 'flex',
        flex: 1,
        width: '100%',
        maxWidth: '1400px',
        padding: '0 30px',
        gap: '0',
        zIndex: 2,
        position: 'relative',
        height: 'calc(100vh - 220px)',
        minHeight: '500px',
      }}>
        {/* LEFT: Symbol List */}
        <div style={{
          flex: '0 0 220px',
          display: 'flex',
          flexDirection: 'column',
          borderRight: '1px solid rgba(74, 143, 168, 0.12)',
          overflow: 'hidden',
        }}>
          <div style={{
            fontSize: '8px', letterSpacing: '3px', color: '#4a8fa8', opacity: 0.3,
            padding: '0 14px 12px', marginBottom: '4px',
            borderBottom: '1px solid rgba(74, 143, 168, 0.08)',
          }}>
            符号索引 · {allSymbols.length} 条记录
          </div>

          <div ref={listRef} style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', paddingRight: '4px' }}>
            {allSymbols.map((entry, i) => {
              const isSelected = i === selectedIndex
              const isHovered = i === hoveredIndex
              const layerColor = getLayerColor(entry.urban_layer)

              return (
                <div
                  key={`${entry.emoji}-${i}`}
                  onClick={() => handleSelect(i)}
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '7px 14px', cursor: 'pointer',
                    background: isSelected
                      ? 'rgba(74, 143, 168, 0.08)'
                      : isHovered ? 'rgba(74, 143, 168, 0.03)' : 'transparent',
                    borderLeft: isSelected ? `2px solid ${layerColor}` : '2px solid transparent',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span style={{
                    fontSize: '18px', flexShrink: 0,
                    filter: isSelected ? 'none' : 'grayscale(40%)',
                    opacity: isSelected ? 0.95 : 0.5,
                    transition: 'all 0.3s ease',
                  }}>
                    {entry.emoji}
                  </span>
                  <span style={{
                    fontSize: '10px', letterSpacing: '1px',
                    color: isSelected ? '#c8d6e5' : 'rgba(200, 214, 229, 0.4)',
                    fontFamily: 'var(--font-mono)',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {entry.meaning[0]}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* CENTER: 3D Emoji Display */}
        <div style={{
          flex: '0 0 260px', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: '20px',
          borderRight: '1px solid rgba(74, 143, 168, 0.12)',
          position: 'relative',
        }}>
          <div style={{ perspective: '600px', width: '160px', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div
              key={selected?.emoji}
              style={{
                fontSize: '100px', lineHeight: 1,
                filter: 'drop-shadow(0 0 30px rgba(74, 143, 168, 0.25))',
                animation: 'rotate3dSlow 14s linear infinite',
                transformStyle: 'preserve-3d',
                opacity: 0.9, cursor: 'default',
              }}
            >
              {selected?.emoji}
            </div>
          </div>

          <div style={{ textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
            <div style={{ fontSize: '10px', letterSpacing: '2px', color: '#4a8fa8', opacity: 0.4, marginBottom: '4px' }}>
              U+{selected?.hexcode.split(' ')[0] || '----'}
            </div>
            <div style={{ fontSize: '8px', letterSpacing: '1px', color: '#4a8fa8', opacity: 0.18 }}>
              条目 #{String(selectedIndex + 1).padStart(4, '0')}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '14px', marginTop: '8px' }}>
            <button
              onClick={() => setSelectedIndex(Math.max(0, selectedIndex - 1))}
              disabled={selectedIndex === 0}
              style={{
                background: 'transparent',
                border: '1px solid rgba(74, 143, 168, 0.18)',
                color: selectedIndex === 0 ? 'rgba(74, 143, 168, 0.12)' : '#4a8fa8',
                padding: '6px 14px', fontSize: '10px', letterSpacing: '2px',
                cursor: selectedIndex === 0 ? 'default' : 'pointer',
                fontFamily: 'inherit', transition: 'all 0.3s ease',
              }}
            >
              前一项
            </button>
            <button
              onClick={() => setSelectedIndex(Math.min(allSymbols.length - 1, selectedIndex + 1))}
              disabled={selectedIndex === allSymbols.length - 1}
              style={{
                background: 'transparent',
                border: '1px solid rgba(74, 143, 168, 0.18)',
                color: selectedIndex === allSymbols.length - 1 ? 'rgba(74, 143, 168, 0.12)' : '#4a8fa8',
                padding: '6px 14px', fontSize: '10px', letterSpacing: '2px',
                cursor: selectedIndex === allSymbols.length - 1 ? 'default' : 'pointer',
                fontFamily: 'inherit', transition: 'all 0.3s ease',
              }}
            >
              后一项
            </button>
          </div>
        </div>

        {/* RIGHT: Dictionary Entry */}
        <div style={{ flex: 1, padding: '0 32px', overflowY: 'auto', overflowX: 'hidden' }}>
          {dictEntry ? (
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: '11px', lineHeight: '2.1',
              letterSpacing: '0.5px', color: '#c8d6e5',
              animation: 'fadeEntryIn 0.6s ease',
            }}>
              <FieldBlock label="命名" content={dictEntry.designation} color="#8ab8d4" />
              <FieldBlock label="功能分析" content={dictEntry.function} color="#8ab8d4" />
              <FieldBlock label="文化语境" content={dictEntry.culturalContext} color="#8ab8d4" />
              <FieldBlock label="精神考古学解读" content={dictEntry.psychologicalInterpretation} color="#8ab8d4" />

              {/* Observation */}
              <div style={{
                marginTop: '28px', padding: '16px 20px',
                borderLeft: '1px solid rgba(180, 120, 100, 0.4)',
                background: 'rgba(180, 120, 100, 0.04)',
              }}>
                <div style={{
                  fontSize: '8px', letterSpacing: '3px', color: '#b87864',
                  opacity: 0.5, marginBottom: '10px',
                }}>
                  ▸ 考古学观察
                </div>
                <div style={{
                  fontSize: '12px', lineHeight: '1.9', color: '#c8a090',
                  fontStyle: 'italic', letterSpacing: '0.5px',
                }}>
                  「{dictEntry.observation}」
                </div>
              </div>

              {/* Meta tags */}
              <div style={{ marginTop: '28px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {selected && (
                  <>
                    <Tag label={`层级: ${layerLabel[selected.urban_layer] || selected.urban_layer}`} />
                    <Tag label={`时段: ${phaseLabel[selected.day_phase] || selected.day_phase}`} />
                    {selected.emotion.slice(0, 2).map(e => (
                      <Tag key={e} label={`情感: ${e}`} />
                    ))}
                  </>
                )}
              </div>
            </div>
          ) : (
            <div style={{
              color: 'rgba(74, 143, 168, 0.25)', fontFamily: 'var(--font-mono)',
              fontSize: '11px', letterSpacing: '2px',
            }}>
              请从左侧索引中选择一个符号...
            </div>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{
        position: 'absolute', bottom: '50px', fontSize: '8px',
        letterSpacing: '3px', color: '#4a8fa8', opacity: 0.15, zIndex: 2,
      }}>
        后人类符号辞典 · 人类世 v.3026
      </div>

      <style>{`
        @keyframes rotate3dSlow {
          from { transform: perspective(600px) rotateY(0deg); }
          to { transform: perspective(600px) rotateY(360deg); }
        }
        @keyframes fadeEntryIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}

function FieldBlock({ label, content, color }: { label: string; content: string; color: string }) {
  return (
    <div style={{ marginBottom: '22px' }}>
      <div style={{
        fontSize: '8px', letterSpacing: '3px', color, opacity: 0.45,
        marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px',
      }}>
        <span style={{ display: 'inline-block', width: '20px', height: '1px', background: color, opacity: 0.18 }} />
        {label}
      </div>
      <div style={{ paddingLeft: '28px', color: 'rgba(200, 214, 229, 0.72)' }}>
        {content}
      </div>
    </div>
  )
}

function Tag({ label }: { label: string }) {
  return (
    <span style={{
      fontSize: '7px', letterSpacing: '1.5px', padding: '4px 10px',
      border: '1px solid rgba(74, 143, 168, 0.12)',
      color: 'rgba(74, 143, 168, 0.38)',
      fontFamily: 'var(--font-mono)',
    }}>
      {label}
    </span>
  )
}

export default Page05_Misread
