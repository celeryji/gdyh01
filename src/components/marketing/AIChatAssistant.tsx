'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Bot, User, Loader2, Sparkles, MessageCircle, Mic, MicOff, Volume2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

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

基于「${customerContext.customerName}」的信息：

① 分析客户资产配置
② 推荐适合产品
③ 生成营销话术
④ 处理客户异议

客户：${customerContext.customerName} | ${customerContext.riskLevel} | ${customerContext.totalAssets.toLocaleString()}元

请问有什么可以帮您？`
        : `您好！我是光大银行AI经营副驾 💼

我可以帮助您：

① 客户经营建议
② 产品推荐
③ 话术生成
④ 营销策略

请告诉我您的需求！`,
      timestamp: new Date(0), // 使用固定时间避免 hydration mismatch
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [mountedTime, setMountedTime] = useState<Date | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isRecordingRef = useRef(false); // 使用 ref 跟踪录音状态，避免闭包问题

  useEffect(() => {
    setIsClient(true);
    setMountedTime(new Date());
    scrollToBottom();

    // 检查并初始化语音识别
    const SpeechRecognitionCtor = (window as typeof window & { SpeechRecognition?: typeof SpeechRecognition; webkitSpeechRecognition?: typeof SpeechRecognition }).SpeechRecognition || (window as typeof window & { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition;
    
    if (SpeechRecognitionCtor) {
      setIsSpeechSupported(true);
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'zh-CN';

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setInput((prev) => prev + finalTranscript);
        } else if (interimTranscript) {
          setInput((prev) => {
            const baseText = prev.replace(/🎤.*$/, '').trim();
            return baseText ? `${baseText} 🎤${interimTranscript}` : `🎤${interimTranscript}`;
          });
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('Speech recognition error:', event.error);
        isRecordingRef.current = false;
        setIsRecording(false);
        setRecordingTime(0);
        if (recordingTimerRef.current) {
          clearInterval(recordingTimerRef.current);
        }
        setInput((prev) => prev.replace(/🎤.*$/, ''));
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          alert('语音识别出错，请重试');
        }
      };

      recognition.onend = () => {
        if (isRecordingRef.current) {
          // 如果还在录音状态，重启识别
          try {
            recognition.start();
          } catch {
            isRecordingRef.current = false;
            setIsRecording(false);
          }
        } else {
          setIsRecording(false);
          setRecordingTime(0);
          if (recordingTimerRef.current) {
            clearInterval(recordingTimerRef.current);
          }
          setInput((prev) => prev.replace(/🎤.*$/, ''));
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
        recognitionRef.current = null;
      }
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, []);

  const stopRecording = () => {
    if (recognitionRef.current && isRecordingRef.current) {
      isRecordingRef.current = false;
      recognitionRef.current.stop();
    }
  };

  const toggleRecording = async () => {
    if (isRecordingRef.current) {
      // 停止录音
      stopRecording();
    } else {
      // 开始录音
      if (!recognitionRef.current) {
        alert('语音识别未初始化，请刷新页面重试');
        return;
      }

      try {
        // 请求麦克风权限
        await navigator.mediaDevices.getUserMedia({ audio: true });
        
        // 启动语音识别
        isRecordingRef.current = true;
        recognitionRef.current.start();
        setIsRecording(true);
        setRecordingTime(0);

        // 计时器
        recordingTimerRef.current = setInterval(() => {
          setRecordingTime((prev) => prev + 1);
        }, 1000);
      } catch (error) {
        console.error('Failed to start recording:', error);
        isRecordingRef.current = false;
        alert('无法访问麦克风，请检查权限设置');
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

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
      <CardContent className="flex flex-col p-0 overflow-hidden" style={{ maxHeight: 'calc(100vh - 340px)' }}>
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
                  className={`max-w-[85%] rounded-2xl px-5 py-4 shadow-sm ${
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
          {isRecording && (
            <div className="flex items-center gap-3 mb-2 px-3 py-2 bg-red-50 rounded-lg border border-red-200 animate-pulse">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="text-sm text-red-600 font-medium">录音中</span>
              </div>
              <span className="text-sm text-red-500 font-mono">{formatTime(recordingTime)}</span>
              <div className="flex items-center gap-1 ml-auto">
                <Mic className="h-4 w-4 text-red-500" />
                <Volume2 className="h-4 w-4 text-red-400" />
              </div>
            </div>
          )}
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              placeholder={isRecording ? "正在识别语音..." : "输入您的问题，或点击麦克风语音输入..."}
              value={input.replace(/🎤.*$/, '')}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading || isRecording}
              className="flex-1 h-10 px-4 bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all duration-200 rounded-xl"
            />
            
            
            {/* 语音输入按钮 */}
            {isSpeechSupported ? (
              <Button
                onClick={toggleRecording}
                disabled={isLoading}
                className={`h-10 w-10 p-0 transition-all duration-200 rounded-xl ${
                  isRecording
                    ? 'bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-md animate-pulse'
                    : 'bg-gradient-to-br from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 shadow-md'
                }`}
                title={isRecording ? "停止录音" : "语音输入"}
              >
                {isRecording ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </Button>
            ) : (
              <Badge variant="outline" className="h-10 px-3 text-xs text-slate-500">
                不支持语音
              </Badge>
            )}
            
            <Button
              onClick={handleSend}
              disabled={isLoading || !input.trim() || isRecording}
              className="h-10 w-10 p-0 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md transition-all duration-200 rounded-xl"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          {!isSpeechSupported && (
            <p className="text-xs text-slate-400 mt-1.5 px-1">
              提示：推荐使用 Chrome、Edge 或 Safari 浏览器以获得语音输入体验
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
