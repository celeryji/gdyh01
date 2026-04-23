'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Phone, 
  MessageCircle, 
  Calendar, 
  TrendingUp,
  Lightbulb,
  Copy,
  Send,
  Image
} from 'lucide-react';
import { DailyRecommendation, MarketingMaterial, MarketInsight } from '@/types/marketing';

interface HomeAIDashboardProps {
  dailyRecommendations: DailyRecommendation[];
  marketInsight: MarketInsight;
  dailyMaterials: MarketingMaterial[];
  onCustomerClick: (customerId: string) => void;
}

export function HomeAIDashboard({
  dailyRecommendations,
  marketInsight,
  dailyMaterials,
  onCustomerClick,
}: HomeAIDashboardProps) {
  const todayRecommended = dailyRecommendations.filter((r) => r.isRecommendedToday);
  
  const getContactIcon = (method: string) => {
    switch (method) {
      case '电话':
        return <Phone className="h-4 w-4" />;
      case '微信':
        return <MessageCircle className="h-4 w-4" />;
      case '面谈':
        return <Calendar className="h-4 w-4" />;
      default:
        return <MessageCircle className="h-4 w-4" />;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-6">
      {/* 顶部欢迎区域 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            欢迎回来，李经理
          </h1>
          <p className="text-gray-500 mt-1">
            {new Date().toLocaleDateString('zh-CN', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              weekday: 'long'
            })}
          </p>
        </div>
        <Badge variant="outline" className="text-green-600 border-green-600 bg-green-50">
          <TrendingUp className="h-3 w-3 mr-1" />
          AI 经营副驾已就绪
        </Badge>
      </div>

      {/* 今日AI精准日程 */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              今日 AI 精准日程
            </CardTitle>
            <Badge variant="secondary">{todayRecommended.length} 位客户待联系</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {todayRecommended.map((rec, index) => (
              <div
                key={rec.customer.id}
                className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-white rounded-lg border border-blue-100 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => onCustomerClick(rec.customer.id)}
              >
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-bold text-blue-600">{index + 1}</span>
                    <span className="text-xs text-gray-500">优先级</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{rec.customer.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {rec.customer.custLevel}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {rec.customer.riskLevel}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{rec.reason}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        {getContactIcon(rec.contactMethod)}
                        {rec.contactMethod}
                      </span>
                      <span>{rec.recommendedContactTime}</span>
                      <span className="flex items-center gap-1">
                        <Lightbulb className="h-3 w-3 text-amber-500" />
                        {rec.suggestedTheme}
                      </span>
                    </div>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="ml-4">
                  查看详情
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 今日市场与主推逻辑 */}
      <Card className="border-l-4 border-l-amber-500">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-600" />
            今日市场与主推逻辑
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
              <p className="text-amber-800 font-medium">{marketInsight.oneLineSummary}</p>
              <p className="text-amber-700 text-sm mt-2">{marketInsight.customerImplication}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-blue-800 font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                {marketInsight.keyMessage}
              </p>
            </div>
            <div className="flex gap-4 text-sm">
              <div className="flex-1 p-3 bg-green-50 rounded-lg">
                <p className="text-green-700 font-medium mb-2">适合推荐</p>
                <div className="flex flex-wrap gap-1">
                  {marketInsight.suitableCustomers.map((c) => (
                    <Badge key={c} variant="secondary" className="text-xs">
                      {c}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="flex-1 p-3 bg-red-50 rounded-lg">
                <p className="text-red-700 font-medium mb-2">暂不推荐</p>
                <div className="flex flex-wrap gap-1">
                  {marketInsight.notSuitableFor.map((c) => (
                    <Badge key={c} variant="secondary" className="text-xs">
                      {c}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 今日可发物料 */}
      <Card className="border-l-4 border-l-green-500">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Send className="h-5 w-5 text-green-600" />
            今日可发物料
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dailyMaterials.map((material) => (
              <div
                key={material.id}
                className="flex bg-white rounded-lg border border-gray-200 overflow-hidden"
                style={{ height: material.imageUrl ? '180px' : 'auto' }}
              >
                {material.imageUrl && (
                  <div className="w-40 flex-shrink-0 bg-gray-50 h-full">
                    <img
                      src={material.imageUrl}
                      alt={material.type}
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                <div className="flex-1 p-3 flex flex-col overflow-hidden">
                  <div className="flex items-center justify-between mb-2 flex-shrink-0">
                    <Badge variant="outline" className="text-xs">
                      {material.type}
                    </Badge>
                    <div className="flex items-center gap-1">
                      {material.imageUrl && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(material.imageUrl || '')}
                          className="h-7 px-2 text-xs"
                          title="复制图片链接"
                        >
                          <Image className="h-3 w-3 mr-1" />
                          图
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(material.content)}
                        className="h-7 px-2 text-xs"
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        文
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-transparent hover:scrollbar-thumb-slate-300 scrollbar-track-transparent">
                    {material.content}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2 flex-shrink-0">
                    {material.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded whitespace-nowrap"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
