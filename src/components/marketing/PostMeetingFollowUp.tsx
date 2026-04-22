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
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Customer, RecommendationCase } from '@/types/marketing';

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
  const nextStepRef = useRef<HTMLDivElement>(null);

  const generateSummaryDraft = async () => {
    setIsGenerating(true);
    
    // 模拟生成过程
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const draft = `【沟通纪要草稿】

客户：${customer.name}
沟通时间：${new Date().toLocaleDateString('zh-CN')}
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

  const handleConfirmAndSave = () => {
    setIsSubmitted(true);
    // 这里可以调用API保存纪要
  };

  return (
    <div className="space-y-4">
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
              <p className="text-xs text-gray-500">
                请检查并修改纪要内容，确认无误后可保存
              </p>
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
              className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              确认并保存纪要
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
          </CardContent>
        </Card>
      )}
    </div>
  );
}
