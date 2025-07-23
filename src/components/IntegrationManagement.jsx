import { useState, useEffect } from 'react'
import { Play, Settings, TestTube, Eye, EyeOff, Copy, CheckCircle, XCircle } from 'lucide-react'
import { apiClient } from '../config/api'

export default function IntegrationManagement() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [testResults, setTestResults] = useState({})
  const [loading, setLoading] = useState({})
  const [showSecrets, setShowSecrets] = useState({})
  const [bulkTesting, setBulkTesting] = useState(false)

  const integrations = [
    // Analytics & Tracking
    { id: 'adjust', name: 'Adjust SDK', category: 'analytics', description: 'Mobile measurement platform with fraud prevention', endpoint: '/adjust/event', testData: { eventToken: 'abc123', userId: 'test_user', revenue: 9.99 } },
    { id: 'firebase', name: 'Firebase Analytics', category: 'analytics', description: 'Google analytics solution', endpoint: '/firebase/event', testData: { clientId: 'test_client', eventName: 'test_event' } },
    { id: 'tune', name: 'Tune', category: 'analytics', description: 'Analytics and tracking', endpoint: '/analytics/tune/install', testData: { userId: 'test_user', deviceId: 'test_device', ipAddress: '192.168.1.1' } },
    { id: 'bytebrew', name: 'ByteBrew', category: 'analytics', description: 'Game analytics solution', endpoint: '/analytics/bytebrew/event', testData: { userId: 'test_user', eventName: 'test_event', sessionId: 'test_session' } },
    
    // Payments
    { id: 'tipalti', name: 'Tipalti', category: 'payments', description: 'Worldwide bank transfers', endpoint: '/payments/tipalti/payee', testData: { payeeId: 'test_payee', firstName: 'Test', lastName: 'User', email: 'test@example.com', country: 'US' } },
    { id: 'papaya', name: 'Papaya Pay', category: 'payments', description: 'USA utility bill payments', endpoint: '/payments/papaya/billers', testData: null },
    { id: 'paypay', name: 'PayPay', category: 'payments', description: 'Japan mobile payments', endpoint: '/payments/paypay/payment', testData: { amount: 1000, description: 'Test payment', redirectUrl: 'https://example.com' } },
    { id: 'linepay', name: 'Line Pay', category: 'payments', description: 'LINE payment service', endpoint: '/payments/linepay/request', testData: { amount: 1000, confirmUrl: 'https://example.com/confirm', cancelUrl: 'https://example.com/cancel' } },
    { id: 'kakaopay', name: 'Kakao Pay', category: 'payments', description: 'Korean mobile payments', endpoint: '/payments/kakaopay/ready', testData: { partnerOrderId: 'test_order', partnerUserId: 'test_user', itemName: 'Test Item', totalAmount: 1000, approvalUrl: 'https://example.com/approve', failUrl: 'https://example.com/fail', cancelUrl: 'https://example.com/cancel' } },
    
    // Gaming
    { id: 'bitlabs', name: 'BitLabs', category: 'gaming', description: 'Surveys and game offers', endpoint: '/gaming/bitlabs/surveys/test_user', testData: null },
    { id: 'besitos', name: 'Besitos', category: 'gaming', description: 'Gaming offers', endpoint: '/gaming/besitos/offers/test_user', testData: null },
    { id: 'adgem', name: 'Adgem', category: 'gaming', description: 'Games integration', endpoint: '/gaming/adgem/offers/test_user', testData: null },
    { id: 'tapjoy', name: 'Tapjoy', category: 'gaming', description: 'Mobile advertising', endpoint: '/gaming/tapjoy/offers/test_user', testData: null },
    { id: 'adjoe', name: 'Adjoe', category: 'gaming', description: 'Playtime rewards', endpoint: '/gaming/adjoe/offers/test_user', testData: null },
    { id: 'appsamurai', name: 'Appsamurai', category: 'gaming', description: 'Gaming offers', endpoint: '/gaming/appsamurai/offers/test_user', testData: null },
    
    // Advertising
    { id: 'applovin', name: 'AppLovin Max', category: 'advertising', description: 'Ad mediation platform', endpoint: '/ads/applovin/init', testData: { testMode: true, userConsent: true } },
    { id: 'google-consent', name: 'Google Consent', category: 'advertising', description: 'Privacy compliance', endpoint: '/ads/google-consent/init', testData: { testDeviceIds: ['test-device'], debugGeography: 'EEA' } },
    
    // Security & Fraud
    { id: 'verisoul', name: 'Verisoul.ai', category: 'security', description: 'Face verification and fraud detection', endpoint: '/fraud/verify-user', testData: { sessionId: 'test_session', userId: 'test_user', email: 'test@example.com', ipAddress: '192.168.1.1' } },
    { id: 'cloudflare', name: 'Cloudflare', category: 'security', description: 'Bot detection', endpoint: '/fraud/cloudflare-bot', testData: { ipAddress: '192.168.1.1', userAgent: 'Test Agent' } },
    { id: 'google-play', name: 'Google Play Integrity', category: 'security', description: 'App integrity verification', endpoint: '/fraud/google-play-integrity', testData: { integrityToken: 'test_token_123' } },
    
    // Marketing
    { id: 'moengage', name: 'MoEngage', category: 'marketing', description: 'Push notifications and personalization', endpoint: '/analytics/moengage/segments', testData: null },
    { id: 'superset', name: 'Apache Superset', category: 'marketing', description: 'Data visualization', endpoint: '/analytics/superset/dashboards', testData: null },
  ]

  const categories = [
    { id: 'all', name: 'All Integrations', count: integrations.length },
    { id: 'analytics', name: 'Analytics', count: integrations.filter(i => i.category === 'analytics').length },
    { id: 'payments', name: 'Payments', count: integrations.filter(i => i.category === 'payments').length },
    { id: 'gaming', name: 'Gaming', count: integrations.filter(i => i.category === 'gaming').length },
    { id: 'advertising', name: 'Advertising', count: integrations.filter(i => i.category === 'advertising').length },
    { id: 'security', name: 'Security', count: integrations.filter(i => i.category === 'security').length },
    { id: 'marketing', name: 'Marketing', count: integrations.filter(i => i.category === 'marketing').length },
  ]

  const filteredIntegrations = selectedCategory === 'all' 
    ? integrations 
    : integrations.filter(i => i.category === selectedCategory)

  const testAllIntegrations = async () => {
    setBulkTesting(true)
    const currentIntegrations = selectedCategory === 'all' ? integrations : integrations.filter(i => i.category === selectedCategory)
    
    for (const integration of currentIntegrations) {
      await testIntegration(integration)
    }
    
    setBulkTesting(false)
  }

  const testIntegration = async (integration) => {
    setLoading(prev => ({ ...prev, [integration.id]: true }))
    
    try {
      let response
      if (integration.testData) {
        // POST request with test data
        response = await apiClient.post(integration.endpoint, integration.testData, {
          timeout: 10000
        })
      } else {
        // GET request
        response = await apiClient.get(integration.endpoint, {
          timeout: 10000
        })
      }
      
      setTestResults(prev => ({
        ...prev,
        [integration.id]: {
          status: 'success',
          message: response.data.message || 'Test successful',
          data: response.data,
          timestamp: new Date().toISOString()
        }
      }))
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        [integration.id]: {
          status: 'error',
          message: error.response?.data?.message || error.message || 'Test failed',
          error: error.response?.data || error.message,
          timestamp: new Date().toISOString()
        }
      }))
    } finally {
      setLoading(prev => ({ ...prev, [integration.id]: false }))
    }
  }

  const copyTestData = (data) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2))
  }

  const toggleSecretVisibility = (integrationId) => {
    setShowSecrets(prev => ({
      ...prev,
      [integrationId]: !prev[integrationId]
    }))
  }

  const getStatusBadge = (integration) => {
    const result = testResults[integration.id]
    if (loading[integration.id]) {
      return <span className="integration-status-warning">Testing...</span>
    }
    if (!result) {
      return <span className="integration-status-warning">Not Tested</span>
    }
    return result.status === 'success' 
      ? <span className="integration-status-online">Online</span>
      : <span className="integration-status-offline">Failed</span>
  }

  const getCategoryColor = (category) => {
    const colors = {
      analytics: 'bg-blue-100 text-blue-800',
      payments: 'bg-green-100 text-green-800',
      gaming: 'bg-purple-100 text-purple-800',
      advertising: 'bg-yellow-100 text-yellow-800',
      security: 'bg-red-100 text-red-800',
      marketing: 'bg-pink-100 text-pink-800'
    }
    return colors[category] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Integration Management</h1>
        <p className="text-gray-600">Monitor and test all your third-party integrations</p>
      </div>

      {/* Category Filter */}
      <div className="card">
        <div className="flex flex-wrap gap-2">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                selectedCategory === category.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </div>
      </div>

      {/* Integrations List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredIntegrations.map(integration => (
          <div key={integration.id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-gray-900">{integration.name}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(integration.category)}`}>
                    {integration.category}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{integration.description}</p>
                <div className="text-xs text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded">
                  {integration.endpoint}
                </div>
              </div>
              <div className="ml-4">
                {getStatusBadge(integration)}
              </div>
            </div>

            {/* Test Data */}
            {integration.testData && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Test Data:</label>
                  <button
                    onClick={() => copyTestData(integration.testData)}
                    className="text-gray-400 hover:text-gray-600"
                    title="Copy test data"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto">
                  {JSON.stringify(integration.testData, null, 2)}
                </pre>
              </div>
            )}

            {/* Test Result */}
            {testResults[integration.id] && (
              <div className="mb-4">
                <label className="text-sm font-medium text-gray-700 mb-2 block">Last Test Result:</label>
                <div className={`text-xs p-2 rounded ${
                  testResults[integration.id].status === 'success' 
                    ? 'bg-green-50 text-green-800' 
                    : 'bg-red-50 text-red-800'
                }`}>
                  <div className="flex items-center gap-2 mb-1">
                    {testResults[integration.id].status === 'success' ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    <span className="font-medium">{testResults[integration.id].message}</span>
                  </div>
                  <div className="text-xs opacity-75">
                    {new Date(testResults[integration.id].timestamp).toLocaleString()}
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => testIntegration(integration)}
                disabled={loading[integration.id]}
                className="btn-primary flex items-center gap-2 text-sm flex-1"
              >
                <TestTube className="w-4 h-4" />
                {loading[integration.id] ? 'Testing...' : 'Test Integration'}
              </button>
              
              <button className="btn-secondary flex items-center gap-2 text-sm">
                <Settings className="w-4 h-4" />
                Configure
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Bulk Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Bulk Actions</h3>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={testAllIntegrations}
            disabled={bulkTesting}
            className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4" />
            {bulkTesting ? 'Testing All...' : `Test All ${selectedCategory === 'all' ? 'Integrations' : categories.find(c => c.id === selectedCategory)?.name + ' Integrations'}`}
          </button>
          <button className="btn-secondary flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Export Configuration
          </button>
          <button className="btn-secondary flex items-center gap-2">
            <Eye className="w-4 h-4" />
            View Logs
          </button>
        </div>
      </div>
    </div>
  )
}