import {
  Customer,
  DailyRecommendation,
  MarketingMaterial,
  MarketInsight,
  RecommendationCase,
  Product,
  CustomerRecentChange,
  InMeetingSupport,
  AIAssistantSuggestion,
} from '@/types/marketing';

// 模拟客户数据
export const mockCustomers: Customer[] = [
  {
    id: 'C001',
    name: '张建国',
    phone: '138****5678',
    riskLevel: '稳健型',
    totalAssets: 2800000,
    lastContactDate: '2026-04-18',
    lastContactType: '电话',
    investmentExperience: '5年以上',
    preferredProducts: ['大额存单', '定期理财'],
    custLevel: '钻石客户',
    assetAllocation: {
      categories: [
        { name: '固收类', value: 1680000, percentage: 60 },
        { name: '现金管理', value: 560000, percentage: 20 },
        { name: '权益类', value: 420000, percentage: 15 },
        { name: '其他', value: 140000, percentage: 5 },
      ],
      summary: '资产以固收类为主（60%），风险较低，符合稳健型偏好，建议适度配置权益类产品提升收益',
    },
  },
  {
    id: 'C002',
    name: '李婉清',
    phone: '139****1234',
    riskLevel: '平衡型',
    totalAssets: 1560000,
    lastContactDate: '2026-04-15',
    lastContactType: '微信',
    investmentExperience: '3-5年',
    preferredProducts: ['基金定投', '阳光金'],
    custLevel: '金卡客户',
    assetAllocation: {
      categories: [
        { name: '固收类', value: 624000, percentage: 40 },
        { name: '现金管理', value: 312000, percentage: 20 },
        { name: '权益类', value: 468000, percentage: 30 },
        { name: '保险', value: 156000, percentage: 10 },
      ],
      summary: '股债均衡配置，风险收益平衡较好，当前市场建议维持现状，可适当关注基金定投机会',
    },
  },
  {
    id: 'C003',
    name: '王明远',
    phone: '137****9876',
    riskLevel: '进取型',
    totalAssets: 3500000,
    lastContactDate: '2026-04-15',
    lastContactType: '面谈',
    investmentExperience: '5年以上',
    preferredProducts: ['股票型基金', '权益类'],
    custLevel: '钻石客户',
    assetAllocation: {
      categories: [
        { name: '固收类', value: 700000, percentage: 20 },
        { name: '现金管理', value: 350000, percentage: 10 },
        { name: '权益类', value: 2100000, percentage: 60 },
        { name: '私募/另类产品', value: 350000, percentage: 10 },
      ],
      summary: '权益类占比高达60%，进攻型配置风格，近期市场波动建议关注基金净值变化，适时调整',
    },
  },
  {
    id: 'C004',
    name: '陈丽华',
    phone: '136****4567',
    riskLevel: '保守型',
    totalAssets: 800000,
    lastContactDate: '2026-04-19',
    lastContactType: '短信',
    investmentExperience: '1-3年',
    preferredProducts: ['国债', '结构性存款'],
    custLevel: '普通客户',
    assetAllocation: {
      categories: [
        { name: '固收类', value: 560000, percentage: 70 },
        { name: '现金管理', value: 200000, percentage: 25 },
        { name: '权益类', value: 40000, percentage: 5 },
      ],
      summary: '高度保守配置，固收类占比70%，风险极低，符合保守型风险偏好，可关注国债和大额存单机会',
    },
  },
  {
    id: 'C005',
    name: '刘德志',
    phone: '135****7890',
    riskLevel: '稳健型',
    totalAssets: 2000000,
    lastContactDate: '2026-04-21',
    lastContactType: '电话',
    investmentExperience: '3-5年',
    preferredProducts: ['固收+', '养老理财'],
    custLevel: '金卡客户',
    assetAllocation: {
      categories: [
        { name: '固收类', value: 1200000, percentage: 60 },
        { name: '现金管理', value: 400000, percentage: 20 },
        { name: '权益类', value: 300000, percentage: 15 },
        { name: '保险', value: 100000, percentage: 5 },
      ],
      summary: '固收为主、适度权益的稳健配置，建议关注固收+产品提升组合收益，同时保持流动性充足',
    },
  },
];

// 模拟产品数据
export const mockProducts: Product[] = [
  {
    id: 'P001',
    name: '光大阳光金系列',
    type: '固定收益',
    riskLevel: '低',
    expectedReturn: '3.5%-4.2%',
    minInvestment: 10000,
    term: '3个月/6个月/1年',
    keyFeatures: ['收益稳健', '期限灵活', '起购门槛低'],
  },
  {
    id: 'P002',
    name: '光大睿稳健选',
    type: '混合',
    riskLevel: '中低',
    expectedReturn: '4.0%-6.0%',
    minInvestment: 50000,
    term: '1年',
    keyFeatures: ['股债平衡', '专业管理', '费率优惠'],
  },
  {
    id: 'P003',
    name: '光大阳光现金',
    type: '现金管理',
    riskLevel: '低',
    expectedReturn: '2.3%-2.8%',
    minInvestment: 1000,
    term: '灵活申赎',
    keyFeatures: ['随时申赎', '实时到账', '收益稳健'],
  },
  {
    id: 'P004',
    name: '光大智投精选',
    type: '浮动收益',
    riskLevel: '中高',
    expectedReturn: '浮动收益',
    minInvestment: 100000,
    term: '3年',
    keyFeatures: ['专业FOF', '分散风险', '动态调仓'],
  },
  {
    id: 'P005',
    name: '大额存单',
    type: '固定收益',
    riskLevel: '极低',
    expectedReturn: '2.1%-2.35%',
    minInvestment: 20000000,
    term: '1年/2年/3年',
    keyFeatures: ['利率上浮', '可转让', '保本保息'],
  },
];

// 今日精准日程推荐
export const mockDailyRecommendations: DailyRecommendation[] = [
  {
    customer: mockCustomers[0],
    suggestedTheme: '稳健承接',
    suggestedProducts: [mockProducts[0], mockProducts[2]],
    recommendedContactTime: '今天上午 9:00-10:00',
    contactMethod: '电话',
    priorityReason: '100万理财4月25日到期，需提前锁定',
    isRecommendedToday: true,
    reason: '理财即将到期，客户偏好稳健，当前市场适合固收类产品承接',
  },
  {
    customer: mockCustomers[1],
    suggestedTheme: '轻触达 - 关系维护',
    suggestedProducts: [mockProducts[1]],
    recommendedContactTime: '今天下午 14:00-15:00',
    contactMethod: '微信',
    priorityReason: '近期账户沉淀资金明显增加',
    isRecommendedToday: true,
    reason: '客户近期有大额资金到账，适合发送稳健配置说明卡，建立信任后再逐步推荐',
  },
  {
    customer: mockCustomers[2],
    suggestedTheme: '权益类机会提示',
    suggestedProducts: [mockProducts[3]],
    recommendedContactTime: '今天下午 16:00-17:00',
    contactMethod: '面谈',
    priorityReason: '风险承受度高，可适度参与权益',
    isRecommendedToday: true,
    reason: '客户风险偏好进取，近期市场调整后可适度布局权益类产品',
  },
  {
    customer: mockCustomers[3],
    suggestedTheme: '暂不打扰',
    suggestedProducts: [],
    recommendedContactTime: '',
    contactMethod: '微信',
    priorityReason: '保守型客户，上周已联系两次',
    isRecommendedToday: false,
    reason: '本周已联系两次，不宜频繁触达，建议下周再联系',
    notRecommendedReason: '客户属于保守型，频繁联系可能引起反感',
  },
  {
    customer: mockCustomers[4],
    suggestedTheme: '养老规划话题',
    suggestedProducts: [mockProducts[1], mockProducts[0]],
    recommendedContactTime: '明天上午 10:00-11:00',
    contactMethod: '电话',
    priorityReason: '年龄接近退休，养老规划需求凸显',
    isRecommendedToday: false,
    reason: '客户年龄接近退休年龄，可引入养老规划话题，推荐固收+产品',
  },
];

// 客户近期变化
export const getCustomerRecentChanges = (customerId: string): CustomerRecentChange[] => {
  const changesMap: Record<string, CustomerRecentChange[]> = {
    C001: [
      {
        type: '产品到期',
        description: '100万阳光金系列4月25日到期',
        date: '2026-04-25',
        importance: '高',
      },
      {
        type: '余额变化',
        description: '近期活期账户增加50万',
        date: '2026-04-20',
        importance: '高',
      },
      {
        type: '联系记录',
        description: '上周主动咨询过定期存款利率',
        date: '2026-04-18',
        importance: '中',
      },
    ],
    C002: [
      {
        type: '资产变化',
        description: '新增200万资金到账',
        date: '2026-04-20',
        importance: '高',
      },
      {
        type: '浏览行为',
        description: '多次查看基金产品页面',
        date: '2026-04-19',
        importance: '中',
      },
    ],
    C003: [
      {
        type: '联系记录',
        description: '已进行面谈，表示对权益感兴趣',
        date: '2026-04-15',
        importance: '高',
      },
      {
        type: '行为信号',
        description: '近期市场调整，关注抄底机会',
        date: '2026-04-18',
        importance: '中',
      },
    ],
  };
  return changesMap[customerId] || [];
};

// 推荐案件
export const getRecommendationCase = (customerId: string): RecommendationCase | null => {
  const caseMap: Record<string, RecommendationCase> = {
    C001: {
      id: 'RC001',
      customerId: 'C001',
      customerName: '张建国',
      recommendationGoal: '承接',
      recommendedProducts: [mockProducts[0]],
      evidenceChain: [
        {
          type: '产品到期',
          description: '100万阳光金系列4月25日到期',
          impact: '高',
        },
        {
          type: '余额变化',
          description: '活期账户增加50万，有承接意愿',
          impact: '高',
        },
        {
          type: '历史偏好',
          description: '客户长期偏好稳健固收产品',
          impact: '中',
        },
        {
          type: '市场匹配',
          description: '当前利率环境适合配置固收产品',
          impact: '中',
        },
      ],
      notRecommendedItems: ['权益类产品', '高波动策略', '长期锁定产品'],
      persuasionLogic: [
        {
          step: 1,
          content: '先恭喜客户资金到账，确认资金使用计划',
          trigger: '开场建立信任',
        },
        {
          step: 2,
          content: '顺势提到即将到期的产品，自然过渡',
          trigger: '客户确认资金闲置',
        },
        {
          step: 3,
          content: '介绍阳光金系列优势：收益稳健、期限灵活',
          trigger: '客户表现出兴趣',
        },
        {
          step: 4,
          content: '对比定期存款利率，强调优势',
          trigger: '客户询问收益',
        },
      ],
      riskBoundary: [
        '不承诺保本（虽然产品风险较低）',
        '不夸大预期收益',
        '不强推新产品',
      ],
      priority: 1,
      suggestedContactTime: '今天上午 9:00-10:00',
      suggestedContactMethod: '电话',
      reason: '理财即将到期，需提前锁定客户资金',
    },
    C002: {
      id: 'RC002',
      customerId: 'C002',
      customerName: '李婉清',
      recommendationGoal: '试投',
      recommendedProducts: [mockProducts[1], mockProducts[2]],
      productCombinations: [mockProducts[2], mockProducts[1]],
      evidenceChain: [
        {
          type: '资产变化',
          description: '新增200万资金到账',
          impact: '高',
        },
        {
          type: '浏览行为',
          description: '多次查看基金产品页面',
          impact: '中',
        },
        {
          type: '历史偏好',
          description: '有一定投资经验，可接受混合类产品',
          impact: '中',
        },
        {
          type: '风险偏好',
          description: '平衡型客户，可适度参与',
          impact: '中',
        },
      ],
      notRecommendedItems: ['纯权益类产品', '高杠杆产品'],
      persuasionLogic: [
        {
          step: 1,
          content: '关心资金用途，建立信任',
          trigger: '开场',
        },
        {
          step: 2,
          content: '建议先配置部分现金管理产品，保持流动性',
          trigger: '客户有流动性需求',
        },
        {
          step: 3,
          content: '逐步引入固收+概念',
          trigger: '客户接受现金管理',
        },
        {
          step: 4,
          content: '强调专业管理和风险平衡优势',
          trigger: '客户感兴趣',
        },
      ],
      riskBoundary: [
        '不保证收益',
        '不过度承诺',
        '尊重客户意愿',
      ],
      priority: 2,
      suggestedContactTime: '今天下午 14:00-15:00',
      suggestedContactMethod: '微信',
      reason: '新资金到位，有配置需求但需建立信任',
    },
  };
  return caseMap[customerId] || null;
};

// 开场话术
export const getOpeningStatements = (customerId: string): AIAssistantSuggestion[] => {
  return [
    {
      type: '开场话术',
      content: '张先生您好，我是光大银行的客户经理小李。打扰您几分钟，主要是想和您沟通一下您那笔理财产品到期后的安排，不知道您方便吗？',
      style: '服务型',
    },
    {
      type: '开场话术',
      content: '张先生您好，您上次提到想了解一下近期比较稳健的理财产品，正好我这边有几款产品挺适合您的，要不要给您详细介绍一下？',
      style: '专业型',
    },
    {
      type: '开场话术',
      content: '张先生您好！最近股市波动挺大的，您这边还好吧？我看您账户有些新变化，想和您聊聊后续的配置思路，不知道您现在方便吗？',
      style: '关系维护型',
    },
  ];
};

// 异议应对
export const getObjectionResponses = (): { objection: string; response: string }[] => {
  return [
    {
      objection: '这个会不会亏？',
      response: '这款产品属于中低风险配置，固收资产占比超过80%，历史上波动较小。当然，任何投资都有风险，但相比权益类产品，稳健很多。',
    },
    {
      objection: '为什么不是收益更高的那款？',
      response: '高收益产品确实有，但对应风险也更高。根据您之前的投资偏好和对流动性的需求，这款产品其实更适合您当前的情况。',
    },
    {
      objection: '我再看看吧。',
      response: '完全理解，买理财确实需要多比较。不过您的那笔阳光金4月25日就要到期了，如果不提前锁定，这几天资金就只能放活期，收益差别挺大的。',
    },
    {
      objection: '你们银行利息太低了',
      response: '您说得对，我们利率确实不是市场上最高的。但银行理财的优势在于安全性和稳定性，而且我们有一些专属产品，收益比普通定期高不少。',
    },
  ];
};

// 今日市场解读
export const mockMarketInsight: MarketInsight = {
  date: '2026-04-22',
  oneLineSummary: '债券市场延续慢牛格局，权益市场震荡筑底',
  customerImplication: '对于稳健型客户，当前固收产品配置价值较高',
  keyMessage: '光大阳光金系列3个月年化3.8%，额度有限',
  suitableCustomers: ['稳健型', '保守型', '新资金到账客户'],
  notSuitableFor: ['激进型客户（可适度配置权益）'],
};

// 今日物料
export const mockDailyMaterials: MarketingMaterial[] = [
  {
    id: 'M001',
    type: '朋友圈文案',
    content: '【每日市场早知道】昨日A股三大指数震荡收跌，创业板指跌近1%。债市延续向好格局，10年期国债收益率小幅下行。 近期客户咨询较多的问题：固收类产品还能买吗？答案是：不仅能，而且现在是配置的好时机。稳健资金建议关注光大阳光金系列，期限灵活，收益稳健。如需了解详情，欢迎私信~',
    suitableCustomers: ['稳健型', '保守型'],
    tags: ['市场解读', '固收推荐', '互动话术'],
    copyable: true,
    imageUrl: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=600&h=400&fit=crop',
  },
  {
    id: 'M002',
    type: '产品说明卡',
    content: '光大阳光金系列理财产品\n\n预期年化收益：3.5%-4.2%\n起购金额：1万元\n产品期限：3个月/6个月/12个月\n风险等级：低风险\n产品特点：\n• 收益稳健，历史表现优异\n• 期限灵活，满足不同需求\n• 起购门槛低，1万起投\n• 每日可申购，便捷高效',
    suitableCustomers: ['稳健型', '保守型', '新客户'],
    tags: ['产品介绍', '固收类'],
    copyable: true,
    imageUrl: 'https://coze-coding-project.tos.coze.site/coze_storage_7631421859824861226/image/generate_image_83ee2eed-d5c0-4608-8872-c431533ecad2.jpeg?sign=1808445424-825517b090-0-1db110d6fc8746e55fd8d5f3be800fd1b9f1f10245c8fe0b0946ef36083d6893',
  },
  {
    id: 'M003',
    type: '朋友圈文案',
    content: '【市场回调，要不要趁机布局？】近期A股有所调整，不少客户问是不是该"抄底"了。我的看法是：市场波动是常态，但对于有闲置资金且能承受一定波动的投资者来说，分批布局或许是值得考虑的策略。 当然，不是所有资金都适合入市。建议先做好资产配置，保留足够的流动性资金，再考虑权益类投资。如果你对基金定投或组合配置感兴趣，欢迎交流~',
    suitableCustomers: ['平衡型', '进取型'],
    tags: ['市场观点', '权益类', '专业形象'],
    copyable: true,
    imageUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&h=400&fit=crop',
  },
  {
    id: 'M004',
    type: '配置建议卡',
    content: '【闲置资金配置建议】\n\n假设有100万闲置资金，建议如下配置：\n\n1️⃣ 固收类（60%）：光大阳光金系列\n  60万/3-6个月/稳健增值\n\n2️⃣ 现金管理（20%）：光大阳光现金\n  20万/灵活申赎/应急备用\n\n3️⃣ 权益类（20%）：光大智投精选\n  20万/长期持有/分散风险\n\n这样的组合兼顾了流动性、安全性和收益性。仅供参考，具体还需根据个人情况调整。',
    suitableCustomers: ['平衡型', '稳健型'],
    tags: ['资产配置', '组合建议', '专业内容'],
    copyable: true,
    imageUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=600&h=400&fit=crop',
  },
];

// 会中辅助
export const getInMeetingSupport = (customerId: string): InMeetingSupport => {
  return {
    quickResponse: '光大阳光金系列是我们行主推的固收类理财产品，3个月年化3.8%，1万起购，风险等级低，非常适合稳健型投资者。',
    productExplanation: '这款产品主要投资于高信用等级债券和优质信贷资产，固收资产占比超过80%，历史上收益稳定。',
    liquidityExplanation: '产品3个月后到期，到期资金T+1到账。如果您中途需要用钱，也可以选择转让给其他客户。',
    riskExplanation: '产品风险等级为低风险，主要投资于固定收益类资产，不直接投资股票、期货等高波动品种。历史上波动较小，但需注意任何投资都存在风险。',
    comparisonNote: '相比定期存款，我们的产品收益更高一些；相比基金，我们的产品波动更小。性价比很高。',
    nextStepSuggestion: '建议先让客户回去考虑一下，明天我再跟进确认。如果客户有意向，当场就可以帮他预约购买。',
  };
};
