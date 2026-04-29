// 客户经理经营操作系统 - 核心类型定义

// 客户基本信息
export interface Customer {
  id: string;
  name: string;
  phone: string;
  riskLevel: '保守型' | '稳健型' | '平衡型' | '进取型' | '激进型';
  totalAssets: number; // 总资产
  lastContactDate: string; // 最近联系时间
  lastContactType: '电话' | '面谈' | '微信' | '短信';
  investmentExperience: '1年以下' | '1-3年' | '3-5年' | '5年以上';
  preferredProducts: string[]; // 偏好产品
  custLevel: '钻石客户' | '金卡客户' | '普通客户';
  assetAllocation?: AssetAllocation; // 资产配置
}

// 资产配置
export interface AssetAllocation {
  categories: {
    name: string; // 类别名称
    value: number; // 金额
    percentage: number; // 占比
  }[];
  summary: string; // 概要说明
}

// 推荐案件
export interface RecommendationCase {
  id: string;
  customerId: string;
  customerName: string;
  recommendationGoal: '承接' | '试投' | '关系维护' | '风险解释' | '资产提升';
  recommendedProducts: Product[];
  productCombinations?: Product[]; // 组合推荐
  evidenceChain: Evidence[]; // 证据链
  notRecommendedItems: string[]; // 不建议项
  persuasionLogic: PersuasionStep[]; // 说服路径
  riskBoundary: string[]; // 风险边界
  priority: number;
  suggestedContactTime: string;
  suggestedContactMethod: '电话' | '面谈' | '微信' | '短信';
  reason: string;
}

// 证据链
export interface Evidence {
  type: '产品到期' | '余额变化' | '历史偏好' | '行为信号' | '市场匹配' | '资产变化' | '浏览行为' | '风险偏好';
  description: string;
  impact: '高' | '中' | '低';
}

// 推荐产品
export interface Product {
  id: string;
  name: string;
  type: '固定收益' | '浮动收益' | '混合' | '现金管理';
  riskLevel: string;
  expectedReturn: string;
  minInvestment: number;
  term: string;
  keyFeatures: string[];
}

// 说服步骤
export interface PersuasionStep {
  step: number;
  content: string;
  trigger: string; // 触发条件
  objectionHandling?: string; // 异议处理
}

// 异议应对
export interface ObjectionResponse {
  objection: string;
  response: string;
}

// 今日经营建议
export interface DailyRecommendation {
  customer: Customer;
  suggestedTheme: string;
  suggestedProducts: Product[];
  recommendedContactTime: string;
  contactMethod: '电话' | '面谈' | '微信' | '短信';
  priorityReason: string;
  isRecommendedToday: boolean;
  reason: string;
  notRecommendedReason?: string;
}

// 客户近期变化
export interface CustomerRecentChange {
  type: '资产变化' | '产品到期' | '浏览行为' | '咨询记录' | '联系记录' | '余额变化' | '行为信号';
  description: string;
  date: string;
  importance: '高' | '中' | '低';
}

// 营销物料
export interface MarketingMaterial {
  id: string;
  type: '朋友圈文案' | '产品说明卡' | '配置建议卡' | '对比说明卡';
  content: string;
  suitableCustomers: string[];
  tags: string[];
  imageUrl?: string;
  copyable: boolean;
}

// 会中辅助
export interface InMeetingSupport {
  quickResponse: string;
  productExplanation: string;
  liquidityExplanation: string;
  riskExplanation: string;
  comparisonNote: string;
  nextStepSuggestion: string;
}

// 市场解读
export interface MarketInsight {
  date: string;
  oneLineSummary: string;
  customerImplication: string;
  keyMessage: string;
  suitableCustomers: string[];
  notSuitableFor: string[];
}

// 对话消息
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

// AI助手建议
export interface AIAssistantSuggestion {
  type: '开场话术' | '产品讲解' | '异议处理' | '推进建议' | '收口建议';
  content: string;
  style?: '服务型' | '专业型' | '关系维护型';
}
