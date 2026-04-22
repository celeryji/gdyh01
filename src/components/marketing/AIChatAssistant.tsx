'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Bot, User, Loader2, Sparkles, MessageCircle } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AIChatAssistantProps {
  customerContext?: {
    customerId: string;
    customerName: string;
    riskLevel: string;
    totalAssets: number;
  };
}

const QUICK_QUESTIONS = [
  '分析客户资产配置',
  '生成开场话术',
  '推荐适合产品',
  '处理客户异议',
];

export function AIChatAssistant({ customerContext }: AIChatAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: customerContext
        ? `您好！我是您的AI经营副驾 💼

基于「${customerContext.customerName}」的信息，我可以为您提供：

📊 客户画像分析
• 资产配置现状与优化空间
• 风险偏好与产品匹配度
• 近期资金变动与关注点

💡 精准营销建议
• 推荐产品及核心卖点
• 说服路径与证据链
• 客户可能异议及应对

📝 营销物料支持
• 开场话术模板
• 产品说明卡
• 朋友圈推广文案

🔔 跟进提醒
• 下次联系时间建议
• 重点关注事项

请问有什么可以帮您？`
        : `您好！我是光大银行AI经营副驾 💼

我可以帮助您：

📊 客户经营分析
• 客户画像与资产配置
• 优先级排序建议
• 近期关键变化提醒

💡 营销策略支持
• 产品推荐与卖点提炼
• 话术生成与优化
• 异议处理方案

📝 物料快速生成
• 开场话术
• 产品说明
• 朋友圈文案

🔔 智能跟进建议
• 最佳联系时机
• 后续动作推荐

请告诉我您的需求！`,
      timestamp: new Date(0), // 使用固定时间避免 hydration mismatch
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [mountedTime, setMountedTime] = useState<Date | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsClient(true);
    setMountedTime(new Date());
    scrollToBottom();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const contextMessages = messages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      contextMessages.push({
        role: 'user',
        content: input.trim(),
      });

      if (customerContext) {
        contextMessages.push({
          role: 'user',
          content: `当前客户信息：姓名=${customerContext.customerName}，风险偏好=${customerContext.riskLevel}，总资产=${customerContext.totalAssets.toLocaleString()}元`,
        });
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages: contextMessages }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let assistantContent = '';
        const assistantMessageId = (Date.now() + 1).toString();

        setMessages((prev) => [
          ...prev,
          {
            id: assistantMessageId,
            role: 'assistant',
            content: '',
            timestamp: new Date(),
          },
        ]);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          assistantContent += chunk;

          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? { ...msg, content: assistantContent }
                : msg
            )
          );
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: '抱歉，服务暂时不可用，请稍后再试。',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickQuestion = (question: string) => {
    setInput(question);
    inputRef.current?.focus();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Card className="h-[calc(100vh-100px)] flex flex-col bg-gradient-to-b from-slate-50 to-white shadow-lg border-slate-200">
      {/* 标题区域 */}
      <CardHeader className="pb-3 border-b bg-white rounded-t-lg">
        <CardTitle className="text-lg flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-sm">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
            AI 经营副驾
          </span>
          {customerContext && (
            <span className="text-sm font-normal text-slate-500 ml-2">
              | {customerContext.customerName}
            </span>
          )}
        </CardTitle>
      </CardHeader>

      {/* 消息区域 */}
      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        {/* 对话列表 */}
        <div className="flex-1 overflow-y-auto px-4 pt-3 pb-0 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent hover:scrollbar-thumb-slate-400 min-h-0">
          <div className="space-y-2">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                } animate-in fade-in slide-in-from-bottom-2 duration-300`}
              >
                {/* AI 头像 */}
                {message.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-md">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                )}

                {/* 消息气泡 */}
                <div
                  className={`max-w-[80%] rounded-2xl px-5 py-4 shadow-sm ${
                    message.role === 'user'
                      ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-br-md'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-md'
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </p>
                  <p
                    className={`text-[10px] mt-1.5 ${
                      message.role === 'user'
                        ? 'text-blue-100'
                        : 'text-slate-400'
                    }`}
                  >
                    {isClient && mountedTime && message.timestamp.getTime() === 0
                      ? mountedTime.toLocaleTimeString('zh-CN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : isClient && message.timestamp.getTime() !== 0
                      ? message.timestamp.toLocaleTimeString('zh-CN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : null}
                  </p>
                </div>

                {/* 用户头像 */}
                {message.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-md">
                    <User className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>
            ))}

            {/* 加载中 */}
            {isLoading && (
              <div className="flex gap-3 animate-in fade-in duration-200">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-md px-5 py-4 shadow-sm">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">正在思考...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* 快捷问题 */}
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex-shrink-0">
          <div className="flex items-center gap-2 mb-2">
            <MessageCircle className="h-3 w-3 text-slate-500" />
            <span className="text-xs font-medium text-slate-600">快捷问题</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {QUICK_QUESTIONS.map((question) => (
              <Button
                key={question}
                variant="outline"
                size="sm"
                onClick={() => handleQuickQuestion(question)}
                className="text-xs h-8 justify-start text-left truncate bg-white hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200 shadow-sm"
              >
                <span className="truncate">{question}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* 输入区域 */}
        <div className="px-4 py-3 bg-white border-t border-slate-200 rounded-b-lg flex-shrink-0">
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              placeholder="输入您的问题..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              className="flex-1 h-10 px-4 bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all duration-200 rounded-xl"
            />
            <Button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="h-10 w-10 p-0 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md transition-all duration-200 rounded-xl"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
