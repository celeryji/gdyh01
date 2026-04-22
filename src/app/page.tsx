'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutDashboard, Users, MessageSquare, Settings } from 'lucide-react';
import { HomeAIDashboard } from '@/components/marketing/HomeAIDashboard';
import { CustomerListEnhanced } from '@/components/marketing/CustomerListEnhanced';
import { CustomerDetail } from '@/components/marketing/CustomerDetail';
import { AIChatAssistant } from '@/components/marketing/AIChatAssistant';
import {
  mockCustomers,
  mockDailyRecommendations,
  mockDailyMaterials,
  mockMarketInsight,
  getRecommendationCase,
  getCustomerRecentChanges,
  getOpeningStatements,
  getObjectionResponses,
  mockProducts,
} from '@/data/mockData';
import { MarketingMaterial } from '@/types/marketing';

export default function MarketingAssistantPage() {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  const selectedCustomer = mockCustomers.find((c) => c.id === selectedCustomerId);

  const handleCustomerClick = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setActiveTab('customer');
  };

  const handleBackToList = () => {
    setSelectedCustomerId(null);
    setActiveTab('customers');
  };

  // 获取客户的物料
  const getCustomerMaterials = (customerId: string): MarketingMaterial[] => {
    const customer = mockCustomers.find((c) => c.id === customerId);
    if (!customer) return mockDailyMaterials;

    // 根据客户风险偏好筛选物料
    if (customer.riskLevel === '进取型' || customer.riskLevel === '激进型') {
      return mockDailyMaterials.filter((m) =>
        m.suitableCustomers.some((s) => s.includes('进取') || s.includes('平衡'))
      );
    }
    if (customer.riskLevel === '平衡型') {
      return mockDailyMaterials.filter((m) =>
        m.suitableCustomers.some((s) => s.includes('平衡') || s.includes('稳健'))
      );
    }
    return mockDailyMaterials;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">光</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">光大银行</h1>
                  <p className="text-xs text-gray-500">客户经理经营操作系统</p>
                </div>
              </div>
            </div>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
              <TabsList>
                <TabsTrigger value="dashboard" className="gap-2">
                  <LayoutDashboard className="h-4 w-4" />
                  经营总览
                </TabsTrigger>
                <TabsTrigger value="customers" className="gap-2">
                  <Users className="h-4 w-4" />
                  客户列表
                </TabsTrigger>
                <TabsTrigger value="assistant" className="gap-2">
                  <MessageSquare className="h-4 w-4" />
                  AI助手
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="container mx-auto px-6 py-6">
        {activeTab === 'dashboard' && !selectedCustomerId && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <HomeAIDashboard
                dailyRecommendations={mockDailyRecommendations}
                marketInsight={mockMarketInsight}
                dailyMaterials={mockDailyMaterials}
                onCustomerClick={handleCustomerClick}
              />
            </div>
            <div className="xl:col-span-1">
              <AIChatAssistant />
            </div>
          </div>
        )}

        {activeTab === 'customers' && !selectedCustomerId && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <CustomerListEnhanced
                customers={mockCustomers}
                recommendations={mockDailyRecommendations}
                onCustomerClick={handleCustomerClick}
              />
            </div>
            <div className="xl:col-span-1">
              <AIChatAssistant />
            </div>
          </div>
        )}

        {activeTab === 'assistant' && !selectedCustomerId && (
          <div className="max-w-2xl mx-auto">
            <AIChatAssistant />
          </div>
        )}

        {selectedCustomerId && selectedCustomer && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <CustomerDetail
                customer={selectedCustomer}
                recommendationCase={getRecommendationCase(selectedCustomerId)}
                recentChanges={getCustomerRecentChanges(selectedCustomerId)}
                openingStatements={getOpeningStatements(selectedCustomerId)}
                objectionResponses={getObjectionResponses()}
                materials={getCustomerMaterials(selectedCustomerId)}
                onBack={handleBackToList}
              />
            </div>
            <div className="xl:col-span-1">
              <AIChatAssistant
                customerContext={{
                  customerId: selectedCustomer.id,
                  customerName: selectedCustomer.name,
                  riskLevel: selectedCustomer.riskLevel,
                  totalAssets: selectedCustomer.totalAssets,
                }}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
