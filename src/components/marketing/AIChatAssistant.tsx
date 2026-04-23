'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Bot, User, Loader2, Zap, Mic, MicOff } from 'lucide-react';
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
  const interimTranscriptRef = useRef('');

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
        interimTranscriptRef.current = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscriptRef.current += transcript;
          }
        }

        // 处理最终结果
        if (finalTranscript) {
          setInput((prev) => prev + finalTranscript);
        }
        
        // 处理临时结果 - 更新输入框
        if (interimTranscriptRef.current) {
          setInput((prev) => {
            // 移除之前的临时识别结果，只保留最终确认的文本
            const baseText = prev;
            return baseText + interimTranscriptRef.current;
          });
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        isRecordingRef.current = false;
        setIsRecording(false);
        setRecordingTime(0);
        interimTranscriptRef.current = '';
        if (recordingTimerRef.current) {
          clearInterval(recordingTimerRef.current);
        }
        // 网络错误时静默处理，不显示提示
        if (event.error === 'network') {
          console.log('语音识别服务暂时不可用，请使用键盘输入');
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
          interimTranscriptRef.current = '';
          if (recordingTimerRef.current) {
            clearInterval(recordingTimerRef.current);
          }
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
      setInput('');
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
      // 停止录音
      if (recognitionRef.current) {
        isRecordingRef.current = false;
        try {
          recognitionRef.current.stop();
        } catch (e) {
          console.error('Error stopping recognition:', e);
        }
      }
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    } else {
      // 开始录音
      if (!recognitionRef.current) {
        alert('语音识别未初始化，请刷新页面重试');
        return;
      }

      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        isRecordingRef.current = true;
        interimTranscriptRef.current = '';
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
      <Card className="flex flex-col" style={{ height: '100%', maxHeight: '600px' }}>
        <CardHeader className="py-1.5 px-3 flex-shrink-0">
          <CardTitle className="text-sm flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-amber-500" />
            AI经营副驾
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-slate-400 text-sm">加载中...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col" style={{ height: '100%', maxHeight: '600px' }}>
      <CardHeader className="py-1.5 px-3 flex-shrink-0">
        <CardTitle className="text-sm flex items-center gap-1.5">
          <Zap className="h-4 w-4 text-amber-500" />
          AI经营副驾
        </CardTitle>
        {customerName && (
          <p className="text-xs text-slate-500">
            正在为 <span className="font-medium text-slate-700">{customerName}</span> 提供服务
          </p>
        )}
      </CardHeader>

      {/* 欢迎语 */}
      <div className="px-3 pb-1.5 flex-shrink-0">
        <p className="text-xs text-slate-500">
          我可以帮您分析客户、生成营销话术、解答产品问题。
        </p>
      </div>

      {/* 快捷问题 */}
      <div className="px-3 pb-1.5 flex-shrink-0">
        <div className="flex items-center gap-1 mb-1">
          <Zap className="h-3 w-3 text-slate-400" />
          <span className="text-xs text-slate-400">快捷问题</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="text-xs h-7 px-3 bg-white hover:bg-slate-50 border-slate-200 rounded-full"
            onClick={() => setInput('分析这位客户的资产配置情况')}
          >
            分析客户资产配置
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-xs h-7 px-3 bg-white hover:bg-slate-50 border-slate-200 rounded-full"
            onClick={() => setInput('生成产品推荐话术')}
          >
            生成产品推荐话术
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-xs h-7 px-3 bg-white hover:bg-slate-50 border-slate-200 rounded-full"
            onClick={() => setInput('这位客户有什么投资风险需要注意？')}
          >
            投资风险提示
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-xs h-7 px-3 bg-white hover:bg-slate-50 border-slate-200 rounded-full"
            onClick={() => setInput('如何应对客户关于收益率的异议？')}
          >
            异议处理建议
          </Button>
        </div>
      </div>

      {/* 消息列表 */}
      <CardContent className="flex-1 overflow-y-auto p-2 pt-0 space-y-2 min-h-0" style={{ maxHeight: 'calc(100% - 120px)' }}>
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-2 ${
              message.role === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gradient-to-br from-blue-500 to-purple-600 text-white'
              }`}
            >
              {message.role === 'user' ? (
                <User className="h-3 w-3" />
              ) : (
                <Bot className="h-3 w-3" />
              )}
            </div>
            <div
              className={`max-w-[80%] rounded-xl px-3 py-1.5 ${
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
      <div className="px-2 py-1 bg-white border-t border-slate-200 rounded-b-lg flex-shrink-0">
        {isRecording && (
          <div className="flex items-center gap-2 mb-1 px-2 py-1 bg-red-50 rounded border border-red-200">
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
            <span className="text-xs text-red-600 font-medium">录音中</span>
            <span className="text-xs text-red-500 font-mono ml-auto">
              {formatTime(recordingTime)}
            </span>
          </div>
        )}
        <div className="flex gap-1.5">
          <Input
            ref={inputRef}
            placeholder={isRecording ? "正在识别语音..." : "输入问题..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
            className="flex-1 h-8 px-2 text-sm bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-400 rounded-md"
          />
          
          {isSpeechSupported ? (
            <Button
              onClick={toggleRecording}
              disabled={isLoading}
              size="sm"
              className={`h-8 w-8 p-0 rounded-md ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600'
                  : 'bg-slate-600 hover:bg-slate-700'
              }`}
              title={isRecording ? "停止录音" : "语音输入"}
            >
              {isRecording ? (
                <MicOff className="h-3.5 w-3.5" />
              ) : (
                <Mic className="h-3.5 w-3.5" />
              )}
            </Button>
          ) : (
            <Badge variant="outline" className="h-8 px-2 text-xs text-slate-500">
              不支持语音
            </Badge>
          )}
          
          <Button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            size="sm"
            className="h-8 w-8 p-0 bg-blue-600 hover:bg-blue-700 rounded-md"
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
        {!isSpeechSupported && (
          <p className="text-xs text-slate-400 mt-1">
            提示：推荐使用 Chrome、Edge 或 Safari 浏览器
          </p>
        )}
      </div>
    </Card>
  );
}
