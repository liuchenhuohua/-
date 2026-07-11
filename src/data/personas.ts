import type { Dimension, Persona } from '../domain/types'

export interface HiddenTrait {
  id: string
  dimension: Dimension
  direction: -1 | 1
  name: string
  description: string
}

export const PERSONAS: Persona[] = [
  { id: 'heart-initiator', name: '心动冲锋手', dimension: 'pace', direction: 1, quote: '喜欢不必排队，真诚可以先到。', description: '你对心动的反应速度很快，愿意主动创造相识和靠近的机会。你的坦率常能给关系带来清晰与动能，也让对方少做猜谜题。但当热情跑在了了解前面，你可能会忽略彼此的节奏差。真正适合你的关系，不会要求你收起勇气，只需在出发时也留意对方是否同行。', strengths: ['坦率清晰', '行动力强', '敢于推进关系'], pitfalls: ['容易跑得过快', '可能过早加满期待'], advice: ['主动后给对方回应空间', '用提问代替预设', '区分心动与真正合适'], shareText: '我在心动人格研究所测出了“心动冲锋手”：喜欢不必排队，真诚可以先到。' },
  { id: 'slow-observer', name: '慢热观察家', dimension: 'pace', direction: -1, quote: '我不是没心动，只是心动需要加载。', description: '你不会轻易把心动当成答案，更愿意通过时间观察对方是否真诚、稳定且适合。这份审慎让你少被一时氛围带走，一旦确认心意，投入往往认真而持久。只是过度等待完美信号，也可能让好感被误读为冷淡。你不必突然变得大胆，只需用一点可被看见的回应，让对方知道门没有关上。', strengths: ['判断稳健', '投入认真', '不被短期氛围带走'], pitfalls: ['信号过于含蓄', '容易错过时机'], advice: ['用小回应表达好感', '为观察设一个期限', '允许关系边走边确认'], shareText: '我在心动人格研究所测出了“慢热观察家”：不是没心动，只是心动需要加载。' },
  { id: 'safe-companion', name: '安心陪伴者', dimension: 'distance', direction: 1, quote: '爱的实感，藏在每一次“我在”里。', description: '你喜欢用稳定的陪伴建立亲密，日常的分享、及时的回应和并肩的时间，都是你确认爱的方式。你擅长让人感到被惦记，也愿意在关系里付出真实的时间与精力。但陪伴不等于随时在线，对方偶尔独处也不意味着疏远。当你能在靠近与留白之间找到弹性，这份温暖会更轻松，也更有力量。', strengths: ['陪伴稳定', '回应及时', '擅长营造归属感'], pitfalls: ['可能忽略个人空间', '容易把少联系解读为变淡'], advice: ['商量双方舒服的频率', '保留各自的生活支点', '需要安心时直接说出来'], shareText: '我在心动人格研究所测出了“安心陪伴者”：爱的实感，藏在每一次“我在”里。' },
  { id: 'free-cruiser', name: '自由巡航者', dimension: 'distance', direction: -1, quote: '靠近是选择，留白也是信任。', description: '你相信好的关系应该让两个人都能自由呼吸，彼此亲密，也各自保有兴趣、朋友和完整的生活。你很少用高频联系证明感情，更看重见面时的专注和需要时的可靠。这份边界感让相处少了束缚，但若不主动解释，也可能被误会成不在意。自由不必以失联为代价，清晰的约定会让你的留白更安全。', strengths: ['边界清晰', '独立自洽', '尊重彼此生活'], pitfalls: ['容易显得回应不足', '可能用独立回避沟通'], advice: ['提前说明自己的充电方式', '用稳定小行动提供安心', '留空间前先确认彼此需求'], shareText: '我在心动人格研究所测出了“自由巡航者”：靠近是选择，留白也是信任。' },
  { id: 'romance-maker', name: '浪漫氛围组', dimension: 'expression', direction: 1, quote: '爱要被感受，也要被看见。', description: '你对情绪和氛围有敏锐的感受力，擅长用语言、仪式与小惊喜让心意有具体形状。和你在一起，平凡日子也容易长出值得记住的片段。你不只是爱浪漫，更在意感受有没有被认真接住。但当期待的剧本过于精彩，现实的朴素回应可能显得不够。试着也读懂行动型的爱，你会收到更多不同形式的温柔。', strengths: ['表达热烈', '共情敏锐', '擅长制造美好回忆'], pitfalls: ['可能期待对方按剧本回应', '易忽略朴素的行动型爱意'], advice: ['惊喜前了解对方偏好', '把期待说清而不是让人猜', '练习识别不同的爱的语言'], shareText: '我在心动人格研究所测出了“浪漫氛围组”：爱要被感受，也要被看见。' },
  { id: 'clear-guardian', name: '清醒守门员', dimension: 'expression', direction: -1, quote: '真心不只要好听，更要经得起日常。', description: '你看待感情时保留着清晰的判断，比起华丽承诺，更信任持续的行动、责任和能落地的未来。你擅长在情绪汹涌时稳住局面，也能看见关系中真正需要解决的问题。只是爱不是一张只看效率的待办清单，有时候对方需要的不是方案，而是先被理解。为理性加一点可见的温度，会让你的可靠更易被接收。', strengths: ['判断清晰', '行动可靠', '擅长解决真实问题'], pitfalls: ['可能过快进入解决模式', '情感表达容易被低估'], advice: ['给方案前先确认感受', '定期把在意说出来', '接受有些需求不必立刻解决'], shareText: '我在心动人格研究所测出了“清醒守门员”：真心不只要好听，更要经得起日常。' },
  { id: 'novelty-player', name: '新鲜感玩家', dimension: 'novelty', direction: 1, quote: '心动是动词，关系也可以不断更新。', description: '你享受关系里的未知与发现，新地方、新话题和突如其来的计划，都能让你的心动保持鲜活。你擅长打破惯性，把普通日子变成可分享的冒险，也愿意与伴侣一起尝试更多可能。但新鲜并不总是等于更好，当关系进入平稳阶段，你可能误把安定当成乏味。如果能在稳定根基上创造变化，你的好奇心会成为长久关系的充电器。', strengths: ['好奇开放', '创意十足', '擅长为关系注入活力'], pitfalls: ['容易把平稳误读为乏味', '可能低估改变的成本'], advice: ['把新体验变成共同计划', '为重要承诺保留稳定锚点', '学会发现熟悉中的新细节'], shareText: '我在心动人格研究所测出了“新鲜感玩家”：心动是动词，关系也可以不断更新。' },
  { id: 'long-termist', name: '长期主义者', dimension: 'novelty', direction: -1, quote: '我想要的浪漫，是今天和很多个明天。', description: '你在关系里看重稳定、承诺和可预期的安心，比起一瞬间的刺激，更愿意和一个人慢慢建造可以长期居住的日常。你擅长坚守共识，在新鲜感退潮后仍愿意认真经营，这是很稀缺的能力。只是过于依赖既定路线，也会让变化显得像威胁。尝试把小冒险当作共同生活的通风口，它不会破坏安稳，反而能让长期选择一次次被更新。', strengths: ['承诺感强', '经营稳定', '愿意为长远共识付出'], pitfalls: ['可能对变化过度警惕', '容易忽略关系的新需求'], advice: ['定期更新双方的未来想象', '为日常加入低风险新体验', '将改变视为共识的升级'], shareText: '我在心动人格研究所测出了“长期主义者”：我想要的浪漫，是今天和很多个明天。' },
]

export const HIDDEN_TRAITS: HiddenTrait[] = [
  { id: 'brave-signal', dimension: 'pace', direction: 1, name: '直球信号', description: '心意一到位，你就愿意给出清晰回声。' },
  { id: 'slow-burn', dimension: 'pace', direction: -1, name: '慢热后劲', description: '你的心动需要时间酿造，确认后却很持久。' },
  { id: 'secretly-clingy', dimension: 'distance', direction: 1, name: '反差黏人', description: '看似独立的你，在安全关系里其实很享受靠近。' },
  { id: 'boundary-pro', dimension: 'distance', direction: -1, name: '边界感满格', description: '你懂得为彼此留白，也把自愿的靠近看得很重。' },
  { id: 'romance-max', dimension: 'expression', direction: 1, name: '高浓度浪漫', description: '你愿意让爱意有声音、有画面，也有被记住的瞬间。' },
  { id: 'soft-action', dimension: 'expression', direction: -1, name: '嘴硬心软', description: '你不一定说漂亮话，却会把在意落在可靠的行动上。' },
  { id: 'surprise-spark', dimension: 'novelty', direction: 1, name: '彩蛋体质', description: '你总能从日常中找到新玩法，为关系保留好奇心。' },
  { id: 'steady-anchor', dimension: 'novelty', direction: -1, name: '安心锚点', description: '你擅长守住关系的基本盘，让未来因为可期待而安心。' },
]
