import { useState, useEffect } from 'react'
import { CreditCard, Clock, CheckCircle, XCircle, DollarSign, Users, Globe, RefreshCw } from 'lucide-react'
import { apiClient } from '../config/api'

export default function PaymentProcessing() {
  const [selectedRegion, setSelectedRegion] = useState('all')
  const [payments, setPayments] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updating, setUpdating] = useState(null)

  const regions = [
    { id: 'all', name: 'All Regions' },
    { id: 'US', name: 'United States' },
    { id: 'JP', name: 'Japan' },
    { id: 'KR', name: 'Korea' },
  ]

  useEffect(() => {
    fetchPaymentData()
  }, [selectedRegion])

  const fetchPaymentData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.get(`/admin/payments?region=${selectedRegion}`)
      if (response.data.success) {
        setPayments(response.data.data)
        setStats(response.data.stats)
      } else {
        throw new Error('Failed to fetch payment data')
      }
    } catch (err) {
      console.error('Error fetching payments:', err)
      setError('Failed to load payment data. Make sure the backend server is running.')
      // Fallback data
      setPayments([])
      setStats({
        totalProcessed: '$0',
        pending: 0,
        activeUsers: 0,
        regions: 0
      })
    } finally {
      setLoading(false)
    }
  }

  const updatePaymentStatus = async (paymentId, newStatus, action) => {
    try {
      setUpdating(paymentId)
      const response = await apiClient.patch(`/admin/payments/${paymentId}`, {
        status: newStatus,
        action: action
      })
      
      if (response.data.success) {
        // Update the payment in the local state
        setPayments(prev => prev.map(payment => 
          payment.id === paymentId 
            ? { ...payment, status: newStatus }
            : payment
        ))
        
        // Refresh stats
        await fetchPaymentData()
      } else {
        throw new Error('Failed to update payment')
      }
    } catch (err) {
      console.error('Error updating payment:', err)
      alert('Failed to update payment status')
    } finally {
      setUpdating(null)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'processing': return <Clock className="w-4 h-4 text-blue-500" />
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />
      case 'failed': return <XCircle className="w-4 h-4 text-red-500" />
      case 'approved': return <CheckCircle className="w-4 h-4 text-green-500" />
      default: return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed': return <span className="integration-status-online">Completed</span>
      case 'processing': return <span className="integration-status-warning">Processing</span>
      case 'pending': return <span className="integration-status-warning">Pending</span>
      case 'failed': return <span className="integration-status-offline">Failed</span>
      case 'approved': return <span className="integration-status-online">Approved</span>
      default: return <span className="integration-status-warning">Unknown</span>
    }
  }

  const getMethodColor = (method) => {
    const colors = {
      'Tipalti': 'bg-blue-100 text-blue-800',
      'PayPay': 'bg-red-100 text-red-800',
      'Kakao Pay': 'bg-yellow-100 text-yellow-800',
      'Line Pay': 'bg-green-100 text-green-800',
      'Papaya': 'bg-purple-100 text-purple-800'
    }
    return colors[method] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading payment data...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payment Processing</h1>
          <p className="text-gray-600">Manage cashouts and payment requests across all regions</p>
          {error && (
            <p className="text-sm text-yellow-600 mt-1">⚠️ Connection error - using cached data</p>
          )}
        </div>
        <button 
          onClick={fetchPaymentData}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Processed</p>
              <p className="text-2xl font-semibold text-gray-900">{stats?.totalProcessed || '$0'}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-semibold text-gray-900">{stats?.pending || 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active Users</p>
              <p className="text-2xl font-semibold text-gray-900">{stats?.activeUsers || 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Globe className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Regions</p>
              <p className="text-2xl font-semibold text-gray-900">{stats?.regions || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Region Filter and Payment Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Region Filter */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter by Region</h3>
          <div className="space-y-2">
            {regions.map(region => (
              <button
                key={region.id}
                onClick={() => setSelectedRegion(region.id)}
                className={`w-full text-left px-3 py-2 rounded-lg ${
                  selectedRegion === region.id 
                    ? 'bg-primary-100 text-primary-700' 
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{region.name}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Payment Queue */}
        <div className="lg:col-span-3">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Payment Queue ({payments.length})
              </h3>
              <div className="text-sm text-gray-500">
                Showing: {selectedRegion === 'all' ? 'All regions' : regions.find(r => r.id === selectedRegion)?.name}
              </div>
            </div>

            {payments.length > 0 ? (
              <div className="space-y-3">
                {payments.map(payment => (
                  <div key={payment.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center space-x-4">
                      {getStatusIcon(payment.status)}
                      <div>
                        <p className="font-medium text-gray-900">{payment.user}</p>
                        <p className="text-sm text-gray-500">
                          {payment.amount} via {payment.method}
                        </p>
                        <p className="text-xs text-gray-400">
                          Created: {new Date(payment.created).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getMethodColor(payment.method)}`}>
                        {payment.method}
                      </span>
                      
                      <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700">
                        {payment.region}
                      </span>
                      
                      {getStatusBadge(payment.status)}
                      
                      {/* Action buttons for pending payments */}
                      {payment.status === 'pending' && (
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => updatePaymentStatus(payment.id, 'approved', 'approved')}
                            disabled={updating === payment.id}
                            className="btn-primary text-xs py-1 px-2 disabled:opacity-50"
                          >
                            {updating === payment.id ? '...' : 'Approve'}
                          </button>
                          <button 
                            onClick={() => updatePaymentStatus(payment.id, 'failed', 'rejected')}
                            disabled={updating === payment.id}
                            className="btn-secondary text-xs py-1 px-2 disabled:opacity-50"
                          >
                            {updating === payment.id ? '...' : 'Reject'}
                          </button>
                        </div>
                      )}
                      
                      {/* Process button for approved payments */}
                      {payment.status === 'approved' && (
                        <button 
                          onClick={() => updatePaymentStatus(payment.id, 'processing', 'processed')}
                          disabled={updating === payment.id}
                          className="btn-primary text-xs py-1 px-2 disabled:opacity-50"
                        >
                          {updating === payment.id ? '...' : 'Process'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <CreditCard className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>No payments found for the selected region</p>
                {error && (
                  <button 
                    onClick={fetchPaymentData}
                    className="mt-4 btn-primary"
                  >
                    Try Again
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions Summary */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Transactions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {payments.filter(p => p.status === 'completed').length}
            </p>
            <p className="text-sm text-gray-600">Completed Today</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">
              {payments.filter(p => p.status === 'processing').length}
            </p>
            <p className="text-sm text-gray-600">Currently Processing</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">
              {payments.filter(p => p.status === 'failed').length}
            </p>
            <p className="text-sm text-gray-600">Failed Today</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <button className="btn-primary text-center py-4">
            Process All Approved
          </button>
          <button className="btn-secondary text-center py-4">
            Export Payments
          </button>
          <button className="btn-secondary text-center py-4">
            Payment Reports
          </button>
          <button 
            onClick={fetchPaymentData}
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