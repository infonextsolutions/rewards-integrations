import { useState, useEffect } from 'react'
import { Gamepad2, TrendingUp, Users, DollarSign, Star, Clock, CheckCircle, XCircle, RefreshCw, Play, Pause } from 'lucide-react'
import { apiClient } from '../config/api'

export default function GamingOffers() {
  const [selectedPlatform, setSelectedPlatform] = useState('all')
  const [offers, setOffers] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updating, setUpdating] = useState(null)

  const platforms = [
    { id: 'all', name: 'All Platforms', type: 'all' },
    { id: 'bitlabs', name: 'BitLabs', type: 'surveys' },
    { id: 'tapjoy', name: 'Tapjoy', type: 'games' },
    { id: 'adjoe', name: 'Adjoe', type: 'playtime' },
    { id: 'adgem', name: 'Adgem', type: 'games' },
    { id: 'besitos', name: 'Besitos', type: 'offers' },
    { id: 'appsamurai', name: 'Appsamurai', type: 'games' },
  ]

  useEffect(() => {
    fetchOffersData()
  }, [selectedPlatform])

  const fetchOffersData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.get(`/admin/gaming/offers?platform=${selectedPlatform}`)
      if (response.data.success) {
        setOffers(response.data.data)
        setStats(response.data.stats)
      } else {
        throw new Error('Failed to fetch gaming offers data')
      }
    } catch (err) {
      console.error('Error fetching gaming offers:', err)
      setError('Failed to load gaming offers. Make sure the backend server is running.')
      // Fallback data
      setOffers([])
      setStats({
        totalOffers: 0,
        activeOffers: 0,
        completedToday: 0,
        totalEarnings: '$0'
      })
    } finally {
      setLoading(false)
    }
  }

  const updateOfferStatus = async (offerId, newStatus) => {
    try {
      setUpdating(offerId)
      const response = await apiClient.patch(`/admin/gaming/offers/${offerId}`, {
        status: newStatus
      })
      
      if (response.data.success) {
        // Update the offer in the local state
        setOffers(prev => prev.map(offer => 
          offer.id === offerId 
            ? { ...offer, status: newStatus }
            : offer
        ))
        
        // Refresh stats
        await fetchOffersData()
      } else {
        throw new Error('Failed to update offer')
      }
    } catch (err) {
      console.error('Error updating offer:', err)
      alert('Failed to update offer status')
    } finally {
      setUpdating(null)
    }
  }

  const getTypeColor = (type) => {
    const colors = {
      'survey': 'bg-blue-100 text-blue-800',
      'game': 'bg-green-100 text-green-800',
      'playtime': 'bg-purple-100 text-purple-800',
      'trial': 'bg-orange-100 text-orange-800',
      'offer': 'bg-pink-100 text-pink-800'
    }
    return colors[type] || 'bg-gray-100 text-gray-800'
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'paused': return <Pause className="w-4 h-4 text-yellow-500" />
      case 'completed': return <CheckCircle className="w-4 h-4 text-blue-500" />
      case 'inactive': return <XCircle className="w-4 h-4 text-red-500" />
      default: return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active': return <span className="integration-status-online">Active</span>
      case 'paused': return <span className="integration-status-warning">Paused</span>
      case 'completed': return <span className="integration-status-online">Completed</span>
      case 'inactive': return <span className="integration-status-offline">Inactive</span>
      default: return <span className="integration-status-warning">Unknown</span>
    }
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600'
      case 'Medium': return 'text-yellow-600'
      case 'Hard': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading gaming offers...</p>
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
          <h1 className="text-2xl font-bold text-gray-900">Gaming Offers & Rewards</h1>
          <p className="text-gray-600">Manage gaming offers across all platforms</p>
          {error && (
            <p className="text-sm text-yellow-600 mt-1">⚠️ Connection error - using cached data</p>
          )}
        </div>
        <button 
          onClick={fetchOffersData}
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
            <div className="p-2 bg-blue-100 rounded-lg">
              <Gamepad2 className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Offers</p>
              <p className="text-2xl font-semibold text-gray-900">{stats?.totalOffers || 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active Offers</p>
              <p className="text-2xl font-semibold text-gray-900">{stats?.activeOffers || 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Completed Today</p>
              <p className="text-2xl font-semibold text-gray-900">{stats?.completedToday || 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Earnings</p>
              <p className="text-2xl font-semibold text-gray-900">{stats?.totalEarnings || '$0'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Platform Filter and Offers List */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Platform Filter */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter by Platform</h3>
          <div className="space-y-2">
            {platforms.map(platform => (
              <button
                key={platform.id}
                onClick={() => setSelectedPlatform(platform.id)}
                className={`w-full text-left px-3 py-2 rounded-lg ${
                  selectedPlatform === platform.id 
                    ? 'bg-primary-100 text-primary-700' 
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{platform.name}</span>
                  <span className={`text-xs px-2 py-1 rounded ${getTypeColor(platform.type)}`}>
                    {platform.type}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Offers List */}
        <div className="lg:col-span-3">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Gaming Offers ({offers.length})
              </h3>
              <div className="text-sm text-gray-500">
                Platform: {selectedPlatform === 'all' ? 'All platforms' : platforms.find(p => p.id === selectedPlatform)?.name}
              </div>
            </div>

            {offers.length > 0 ? (
              <div className="space-y-4">
                {offers.map(offer => (
                  <div key={offer.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getStatusIcon(offer.status)}
                          <h4 className="font-semibold text-gray-900">{offer.title}</h4>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(offer.type)}`}>
                            {offer.type}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600">Platform</p>
                            <p className="font-medium capitalize">{offer.platform}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Reward</p>
                            <p className="font-medium text-green-600">{offer.reward}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Duration</p>
                            <p className="font-medium">{offer.duration}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Difficulty</p>
                            <p className={`font-medium ${getDifficultyColor(offer.difficulty)}`}>
                              {offer.difficulty}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm mt-3">
                          <div>
                            <p className="text-gray-600">Completions</p>
                            <p className="font-medium">{offer.completions?.toLocaleString() || '0'}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Conversion Rate</p>
                            <p className="font-medium">{offer.conversion || '0%'}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 ml-4">
                        {getStatusBadge(offer.status)}
                        
                        {/* Toggle offer status */}
                        {offer.status === 'active' && (
                          <button 
                            onClick={() => updateOfferStatus(offer.id, 'paused')}
                            disabled={updating === offer.id}
                            className="btn-secondary text-xs py-1 px-2 disabled:opacity-50"
                          >
                            {updating === offer.id ? '...' : 'Pause'}
                          </button>
                        )}
                        
                        {offer.status === 'paused' && (
                          <button 
                            onClick={() => updateOfferStatus(offer.id, 'active')}
                            disabled={updating === offer.id}
                            className="btn-primary text-xs py-1 px-2 disabled:opacity-50"
                          >
                            {updating === offer.id ? '...' : 'Resume'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Gamepad2 className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>No gaming offers found for the selected platform</p>
                {error && (
                  <button 
                    onClick={fetchOffersData}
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

      {/* Performance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Offers</h3>
          <div className="space-y-3">
            {offers.filter(offer => offer.status === 'active')
              .sort((a, b) => (parseInt(b.conversion) || 0) - (parseInt(a.conversion) || 0))
              .slice(0, 3)
              .map(offer => (
                <div key={offer.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 truncate">{offer.title}</p>
                    <p className="text-sm text-gray-500 capitalize">{offer.platform}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-green-600">{offer.conversion}</p>
                    <p className="text-sm text-gray-500">{offer.reward}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Distribution</h3>
          <div className="space-y-3">
            {platforms.slice(1).map(platform => {
              const platformOffers = offers.filter(o => o.platform === platform.id)
              return (
                <div key={platform.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{platform.name}</p>
                    <p className="text-sm text-gray-500 capitalize">{platform.type}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{platformOffers.length}</p>
                    <p className="text-sm text-gray-500">offers</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Overview</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                <span>Active Offers</span>
              </div>
              <span className="font-medium">{offers.filter(o => o.status === 'active').length}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Pause className="w-4 h-4 text-yellow-500 mr-2" />
                <span>Paused Offers</span>
              </div>
              <span className="font-medium">{offers.filter(o => o.status === 'paused').length}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <XCircle className="w-4 h-4 text-red-500 mr-2" />
                <span>Inactive Offers</span>
              </div>
              <span className="font-medium">{offers.filter(o => o.status === 'inactive').length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <button className="btn-primary text-center py-4">
            Sync All Platforms
          </button>
          <button className="btn-secondary text-center py-4">
            Export Offers
          </button>
          <button className="btn-secondary text-center py-4">
            Performance Report
          </button>
          <button 
            onClick={fetchOffersData}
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