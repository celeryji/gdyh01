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
}: PostMeetingFollowUpProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [summaryDraft, setSummaryDraft] = useState<string>('');
  const [selectedConcern, setSelectedConcern] = useState<string>('');
  const [selectedProgress, setSelectedProgress] = useState<string>('');
  const [suggestedNextStep, setSuggestedNextStep] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [historyNotes, setHistoryNotes] = useState<MeetingNote[]>([]);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editingDraft, setEditingDraft] = useState<string>('');
  const [showHistory, setShowHistory] = useState(false);
  const nextStepRef = useRef<HTMLDivElement>(null);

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

  const generateSummaryDraft = async () => {
    setIsGenerating(true);
    
    // 模拟生成过程
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const draft = `【沟通纪要草稿】

客户：${customer.name}
沟通时间：${new Date().toLocaleString('zh-CN')}
客户经理：李经理

▎本次沟通主题
${recommendationCase?.reason || '产品咨询与资产配置建议'}

▎客户主要顾虑
${selectedConcern ? `• ${selectedConcern}` : '待补充'}

▎当前倾向
${selectedProgress ? `• ${selectedProgress}` : '待评估'}

▎本次查看/使用内容
${recommendationCase?.recommendedProducts.map((p) => `• ${p.name}`).join('\n') || '• 推荐产品详情\n• 开场话术\n• 异议处理建议'}

▎是否建议继续跟进
✅ 是，建议继续跟进

▎推荐下一步动作
${suggestedNextStep || '• 发送产品资料\n• 3天后电话跟进'}`;

    setSummaryDraft(draft);
    setIsGenerating(false);
  };

  const handleSubmit = () => {
    if (selectedConcern && selectedProgress) {
      let step = '';
      // 根据选择智能推荐下一步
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
      // 延迟滚动，等状态更新后执行
      setTimeout(() => {
        nextStepRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  const handleEditNote = (note: MeetingNote) => {
    setEditingNoteId(note.id);
    setEditingDraft(note.summary_draft || '');
  };

  const handleSaveEdit = async () => {
    if (editingNoteId === null) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/meeting-notes?id=${editingNoteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          meeting_topic: extractTopicFromDraft(editingDraft),
          summary_draft: editingDraft,
        }),
      });
      const result = await res.json();
      if (result.success) {
        setEditingNoteId(null);
        setEditingDraft('');
        await loadHistoryNotes();
      }
    } catch {
      alert('修改失败');
    } finally {
      setIsSaving(false);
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

  const handleConfirmAndSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/meeting-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: customer.id,
          customer_name: customer.name,
          meeting_topic: '会后轻反馈',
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
        // 重新加载历史纪要
        await loadHistoryNotes();
      } else {
        alert('保存失败: ' + (result.error || '未知错误'));
      }
    } catch (err) {
      console.error('保存纪要失败:', err);
      alert('保存失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  // 从纪要草稿中提取沟通主题
  const extractTopicFromDraft = (draft: string): string => {
    const match = draft.match(/▎本次沟通主题\n(.+)/);
    if (match) {
      const topic = match[1].trim();
      return topic.startsWith('•') ? topic.substring(1).trim() : topic;
    }
    return recommendationCase?.reason || '产品咨询与资产配置建议';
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
                        {note.customer_concern || note.current_progress
                          ? '会后轻反馈'
                          : note.meeting_topic || '产品咨询'}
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
                  {note.next_step && (
                    <p className="text-sm text-slate-700">
                      <span className="font-medium">建议：</span>
                      {note.next_step}
                    </p>
                  )}
                  {editingNoteId === note.id ? (
                    <div className="mt-2 space-y-2">
                      <Textarea
                        value={editingDraft}
                        onChange={(e) => setEditingDraft(e.target.value)}
                        className="min-h-[120px] font-mono text-xs"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={handleSaveEdit}
                          disabled={isSaving}
                          className="h-7 text-xs bg-blue-600 hover:bg-blue-700"
                        >
                          保存
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingNoteId(null);
                            setEditingDraft('');
                          }}
                          className="h-7 text-xs"
                        >
                          取消
                        </Button>
                      </div>
                    </div>
                  ) : note.summary_draft ? (
                    <details className="mt-2">
                      <summary className="text-xs text-slate-500 cursor-pointer hover:text-slate-700">
                        查看详情
                      </summary>
                      <pre className="mt-2 text-xs text-slate-600 whitespace-pre-wrap bg-white p-2 rounded border border-slate-100 max-h-48 overflow-y-auto">
                        {note.summary_draft}
                      </pre>
                    </details>
                  ) : null}
                </div>
              ))}
            </CardContent>
          )}
        </Card>
      )}

      {/* 沟通纪要草稿 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            沟通纪要草稿
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!summaryDraft ? (
            <div className="text-center py-4">
              <p className="text-sm text-gray-500 mb-3">
                基于本次查看的内容和客户信息，自动生成沟通纪要
              </p>
              <Button
                onClick={generateSummaryDraft}
                disabled={isGenerating}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    正在生成...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-2" />
                    生成纪要草稿
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <Textarea
                value={summaryDraft}
                onChange={(e) => setSummaryDraft(e.target.value)}
                className="min-h-[200px] font-mono text-sm"
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={async () => {
                    setIsSaving(true);
                    try {
                      const res = await fetch('/api/meeting-notes', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          customer_id: customer.id,
                          customer_name: customer.name,
                          meeting_topic: extractTopicFromDraft(summaryDraft),
                          summary_draft: summaryDraft,
                        }),
                      });
                      const result = await res.json();
                      if (result.success) {
                        alert('纪要已保存到历史记录');
                        setSummaryDraft(''); // 清空草稿，回到初始状态
                        await loadHistoryNotes();
                      }
                    } catch {
                      alert('保存失败');
                    } finally {
                      setIsSaving(false);
                    }
                  }}
                  disabled={isSaving}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  保存并继续添加
                </Button>
                <p className="text-xs text-gray-500 self-center">
                  保存后可继续添加新纪要
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 极轻反馈输入 */}
      <Card>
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

          <Button
            onClick={handleSubmit}
            disabled={!selectedConcern || !selectedProgress}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
          >
            确认并获取建议
          </Button>
        </CardContent>
      </Card>

      {/* 下一步建议 */}
      {suggestedNextStep && !isSubmitted && (
        <Card ref={nextStepRef} className="border-l-4 border-l-green-500">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              下一步建议
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
              <p className="font-medium text-amber-800">{suggestedNextStep}</p>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">其他可选方案：</p>
              {NEXT_STEP_SUGGESTIONS.filter(
                (s) => !suggestedNextStep.includes(s.type)
              )
                .slice(0, 3)
                .map((suggestion) => {
                  const Icon = suggestion.icon;
                  return (
                    <div
                      key={suggestion.type}
                      className={`p-3 rounded-lg border ${suggestion.color} flex items-center gap-3 cursor-pointer hover:shadow-sm transition-shadow`}
                      onClick={() => setSuggestedNextStep(suggestion.type)}
                    >
                      <Icon className={`h-5 w-5 ${suggestion.iconColor}`} />
                      <div>
                        <p className="font-medium text-sm">{suggestion.type}</p>
                        <p className="text-xs text-gray-600">
                          {suggestion.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>

            <Button
              onClick={handleConfirmAndSave}
              disabled={isSaving}
              className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  保存中...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  确认并保存纪要
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* 提交成功 */}
      {isSubmitted && (
        <Card className="border-l-4 border-l-emerald-500 bg-emerald-50">
          <CardContent className="py-6 text-center">
            <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-emerald-600" />
            <p className="font-medium text-emerald-800">纪要已保存</p>
            <p className="text-sm text-emerald-600 mt-1">
              系统将在合适的时机提醒您跟进
            </p>
            <Button
              variant="outline"
              className="mt-4 border-emerald-300 text-emerald-700"
              onClick={() => {
                setIsSubmitted(false);
                setSummaryDraft('');
                setSelectedConcern('');
                setSelectedProgress('');
                setSuggestedNextStep('');
              }}
            >
              继续添加新纪要
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
