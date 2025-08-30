import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  Filter,
  Search,
  CreditCard,
  Bank,
  PieChart,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  FileText,
  Settings,
  RefreshCw,
  Target,
  Award,
  Users,
  Star,
  Zap
} from 'lucide-react';

interface EarningsData {
  id: string;
  amount: number;
  currency: string;
  type: 'session' | 'bonus' | 'referral' | 'package' | 'tip';
  status: 'pending' | 'processing' | 'paid' | 'failed' | 'refunded';
  date: Date;
  sessionId?: string;
  sessionTitle?: string;
  menteeId?: string;
  menteeName?: string;
  paymentMethod: 'stripe' | 'paypal' | 'bank_transfer' | 'crypto';
  processingFee: number;
  platformFee: number;
  netAmount: number;
  paidAt?: Date;
  description?: string;
  tags: string[];
}

interface PayoutData {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  requestedAt: Date;
  processedAt?: Date;
  method: 'bank_transfer' | 'paypal' | 'stripe';
  accountDetails: string;
  transactionId?: string;
  fee: number;
  netAmount: number;
}

interface EarningsStats {
  totalEarnings: number;
  thisMonth: number;
  lastMonth: number;
  thisYear: number;
  pendingAmount: number;
  availableForPayout: number;
  totalSessions: number;
  averagePerSession: number;
  highestEarningDay: number;
  growthRate: number;
  topEarningMonth: string;
  totalPayouts: number;
}

interface EarningsTrackerProps {
  userRole: 'mentor' | 'mentee';
  earnings?: EarningsData[];
  payouts?: PayoutData[];
  onRequestPayout?: (amount: number, method: string) => void;
  onExportData?: (format: 'csv' | 'pdf', dateRange: { start: Date; end: Date }) => void;
}

export const EarningsTracker: React.FC<EarningsTrackerProps> = ({
  userRole,
  earnings = [],
  payouts = [],
  onRequestPayout,
  onExportData
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'earnings' | 'payouts' | 'analytics'>('overview');
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'quarter' | 'year' | 'all'>('month');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState<PayoutData | null>(null);

  // Mock earnings data
  const mockEarnings: EarningsData[] = [
    {
      id: '1',
      amount: 85,
      currency: 'USD',
      type: 'session',
      status: 'paid',
      date: new Date(2024, 0, 15, 14, 0),
      sessionId: 'sess_1',
      sessionTitle: 'React Performance Optimization',
      menteeId: 'mentee_1',
      menteeName: 'Sarah Wilson',
      paymentMethod: 'stripe',
      processingFee: 2.75,
      platformFee: 8.50,
      netAmount: 73.75,
      paidAt: new Date(2024, 0, 15, 15, 30),
      description: 'One-on-one mentoring session',
      tags: ['react', 'performance', 'frontend']
    },
    {
      id: '2',
      amount: 95,
      currency: 'USD',
      type: 'session',
      status: 'paid',
      date: new Date(2024, 0, 12, 10, 0),
      sessionId: 'sess_2',
      sessionTitle: 'Career Strategy Discussion',
      menteeId: 'mentee_2',
      menteeName: 'John Smith',
      paymentMethod: 'paypal',
      processingFee: 2.85,
      platformFee: 9.50,
      netAmount: 82.65,
      paidAt: new Date(2024, 0, 12, 11, 15),
      description: 'Career guidance and planning session',
      tags: ['career', 'strategy', 'planning']
    },
    {
      id: '3',
      amount: 110,
      currency: 'USD',
      type: 'session',
      status: 'processing',
      date: new Date(2024, 0, 18, 16, 0),
      sessionId: 'sess_3',
      sessionTitle: 'System Design Interview Prep',
      menteeId: 'mentee_3',
      menteeName: 'Emily Davis',
      paymentMethod: 'stripe',
      processingFee: 3.50,
      platformFee: 11.00,
      netAmount: 95.50,
      description: 'Mock interview and system design practice',
      tags: ['system-design', 'interview', 'architecture']
    },
    {
      id: '4',
      amount: 50,
      currency: 'USD',
      type: 'bonus',
      status: 'paid',
      date: new Date(2024, 0, 10),
      paymentMethod: 'stripe',
      processingFee: 1.50,
      platformFee: 0,
      netAmount: 48.50,
      paidAt: new Date(2024, 0, 10, 12, 0),
      description: 'Monthly top mentor bonus',
      tags: ['bonus', 'achievement']
    },
    {
      id: '5',
      amount: 25,
      currency: 'USD',
      type: 'referral',
      status: 'paid',
      date: new Date(2024, 0, 8),
      paymentMethod: 'paypal',
      processingFee: 0.75,
      platformFee: 0,
      netAmount: 24.25,
      paidAt: new Date(2024, 0, 8, 9, 30),
      description: 'Referral bonus for new mentor signup',
      tags: ['referral', 'bonus']
    }
  ];

  const mockPayouts: PayoutData[] = [
    {
      id: 'payout_1',
      amount: 500,
      currency: 'USD',
      status: 'completed',
      requestedAt: new Date(2024, 0, 1),
      processedAt: new Date(2024, 0, 3),
      method: 'bank_transfer',
      accountDetails: 'Bank Account ****1234',
      transactionId: 'TXN_123456789',
      fee: 5.00,
      netAmount: 495.00
    },
    {
      id: 'payout_2',
      amount: 300,
      currency: 'USD',
      status: 'processing',
      requestedAt: new Date(2024, 0, 15),
      method: 'paypal',
      accountDetails: 'PayPal account (****@email.com)',
      fee: 3.00,
      netAmount: 297.00
    },
    {
      id: 'payout_3',
      amount: 750,
      currency: 'USD',
      status: 'pending',
      requestedAt: new Date(2024, 0, 20),
      method: 'stripe',
      accountDetails: 'Stripe Express account',
      fee: 7.50,
      netAmount: 742.50
    }
  ];

  const allEarnings = [...earnings, ...mockEarnings];
  const allPayouts = [...payouts, ...mockPayouts];

  // Calculate stats
  const calculateStats = (): EarningsStats => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const thisMonthEarnings = allEarnings.filter(e => {
      const earningDate = new Date(e.date);
      return earningDate.getMonth() === currentMonth && 
             earningDate.getFullYear() === currentYear &&
             e.status === 'paid';
    });

    const lastMonthEarnings = allEarnings.filter(e => {
      const earningDate = new Date(e.date);
      const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      return earningDate.getMonth() === lastMonth && 
             earningDate.getFullYear() === lastMonthYear &&
             e.status === 'paid';
    });

    const thisYearEarnings = allEarnings.filter(e => {
      const earningDate = new Date(e.date);
      return earningDate.getFullYear() === currentYear && e.status === 'paid';
    });

    const totalEarnings = allEarnings
      .filter(e => e.status === 'paid')
      .reduce((sum, e) => sum + e.netAmount, 0);

    const thisMonthAmount = thisMonthEarnings.reduce((sum, e) => sum + e.netAmount, 0);
    const lastMonthAmount = lastMonthEarnings.reduce((sum, e) => sum + e.netAmount, 0);
    const thisYearAmount = thisYearEarnings.reduce((sum, e) => sum + e.netAmount, 0);

    const pendingAmount = allEarnings
      .filter(e => ['pending', 'processing'].includes(e.status))
      .reduce((sum, e) => sum + e.netAmount, 0);

    const completedPayouts = allPayouts
      .filter(p => p.status === 'completed')
      .reduce((sum, p) => sum + p.amount, 0);

    const availableForPayout = totalEarnings - completedPayouts - pendingAmount;

    const sessionEarnings = allEarnings.filter(e => e.type === 'session' && e.status === 'paid');
    const averagePerSession = sessionEarnings.length > 0 ? 
      sessionEarnings.reduce((sum, e) => sum + e.netAmount, 0) / sessionEarnings.length : 0;

    const growthRate = lastMonthAmount > 0 ? 
      ((thisMonthAmount - lastMonthAmount) / lastMonthAmount) * 100 : 0;

    return {
      totalEarnings,
      thisMonth: thisMonthAmount,
      lastMonth: lastMonthAmount,
      thisYear: thisYearAmount,
      pendingAmount,
      availableForPayout: Math.max(availableForPayout, 0),
      totalSessions: sessionEarnings.length,
      averagePerSession,
      highestEarningDay: Math.max(...allEarnings.map(e => e.netAmount)),
      growthRate,
      topEarningMonth: 'January', // This would be calculated from data
      totalPayouts: allPayouts.filter(p => p.status === 'completed').length
    };
  };

  const stats = calculateStats();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
      case 'completed':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
      case 'processing':
        return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'failed':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
      case 'refunded':
        return 'text-orange-600 bg-orange-100 dark:bg-orange-900/20 dark:text-orange-400';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'session':
        return <Calendar className="w-4 h-4" />;
      case 'bonus':
        return <Award className="w-4 h-4" />;
      case 'referral':
        return <Users className="w-4 h-4" />;
      case 'package':
        return <Star className="w-4 h-4" />;
      case 'tip':
        return <Zap className="w-4 h-4" />;
      default:
        return <DollarSign className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number, currency: string = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <DollarSign className="w-8 h-8 text-green-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Earnings Tracker
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Monitor your mentoring income and payouts
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            >
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
              <option value="all">All Time</option>
            </select>
            
            <button
              onClick={() => onExportData?.('pdf', { start: new Date(), end: new Date() })}
              className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
            
            {userRole === 'mentor' && stats.availableForPayout > 0 && (
              <button
                onClick={() => setShowPayoutModal(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <Bank className="w-4 h-4" />
                <span>Request Payout</span>
              </button>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(stats.totalEarnings)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Earnings</div>
          </div>
          
          <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(stats.thisMonth)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">This Month</div>
            {stats.growthRate !== 0 && (
              <div className={`text-xs flex items-center justify-center space-x-1 mt-1 ${
                stats.growthRate > 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {stats.growthRate > 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                <span>{Math.abs(stats.growthRate).toFixed(1)}%</span>
              </div>
            )}
          </div>
          
          <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {formatCurrency(stats.availableForPayout)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Available</div>
          </div>
          
          <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">
              {formatCurrency(stats.pendingAmount)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Pending</div>
          </div>
          
          <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">
              {stats.totalSessions}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Sessions</div>
          </div>
          
          <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(stats.averagePerSession)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Avg/Session</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
        <div className="border-b border-gray-200 dark:border-slate-700">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'earnings', label: 'Earnings', icon: DollarSign },
              { id: 'payouts', label: 'Payouts', icon: Bank },
              { id: 'analytics', label: 'Analytics', icon: PieChart }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-green-500 text-green-600 dark:text-green-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Recent Earnings */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Recent Earnings
                </h3>
                <div className="space-y-3">
                  {allEarnings.slice(0, 5).map((earning) => (
                    <motion.div
                      key={earning.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700 rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          earning.type === 'session' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600' :
                          earning.type === 'bonus' ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600' :
                          earning.type === 'referral' ? 'bg-green-100 dark:bg-green-900/20 text-green-600' :
                          'bg-purple-100 dark:bg-purple-900/20 text-purple-600'
                        }`}>
                          {getTypeIcon(earning.type)}
                        </div>
                        
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {earning.sessionTitle || earning.description}
                          </h4>
                          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                            <span>{formatDate(earning.date)}</span>
                            {earning.menteeName && (
                              <>
                                <span>•</span>
                                <span>{earning.menteeName}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(earning.netAmount)}
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(earning.status)}`}>
                          {earning.status}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100">Best Month</p>
                      <p className="text-2xl font-bold">{stats.topEarningMonth}</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-200" />
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100">Highest Single Day</p>
                      <p className="text-2xl font-bold">{formatCurrency(stats.highestEarningDay)}</p>
                    </div>
                    <Target className="w-8 h-8 text-blue-200" />
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100">Total Payouts</p>
                      <p className="text-2xl font-bold">{stats.totalPayouts}</p>
                    </div>
                    <Bank className="w-8 h-8 text-purple-200" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Earnings Tab */}
          {activeTab === 'earnings' && (
            <div className="space-y-6">
              {/* Filters */}
              <div className="flex items-center space-x-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search earnings..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  />
                </div>
                
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                >
                  <option value="all">All Status</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="failed">Failed</option>
                </select>
                
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                >
                  <option value="all">All Types</option>
                  <option value="session">Sessions</option>
                  <option value="bonus">Bonuses</option>
                  <option value="referral">Referrals</option>
                  <option value="package">Packages</option>
                </select>
              </div>

              {/* Earnings Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-slate-700">
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Date</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Type</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Description</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Amount</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Fees</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Net</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allEarnings
                      .filter(earning => {
                        const matchesSearch = searchTerm === '' || 
                          earning.sessionTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          earning.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          earning.menteeName?.toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesStatus = filterStatus === 'all' || earning.status === filterStatus;
                        const matchesType = filterType === 'all' || earning.type === filterType;
                        return matchesSearch && matchesStatus && matchesType;
                      })
                      .map((earning) => (
                        <tr key={earning.id} className="border-b border-gray-100 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700">
                          <td className="py-3 px-4 text-gray-900 dark:text-white">
                            {formatDate(earning.date)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              {getTypeIcon(earning.type)}
                              <span className="text-gray-900 dark:text-white capitalize">
                                {earning.type}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <div className="text-gray-900 dark:text-white">
                                {earning.sessionTitle || earning.description}
                              </div>
                              {earning.menteeName && (
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                  with {earning.menteeName}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">
                            {formatCurrency(earning.amount)}
                          </td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                            {formatCurrency(earning.processingFee + earning.platformFee)}
                          </td>
                          <td className="py-3 px-4 font-semibold text-green-600">
                            {formatCurrency(earning.netAmount)}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(earning.status)}`}>
                              {earning.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Payouts Tab */}
          {activeTab === 'payouts' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Payout History
                </h3>
                {userRole === 'mentor' && stats.availableForPayout > 0 && (
                  <button
                    onClick={() => setShowPayoutModal(true)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Request New Payout
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                  <div className="text-2xl font-bold text-blue-600">
                    {formatCurrency(stats.availableForPayout)}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Available for Payout</div>
                </div>
                
                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
                  <div className="text-2xl font-bold text-yellow-600">
                    {allPayouts.filter(p => p.status === 'processing').length}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Processing</div>
                </div>
                
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(allPayouts.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0))}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Total Paid Out</div>
                </div>
              </div>

              <div className="space-y-4">
                {allPayouts.map((payout) => (
                  <motion.div
                    key={payout.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        payout.status === 'completed' ? 'bg-green-100 dark:bg-green-900/20 text-green-600' :
                        payout.status === 'processing' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600' :
                        payout.status === 'failed' ? 'bg-red-100 dark:bg-red-900/20 text-red-600' :
                        'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600'
                      }`}>
                        {payout.status === 'completed' ? <CheckCircle className="w-5 h-5" /> :
                         payout.status === 'processing' ? <Clock className="w-5 h-5" /> :
                         payout.status === 'failed' ? <AlertCircle className="w-5 h-5" /> :
                         <RefreshCw className="w-5 h-5" />}
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          {formatCurrency(payout.amount)} payout
                        </h4>
                        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                          <span>to {payout.accountDetails}</span>
                          <span>•</span>
                          <span>{formatDate(payout.requestedAt)}</span>
                          {payout.processedAt && (
                            <>
                              <span>•</span>
                              <span>Processed {formatDate(payout.processedAt)}</span>
                            </>
                          )}
                        </div>
                        {payout.transactionId && (
                          <div className="text-xs text-gray-500 dark:text-gray-500">
                            Transaction ID: {payout.transactionId}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(payout.netAmount)}
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(payout.status)}`}>
                        {payout.status}
                      </span>
                      <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        Fee: {formatCurrency(payout.fee)}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="text-center py-12">
                <PieChart className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Earnings Analytics
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Detailed analytics charts and insights will be implemented here
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Payout Request Modal */}
      <AnimatePresence>
        {showPayoutModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowPayoutModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Request Payout
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Available Amount
                  </label>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(stats.availableForPayout)}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Payout Method
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white">
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="paypal">PayPal</option>
                    <option value="stripe">Stripe Express</option>
                  </select>
                </div>
                
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-400">
                    Processing fee: $5.00 • Processing time: 2-3 business days
                  </p>
                </div>
                
                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={() => setShowPayoutModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      onRequestPayout?.(stats.availableForPayout, 'bank_transfer');
                      setShowPayoutModal(false);
                    }}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Request Payout
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
