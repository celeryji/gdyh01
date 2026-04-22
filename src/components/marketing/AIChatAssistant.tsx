'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Bot, User, Loader2, Sparkles, MessageCircle, Mic, MicOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface AIChatAssistantProps {
  customerId?: string;
  customerName?: string;
}

export function AIChatAssistant({ customerId, customerName }: AIChatAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: '您好！我是光大银行AI经营副驾，请问有什么可以帮您的？',
      timestamp: Date.now(),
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
  const recognitionRef = useRef<any>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isRecordingRef = useRef(false);

  useEffect(() => {
    setIsClient(true);
    setMountedTime(new Date());
    scrollToBottom();

    const SpeechRecognitionCtor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognitionCtor) {
      setIsSpeechSupported(true);
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'zh-CN';

      recognition.onresult = (event: any) => {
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

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        isRecordingRef.current = false;
        setIsRecording(false);
        setRecordingTime(0);
        if (recordingTimerRef.current) {
          clearInterval(recordingTimerRef.current);
        }
        setInput((prev) => prev.replace(/🎤.*$/, ''));
      };

      recognition.onend = () => {
        if (isRecordingRef.current) {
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

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);
    scrollToBottom();

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          customerId,
          customerName,
        }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No reader available');
      }

      let assistantContent = '';
      const assistantMessageId = (Date.now() + 1).toString();

      setMessages((prev) => [
        ...prev,
        {
          id: assistantMessageId,
          role: 'assistant',
          content: '',
          timestamp: Date.now(),
        },
      ]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                assistantContent += parsed.content;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMessageId
                      ? { ...m, content: assistantContent }
                      : m
                  )
                );
              }
            } catch {}
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 2).toString(),
          role: 'assistant',
          content: '抱歉，发生了错误，请稍后再试。',
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
      setInput(currentInput);
      scrollToBottom();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleRecording = async () => {
    if (isRecordingRef.current) {
      if (recognitionRef.current) {
        isRecordingRef.current = false;
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      setInput((prev) => prev.replace(/🎤.*$/, ''));
    } else {
      if (!recognitionRef.current) {
        alert('语音识别未初始化，请刷新页面重试');
        return;
      }

      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        isRecordingRef.current = true;
        recognitionRef.current.start();
        setIsRecording(true);
        setRecordingTime(0);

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

  if (!isClient || !mountedTime) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3 flex-shrink-0">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-blue-600" />
            AI经营副驾
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-slate-400">加载中...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 flex-shrink-0">
        <CardTitle className="text-lg flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-blue-600" />
          AI经营副驾
        </CardTitle>
        {customerName && (
          <p className="text-sm text-slate-500">
            正在为 <span className="font-medium text-slate-700">{customerName}</span> 提供服务
          </p>
        )}
      </CardHeader>

      {/* 消息列表 */}
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
        {/* 欢迎引导卡片 - 只有初始消息时显示 */}
        {messages.length === 1 && (
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">AI经营副驾</span>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              我可以帮您分析客户、生成营销话术、解答产品问题。请选择下方快捷问题或直接输入您的问题。
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                className="text-xs h-8 bg-white/80 hover:bg-white border-slate-200 justify-start"
                onClick={() => setInput('分析这位客户的资产配置情况')}
              >
                分析客户资产配置
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs h-8 bg-white/80 hover:bg-white border-slate-200 justify-start"
                onClick={() => setInput('生成产品推荐话术')}
              >
                生成产品推荐话术
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs h-8 bg-white/80 hover:bg-white border-slate-200 justify-start"
                onClick={() => setInput('这位客户有什么投资风险需要注意？')}
              >
                投资风险提示
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs h-8 bg-white/80 hover:bg-white border-slate-200 justify-start"
                onClick={() => setInput('如何应对客户关于收益率的异议？')}
              >
                异议处理建议
              </Button>
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.role === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gradient-to-br from-blue-500 to-purple-600 text-white'
              }`}
            >
              {message.role === 'user' ? (
                <User className="h-4 w-4" />
              ) : (
                <Bot className="h-4 w-4" />
              )}
            </div>
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-sm'
                  : 'bg-slate-100 text-slate-800 rounded-tl-sm'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap leading-relaxed">
                {message.content}
                {message.role === 'assistant' &&
                  isLoading &&
                  message.id === messages[messages.length - 1].id && (
                    <span className="inline-block animate-pulse ml-1">▊</span>
                  )}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </CardContent>

      {/* 输入区域 */}
      <div className="px-4 py-3 bg-white border-t border-slate-200 rounded-b-lg flex-shrink-0">
        {isRecording && (
          <div className="flex items-center gap-3 mb-2 px-3 py-2 bg-red-50 rounded-lg border border-red-200 animate-pulse">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-sm text-red-600 font-medium">录音中</span>
            </div>
            <span className="text-sm text-red-500 font-mono">
              {formatTime(recordingTime)}
            </span>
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
    </Card>
  );
}
