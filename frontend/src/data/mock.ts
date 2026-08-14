import type { Category, Question, Conversation, SubjectKey } from '@/types'

export const SUBJECT_META: Record<
  SubjectKey,
  { label: string; tag: string }
> = {
  chinese: { label: '语文', tag: 'red' },
  math: { label: '数学', tag: 'blue' },
  english: { label: '英语', tag: 'green' },
  physics: { label: '物理', tag: 'orange' },
  chemistry: { label: '化学', tag: 'purple' },
  biology: { label: '生物', tag: 'pink' },
  geography: { label: '地理', tag: 'cyan' },
  history: { label: '历史', tag: 'amber' },
  politics: { label: '政治', tag: 'indigo' }
}

export const categories: Category[] = [
  { id: 'all', name: '全部错题', subject: 'all', count: 32 },
  { id: 'math', name: '数学错题本', subject: 'math', count: 12 },
  { id: 'english', name: '英语错题本', subject: 'english', count: 6 },
  { id: 'physics', name: '物理错题本', subject: 'physics', count: 8 },
  { id: 'chemistry', name: '化学错题本', subject: 'chemistry', count: 4 },
  { id: 'biology', name: '生物错题本', subject: 'biology', count: 2 }
]

export const questions: Question[] = [
  // ===== 数学（8）=====
  {
    id: 'q1',
    content: '已知函数 f(x)=2sin(2x+π/3)，求该函数的最小正周期及在区间 [0, π/2] 上的单调递增区间。',
    subject: 'math',
    knowledgePoint: '三角函数',
    source: '2024 高考真题',
    aiAnalysis: '最小正周期 T=π；令 2x+π/3∈[-π/2+2kπ, π/2+2kπ] 解得单调递增区间，再与定义域取交集。易错点：相位平移方向记反。',
    reviewCount: 3,
    createdAt: '2026-08-10'
  },
  {
    id: 'q7',
    content: '二次函数 f(x)=x²-4x+3 在区间 [0,3] 上的最大值与最小值分别是多少？',
    subject: 'math',
    knowledgePoint: '二次函数最值',
    source: '课堂练习',
    aiAnalysis: '对称轴 x=2 在区间内，f(2)=-1 为最小值；比较端点 f(0)=3、f(3)=0，最大值为 3。易错点：只算顶点忽略端点比较。',
    reviewCount: 2,
    createdAt: '2026-08-11'
  },
  {
    id: 'q8',
    content: '在正方体 ABCD-A₁B₁C₁D₁ 中，异面直线 AB 与 B₁C₁ 所成角为多少度？',
    subject: 'math',
    knowledgePoint: '立体几何',
    source: '章节测验',
    aiAnalysis: '平移 B₁C₁ 至 BC，则 AB⊥BC，所成角为 90°。易错点：找不到等价平行线导致无法判定。',
    reviewCount: 1,
    createdAt: '2026-08-12'
  },
  {
    id: 'q9',
    content: '等差数列 {aₙ} 中，a₃=7，a₇=15，求其通项公式。',
    subject: 'math',
    knowledgePoint: '数列',
    source: '月考',
    aiAnalysis: '公差 d=(a₇-a₃)/(7-3)=2，首项 a₁=a₃-2d=3，故 aₙ=2n+1。易错点：公差计算时下标差算错。',
    reviewCount: 4,
    createdAt: '2026-08-08'
  },
  {
    id: 'q10',
    content: '圆 x²+y²=4 与直线 y=x+b 相切，求 b 的值。',
    subject: 'math',
    knowledgePoint: '直线与圆',
    source: '课后习题',
    aiAnalysis: '圆心到直线距离 d=|b|/√2=半径 2，解得 b=±2√2。易错点：距离公式忘记除以系数平方和开根。',
    reviewCount: 0,
    createdAt: '2026-08-13'
  },
  {
    id: 'q11',
    content: '从 1,2,3,4,5 中任取两个不同的数，其和为偶数的概率是多少？',
    subject: 'math',
    knowledgePoint: '概率',
    source: '模拟卷',
    aiAnalysis: '总组合 C(5,2)=10；和为偶数需同奇同偶，C(3,2)+C(2,2)=3+1=4，概率 4/10=2/5。易错点：忽略"不同"导致重复计数。',
    reviewCount: 2,
    createdAt: '2026-08-09'
  },
  {
    id: 'q12',
    content: '曲线 y=x³ 在点 (1,1) 处的切线方程。',
    subject: 'math',
    knowledgePoint: '导数',
    source: '课堂练习',
    aiAnalysis: "y'=3x²，斜率 k=3，切线 y-1=3(x-1)，即 y=3x-2。易错点：用割线斜率而非导数。",
    reviewCount: 3,
    createdAt: '2026-08-07'
  },
  {
    id: 'q13',
    content: '解不等式 x²-3x+2≤0。',
    subject: 'math',
    knowledgePoint: '一元二次不等式',
    source: '课前小测',
    aiAnalysis: '因式分解 (x-1)(x-2)≤0，解集 [1,2]。易错点：抛物线开口向上时取中间，符号方向写反。',
    reviewCount: 1,
    createdAt: '2026-08-12'
  },

  // ===== 英语（6）=====
  {
    id: 'q2',
    content: 'The committee ___ (consist) of ten members was set up to deal with the issue.',
    subject: 'english',
    knowledgePoint: '非谓语动词',
    source: '模拟卷',
    aiAnalysis: 'consist of 为不及物动词短语，无被动，作定语用现在分词 consisting。易错点：误写成 consisted。',
    reviewCount: 1,
    createdAt: '2026-08-11'
  },
  {
    id: 'q14',
    content: 'This is the best film ___ I have ever seen.',
    subject: 'english',
    knowledgePoint: '定语从句',
    source: '课后习题',
    aiAnalysis: '先行词被最高级 best 修饰，关系词只能用 that（可省略）。易错点：误用 which。',
    reviewCount: 2,
    createdAt: '2026-08-10'
  },
  {
    id: 'q15',
    content: 'By the time he arrived, the train ___ (leave).',
    subject: 'english',
    knowledgePoint: '时态',
    source: '章节测验',
    aiAnalysis: 'by the time + 过去时间，主句用过去完成时 had left。易错点：误用一般过去时。',
    reviewCount: 0,
    createdAt: '2026-08-13'
  },
  {
    id: 'q16',
    content: 'If I ___ (be) you, I would study harder.',
    subject: 'english',
    knowledgePoint: '虚拟语气',
    source: '课堂练习',
    aiAnalysis: '与现在事实相反的虚拟语气，be 动词一律用 were。易错点：误用 was。',
    reviewCount: 3,
    createdAt: '2026-08-06'
  },
  {
    id: 'q17',
    content: 'The news that he won the prize ___ (be) true.',
    subject: 'english',
    knowledgePoint: '主谓一致',
    source: '月考',
    aiAnalysis: '主语 news 为不可数名词，谓语用单数 is。that 从句是同位语。易错点：误以为从句是主语。',
    reviewCount: 1,
    createdAt: '2026-08-09'
  },
  {
    id: 'q18',
    content: 'She is ___ honest girl that everyone trusts her.',
    subject: 'english',
    knowledgePoint: '冠词',
    source: '课前小测',
    aiAnalysis: 'honest 以元音音素开头，用 an。易错点：只看字母 h 而误用 a。',
    reviewCount: 2,
    createdAt: '2026-08-08'
  },

  // ===== 物理（7）=====
  {
    id: 'q3',
    content: '一质量为 m 的物体沿粗糙斜面匀速下滑，斜面对物体的摩擦力大小为（斜面倾角 θ）。',
    subject: 'physics',
    knowledgePoint: '受力分析',
    source: '课堂练习',
    aiAnalysis: '匀速下滑说明合力为零，沿斜面方向 f=mgsinθ。易错点：误用 f=μmgcosθ 而忽略平衡条件。',
    reviewCount: 5,
    createdAt: '2026-08-08'
  },
  {
    id: 'q19',
    content: '质量为 2kg 的物体受水平力 10N 作用，在粗糙水平面上以 2m/s² 加速，求摩擦力大小。',
    subject: 'physics',
    knowledgePoint: '牛顿第二定律',
    source: '课后习题',
    aiAnalysis: 'F-f=ma，10-f=2×2，得 f=6N。易错点：忘记摩擦力方向与运动方向相反。',
    reviewCount: 2,
    createdAt: '2026-08-11'
  },
  {
    id: 'q20',
    content: '小球以初速度 20m/s 水平抛出，经 2s 落地，求水平位移（g=10m/s²）。',
    subject: 'physics',
    knowledgePoint: '平抛运动',
    source: '章节测验',
    aiAnalysis: '水平位移 x=v₀t=20×2=40m。易错点：把竖直位移误当水平位移。',
    reviewCount: 1,
    createdAt: '2026-08-12'
  },
  {
    id: 'q21',
    content: '汽车以速度 v 过半径为 R 的拱桥顶端，求此时汽车对桥面的压力。',
    subject: 'physics',
    knowledgePoint: '圆周运动',
    source: '月考',
    aiAnalysis: '向心力 mg-N=mv²/R，故 N=mg-mv²/R。易错点：压力方向与受力分析对象搞混。',
    reviewCount: 0,
    createdAt: '2026-08-13'
  },
  {
    id: 'q22',
    content: '点电荷 Q 产生的电场中，距其 r 处的场强表达式为？',
    subject: 'physics',
    knowledgePoint: '电场',
    source: '课堂练习',
    aiAnalysis: 'E=kQ/r²。易错点：忘记距离要平方。',
    reviewCount: 3,
    createdAt: '2026-08-07'
  },
  {
    id: 'q23',
    content: '电阻 R=10Ω 两端电压 5V，通过它的电流是多少？',
    subject: 'physics',
    knowledgePoint: '欧姆定律',
    source: '课前小测',
    aiAnalysis: 'I=U/R=5/10=0.5A。易错点：单位换算或公式颠倒。',
    reviewCount: 2,
    createdAt: '2026-08-10'
  },
  {
    id: 'q24',
    content: '光滑水平面上，两球发生完全非弹性碰撞后粘在一起，碰撞前后守恒的物理量是？',
    subject: 'physics',
    knowledgePoint: '动量守恒',
    source: '模拟卷',
    aiAnalysis: '水平方向动量守恒；完全非弹性碰撞机械能损失最大。易错点：误以为机械能也守恒。',
    reviewCount: 1,
    createdAt: '2026-08-09'
  },

  // ===== 化学（6）=====
  {
    id: 'q4',
    content: '向 FeCl₃ 溶液中滴加 KSCN 溶液，观察到的现象及反应的离子方程式。',
    subject: 'chemistry',
    knowledgePoint: '铁离子检验',
    source: '课后习题',
    aiAnalysis: '溶液变红色，Fe³⁺ + 3SCN⁻ ⇌ Fe(SCN)₃。易错点：忽略可逆反应，配平系数写错。',
    reviewCount: 2,
    createdAt: '2026-08-12'
  },
  {
    id: 'q25',
    content: '配平反应：KMnO₄ + HCl → KCl + MnCl₂ + Cl₂↑ + H₂O',
    subject: 'chemistry',
    knowledgePoint: '氧化还原配平',
    source: '章节测验',
    aiAnalysis: 'Mn 降 5、Cl 升 1，最小公倍数 5；配平得 2KMnO₄+16HCl→2KCl+2MnCl₂+5Cl₂+8H₂O。易错点：漏掉只起酸性的 HCl。',
    reviewCount: 4,
    createdAt: '2026-08-08'
  },
  {
    id: 'q26',
    content: '下列能大量共存的离子组是（ ）',
    subject: 'chemistry',
    knowledgePoint: '离子共存',
    source: '月考',
    aiAnalysis: '判断是否生成沉淀、气体、弱电解质或发生氧化还原。易错点：忽略隐含的酸碱环境。',
    reviewCount: 1,
    createdAt: '2026-08-11'
  },
  {
    id: 'q27',
    content: '可逆反应达到化学平衡状态的根本标志是？',
    subject: 'chemistry',
    knowledgePoint: '化学平衡',
    source: '课堂练习',
    aiAnalysis: '正逆反应速率相等（v正=v逆≠0）。易错点：误以为各组分浓度相等。',
    reviewCount: 2,
    createdAt: '2026-08-10'
  },
  {
    id: 'q28',
    content: '标准状况下，22.4L CO₂ 的物质的量是多少？',
    subject: 'chemistry',
    knowledgePoint: '物质的量',
    source: '课前小测',
    aiAnalysis: '标况下气体摩尔体积 22.4L/mol，故 n=22.4/22.4=1mol。易错点：非标况也套用 22.4。',
    reviewCount: 0,
    createdAt: '2026-08-13'
  },
  {
    id: 'q29',
    content: '乙醇（C₂H₅OH）与乙酸（CH₃COOH）发生酯化反应的产物是？',
    subject: 'chemistry',
    knowledgePoint: '有机化学',
    source: '课后习题',
    aiAnalysis: '生成乙酸乙酯 CH₃COOC₂H₅ 和水。易错点：酯基结构 -COO- 写反。',
    reviewCount: 3,
    createdAt: '2026-08-07'
  },

  // ===== 语文（6）=====
  {
    id: 'q30',
    content: '下列句子中，没有语病的一项是（ ）',
    subject: 'chinese',
    knowledgePoint: '病句辨析',
    source: '月考',
    aiAnalysis: '抓主干（主谓宾）判断搭配，再查语序、成分残缺、句式杂糅。易错点：被长定语干扰看不到主干。',
    reviewCount: 2,
    createdAt: '2026-08-11'
  },
  {
    id: 'q31',
    content: '下列各句中加点成语使用恰当的一项是（ ）',
    subject: 'chinese',
    knowledgePoint: '成语运用',
    source: '章节测验',
    aiAnalysis: '辨析成语的褒贬、对象、语境（如"不胫而走"用于消息，不用于人）。易错点：望文生义。',
    reviewCount: 1,
    createdAt: '2026-08-12'
  },
  {
    id: 'q32',
    content: '默写：落霞与孤鹜齐飞，__________。',
    subject: 'chinese',
    knowledgePoint: '名句默写',
    source: '课堂练习',
    aiAnalysis: '"秋水共长天一色"（王勃《滕王阁序》）。易错点："鹜"误写为"骛"、漏写"长"字。',
    reviewCount: 3,
    createdAt: '2026-08-09'
  },
  {
    id: 'q33',
    content: '文言文阅读中"之"字用作宾语前置标志的例句是？',
    subject: 'chinese',
    knowledgePoint: '文言文虚词',
    source: '课后习题',
    aiAnalysis: '如"何陋之有"，"之"为宾语前置标志，无实义。易错点：误译为"的"。',
    reviewCount: 0,
    createdAt: '2026-08-13'
  },
  {
    id: 'q34',
    content: '诗歌鉴赏中"借景抒情"与"托物言志"的主要区别是？',
    subject: 'chinese',
    knowledgePoint: '古诗鉴赏',
    source: '模拟卷',
    aiAnalysis: '借景抒情侧重情感（景为媒介）；托物言志侧重志向（物为象征）。易错点：两者混用。',
    reviewCount: 2,
    createdAt: '2026-08-08'
  },
  {
    id: 'q35',
    content: '论述类文本阅读中，常见论证方法有哪几种？',
    subject: 'chinese',
    knowledgePoint: '现代文阅读',
    source: '课前小测',
    aiAnalysis: '举例论证、道理论证、对比论证、比喻论证等。易错点：把"举例"和"引用"混为一谈。',
    reviewCount: 1,
    createdAt: '2026-08-10'
  },

  // ===== 生物（5）=====
  {
    id: 'q5',
    content: '下列关于人体细胞呼吸的叙述，正确的是（ ）',
    subject: 'biology',
    knowledgePoint: '细胞呼吸',
    source: '月考',
    aiAnalysis: '有氧呼吸三个阶段均需要酶催化；无氧呼吸第二阶段不产生 ATP。易错点：误以为无氧呼吸全程都产生大量能量。',
    reviewCount: 4,
    createdAt: '2026-08-09'
  },
  {
    id: 'q36',
    content: '光合作用中，光反应阶段的主要产物是？',
    subject: 'biology',
    knowledgePoint: '光合作用',
    source: '章节测验',
    aiAnalysis: '光反应产生 O₂、[H]（NADPH）和 ATP。易错点：把暗反应产物（有机物）误答为光反应产物。',
    reviewCount: 2,
    createdAt: '2026-08-11'
  },
  {
    id: 'q37',
    content: '孟德尔分离定律的实质是？',
    subject: 'biology',
    knowledgePoint: '遗传规律',
    source: '课堂练习',
    aiAnalysis: '减数分裂时，等位基因随同源染色体的分开而分离。易错点：混淆"基因分离"与"性状分离"。',
    reviewCount: 1,
    createdAt: '2026-08-12'
  },
  {
    id: 'q38',
    content: '生态系统中，生产者、消费者、分解者分别指什么？',
    subject: 'biology',
    knowledgePoint: '生态系统',
    source: '课后习题',
    aiAnalysis: '生产者=自养（植物）；消费者=异养动物；分解者=腐生细菌真菌。易错点：把蚯蚓误当消费者。',
    reviewCount: 0,
    createdAt: '2026-08-13'
  },
  {
    id: 'q39',
    content: '人体特异性免疫中，产生抗体的是哪种细胞？',
    subject: 'biology',
    knowledgePoint: '免疫调节',
    source: '月考',
    aiAnalysis: '浆细胞（效应 B 细胞）。易错点：误答 T 细胞或吞噬细胞。',
    reviewCount: 3,
    createdAt: '2026-08-07'
  },

  // ===== 地理（4）=====
  {
    id: 'q6',
    content: '我国四大地理区域中，青藏地区最突出的自然特征是（ ）',
    subject: 'geography',
    knowledgePoint: '四大地理区域',
    source: '章节测验',
    aiAnalysis: '高寒。青藏地区平均海拔 4000 米以上，气候以高寒为主。易错点：混淆「干旱」是西北地区特征。',
    reviewCount: 0,
    createdAt: '2026-08-13'
  },
  {
    id: 'q40',
    content: '地中海气候的分布规律与气候特征是？',
    subject: 'geography',
    knowledgePoint: '气候类型',
    source: '课堂练习',
    aiAnalysis: '南北纬 30°~40° 大陆西岸；夏季炎热干燥、冬季温和多雨。易错点：雨热搭配记反。',
    reviewCount: 2,
    createdAt: '2026-08-11'
  },
  {
    id: 'q41',
    content: '世界著名渔场秘鲁渔场形成的主要原因是？',
    subject: 'geography',
    knowledgePoint: '洋流',
    source: '课后习题',
    aiAnalysis: '沿岸上升补偿流（秘鲁寒流）带来丰富营养盐。易错点：误答为寒暖流交汇。',
    reviewCount: 1,
    createdAt: '2026-08-12'
  },
  {
    id: 'q42',
    content: '我国人口分布的基本特点是？',
    subject: 'geography',
    knowledgePoint: '人口分布',
    source: '课前小测',
    aiAnalysis: '以黑河—腾冲一线为界，东南多、西北少。易错点：只答"东多西少"未提界线。',
    reviewCount: 0,
    createdAt: '2026-08-13'
  },

  // ===== 历史（5）=====
  {
    id: 'q43',
    content: '秦朝为巩固统一，在地方实行了什么制度？',
    subject: 'history',
    knowledgePoint: '秦朝统一',
    source: '章节测验',
    aiAnalysis: '郡县制，取代分封制。易错点：误答分封制或三公九卿制。',
    reviewCount: 1,
    createdAt: '2026-08-11'
  },
  {
    id: 'q44',
    content: '隋唐时期选拔官员的主要制度是？',
    subject: 'history',
    knowledgePoint: '科举制',
    source: '课堂练习',
    aiAnalysis: '科举制，以考试选拔官员。易错点：误答九品中正制（魏晋）。',
    reviewCount: 2,
    createdAt: '2026-08-10'
  },
  {
    id: 'q45',
    content: '鸦片战争后签订的第一个不平等条约是？',
    subject: 'history',
    knowledgePoint: '近代史',
    source: '月考',
    aiAnalysis: '《南京条约》（1842 年），割让香港岛。易错点：混淆《北京条约》《马关条约》。',
    reviewCount: 3,
    createdAt: '2026-08-08'
  },
  {
    id: 'q46',
    content: '辛亥革命的历史意义是？',
    subject: 'history',
    knowledgePoint: '辛亥革命',
    source: '课后习题',
    aiAnalysis: '推翻清朝统治，结束两千多年君主专制制度。易错点：只写"结束封建制度"（表述不准确）。',
    reviewCount: 1,
    createdAt: '2026-08-09'
  },
  {
    id: 'q47',
    content: '第一次工业革命的核心发明是？',
    subject: 'history',
    knowledgePoint: '工业革命',
    source: '课前小测',
    aiAnalysis: '瓦特改良蒸汽机，推动机器生产。易错点：误答珍妮机（纺纱机，是开端而非核心动力）。',
    reviewCount: 0,
    createdAt: '2026-08-13'
  },

  // ===== 政治（4）=====
  {
    id: 'q48',
    content: '商品的价值量由什么决定？',
    subject: 'politics',
    knowledgePoint: '经济生活',
    source: '章节测验',
    aiAnalysis: '由生产该商品的社会必要劳动时间决定。易错点：误答个别劳动时间或使用价值。',
    reviewCount: 1,
    createdAt: '2026-08-11'
  },
  {
    id: 'q49',
    content: '唯物辩证法的实质与核心是？',
    subject: 'politics',
    knowledgePoint: '哲学',
    source: '课堂练习',
    aiAnalysis: '对立统一规律（矛盾规律）。易错点：误答量变质变或否定之否定规律。',
    reviewCount: 2,
    createdAt: '2026-08-10'
  },
  {
    id: 'q50',
    content: '我国全面推进依法治国的总目标是？',
    subject: 'politics',
    knowledgePoint: '依法治国',
    source: '月考',
    aiAnalysis: '建设中国特色社会主义法治体系、建设社会主义法治国家。易错点：漏掉前半句或表述不完整。',
    reviewCount: 0,
    createdAt: '2026-08-13'
  },
  {
    id: 'q51',
    content: '经济全球化的主要表现有哪些？',
    subject: 'politics',
    knowledgePoint: '经济全球化',
    source: '课后习题',
    aiAnalysis: '生产全球化、贸易全球化、资本全球化。易错点：遗漏其一。',
    reviewCount: 1,
    createdAt: '2026-08-12'
  }
]

export const conversations: Conversation[] = [
  {
    id: 'c1',
    title: '三角函数求最值',
    preview: '帮我讲讲辅助角公式怎么用',
    updatedAt: '今天 09:12',
    messages: [
      { id: 'm1', role: 'user', content: '辅助角公式怎么用？', time: '09:10' },
      {
        id: 'm2',
        role: 'assistant',
        content:
          '辅助角公式 asin x + bcos x = √(a²+b²)·sin(x+φ)，其中 tanφ = b/a。关键是把系数组合成单一正弦函数，φ 的象限由 (a, b) 决定。',
        time: '09:11'
      },
      {
        id: 'm3',
        role: 'user',
        content: '那求 f(x)=sinx+√3cosx 的最大值？',
        time: '09:12'
      },
      {
        id: 'm4',
        role: 'assistant',
        content:
          'f(x)=2sin(x+π/3)，所以最大值是 2。注意 φ=π/3 是因为 a=1, b=√3 都在第一象限。',
        time: '09:12'
      }
    ]
  },
  {
    id: 'c2',
    title: '英语定语从句',
    preview: 'that 和 which 怎么区分',
    updatedAt: '昨天 20:44',
    messages: [
      {
        id: 'm5',
        role: 'user',
        content: '定语从句里 that 和 which 什么时候必须用 that？',
        time: '20:40'
      },
      {
        id: 'm6',
        role: 'assistant',
        content:
          '先行词被最高级、序数词、the only/the very、不定代词（all, nothing 等）修饰时，只用 that。例如 This is the best film that I have ever seen.',
        time: '20:44'
      }
    ]
  },
  {
    id: 'c3',
    title: '物理受力分析',
    preview: '斜面问题老是错',
    updatedAt: '昨天 15:03',
    messages: []
  },
  {
    id: 'c4',
    title: '化学方程式配平',
    preview: '氧化还原配平技巧',
    updatedAt: '07-28',
    messages: []
  }
]

export const REVIEW_PLAN = {
  total: 12,
  done: 5,
  minute: 8
}
