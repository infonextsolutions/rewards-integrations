import { useState, useEffect } from 'react'
import { BarChart3, TrendingUp, TrendingDown, Users, Eye, Download, Calendar, Activity } from 'lucide-react'
import { apiClient } from '../config/api'

export default function Analytics() {
  const [selectedPeriod, setSelectedPeriod] = useState('7days')
  const [selectedMetric, setSelectedMetric] = useState('revenue')
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const periods = [
    { id: '24hours', name: 'Last 24 Hours' },
    { id: '7days', name: 'Last 7 Days' },
    { id: '30days', name: 'Last 30 Days' },
    { id: '90days', name: 'Last 90 Days' },
  ]

  useEffect(() => {
    fetchAnalyticsData()
  }, [selectedPeriod])

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.get(`/admin/analytics/overview?period=${selectedPeriod}`)
      if (response.data.success) {
        setAnalytics(response.data.data)
      } else {
        throw new Error('Failed to fetch analytics data')
      }
    } catch (err) {
      console.error('Error fetching analytics:', err)
      setError('Failed to load analytics data. Make sure the backend server is running.')
      // Fallback to basic structure
      setAnalytics({
        overview: {
          totalRevenue: '$0',
          revenueChange: '0%',
          totalUsers: '0',
          userChange: '0%',
          totalEvents: '0',
          eventChange: '0%',
          conversionRate: '0%',
          conversionChange: '0%'
        },
        integrations: [],
        topCountries: [],
        recentActivity: [],
        chartData: { revenue: [], users: [] }
      })
    } finally {
      setLoading(false)
    }
  }

  const getMaxValue = (data) => data && data.length > 0 ? Math.max(...data.map(d => d.value)) : 0
  
  const getBarHeight = (value, maxValue) => maxValue > 0 ? (value / maxValue) * 100 : 0

  const getTrendIcon = (trend) => {
    return trend === 'up' ? 
      <TrendingUp className="w-4 h-4 text-green-500" /> : 
      <TrendingDown className="w-4 h-4 text-red-500" />
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading analytics data...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error && (!analytics || !analytics.overview)) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="text-red-500 text-xl mb-4">⚠️</div>
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={fetchAnalyticsData}
              className="btn-primary"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!analytics) {
    return <div>No analytics data available</div>
  }

  const chartData = analytics.chartData || { revenue: [], users: [] }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
          <p className="text-gray-600">Comprehensive analytics across all integrations</p>
          {error && (
            <p className="text-sm text-yellow-600 mt-1">⚠️ Using cached data - some information may be outdated</p>
          )}
        </div>
        <div className="flex gap-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            {periods.map(period => (
              <option key={period.id} value={period.id}>{period.name}</option>
            ))}
          </select>
          <button className="btn-primary flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Revenue</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics.overview?.totalRevenue || '$0'}</p>
              <div className="flex items-center mt-1">
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600">{analytics.overview?.revenueChange || '0%'}</span>
              </div>
            </div>
            <div className="p-2 bg-green-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Users</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics.overview?.totalUsers || '0'}</p>
              <div className="flex items-center mt-1">
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600">{analytics.overview?.userChange || '0%'}</span>
              </div>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Events</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics.overview?.totalEvents || '0'}</p>
              <div className="flex items-center mt-1">
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600">{analytics.overview?.eventChange || '0%'}</span>
              </div>
            </div>
            <div className="p-2 bg-purple-100 rounded-lg">
              <Activity className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Conversion Rate</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics.overview?.conversionRate || '0%'}</p>
              <div className="flex items-center mt-1">
                <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                <span className="text-sm text-red-600">{analytics.overview?.conversionChange || '0%'}</span>
              </div>
            </div>
            <div className="p-2 bg-orange-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Revenue Trend</h3>
            <div className="flex gap-2">
              <button 
                onClick={() => setSelectedMetric('revenue')}
                className={`px-3 py-1 rounded text-sm ${selectedMetric === 'revenue' ? 'bg-primary-100 text-primary-600' : 'text-gray-600'}`}
              >
                Revenue
              </button>
              <button 
                onClick={() => setSelectedMetric('users')}
                className={`px-3 py-1 rounded text-sm ${selectedMetric === 'users' ? 'bg-primary-100 text-primary-600' : 'text-gray-600'}`}
              >
                Users
              </button>
            </div>
          </div>
          <div className="h-48 flex items-end justify-between space-x-2">
            {chartData[selectedMetric] && chartData[selectedMetric].length > 0 ? (
              chartData[selectedMetric].map((item, index) => {
                const maxValue = getMaxValue(chartData[selectedMetric])
                const height = getBarHeight(item.value, maxValue)
                return (
                  <div key={index} className="flex flex-col items-center flex-1">
                    <div className="w-full flex justify-end">
                      <div 
                        className="w-full bg-primary-500 rounded-t"
                        style={{ height: `${height}%` }}
                        title={`${item.date}: ${selectedMetric === 'revenue' ? '$' + item.value : item.value}`}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500 mt-2">{item.date}</span>
                  </div>
                )
              })
            ) : (
              <div className="flex items-center justify-center w-full h-full text-gray-500">
                No chart data available
              </div>
            )}
          </div>
        </div>

        {/* Top Countries */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Countries</h3>
          <div className="space-y-3">
            {analytics.topCountries && analytics.topCountries.length > 0 ? (
              analytics.topCountries.map((country, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-900">{country.country}</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{country.revenue}</p>
                      <p className="text-xs text-gray-500">{country.users} users</p>
                    </div>
                    <span className="text-sm text-gray-500">{country.percentage}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500">
                No country data available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Integration Performance */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Integration Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-900">Integration</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Events</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Revenue</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Users</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Trend</th>
                <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {analytics.integrations && analytics.integrations.length > 0 ? (
                analytics.integrations.map((integration, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{integration.name}</td>
                    <td className="py-3 px-4 text-gray-600">{integration.events?.toLocaleString() || '0'}</td>
                    <td className="py-3 px-4 font-semibold text-green-600">{integration.revenue || '$0'}</td>
                    <td className="py-3 px-4 text-gray-600">{integration.users?.toLocaleString() || '0'}</td>
                    <td className="py-3 px-4">{getTrendIcon(integration.trend)}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          View Details
                        </button>
                        <button className="text-gray-600 hover:text-gray-800 text-sm font-medium">
                          Configure
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-500">
                    No integration data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {analytics.recentActivity && analytics.recentActivity.length > 0 ? (
              analytics.recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div>
                    <p className="font-medium text-gray-900">{activity.event}</p>
                    <p className="text-sm text-gray-500">{activity.amount} • {activity.user}</p>
                  </div>
                  <span className="text-sm text-gray-500">{activity.time}</span>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500">
                No recent activity
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Reports</h3>
          <div className="grid grid-cols-2 gap-3">
            <button className="btn-secondary text-center py-4 flex flex-col items-center gap-2">
              <Calendar className="w-5 h-5" />
              <span className="text-sm">Daily Report</span>
            </button>
            <button className="btn-secondary text-center py-4 flex flex-col items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              <span className="text-sm">Weekly Summary</span>
            </button>
            <button className="btn-secondary text-center py-4 flex flex-col items-center gap-2">
              <Users className="w-5 h-5" />
              <span className="text-sm">User Analytics</span>
            </button>
            <button className="btn-secondary text-center py-4 flex flex-col items-center gap-2">
              <Eye className="w-5 h-5" />
              <span className="text-sm">Custom Report</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}