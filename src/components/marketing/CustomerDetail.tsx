'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import {
  ArrowLeft,
  User,
  TrendingUp,
  Clock,
  Phone,
  MessageCircle,
  Calendar,
  Lightbulb,
  AlertCircle,
  Copy,
  Check,
  ChevronRight,
  Sparkles,
  Image,
  PieChart as PieChartIcon,
} from 'lucide-react';
import {
  Customer,
  RecommendationCase,
  CustomerRecentChange,
  AIAssistantSuggestion,
  MarketingMaterial,
  AssetAllocation,
} from '@/types/marketing';
import { PostMeetingFollowUp } from './PostMeetingFollowUp';
import { useState } from 'react';

interface CustomerDetailProps {
  customer: Customer;
  recommendationCase: RecommendationCase | null;
  recentChanges: CustomerRecentChange[];
  openingStatements: AIAssistantSuggestion[];
  objectionResponses: { objection: string; response: string }[];
  materials: MarketingMaterial[];
  onBack: () => void;
}

export function CustomerDetail({
  customer,
  recommendationCase,
  recentChanges,
  openingStatements,
  objectionResponses,
  materials,
  onBack,
}: CustomerDetailProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedImageId, setCopiedImageId] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string>('服务型');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getChangeIcon = (type: string) => {
    switch (type) {
      case '资产变化':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case '产品到期':
        return <Clock className="h-4 w-4 text-amber-600" />;
      case '联系记录':
        return <Phone className="h-4 w-4 text-blue-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  // 图表颜色配置
  const CHART_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  const formatAssets = (assets: number) => {
    return assets.toLocaleString('zh-CN');
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case '保守型':
        return 'text-blue-600 bg-blue-50';
      case '稳健型':
        return 'text-green-600 bg-green-50';
      case '平衡型':
        return 'text-amber-600 bg-amber-50';
      case '进取型':
        return 'text-orange-600 bg-orange-50';
      case '激进型':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const filteredStatements = openingStatements.filter(
    (s) => s.style === selectedStyle
  );

  return (
    <div className="space-y-6">
      {/* 返回按钮 */}
      <Button variant="ghost" onClick={onBack} className="pl-0">
        <ArrowLeft className="h-4 w-4 mr-2" />
        返回客户列表
      </Button>

      {/* 客户概览 */}
      <Card className="border-l-4 border-l-blue-500">
        <CardContent className="pt-6">
          <div className="flex items-start justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                <User className="h-8 w-8 text-white" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold text-gray-900">{customer.name}</h2>
                  <Badge
                    variant={customer.custLevel === '钻石客户' ? 'default' : 'secondary'}
                    className={
                      customer.custLevel === '钻石客户'
                        ? 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                        : ''
                    }
                  >
                    {customer.custLevel}
                  </Badge>
                </div>
                <p className="text-gray-500">{customer.phone}</p>
                <div className="flex gap-2 flex-wrap">
                  <Badge className={getRiskColor(customer.riskLevel)}>
                    {customer.riskLevel}
                  </Badge>
                  <Badge variant="outline">{customer.investmentExperience}</Badge>
                  <Badge variant="outline">
                    <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
                    {formatAssets(customer.totalAssets)}元
                  </Badge>
                </div>
              </div>
            </div>
            <div className="text-right space-y-1">
              <p className="text-sm text-gray-500">最近联系</p>
              <p className="font-medium">{customer.lastContactDate}</p>
              <Badge variant="outline" className="mt-1">
                {customer.lastContactType}
              </Badge>
            </div>
          </div>

          {/* 资产配置图表 */}
          {customer.assetAllocation && (
            <div className="mt-6 pt-6 border-t">
              <div className="flex items-center gap-2 mb-4">
                <PieChartIcon className="h-5 w-5 text-blue-500" />
                <h3 className="font-semibold text-gray-900">资产配置情况</h3>
                <Badge variant="outline" className="ml-2">
                  总计: {formatAssets(customer.totalAssets)}元
                </Badge>
              </div>
              <div className="flex gap-6">
                {/* 饼图 */}
                <div className="w-48 h-40 flex-shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={customer.assetAllocation.categories}
                        dataKey="percentage"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={35}
                        outerRadius={60}
                        paddingAngle={2}
                      >
                        {customer.assetAllocation.categories.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => [`${value}%`, '占比']}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* 图例和概要 */}
                <div className="flex-1">
                  <div className="flex flex-wrap gap-3 mb-3">
                    {customer.assetAllocation.categories.map((item, index) => (
                      <div key={item.name} className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                        />
                        <span className="text-sm text-gray-700">
                          {item.name}: {item.percentage}% ({formatAssets(item.value)}元)
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                      <span className="font-medium">配置分析：</span>
                      {customer.assetAllocation.summary}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI 会前副驾标签页 */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">客户动态</TabsTrigger>
          <TabsTrigger value="recommendation">推荐产品</TabsTrigger>
          <TabsTrigger value="scripts">话术辅助</TabsTrigger>
          <TabsTrigger value="materials">物料支持</TabsTrigger>
          <TabsTrigger value="followup">会后跟进</TabsTrigger>
        </TabsList>

        {/* 客户近期变化 */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                客户近期动态
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentChanges.map((change, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${
                      change.importance === '高'
                        ? 'bg-red-50 border-red-200'
                        : change.importance === '中'
                        ? 'bg-amber-50 border-amber-200'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {getChangeIcon(change.type)}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium">{change.type}</span>
                          <span className="text-sm text-gray-500">{change.date}</span>
                        </div>
                        <p className="text-gray-700">{change.description}</p>
                      </div>
                      {change.importance === '高' && (
                        <Badge variant="destructive" className="text-xs">
                          重要
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 本次建议 */}
          {recommendationCase && (
            <Card className="border-l-4 border-l-green-500">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-green-500" />
                  本次建议主题
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-green-600">{recommendationCase.recommendationGoal}</Badge>
                      <Badge variant="outline">
                        {recommendationCase.suggestedContactMethod}
                      </Badge>
                    </div>
                    <p className="text-green-800">{recommendationCase.reason}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="font-medium text-green-800 mb-2">建议聊</p>
                      <p className="text-sm text-green-700">
                        {recommendationCase.recommendedProducts.map((p) => p.name).join('、')}
                      </p>
                    </div>
                    <div className="p-4 bg-red-50 rounded-lg">
                      <p className="font-medium text-red-800 mb-2">不建议聊</p>
                      <p className="text-sm text-red-700">
                        {recommendationCase.notRecommendedItems.join('、')}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* 推荐产品 */}
        <TabsContent value="recommendation" className="space-y-4">
          {recommendationCase ? (
            <>
              {/* 推荐产品 */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">推荐产品</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recommendationCase.recommendedProducts.map((product) => (
                      <div
                        key={product.id}
                        className="p-4 bg-gradient-to-r from-blue-50 to-white rounded-lg border border-blue-100"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-blue-900">{product.name}</span>
                          <Badge>{product.type}</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">预期收益：</span>
                            <span className="font-medium">{product.expectedReturn}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">风险等级：</span>
                            <span className="font-medium">{product.riskLevel}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">起购金额：</span>
                            <span className="font-medium">
                              {product.minInvestment.toLocaleString()}元
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500">期限：</span>
                            <span className="font-medium">{product.term}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-3">
                          {product.keyFeatures.map((feature) => (
                            <Badge key={feature} variant="secondary" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* 证据链 */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-blue-500" />
                    推荐依据（证据链）
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recommendationCase.evidenceChain.map((evidence, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium text-sm">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">{evidence.type}</span>
                            <Badge
                              variant={
                                evidence.impact === '高'
                                  ? 'destructive'
                                  : evidence.impact === '中'
                                  ? 'default'
                                  : 'secondary'
                              }
                              className="text-xs"
                            >
                              {evidence.impact}影响
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">{evidence.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* 说服路径 */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">说服路径</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recommendationCase.persuasionLogic.map((step) => (
                      <div key={step.step} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-semibold">
                            {step.step}
                          </div>
                          {step.step < recommendationCase.persuasionLogic.length && (
                            <div className="w-0.5 h-full bg-green-200 mt-2" />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <p className="text-gray-800">{step.content}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            触发：{step.trigger}
                          </p>
                          {step.objectionHandling && (
                            <p className="text-sm text-amber-600 mt-2 p-2 bg-amber-50 rounded">
                              异议处理：{step.objectionHandling}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* 风险边界 */}
              <Card className="border-l-4 border-l-red-500">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-red-500" />
                    风险边界
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {recommendationCase.riskBoundary.map((boundary, index) => (
                      <div key={index} className="flex items-center gap-2 text-red-700">
                        <span className="w-2 h-2 rounded-full bg-red-500" />
                        <span>{boundary}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-gray-500">
                <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>暂无推荐产品</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* 话术辅助 */}
        <TabsContent value="scripts" className="space-y-4">
          {/* 开场话术 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">开场建议</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {['服务型', '专业型', '关系维护型'].map((style) => (
                  <Button
                    key={style}
                    variant={selectedStyle === style ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedStyle(style)}
                    className="text-sm"
                  >
                    {style}
                  </Button>
                ))}
              </div>
              <div className="space-y-3">
                {filteredStatements.map((statement, index) => (
                  <div
                    key={index}
                    className="p-4 bg-blue-50 rounded-lg border border-blue-100 relative"
                  >
                    <p className="text-blue-800 pr-16">{statement.content}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() =>
                        copyToClipboard(statement.content, `opening-${index}`)
                      }
                    >
                      {copiedId === `opening-${index}` ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 异议应对 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">常见异议应对</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {objectionResponses.map((obj, index) => (
                  <div key={index} className="border rounded-lg overflow-hidden">
                    <div className="p-3 bg-red-50 border-b border-red-100">
                      <p className="font-medium text-red-800">
                        <AlertCircle className="h-4 w-4 inline mr-2" />
                        客户说：{obj.objection}
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 relative">
                      <p className="text-green-800 pr-10">{obj.response}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={() =>
                          copyToClipboard(obj.response, `objection-${index}`)
                        }
                      >
                        {copiedId === `objection-${index}` ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 物料支持 */}
        <TabsContent value="materials" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">可发给客户的物料</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {materials.map((material) => (
                  <div
                    key={material.id}
                    className="flex bg-white rounded-lg border border-gray-200 overflow-hidden"
                    style={{ height: material.imageUrl ? '200px' : 'auto' }}
                  >
                    {material.imageUrl && (
                      <div className="w-48 flex-shrink-0 bg-gray-50 h-full">
                        <img
                          src={material.imageUrl}
                          alt={material.type}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}
                    <div className="flex-1 p-4 flex flex-col overflow-hidden">
                      <div className="flex items-center justify-between mb-2 flex-shrink-0">
                        <Badge variant="outline">{material.type}</Badge>
                        <div className="flex items-center gap-2">
                          {material.imageUrl && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                navigator.clipboard.writeText(material.imageUrl || '');
                                setCopiedImageId(material.id);
                                setTimeout(() => setCopiedImageId(null), 2000);
                              }}
                              className="h-8 px-2 text-xs"
                            >
                              {copiedImageId === material.id ? (
                                <>
                                  <Check className="h-3 w-3 mr-1 text-green-600" />
                                  已复制
                                </>
                              ) : (
                                <>
                                  <Image className="h-3 w-3 mr-1" />
                                  图
                                </>
                              )}
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyToClipboard(material.content, material.id)}
                          >
                            {copiedId === material.id ? (
                              <>
                                <Check className="h-4 w-4 mr-1 text-green-600" />
                                已复制
                              </>
                            ) : (
                              <>
                                <Copy className="h-4 w-4 mr-1" />
                                文
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-transparent hover:scrollbar-thumb-slate-300 scrollbar-track-transparent">
                        {material.content}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-3 flex-shrink-0">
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
        </TabsContent>

        {/* 会后跟进 */}
        <TabsContent value="followup">
          <PostMeetingFollowUp
            customer={customer}
            recommendationCase={recommendationCase}
            objectionResponses={objectionResponses}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
