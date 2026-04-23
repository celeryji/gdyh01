'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  FileText,
  Lightbulb,
  CheckCircle2,
  Clock,
  Send,
  Loader2,
  Calendar,
  History,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Customer, RecommendationCase } from '@/types/marketing';

interface MeetingNote {
  id: number;
  customer_id: string;
  customer_name: string;
  meeting_topic: string | null;
  customer_concern: string | null;
  current_progress: string | null;
  summary_draft: string | null;
  next_step: string | null;
  created_at: string;
}

interface PostMeetingFollowUpProps {
  customer: Customer;
  recommendationCase: RecommendationCase | null;
  objectionResponses: { objection: string; response: string }[];
}

const CUSTOMER_CONCERNS = [
  { value: '收益', label: '收益', icon: '💰' },
  { value: '风险', label: '风险', icon: '⚠️' },
  { value: '流动性', label: '流动性', icon: '💧' },
  { value: '暂无兴趣', label: '暂无兴趣', icon: '❌' },
];

const PROGRESS_OPTIONS = [
  { value: '积极', label: '积极', color: 'text-green-600' },
  { value: '犹豫', label: '犹豫', color: 'text-amber-600' },
  { value: '暂不考虑', label: '暂不考虑', color: 'text-gray-600' },
  { value: '约下次', label: '约下次', color: 'text-blue-600' },
  { value: '已成交', label: '已成交', color: 'text-emerald-600' },
];

const NEXT_STEP_SUGGESTIONS = [
  {
    type: '三天后再联系',
    description: '保持沟通节奏，不宜太频繁',
    icon: Calendar,
    color: 'bg-blue-50 border-blue-200',
    iconColor: 'text-blue-600',
  },
  {
    type: '到期前提醒',
    description: '在产品到期前主动联系',
    icon: Clock,
    color: 'bg-amber-50 border-amber-200',
    iconColor: 'text-amber-600',
  },
  {
    type: '先发材料',
    description: '发送产品说明，暂缓电话',
    icon: Send,
    color: 'bg-green-50 border-green-200',
    iconColor: 'text-green-600',
  },
  {
    type: '观察状态',
    description: '当前进入观察，暂不主动联系',
    icon: Lightbulb,
    color: 'bg-slate-50 border-slate-200',
    iconColor: 'text-slate-600',
  },
  {
    type: '换产品方向',
    description: '建议推荐其他类型产品',
    icon: CheckCircle2,
    color: 'bg-purple-50 border-purple-200',
    iconColor: 'text-purple-600',
  },
];

export function PostMeetingFollowUp({
  customer,
  recommendationCase,
  objectionResponses,
}: PostMeetingFollowUpProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [summaryDraft, setSummaryDraft] = useState<string>('');
  const [selectedConcern, setSelectedConcern] = useState<string>('');
  const [selectedProgress, setSelectedProgress] = useState<string>('');
  const [suggestedNextStep, setSuggestedNextStep] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [historyNotes, setHistoryNotes] = useState<MeetingNote[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const draftRef = useRef<HTMLDivElement>(null);

  // 加载历史纪要
  useEffect(() => {
    loadHistoryNotes();
  }, [customer.id]);

  const loadHistoryNotes = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/meeting-notes?customer_id=${customer.id}`);
      const result = await res.json();
      if (result.success) {
        setHistoryNotes(result.data || []);
      }
    } catch (err) {
      console.error('加载历史纪要失败:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // 自动生成纪要草稿
  const handleGenerateDraft = async () => {
    if (!selectedConcern || !selectedProgress) {
      alert('请先选择客户关注点和进展');
      return;
    }

    setIsGenerating(true);
    // 模拟生成过程
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // 根据选择智能推荐下一步
    let step = '';
    if (selectedProgress === '积极') {
      step = '三天后再联系 - 趁热打铁，保持沟通';
    } else if (selectedProgress === '犹豫') {
      step = '先发材料 - 缓解顾虑后再跟进';
    } else if (selectedProgress === '约下次') {
      step = '确认时间 - 等待下次面谈';
    } else if (selectedProgress === '暂不考虑') {
      step = '观察状态 - 暂不主动联系';
    } else if (selectedProgress === '已成交') {
      step = '恭喜成交 - 进入客户维护阶段';
    }
    setSuggestedNextStep(step);

    // 客户咨询问题列表
    const objectionsText = objectionResponses.length > 0
      ? objectionResponses.map((o, i) => `${i + 1}. ${o.objection}`).join('\n')
      : '暂无记录';

    const draft = `【沟通纪要草稿】

客户：${customer.name}
沟通时间：${new Date().toLocaleString('zh-CN')}
客户经理：李经理

▎本次沟通主题
${recommendationCase?.reason || '产品咨询与资产配置建议'}

▎客户主要顾虑
• ${selectedConcern}

▎客户咨询/异议问题
${objectionResponses.length > 0
  ? objectionResponses.slice(0, 3).map((o, i) => `${i + 1}. ${o.objection} → ${o.response.substring(0, 30)}...`).join('\n')
  : '• 暂无记录'
}

▎当前倾向
• ${selectedProgress}

▎本次查看/使用内容
${recommendationCase?.recommendedProducts.map((p) => `• ${p.name}`).join('\n') || '• 推荐产品详情\n• 开场话术\n• 异议处理建议'}

▎是否建议继续跟进
✅ 是，建议继续跟进

▎推荐下一步动作
• ${step}`;

    setSummaryDraft(draft);
    setIsGenerating(false);

    // 滚动到草稿区域
    setTimeout(() => {
      draftRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  // 保存纪要
  const handleSave = async () => {
    const isSaving = true; // 用于UI反馈
    try {
      const res = await fetch('/api/meeting-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: customer.id,
          customer_name: customer.name,
          meeting_topic: suggestedNextStep.split(' - ')[0] || '会后反馈',
          customer_concern: selectedConcern,
          current_progress: selectedProgress,
          summary_draft: summaryDraft,
          next_step: suggestedNextStep,
        }),
      });
      const result = await res.json();
      if (result.success) {
        alert('纪要已保存到历史记录');
        // 回到初始状态
        setSummaryDraft('');
        setSelectedConcern('');
        setSelectedProgress('');
        setSuggestedNextStep('');
        await loadHistoryNotes();
      }
    } catch {
      alert('保存失败');
    }
  };

  // 修改纪要
  const handleEditNote = (note: MeetingNote) => {
    // 加载到编辑区域
    setSelectedConcern(note.customer_concern || '');
    setSelectedProgress(note.current_progress || '');
    setSuggestedNextStep(note.next_step || '');
    setSummaryDraft(note.summary_draft || '');
    setShowHistory(false);
    // 滚动到编辑区域
    setTimeout(() => {
      document.getElementById('followup-editor')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSaveEdit = async (noteId: number, newDraft: string) => {
    try {
      const res = await fetch(`/api/meeting-notes?id=${noteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          meeting_topic: suggestedNextStep.split(' - ')[0] || '会后反馈',
          summary_draft: newDraft,
        }),
      });
      const result = await res.json();
      if (result.success) {
        alert('修改成功');
        setSummaryDraft('');
        setSelectedConcern('');
        setSelectedProgress('');
        setSuggestedNextStep('');
        await loadHistoryNotes();
      }
    } catch {
      alert('修改失败');
    }
  };

  const handleDeleteNote = async (noteId: number) => {
    if (!confirm('确定要删除这条纪要吗？')) return;
    try {
      const res = await fetch(`/api/meeting-notes?id=${noteId}`, {
        method: 'DELETE',
      });
      const result = await res.json();
      if (result.success) {
        await loadHistoryNotes();
      }
    } catch {
      alert('删除失败');
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-4">
      {/* 历史纪要 */}
      {historyNotes.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <Button
              variant="ghost"
              className="w-full justify-between h-auto py-2 px-0 hover:bg-transparent"
              onClick={() => setShowHistory(!showHistory)}
            >
              <CardTitle className="text-lg flex items-center gap-2">
                <History className="h-5 w-5 text-slate-600" />
                历史纪要 ({historyNotes.length}条)
              </CardTitle>
              {showHistory ? (
                <ChevronUp className="h-5 w-5 text-slate-400" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-400" />
              )}
            </Button>
          </CardHeader>
          {showHistory && (
            <CardContent className="space-y-3">
              {historyNotes.map((note) => (
                <div
                  key={note.id}
                  className="p-3 bg-slate-50 rounded-lg border border-slate-200"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-slate-800">
                        {note.next_step || note.meeting_topic || '产品咨询'}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatDate(note.created_at)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditNote(note)}
                        className="h-7 px-2 text-xs text-slate-500 hover:text-blue-600"
                      >
                        <FileText className="h-3 w-3 mr-1" />
                        编辑
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteNote(note.id)}
                        className="h-7 px-2 text-xs text-slate-500 hover:text-red-600"
                      >
                        删除
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {note.customer_concern && (
                      <Badge variant="secondary" className="text-xs">
                        {note.customer_concern}
                      </Badge>
                    )}
                    {note.current_progress && (
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          note.current_progress === '积极'
                            ? 'text-green-600 border-green-300'
                            : note.current_progress === '犹豫'
                            ? 'text-amber-600 border-amber-300'
                            : 'text-slate-600'
                        }`}
                      >
                        {note.current_progress}
                      </Badge>
                    )}
                  </div>
                  {note.summary_draft && (
                    <details className="mt-2">
                      <summary className="text-xs text-slate-500 cursor-pointer hover:text-slate-700">
                        查看详情
                      </summary>
                      <pre className="mt-2 text-xs text-slate-600 whitespace-pre-wrap bg-white p-2 rounded border border-slate-100 max-h-48 overflow-y-auto">
                        {note.summary_draft}
                      </pre>
                    </details>
                  )}
                </div>
              ))}
            </CardContent>
          )}
        </Card>
      )}

      {/* 会后反馈编辑区 */}
      <Card id="followup-editor">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            会后轻反馈
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 问题1：客户主要关注 */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              客户主要关注什么？
            </Label>
            <RadioGroup
              value={selectedConcern}
              onValueChange={setSelectedConcern}
              className="grid grid-cols-4 gap-2"
            >
              {CUSTOMER_CONCERNS.map((concern) => (
                <div key={concern.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={concern.value} id={concern.value} />
                  <Label
                    htmlFor={concern.value}
                    className="text-sm cursor-pointer flex items-center gap-1"
                  >
                    <span>{concern.icon}</span>
                    <span>{concern.label}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <Separator />

          {/* 问题2：进展如何 */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              这次进展如何？
            </Label>
            <RadioGroup
              value={selectedProgress}
              onValueChange={setSelectedProgress}
              className="grid grid-cols-5 gap-2"
            >
              {PROGRESS_OPTIONS.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={option.value} id={option.value} />
                  <Label
                    htmlFor={option.value}
                    className={`text-sm cursor-pointer ${option.color}`}
                  >
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* 下一步建议（选择后显示） */}
          {suggestedNextStep && (
            <>
              <Separator />
              <div>
                <Label className="text-sm font-medium mb-2 block">
                  下一步建议
                </Label>
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 mb-2">
                  <p className="font-medium text-amber-800">{suggestedNextStep}</p>
                </div>
                <p className="text-xs text-gray-500 mb-2">其他可选方案：</p>
                <div className="grid grid-cols-2 gap-2">
                  {NEXT_STEP_SUGGESTIONS.filter(
                    (s) => !suggestedNextStep.includes(s.type)
                  )
                    .slice(0, 4)
                    .map((suggestion) => {
                      const Icon = suggestion.icon;
                      return (
                        <div
                          key={suggestion.type}
                          className={`p-2 rounded-lg border ${suggestion.color} flex items-center gap-2 cursor-pointer hover:shadow-sm transition-shadow`}
                          onClick={() => setSuggestedNextStep(suggestion.type)}
                        >
                          <Icon className={`h-4 w-4 ${suggestion.iconColor}`} />
                          <span className="text-xs font-medium">{suggestion.type}</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            </>
          )}

          {/* 生成/编辑草稿 */}
          {summaryDraft && (
            <>
              <Separator />
              <div ref={draftRef}>
                <Label className="text-sm font-medium mb-2 block">
                  沟通纪要草稿（可编辑）
                </Label>
                <Textarea
                  value={summaryDraft}
                  onChange={(e) => setSummaryDraft(e.target.value)}
                  className="min-h-[200px] font-mono text-sm"
                />
              </div>
            </>
          )}

          {/* 操作按钮 */}
          <div className="flex gap-2">
            {!summaryDraft ? (
              <Button
                onClick={handleGenerateDraft}
                disabled={!selectedConcern || !selectedProgress || isGenerating}
                className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    生成纪要中...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-2" />
                    生成纪要草稿
                  </>
                )}
              </Button>
            ) : (
              <>
                <Button
                  onClick={handleGenerateDraft}
                  disabled={isGenerating}
                  variant="outline"
                  className="flex-1"
                >
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  重新生成
                </Button>
                <Button
                  onClick={handleSave}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  保存纪要
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSummaryDraft('');
                    setSelectedConcern('');
                    setSelectedProgress('');
                    setSuggestedNextStep('');
                  }}
                >
                  取消
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
