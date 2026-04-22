'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Search, 
  Filter,
  Phone,
  MessageCircle,
  Calendar,
  TrendingUp,
  Clock,
  ArrowUpDown
} from 'lucide-react';
import { Customer, DailyRecommendation } from '@/types/marketing';
import { useState, useMemo } from 'react';

interface CustomerListEnhancedProps {
  customers: Customer[];
  recommendations: DailyRecommendation[];
  onCustomerClick: (customerId: string) => void;
}

type SortField = 'name' | 'totalAssets' | 'lastContactDate' | 'priority';
type SortOrder = 'asc' | 'desc';

export function CustomerListEnhanced({
  customers,
  recommendations,
  onCustomerClick,
}: CustomerListEnhancedProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('priority');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // 创建客户推荐映射
  const recommendationMap = useMemo(() => {
    const map = new Map<string, DailyRecommendation>();
    recommendations.forEach((rec) => {
      map.set(rec.customer.id, rec);
    });
    return map;
  }, [recommendations]);

  // 过滤和排序
  const filteredCustomers = useMemo(() => {
    let result = customers.filter((c) => {
      const matchesSearch =
        c.name.includes(searchQuery) ||
        c.phone.includes(searchQuery);
      
      const rec = recommendationMap.get(c.id);
      
      if (filterType === 'all') return matchesSearch;
      if (filterType === 'recommended') return matchesSearch && rec?.isRecommendedToday;
      if (filterType === 'notRecommended') return matchesSearch && rec && !rec.isRecommendedToday;
      if (filterType === 'highPriority') return matchesSearch && c.custLevel === '钻石客户';
      
      return matchesSearch;
    });

    // 排序
    result.sort((a, b) => {
      const recA = recommendationMap.get(a.id);
      const recB = recommendationMap.get(b.id);
      
      let compareValue = 0;
      
      switch (sortField) {
        case 'name':
          compareValue = a.name.localeCompare(b.name);
          break;
        case 'totalAssets':
          compareValue = a.totalAssets - b.totalAssets;
          break;
        case 'lastContactDate':
          compareValue = new Date(a.lastContactDate).getTime() - new Date(b.lastContactDate).getTime();
          break;
        case 'priority':
          // 优先排序：今天推荐的 > 钻石客户 > 其他
          const priorityA = (recA?.isRecommendedToday ? 3 : recA ? 1 : 0) + (a.custLevel === '钻石客户' ? 2 : 0);
          const priorityB = (recB?.isRecommendedToday ? 3 : recB ? 1 : 0) + (b.custLevel === '钻石客户' ? 2 : 0);
          compareValue = priorityB - priorityA;
          break;
      }
      
      return sortOrder === 'asc' ? compareValue : -compareValue;
    });

    return result;
  }, [customers, searchQuery, filterType, sortField, sortOrder, recommendationMap]);

  const getContactIcon = (method: string) => {
    switch (method) {
      case '电话':
        return <Phone className="h-3 w-3" />;
      case '微信':
        return <MessageCircle className="h-3 w-3" />;
      case '面谈':
        return <Calendar className="h-3 w-3" />;
      default:
        return <MessageCircle className="h-3 w-3" />;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return '今天';
    if (diffDays === 1) return '昨天';
    if (diffDays < 7) return `${diffDays}天前`;
    return dateStr;
  };

  const formatAssets = (assets: number) => {
    if (assets >= 100000000) {
      return (assets / 100000000).toFixed(1) + '亿';
    }
    if (assets >= 10000) {
      return (assets / 10000).toFixed(0) + '万';
    }
    return assets.toLocaleString();
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-6">
      {/* 搜索和筛选 */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="搜索客户姓名或手机号..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={filterType === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('all')}
              >
                全部客户
              </Button>
              <Button
                variant={filterType === 'recommended' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('recommended')}
              >
                今日推荐
              </Button>
              <Button
                variant={filterType === 'highPriority' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('highPriority')}
              >
                钻石客户
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 排序控制 */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <ArrowUpDown className="h-4 w-4" />
        <span>排序：</span>
        {[
          { field: 'priority' as SortField, label: '优先级' },
          { field: 'name' as SortField, label: '姓名' },
          { field: 'totalAssets' as SortField, label: '资产' },
          { field: 'lastContactDate' as SortField, label: '最近联系' },
        ].map(({ field, label }) => (
          <button
            key={field}
            onClick={() => handleSort(field)}
            className={`px-2 py-1 rounded ${
              sortField === field
                ? 'bg-blue-100 text-blue-700 font-medium'
                : 'hover:bg-gray-100'
            }`}
          >
            {label} {sortField === field && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
        ))}
      </div>

      {/* 客户列表 */}
      <div className="space-y-3">
        {filteredCustomers.map((customer) => {
          const rec = recommendationMap.get(customer.id);
          
          return (
            <Card
              key={customer.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                rec?.isRecommendedToday ? 'border-l-4 border-l-blue-500' : ''
              }`}
              onClick={() => onCustomerClick(customer.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">{customer.name}</span>
                      <Badge
                        variant={customer.custLevel === '钻石客户' ? 'default' : 'secondary'}
                        className={`text-xs ${
                          customer.custLevel === '钻石客户'
                            ? 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                            : ''
                        }`}
                      >
                        {customer.custLevel}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {customer.riskLevel}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {customer.investmentExperience}
                      </Badge>
                    </div>

                    {/* 一句话推荐理由 */}
                    {rec && (
                      <div className={`p-2 rounded text-sm ${
                        rec.isRecommendedToday 
                          ? 'bg-blue-50 text-blue-700' 
                          : 'bg-gray-50 text-gray-600'
                      }`}>
                        <span className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          {rec.isRecommendedToday ? rec.reason : rec.notRecommendedReason || rec.reason}
                        </span>
                      </div>
                    )}

                    {/* 详细信息 */}
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3 text-green-600" />
                        {formatAssets(customer.totalAssets)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDate(customer.lastContactDate)} {customer.lastContactType}
                      </span>
                      {rec?.isRecommendedToday && (
                        <>
                          <span className="flex items-center gap-1 text-blue-600">
                            {getContactIcon(rec.contactMethod)}
                            建议{rec.contactMethod}
                          </span>
                          <span className="flex items-center gap-1 text-blue-600">
                            {rec.suggestedTheme}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <Button variant="ghost" size="sm" className="ml-4">
                    查看详情
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {filteredCustomers.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Filter className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>没有找到符合条件的客户</p>
          </div>
        )}
      </div>
    </div>
  );
}
