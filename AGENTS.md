# 光大银行营销助手系统 - 项目文档

## 项目概述

这是一个基于光大银行营销能力规划文档搭建的**客户经理经营操作系统 (RM Operating System)**。

### 核心功能

1. **首页 AI 经营总览**
   - 今日 AI 精准日程：智能推荐今日优先联系客户
   - 今日市场与主推逻辑：市场解读 + 主推产品
   - 今日可发物料：一键复制朋友圈文案、产品说明卡等

2. **客户列表页增强**
   - AI 优先级排序
   - 智能筛选（今日推荐、钻石客户等）
   - 列表中的一句话推荐理由

3. **单客页 AI 会前副驾**
   - 客户近期关键变化
   - 推荐案件（含证据链）
   - 说服路径（分步骤）
   - 风险边界提示
   - 开场话术 / 异议应对
   - 可发物料

4. **AI 对话助手**
   - 流式输出
   - 上下文理解
   - 专业营销建议

5. **营销后自动推进**
   - 自动生成沟通纪要草稿
   - 极轻反馈输入（客户关注点 + 进展选择）
   - 下一步建议（智能推荐后续动作）

## 技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4
- **LLM**: 豆包大模型 (doubao-seed-2-0-pro-260215)

## 目录结构

```
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts        # LLM 对话 API
│   │   └── fetch-url/route.ts    # URL 内容获取 API
│   ├── page.tsx                  # 主页面
│   ├── layout.tsx                # 布局
│   └── globals.css               # 全局样式
├── components/
│   └── marketing/
│       ├── HomeAIDashboard.tsx      # 首页 AI 总览
│       ├── CustomerListEnhanced.tsx # 客户列表增强
│       ├── CustomerDetail.tsx       # 单客详情页
│       ├── PostMeetingFollowUp.tsx   # 营销后自动推进
│       └── AIChatAssistant.tsx       # AI 对话助手
├── data/
│   └── mockData.ts               # 模拟数据
└── types/
    └── marketing.ts               # 类型定义
```

## 关键类型定义

### 推荐案件 (RecommendationCase)

```typescript
interface RecommendationCase {
  id: string;
  customerId: string;
  recommendationGoal: '承接' | '试投' | '关系维护' | '风险解释';
  recommendedProducts: Product[];
  evidenceChain: Evidence[];       // 推荐依据
  notRecommendedItems: string[];   // 不建议项
  persuasionLogic: PersuasionStep[]; // 说服路径
  riskBoundary: string[];          // 风险边界
  priority: number;
}
```

## API 接口

### POST /api/chat

LLM 对话接口，支持流式输出。

**请求体：**
```json
{
  "messages": [
    { "role": "user", "content": "帮我分析客户" }
  ]
}
```

**响应：** SSE 流式输出

### POST /api/fetch-url

获取 URL 内容（支持 docx 等文档格式）。

**请求体：**
```json
{
  "url": "https://example.com/document.docx"
}
```

### POST /api/meeting-notes

保存会议纪要。

**请求体：**
```json
{
  "customer_id": "C001",
  "customer_name": "张伟",
  "meeting_topic": "产品咨询",
  "customer_concern": "收益",
  "current_progress": "积极",
  "summary_draft": "...",
  "next_step": "三天后再联系"
}
```

### GET /api/meeting-notes

查询会议纪要。

**请求参数：**
- `customer_id`: 可选，按客户ID筛选

**响应：**
```json
{
  "success": true,
  "data": [...]
}
```

## 开发命令

- `pnpm dev` - 启动开发服务器
- `pnpm build` - 构建生产版本
- `pnpm start` - 启动生产服务器
- `pnpm lint` - 代码检查
- `pnpm ts-check` - TypeScript 类型检查
