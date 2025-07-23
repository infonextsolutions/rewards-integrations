import { useState, useEffect } from 'react'
import { TrendingUp, Users, DollarSign, Activity, CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react'
import { apiClient } from '../config/api'

export default function DashboardOverview() {
  const [stats, setStats] = useState({
    totalRevenue: '$0.00',
    activeUsers: '0',
    integrations: { online: 0, offline: 0, warning: 0 },
    recentTransactions: 0,
    revenueChange: '+0%',
    usersChange: '+0%',
    transactionsChange: '+0%'
  })
  const [integrationStatus, setIntegrationStatus] = useState([])
  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    loadDashboardData()
    // Refresh data every 30 seconds
    const interval = setInterval(loadDashboardData, 30000)
    return () => clearInterval(interval)
  }, [])

  const loadDashboardData = async () => {
    try {
      setError(null)
      await Promise.all([
        fetchDashboardStats(),
        checkIntegrationsHealth(),
        fetchRecentActivity()
      ])
      setLastUpdated(new Date())
    } catch (err) {
      console.error('Error loading dashboard data:', err)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const fetchDashboardStats = async () => {
    try {
      const response = await apiClient.get('/admin/dashboard/stats')
      if (response.data.success) {
        setStats(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      // Keep existing stats on error
    }
  }

  const fetchRecentActivity = async () => {
    try {
      // Fetch recent activities from different endpoints
      const [paymentRes, gamingRes, analyticsRes] = await Promise.all([
        apiClient.get('/admin/payments?limit=5'),
        apiClient.get('/admin/gaming/offers?limit=5'),
        apiClient.get('/admin/analytics/overview?period=1day')
      ])
      
      const activities = []
      
      if (paymentRes.data.success && paymentRes.data.data.length > 0) {
        activities.push(...paymentRes.data.data.map(payment => ({
          id: `payment-${payment.id}`,
          type: 'payment',
          title: `${payment.platform} payment processed`,
          description: `${payment.amount} ${payment.currency} - User #${payment.userId}`,
          timestamp: payment.createdAt,
          status: payment.status
        })))
      }
      
      if (gamingRes.data.success && gamingRes.data.data.length > 0) {
        activities.push(...gamingRes.data.data.map(offer => ({
          id: `gaming-${offer.id}`,
          type: 'gaming',
          title: `${offer.platform} ${offer.type} completed`,
          description: `${offer.reward} ${offer.currency} reward earned`,
          timestamp: offer.completedAt,
          status: offer.status
        })))
      }
      
      // Sort by timestamp and take latest 4
      activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      setRecentActivity(activities.slice(0, 4))
    } catch (error) {
      console.error('Error fetching recent activity:', error)
      setRecentActivity([])
    }
  }

  const checkIntegrationsHealth = async () => {
    const integrations = [
      { name: 'Adjust SDK', category: 'Analytics', endpoint: '/adjust/event', type: 'analytics' },
      { name: 'Firebase', category: 'Analytics', endpoint: '/firebase/event', type: 'analytics' },
      { name: 'MoEngage', category: 'Marketing', endpoint: '/analytics/moengage/segments', type: 'analytics' },
      { name: 'Superset', category: 'Analytics', endpoint: '/analytics/superset/dashboards', type: 'analytics' },
      { name: 'Tune', category: 'Analytics', endpoint: '/analytics/tune/stats', type: 'analytics' },
      { name: 'ByteBrew', category: 'Analytics', endpoint: '/analytics/bytebrew/analytics', type: 'analytics' },
      { name: 'Tipalti', category: 'Payments', endpoint: '/payments/tipalti/payee', type: 'payment' },
      { name: 'PayPay', category: 'Payments', endpoint: '/payments/paypay/payment', type: 'payment' },
      { name: 'Line Pay', category: 'Payments', endpoint: '/payments/linepay/request', type: 'payment' },
      { name: 'Kakao Pay', category: 'Payments', endpoint: '/payments/kakaopay/ready', type: 'payment' },
      { name: 'Papaya', category: 'Payments', endpoint: '/payments/papaya/billers', type: 'payment' },
      { name: 'BitLabs', category: 'Gaming', endpoint: '/gaming/bitlabs/surveys/test', type: 'gaming' },
      { name: 'Tapjoy', category: 'Gaming', endpoint: '/gaming/tapjoy/offers/test', type: 'gaming' },
      { name: 'Adjoe', category: 'Gaming', endpoint: '/gaming/adjoe/offers/test', type: 'gaming' },
      { name: 'Besitos', category: 'Gaming', endpoint: '/gaming/besitos/offers/test', type: 'gaming' },
      { name: 'AdGem', category: 'Gaming', endpoint: '/gaming/adgem/offers/test', type: 'gaming' },
      { name: 'AppSamurai', category: 'Gaming', endpoint: '/gaming/appsamurai/offers/test', type: 'gaming' },
      { name: 'AppLovin', category: 'Advertising', endpoint: '/ads/applovin/init', type: 'ads' },
      { name: 'Google Consent', category: 'Advertising', endpoint: '/ads/google-consent/status/test', type: 'ads' },
      { name: 'Cloudflare Bot Protection', category: 'Security', endpoint: '/fraud/cloudflare-bot', type: 'security' },
      { name: 'Google Play Integrity', category: 'Security', endpoint: '/fraud/google-play-integrity', type: 'security' },
      { name: 'Verisoul', category: 'Security', endpoint: '/fraud/verify-user', type: 'security' }
    ]

    const healthChecks = await Promise.allSettled(
      integrations.map(async (integration) => {
        try {
          const response = await apiClient.get(integration.endpoint, { timeout: 5000 })
          return {
            ...integration,
            status: response.status === 200 ? 'online' : 'warning',
            lastChecked: new Date(),
            responseTime: Date.now()
          }
        } catch (error) {
          return {
            ...integration,
            status: error.code === 'ECONNABORTED' ? 'warning' : 'offline',
            lastChecked: new Date(),
            error: error.message
          }
        }
      })
    )

    const results = healthChecks.map(result => result.value || result.reason)
    setIntegrationStatus(results)

    // Update stats based on health check results
    const online = results.filter(r => r.status === 'online').length
    const offline = results.filter(r => r.status === 'offline').length
    const warning = results.filter(r => r.status === 'warning').length

    setStats(prev => ({
      ...prev,
      integrations: { online, offline, warning }
    }))
  }

  const testAllIntegrations = async () => {
    setLoading(true)
    await checkIntegrationsHealth()
    setLoading(false)
  }

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'N/A'
    const now = new Date()
    const time = new Date(timestamp)
    const diff = now - time
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes} min ago`
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
    return `${days} day${days > 1 ? 's' : ''} ago`
  }

  const getActivityColor = (type) => {
    switch (type) {
      case 'payment': return 'green'
      case 'gaming': return 'purple'
      case 'analytics': return 'blue'
      case 'security': return 'red'
      default: return 'gray'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'offline': return <XCircle className="w-4 h-4 text-red-500" />
      case 'warning': return <AlertCircle className="w-4 h-4 text-yellow-500" />
      default: return <AlertCircle className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'online': return <span className="integration-status-online">Online</span>
      case 'offline': return <span className="integration-status-offline">Offline</span>
      case 'warning': return <span className="integration-status-warning">Warning</span>
      default: return <span className="integration-status-warning">Unknown</span>
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="relative">
        <div className="absolute -top-4 -left-4 w-20 h-20 bg-gradient-to-r from-primary-400/20 to-purple-400/20 rounded-full blur-2xl"></div>
        <h1 className="text-3xl font-bold gradient-text relative z-10 text-shadow-lg">Dashboard Overview</h1>
        <p className="text-slate-600 text-lg mt-2 font-medium">Monitor your integrations and key metrics</p>
        <div className="mt-4 h-1 w-20 bg-gradient-to-r from-primary-500 to-purple-500 rounded-full"></div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-8">
          <RefreshCw className="w-8 h-8 animate-spin text-primary-600" />
          <span className="ml-2 text-slate-600">Loading dashboard data...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <div className="flex items-center">
            <XCircle className="w-5 h-5 text-red-500 mr-2" />
            <span className="text-red-700">{error}</span>
            <button 
              onClick={loadDashboardData}
              className="ml-auto px-3 py-1 text-sm bg-red-100 hover:bg-red-200 rounded-lg transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300 hover:-translate-y-1 group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-r from-success-100 to-success-200 rounded-xl shadow-sm group-hover:shadow-md transition-all duration-300">
              <DollarSign className="w-7 h-7 text-green-600 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <div className="text-right">
              <div className="w-12 h-2 bg-gradient-to-r from-success-200 to-success-400 rounded-full opacity-60"></div>
            </div>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">Total Revenue</p>
            <p className="text-3xl font-bold text-slate-900 mt-1 group-hover:text-green-700 transition-colors duration-300">{stats.totalRevenue}</p>
            <div className="mt-2 flex items-center text-sm">
              <span className={`font-medium ${
                stats.revenueChange?.startsWith('+') ? 'text-green-600' : 
                stats.revenueChange?.startsWith('-') ? 'text-red-600' : 'text-slate-600'
              }`}>{stats.revenueChange || '+0%'}</span>
              <span className="text-slate-500 ml-1">from last month</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300 hover:-translate-y-1 group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-r from-primary-100 to-primary-200 rounded-xl shadow-sm group-hover:shadow-md transition-all duration-300">
              <Users className="w-7 h-7 text-primary-600 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <div className="text-right">
              <div className="w-12 h-2 bg-gradient-to-r from-primary-200 to-primary-400 rounded-full opacity-60"></div>
            </div>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">Active Users</p>
            <p className="text-3xl font-bold text-slate-900 mt-1 group-hover:text-primary-700 transition-colors duration-300">{stats.activeUsers}</p>
            <div className="mt-2 flex items-center text-sm">
              <span className={`font-medium ${
                stats.usersChange?.startsWith('+') ? 'text-primary-600' : 
                stats.usersChange?.startsWith('-') ? 'text-red-600' : 'text-slate-600'
              }`}>{stats.usersChange || '+0%'}</span>
              <span className="text-slate-500 ml-1">from last week</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300 hover:-translate-y-1 group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-r from-purple-100 to-purple-200 rounded-xl shadow-sm group-hover:shadow-md transition-all duration-300">
              <Activity className="w-7 h-7 text-purple-600 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <div className="text-right">
              <div className="w-12 h-2 bg-gradient-to-r from-purple-200 to-purple-400 rounded-full opacity-60"></div>
            </div>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">Integrations Online</p>
            <p className="text-3xl font-bold text-slate-900 mt-1 group-hover:text-purple-700 transition-colors duration-300">
              {stats.integrations.online}/{stats.integrations.online + stats.integrations.offline + stats.integrations.warning}
            </p>
            <div className="mt-2 flex items-center text-sm">
              <span className={`font-medium ${
                stats.integrations.offline === 0 && stats.integrations.warning === 0 ? 'text-green-600' :
                stats.integrations.offline > 0 ? 'text-red-600' : 'text-yellow-600'
              }`}>
                {stats.integrations.offline === 0 && stats.integrations.warning === 0 ? 'All systems running' :
                 stats.integrations.offline > 0 ? `${stats.integrations.offline} offline` :
                 `${stats.integrations.warning} warnings`}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300 hover:-translate-y-1 group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-r from-warning-100 to-warning-200 rounded-xl shadow-sm group-hover:shadow-md transition-all duration-300">
              <TrendingUp className="w-7 h-7 text-yellow-600 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <div className="text-right">
              <div className="w-12 h-2 bg-gradient-to-r from-warning-200 to-warning-400 rounded-full opacity-60"></div>
            </div>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">Recent Transactions</p>
            <p className="text-3xl font-bold text-slate-900 mt-1 group-hover:text-yellow-700 transition-colors duration-300">{stats.recentTransactions}</p>
            <div className="mt-2 flex items-center text-sm">
              <span className={`font-medium ${
                stats.transactionsChange?.startsWith('+') ? 'text-yellow-600' : 
                stats.transactionsChange?.startsWith('-') ? 'text-red-600' : 'text-slate-600'
              }`}>{stats.transactionsChange || '+0%'}</span>
              <span className="text-slate-500 ml-1">from yesterday</span>
            </div>
          </div>
        </div>
      </div>

      {/* Integration Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow-md hover:shadow-lg border border-slate-100 p-6 transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-900">Integration Health</h3>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full animate-pulse ${
                stats.integrations.offline === 0 && stats.integrations.warning === 0 ? 'bg-green-400' :
                stats.integrations.offline > 0 ? 'bg-red-400' : 'bg-yellow-400'
              }`}></div>
              <span className={`text-sm font-medium ${
                stats.integrations.offline === 0 && stats.integrations.warning === 0 ? 'text-green-600' :
                stats.integrations.offline > 0 ? 'text-red-600' : 'text-yellow-600'
              }`}>
                {stats.integrations.offline === 0 && stats.integrations.warning === 0 ? 'All Online' :
                 stats.integrations.offline > 0 ? `${stats.integrations.offline} Offline` :
                 `${stats.integrations.warning} Warnings`}
              </span>
              {lastUpdated && (
                <span className="text-xs text-slate-400 ml-2">
                  Updated {formatTimestamp(lastUpdated)}
                </span>
              )}
            </div>
          </div>
          <div className="space-y-4">
            {integrationStatus.length === 0 ? (
              <div className="text-center py-8">
                <RefreshCw className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <p className="text-slate-500">Loading integrations...</p>
              </div>
            ) : (
              integrationStatus.slice(0, 6).map((integration, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-slate-50/50 hover:bg-white/80 transition-all duration-200 group border border-white/50 hover:shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 rounded-lg bg-white shadow-sm group-hover:shadow-md transition-all duration-200">
                    {getStatusIcon(integration.status)}
                  </div>
                  <div className="ml-3">
                    <span className="font-semibold text-slate-900 group-hover:text-primary-700 transition-colors duration-200">{integration.name}</span>
                    <div className="text-sm text-slate-500 group-hover:text-slate-600 transition-colors duration-200">({integration.category})</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusBadge(integration.status)}
                </div>
              </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md hover:shadow-lg border border-slate-100 p-6 transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-900">Recent Activity</h3>
            <button className="text-sm text-primary-600 hover:text-primary-700 font-medium hover:underline transition-colors duration-200">
              View All
            </button>
          </div>
          <div className="space-y-4">
            {recentActivity.length === 0 ? (
              <div className="text-center py-8">
                <Activity className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <p className="text-slate-500">No recent activity</p>
                <p className="text-sm text-slate-400">Activity will appear here as integrations are used</p>
              </div>
            ) : (
              recentActivity.map((activity) => {
                const color = getActivityColor(activity.type)
                return (
                  <div key={activity.id} className={`flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-${color}-50/50 to-transparent hover:from-${color}-50 hover:to-${color}-25 transition-all duration-200 border border-${color}-100/50 group`}>
                    <div className="flex items-center">
                      <div className={`w-2 h-2 bg-${color}-400 rounded-full mr-3 animate-pulse`}></div>
                      <div>
                        <p className={`font-semibold text-slate-900 group-hover:text-${color}-700 transition-colors duration-200`}>{activity.title}</p>
                        <p className="text-sm text-slate-600">{activity.description}</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-500 bg-white/60 px-2 py-1 rounded-full">{formatTimestamp(activity.timestamp)}</span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-md hover:shadow-lg border border-slate-100 p-6 transition-all duration-300 transform hover:-translate-y-1">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-slate-900">Quick Actions</h3>
          <div className="text-sm text-slate-500">Manage your system efficiently</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button 
            onClick={testAllIntegrations}
            disabled={loading}
            className="btn-primary text-center py-6 px-8 relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex flex-col items-center space-y-2">
              {loading ? (
                <RefreshCw className="w-6 h-6 mb-2 animate-spin" />
              ) : (
                <Activity className="w-6 h-6 mb-2 group-hover:scale-110 transition-transform duration-300" />
              )}
              <span className="font-semibold">Test All Integrations</span>
              <span className="text-xs opacity-80">Run health checks</span>
            </div>
          </button>
          <button 
            onClick={() => window.location.href = '/#payments'}
            className="btn-secondary text-center py-6 px-8 relative overflow-hidden group"
          >
            <div className="flex flex-col items-center space-y-2">
              <DollarSign className="w-6 h-6 mb-2 group-hover:scale-110 transition-transform duration-300" />
              <span className="font-semibold">View Payment Queue</span>
              <span className="text-xs opacity-70">Monitor transactions</span>
            </div>
          </button>
          <button 
            onClick={() => window.location.href = '/#analytics'}
            className="btn-secondary text-center py-6 px-8 relative overflow-hidden group"
          >
            <div className="flex flex-col items-center space-y-2">
              <TrendingUp className="w-6 h-6 mb-2 group-hover:scale-110 transition-transform duration-300" />
              <span className="font-semibold">Generate Reports</span>
              <span className="text-xs opacity-70">Analytics & insights</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}