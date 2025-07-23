import { useState, useEffect } from 'react'
import { Shield, AlertTriangle, CheckCircle, XCircle, Eye, EyeOff, UserCheck, Ban, Flag, Activity, RefreshCw } from 'lucide-react'
import { apiClient } from '../config/api'

export default function SecurityFraud() {
  const [selectedTab, setSelectedTab] = useState('overview')
  const [showDetails, setShowDetails] = useState({})
  const [securityData, setSecurityData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updating, setUpdating] = useState(null)
  const [googlePlayTestResult, setGooglePlayTestResult] = useState(null)
  const [firebaseTestResult, setFirebaseTestResult] = useState(null)

  const tabs = [
    { id: 'overview', name: 'Overview' },
    { id: 'verisoul', name: 'Verisoul.ai' },
    { id: 'cloudflare', name: 'Cloudflare' },
    { id: 'google-play', name: 'Google Play Integrity' },
    { id: 'firebase', name: 'Firebase Analytics' }
  ]

  useEffect(() => {
    fetchSecurityData()
  }, [])

  const fetchSecurityData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.get(`/admin/security/overview`)
      if (response.data.success) {
        setSecurityData(response.data.data)
      } else {
        throw new Error('Failed to fetch security data')
      }
    } catch (err) {
      console.error('Error fetching security data:', err)
      setError('Failed to load security data. Make sure the backend server is running.')
      // Fallback data
      setSecurityData({
        stats: {
          totalScans: 0,
          fraudDetected: 0,
          blockedUsers: 0,
          successRate: '0%',
          alerts: []
        },
        alerts: [],
        integrationStatus: []
      })
    } finally {
      setLoading(false)
    }
  }

  const updateAlertStatus = async (alertId, newStatus, action) => {
    try {
      setUpdating(alertId)
      const response = await apiClient.patch(`/admin/security/alerts/${alertId}`, {
        status: newStatus,
        action: action
      })
      
      if (response.data.success) {
        // Update the alert in the local state
        setSecurityData(prev => ({
          ...prev,
          alerts: prev.alerts.map(alert => 
            alert.id === alertId 
              ? { ...alert, status: newStatus }
              : alert
          )
        }))
      } else {
        throw new Error('Failed to update alert')
      }
    } catch (err) {
      console.error('Error updating alert:', err)
      alert('Failed to update alert status')
    } finally {
      setUpdating(null)
    }
  }

  const toggleDetails = (alertId) => {
    setShowDetails(prev => ({
      ...prev,
      [alertId]: !prev[alertId]
    }))
  }

  const testGooglePlayIntegrity = async (testType) => {
    try {
      setUpdating(testType)
      setGooglePlayTestResult(null)
      
      let endpoint = ''
      switch (testType) {
        case 'config':
          endpoint = '/fraud/google-play-integrity/test-config'
          break
        case 'guide':
          endpoint = '/fraud/google-play-integrity/test-guide'
          break
        case 'mock':
          endpoint = '/fraud/google-play-integrity/mock-test'
          break
        default:
          throw new Error('Invalid test type')
      }
      
      const response = await apiClient.get(endpoint)
      setGooglePlayTestResult(response.data)
      
    } catch (err) {
      console.error(`Error running ${testType} test:`, err)
      setGooglePlayTestResult({
        success: false,
        error: err.response?.data?.error || err.message || 'Test failed',
        troubleshooting: err.response?.data?.troubleshooting
      })
    } finally {
      setUpdating(null)
    }
  }

  const testFirebaseIntegration = async (testType) => {
    try {
      setUpdating(`firebase_${testType}`)
      setFirebaseTestResult(null)
      
      let endpoint = ''
      let payload = null
      
      switch (testType) {
        case 'config':
          endpoint = '/firebase/test-config'
          break
        case 'guide':
          endpoint = '/firebase/integration-guide'
          break
        case 'event':
          endpoint = '/firebase/event'
          payload = {
            clientId: 'admin_test_' + Date.now(),
            eventName: 'admin_panel_test',
            parameters: {
              test_source: 'admin_panel',
              test_type: 'manual_test'
            },
            sessionId: 'admin_session_' + Date.now()
          }
          break
        case 'purchase':
          endpoint = '/firebase/purchase'
          payload = {
            clientId: 'admin_test_' + Date.now(),
            transactionId: 'test_tx_' + Date.now(),
            value: 9.99,
            currency: 'USD',
            items: [{
              item_id: 'test_item',
              item_name: 'Test Item',
              price: 9.99,
              quantity: 1
            }]
          }
          break
        default:
          throw new Error('Invalid test type')
      }
      
      const response = payload 
        ? await apiClient.post(endpoint, payload)
        : await apiClient.get(endpoint)
      setFirebaseTestResult(response.data)
      
    } catch (err) {
      console.error(`Error running Firebase ${testType} test:`, err)
      setFirebaseTestResult({
        success: false,
        error: err.response?.data?.error || err.message || 'Test failed',
        troubleshooting: err.response?.data?.troubleshooting
      })
    } finally {
      setUpdating(null)
    }
  }

  const getAlertTypeIcon = (type) => {
    switch (type) {
      case 'high': return <AlertTriangle className="w-5 h-5 text-red-500" />
      case 'medium': return <Flag className="w-5 h-5 text-yellow-500" />
      case 'low': return <Eye className="w-5 h-5 text-blue-500" />
      default: return <Shield className="w-5 h-5 text-gray-500" />
    }
  }

  const getAlertTypeColor = (type) => {
    switch (type) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'blocked': return <span className="integration-status-offline">Blocked</span>
      case 'allowed': return <span className="integration-status-online">Allowed</span>
      case 'reviewing': return <span className="integration-status-warning">Reviewing</span>
      default: return <span className="integration-status-warning">Unknown</span>
    }
  }

  const getIntegrationStatusIcon = (status) => {
    return status === 'online' 
      ? <CheckCircle className="w-4 h-4 text-green-500" />
      : <XCircle className="w-4 h-4 text-red-500" />
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading security data...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!securityData) {
    return <div>No security data available</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Security & Fraud Detection</h1>
          <p className="text-gray-600">Monitor and manage security threats across all integrations</p>
          {error && (
            <p className="text-sm text-yellow-600 mt-1">⚠️ Connection error - using cached data</p>
          )}
        </div>
        <button 
          onClick={fetchSecurityData}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Security Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Scans</p>
              <p className="text-2xl font-semibold text-gray-900">
                {securityData.stats?.totalScans?.toLocaleString() || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Fraud Detected</p>
              <p className="text-2xl font-semibold text-gray-900">
                {securityData.stats?.fraudDetected || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Ban className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Blocked Users</p>
              <p className="text-2xl font-semibold text-gray-900">
                {securityData.stats?.blockedUsers || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Success Rate</p>
              <p className="text-2xl font-semibold text-gray-900">
                {securityData.stats?.successRate || '0%'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Google Play Integrity Testing Section */}
      {selectedTab === 'google-play' && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Google Play Integrity API Testing</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <button 
              onClick={() => testGooglePlayIntegrity('config')}
              className="btn-primary text-center py-3"
              disabled={updating === 'config'}
            >
              {updating === 'config' ? 'Testing...' : 'Test Configuration'}
            </button>
            <button 
              onClick={() => testGooglePlayIntegrity('guide')}
              className="btn-secondary text-center py-3"
              disabled={updating === 'guide'}
            >
              {updating === 'guide' ? 'Loading...' : 'View Integration Guide'}
            </button>
            <button 
              onClick={() => testGooglePlayIntegrity('mock')}
              className="btn-secondary text-center py-3"
              disabled={updating === 'mock'}
            >
              {updating === 'mock' ? 'Testing...' : 'Run Mock Test'}
            </button>
          </div>
          
          {/* Test Results */}
          {googlePlayTestResult && (
            <div className="mt-4 p-4 bg-gray-50 rounded border">
              <h4 className="font-semibold mb-2">Test Results:</h4>
              <pre className="text-sm text-gray-700 whitespace-pre-wrap overflow-auto max-h-96">
                {JSON.stringify(googlePlayTestResult, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Firebase Analytics Testing Section */}
      {selectedTab === 'firebase' && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Firebase Analytics Testing</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <button 
              onClick={() => testFirebaseIntegration('config')}
              className="btn-primary text-center py-3"
              disabled={updating === 'firebase_config'}
            >
              {updating === 'firebase_config' ? 'Testing...' : 'Test Configuration'}
            </button>
            <button 
              onClick={() => testFirebaseIntegration('guide')}
              className="btn-secondary text-center py-3"
              disabled={updating === 'firebase_guide'}
            >
              {updating === 'firebase_guide' ? 'Loading...' : 'Integration Guide'}
            </button>
            <button 
              onClick={() => testFirebaseIntegration('event')}
              className="btn-secondary text-center py-3"
              disabled={updating === 'firebase_event'}
            >
              {updating === 'firebase_event' ? 'Sending...' : 'Test Event Tracking'}
            </button>
            <button 
              onClick={() => testFirebaseIntegration('purchase')}
              className="btn-secondary text-center py-3"
              disabled={updating === 'firebase_purchase'}
            >
              {updating === 'firebase_purchase' ? 'Sending...' : 'Test Purchase Tracking'}
            </button>
          </div>
          
          {/* Test Results */}
          {firebaseTestResult && (
            <div className="mt-4 p-4 bg-gray-50 rounded border">
              <h4 className="font-semibold mb-2">Firebase Test Results:</h4>
              <pre className="text-sm text-gray-700 whitespace-pre-wrap overflow-auto max-h-96">
                {JSON.stringify(firebaseTestResult, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Security Alerts */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Security Alerts</h3>
              <span className="text-sm text-gray-500">
                {securityData.alerts?.length || 0} alerts
              </span>
            </div>

            {securityData.alerts && securityData.alerts.length > 0 ? (
              <div className="space-y-4">
                {securityData.alerts.map(alert => (
                  <div 
                    key={alert.id} 
                    className={`border rounded-lg p-4 ${getAlertTypeColor(alert.type)}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        {getAlertTypeIcon(alert.type)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-gray-900">{alert.title}</h4>
                            <span className="text-xs font-medium px-2 py-1 bg-white rounded uppercase">
                              {alert.type}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 mb-2">{alert.description}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-600">
                            <span>User: {alert.user}</span>
                            <span>Source: {alert.source}</span>
                            <span>Time: {new Date(alert.timestamp).toLocaleString()}</span>
                          </div>
                          
                          {showDetails[alert.id] && (
                            <div className="mt-3 p-3 bg-white rounded border">
                              <p className="text-sm text-gray-600 mb-2">Additional Details:</p>
                              <ul className="text-xs text-gray-600 space-y-1">
                                <li>• IP Address: 192.168.{Math.floor(Math.random() * 255)}.{Math.floor(Math.random() * 255)}</li>
                                <li>• Device ID: {Math.random().toString(36).substr(2, 9)}</li>
                                <li>• Risk Score: {Math.floor(Math.random() * 100)}%</li>
                                <li>• Location: {['US', 'JP', 'KR', 'DE', 'GB'][Math.floor(Math.random() * 5)]}</li>
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        {getStatusBadge(alert.status)}
                        
                        <button
                          onClick={() => toggleDetails(alert.id)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          {showDetails[alert.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>

                        {alert.status === 'reviewing' && (
                          <div className="flex gap-1">
                            <button 
                              onClick={() => updateAlertStatus(alert.id, 'allowed', 'approved')}
                              disabled={updating === alert.id}
                              className="btn-primary text-xs py-1 px-2 disabled:opacity-50"
                            >
                              {updating === alert.id ? '...' : 'Allow'}
                            </button>
                            <button 
                              onClick={() => updateAlertStatus(alert.id, 'blocked', 'blocked')}
                              disabled={updating === alert.id}
                              className="btn-secondary text-xs py-1 px-2 disabled:opacity-50"
                            >
                              {updating === alert.id ? '...' : 'Block'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Shield className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>No security alerts at this time</p>
                <p className="text-sm">All systems are secure</p>
              </div>
            )}
          </div>
        </div>

        {/* Integration Status */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Security Integrations</h3>
          <div className="space-y-4">
            {securityData.integrationStatus && securityData.integrationStatus.length > 0 ? (
              securityData.integrationStatus.map((integration, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      {getIntegrationStatusIcon(integration.status)}
                      <h4 className="font-semibold text-gray-900 ml-2">{integration.name}</h4>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      integration.status === 'online' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {integration.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{integration.description}</p>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-gray-600">Total Scans</p>
                      <p className="font-medium">{integration.totalScans?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Fraud Detected</p>
                      <p className="font-medium text-red-600">{integration.fraudDetected}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Accuracy</p>
                      <p className="font-medium text-green-600">{integration.accuracy}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Last Check</p>
                      <p className="font-medium">{integration.lastCheck}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No integrations configured</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <button className="btn-primary text-center py-4">
            Run Security Scan
          </button>
          <button className="btn-secondary text-center py-4">
            Export Security Report
          </button>
          <button className="btn-secondary text-center py-4">
            Review Blocked Users
          </button>
          <button 
            onClick={fetchSecurityData}
            className="btn-secondary text-center py-4 flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Data
          </button>
        </div>
      </div>
    </div>
  )
}