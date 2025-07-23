const express = require('express');
const router = express.Router();
const logger = require('../utils/logger');

// In-memory data store for demo (in production, use database)
let dashboardData = {
  stats: {
    totalRevenue: 45678.90,
    activeUsers: 12456,
    totalEvents: 234567,
    recentTransactions: 156,
    integrations: { online: 18, offline: 2, warning: 2 }
  },
  integrationHealth: [],
  recentActivity: [],
  payments: [],
  offers: [],
  analytics: {},
  security: {
    totalScans: 45678,
    fraudDetected: 234,
    blockedUsers: 156,
    alerts: []
  }
};

// Initialize with some data
const initializeData = () => {
  // Integration health
  dashboardData.integrationHealth = [
    { name: 'Adjust SDK', category: 'Analytics', status: 'online', lastCheck: '2 min ago' },
    { name: 'Firebase', category: 'Analytics', status: 'online', lastCheck: '1 min ago' },
    { name: 'Tipalti', category: 'Payments', status: 'online', lastCheck: '3 min ago' },
    { name: 'PayPay', category: 'Payments', status: 'online', lastCheck: '2 min ago' },
    { name: 'Line Pay', category: 'Payments', status: 'online', lastCheck: '4 min ago' },
    { name: 'Kakao Pay', category: 'Payments', status: 'online', lastCheck: '1 min ago' },
    { name: 'BitLabs', category: 'Gaming', status: 'online', lastCheck: '5 min ago' },
    { name: 'Tapjoy', category: 'Gaming', status: 'online', lastCheck: '3 min ago' },
    { name: 'Adjoe', category: 'Gaming', status: 'online', lastCheck: '2 min ago' },
    { name: 'AppLovin', category: 'Advertising', status: 'online', lastCheck: '1 min ago' },
    { name: 'MoEngage', category: 'Marketing', status: 'online', lastCheck: '4 min ago' },
    { name: 'Cloudflare', category: 'Security', status: 'online', lastCheck: '2 min ago' }
  ];

  // Recent activity
  dashboardData.recentActivity = [
    { 
      id: 'payment-1', type: 'payment', 
      title: 'PayPay payment processed', 
      description: '¥5,000 - User #1234',
      timestamp: new Date(Date.now() - 2*60*1000).toISOString(),
      status: 'completed'
    },
    { 
      id: 'gaming-1', type: 'gaming', 
      title: 'BitLabs survey completed', 
      description: '$2.50 reward earned',
      timestamp: new Date(Date.now() - 5*60*1000).toISOString(),
      status: 'completed'
    },
    { 
      id: 'analytics-1', type: 'analytics', 
      title: 'Adjust install tracked', 
      description: 'New user acquisition - User #9012',
      timestamp: new Date(Date.now() - 8*60*1000).toISOString(),
      status: 'processed'
    },
    { 
      id: 'gaming-2', type: 'gaming', 
      title: 'Tapjoy offer completed', 
      description: '$8.00 reward earned',
      timestamp: new Date(Date.now() - 12*60*1000).toISOString(),
      status: 'completed'
    },
    { 
      id: 'payment-2', type: 'payment', 
      title: 'Tipalti payout approved', 
      description: '$125.00 - Bank transfer',
      timestamp: new Date(Date.now() - 18*60*1000).toISOString(),
      status: 'approved'
    }
  ];

  // Payment queue
  dashboardData.payments = [
    { id: 1, user: 'User #1234', amount: '$125.00', method: 'Tipalti', status: 'pending', created: new Date(Date.now() - 30*60*1000).toISOString(), region: 'US' },
    { id: 2, user: 'User #5678', amount: '¥5,000', method: 'PayPay', status: 'approved', created: new Date(Date.now() - 25*60*1000).toISOString(), region: 'JP' },
    { id: 3, user: 'User #9012', amount: '₩50,000', method: 'Kakao Pay', status: 'processing', created: new Date(Date.now() - 20*60*1000).toISOString(), region: 'KR' },
    { id: 4, user: 'User #3456', amount: '$75.50', method: 'Papaya', status: 'completed', created: new Date(Date.now() - 15*60*1000).toISOString(), region: 'US' },
    { id: 5, user: 'User #7890', amount: '¥8,500', method: 'Line Pay', status: 'failed', created: new Date(Date.now() - 10*60*1000).toISOString(), region: 'JP' }
  ];

  // Gaming offers
  dashboardData.offers = [
    { 
      id: 1, platform: 'bitlabs', title: 'Consumer Survey - Technology Preferences', type: 'survey', 
      reward: '$2.50', duration: '15 min', difficulty: 'Easy', status: 'active',
      completions: 234, conversion: '68%'
    },
    { 
      id: 2, platform: 'tapjoy', title: 'Candy Crush Saga - Reach Level 50', type: 'game', 
      reward: '$8.00', duration: '2-3 days', difficulty: 'Medium', status: 'active',
      completions: 156, conversion: '45%'
    },
    { 
      id: 3, platform: 'adjoe', title: 'Subway Surfers - Play for 30 minutes', type: 'playtime', 
      reward: '$1.25', duration: '30 min', difficulty: 'Easy', status: 'active',
      completions: 445, conversion: '78%'
    },
    { 
      id: 4, platform: 'adgem', title: 'Clash of Clans - Build Town Hall Level 8', type: 'game', 
      reward: '$12.50', duration: '5-7 days', difficulty: 'Hard', status: 'paused',
      completions: 89, conversion: '32%'
    },
    { 
      id: 5, platform: 'besitos', title: 'Free Trial - Netflix Subscription', type: 'trial', 
      reward: '$15.00', duration: '5 min', difficulty: 'Easy', status: 'active',
      completions: 67, conversion: '55%'
    }
  ];

  // Analytics data
  dashboardData.analytics = {
    overview: {
      totalRevenue: '$45,678.90',
      revenueChange: '+12.5%',
      totalUsers: '12,456',
      userChange: '+8.3%',
      totalEvents: '234,567',
      eventChange: '+15.2%',
      conversionRate: '3.4%',
      conversionChange: '-2.1%'
    },
    integrations: [
      { name: 'Adjust SDK', events: 45678, revenue: '$12,345.67', users: 3456, trend: 'up' },
      { name: 'Firebase Analytics', events: 38902, revenue: '$8,901.23', users: 2890, trend: 'up' },
      { name: 'Tipalti Payments', events: 1234, revenue: '$15,678.90', users: 1234, trend: 'up' },
      { name: 'BitLabs Surveys', events: 5678, revenue: '$3,456.78', users: 890, trend: 'down' },
      { name: 'Tapjoy Gaming', events: 8901, revenue: '$4,567.89', users: 1567, trend: 'up' },
      { name: 'PayPay Payments', events: 2345, revenue: '$6,789.01', users: 789, trend: 'up' }
    ],
    topCountries: [
      { country: '🇺🇸 United States', users: 4567, revenue: '$18,901.23', percentage: '36.7%' },
      { country: '🇯🇵 Japan', users: 3456, revenue: '$12,456.78', percentage: '27.8%' },
      { country: '🇰🇷 South Korea', users: 2345, revenue: '$8,901.45', percentage: '18.8%' },
      { country: '🇩🇪 Germany', users: 1234, revenue: '$3,456.89', percentage: '9.9%' },
      { country: '🇬🇧 United Kingdom', users: 890, revenue: '$1,962.55', percentage: '6.8%' }
    ],
    chartData: {
      revenue: [
        { date: 'Mon', value: 4200 },
        { date: 'Tue', value: 3800 },
        { date: 'Wed', value: 5200 },
        { date: 'Thu', value: 4600 },
        { date: 'Fri', value: 6100 },
        { date: 'Sat', value: 5800 },
        { date: 'Sun', value: 6900 }
      ],
      users: [
        { date: 'Mon', value: 1200 },
        { date: 'Tue', value: 1100 },
        { date: 'Wed', value: 1400 },
        { date: 'Thu', value: 1300 },
        { date: 'Fri', value: 1600 },
        { date: 'Sat', value: 1500 },
        { date: 'Sun', value: 1700 }
      ]
    }
  };

  // Security alerts
  dashboardData.security.alerts = [
    {
      id: 1, type: 'high', title: 'Multiple Account Creation',
      description: 'User attempting to create multiple accounts from same device',
      user: 'User #1234', timestamp: new Date(Date.now() - 30*60*1000).toISOString(),
      status: 'blocked', source: 'Verisoul.ai'
    },
    {
      id: 2, type: 'medium', title: 'Suspicious Payment Pattern',
      description: 'Unusual payment behavior detected',
      user: 'User #5678', timestamp: new Date(Date.now() - 25*60*1000).toISOString(),
      status: 'reviewing', source: 'Cloudflare'
    },
    {
      id: 3, type: 'low', title: 'VPN Usage Detected',
      description: 'User accessing from known VPN service',
      user: 'User #9012', timestamp: new Date(Date.now() - 20*60*1000).toISOString(),
      status: 'allowed', source: 'Cloudflare'
    },
    {
      id: 4, type: 'high', title: 'App Integrity Violation',
      description: 'Modified app version detected',
      user: 'User #3456', timestamp: new Date(Date.now() - 15*60*1000).toISOString(),
      status: 'blocked', source: 'Google Play Integrity'
    }
  ];
};

// Initialize data
initializeData();

// Dashboard Stats API
router.get('/dashboard/stats', (req, res) => {
  try {
    logger.info('Dashboard stats requested');
    
    // Calculate percentage changes (simulation for demo)
    const revenueChange = '+' + (Math.random() * 20 + 5).toFixed(1) + '%';
    const usersChange = '+' + (Math.random() * 15 + 3).toFixed(1) + '%';
    const transactionsChange = '+' + (Math.random() * 25 + 8).toFixed(1) + '%';
    
    res.json({
      success: true,
      data: {
        totalRevenue: '$' + dashboardData.stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 }),
        activeUsers: dashboardData.stats.activeUsers.toLocaleString(),
        integrations: dashboardData.stats.integrations,
        recentTransactions: dashboardData.stats.recentTransactions,
        revenueChange,
        usersChange,
        transactionsChange
      }
    });
  } catch (error) {
    logger.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Payment Processing APIs
router.get('/payments', (req, res) => {
  try {
    const { region, limit } = req.query;
    let payments = dashboardData.payments;
    
    if (region && region !== 'all') {
      payments = payments.filter(p => p.region === region);
    }
    
    if (limit) {
      payments = payments.slice(0, parseInt(limit));
    }
    
    logger.info(`Payment data requested for region: ${region || 'all'}, limit: ${limit || 'none'}`);
    res.json({
      success: true,
      data: payments.map(payment => ({
        id: payment.id,
        platform: payment.method,
        amount: payment.amount,
        currency: payment.amount.includes('$') ? 'USD' : payment.amount.includes('¥') ? 'JPY' : payment.amount.includes('₩') ? 'KRW' : 'USD',
        userId: payment.user.replace('User #', ''),
        status: payment.status,
        createdAt: payment.created
      })),
      stats: {
        totalProcessed: '$45,678',
        pending: payments.filter(p => p.status === 'pending').length,
        activeUsers: 1234,
        regions: 3
      }
    });
  } catch (error) {
    logger.error('Payment data error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update payment status
router.patch('/payments/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status, action } = req.body;
    
    const payment = dashboardData.payments.find(p => p.id == id);
    if (!payment) {
      return res.status(404).json({ success: false, error: 'Payment not found' });
    }
    
    payment.status = status || payment.status;
    
    // Add to recent activity
    dashboardData.recentActivity.unshift({
      time: 'now',
      event: `Payment ${action || 'updated'}`,
      amount: payment.amount,
      user: payment.user
    });
    
    // Keep recent activity to last 10 items
    dashboardData.recentActivity = dashboardData.recentActivity.slice(0, 10);
    
    logger.info(`Payment ${id} ${action || 'updated'} to ${status}`);
    res.json({ success: true, data: payment });
  } catch (error) {
    logger.error('Payment update error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Gaming Offers APIs
router.get('/gaming/offers', (req, res) => {
  try {
    const { platform, limit } = req.query;
    let offers = dashboardData.offers;
    
    if (platform && platform !== 'all') {
      offers = offers.filter(o => o.platform === platform);
    }
    
    if (limit) {
      offers = offers.slice(0, parseInt(limit));
    }
    
    logger.info(`Gaming offers requested for platform: ${platform || 'all'}, limit: ${limit || 'none'}`);
    res.json({
      success: true,
      data: offers.map(offer => ({
        id: offer.id,
        platform: offer.platform,
        type: offer.type,
        reward: offer.reward,
        currency: offer.reward.includes('$') ? 'USD' : 'USD',
        status: offer.status,
        completedAt: new Date(Date.now() - Math.random() * 60*60*1000).toISOString()
      })),
      stats: {
        totalOffers: dashboardData.offers.length,
        activeOffers: dashboardData.offers.filter(o => o.status === 'active').length,
        completedToday: 156,
        totalEarnings: '$8,234.50'
      }
    });
  } catch (error) {
    logger.error('Gaming offers error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update offer status
router.patch('/gaming/offers/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const offer = dashboardData.offers.find(o => o.id == id);
    if (!offer) {
      return res.status(404).json({ success: false, error: 'Offer not found' });
    }
    
    offer.status = status;
    
    logger.info(`Offer ${id} status updated to ${status}`);
    res.json({ success: true, data: offer });
  } catch (error) {
    logger.error('Offer update error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Analytics APIs
router.get('/analytics/overview', (req, res) => {
  try {
    const { period = '7days' } = req.query;
    
    logger.info(`Analytics overview requested for period: ${period}`);
    res.json({
      success: true,
      data: dashboardData.analytics,
      period
    });
  } catch (error) {
    logger.error('Analytics overview error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Security & Fraud APIs
router.get('/security/overview', (req, res) => {
  try {
    logger.info('Security overview requested');
    res.json({
      success: true,
      data: {
        stats: dashboardData.security,
        alerts: dashboardData.security.alerts,
        integrationStatus: [
          {
            name: 'Verisoul.ai',
            status: 'online',
            description: 'Face verification and fraud detection',
            lastCheck: '2 min ago',
            totalScans: 12456,
            fraudDetected: 89,
            accuracy: '98.7%'
          },
          {
            name: 'Cloudflare Bot Management',
            status: 'online',
            description: 'Bot detection and IP filtering',
            lastCheck: '1 min ago',
            totalScans: 23456,
            fraudDetected: 123,
            accuracy: '99.2%'
          },
          {
            name: 'Google Play Integrity',
            status: 'online',
            description: 'App integrity verification',
            lastCheck: '3 min ago',
            totalScans: 9789,
            fraudDetected: 22,
            accuracy: '99.8%'
          }
        ]
      }
    });
  } catch (error) {
    logger.error('Security overview error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update security alert status
router.patch('/security/alerts/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status, action } = req.body;
    
    const alert = dashboardData.security.alerts.find(a => a.id == id);
    if (!alert) {
      return res.status(404).json({ success: false, error: 'Alert not found' });
    }
    
    alert.status = status;
    
    logger.info(`Security alert ${id} ${action} - status: ${status}`);
    res.json({ success: true, data: alert });
  } catch (error) {
    logger.error('Security alert update error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Real-time data simulation - update stats periodically
setInterval(() => {
  // Update stats with random variations
  dashboardData.stats.totalRevenue += Math.random() * 10;
  dashboardData.stats.activeUsers += Math.floor(Math.random() * 5 - 2);
  dashboardData.stats.totalEvents += Math.floor(Math.random() * 50);
  dashboardData.stats.recentTransactions += Math.floor(Math.random() * 3);
  
  // Update last check times
  dashboardData.integrationHealth.forEach(integration => {
    const minutes = Math.floor(Math.random() * 5) + 1;
    integration.lastCheck = `${minutes} min ago`;
  });
}, 30000); // Update every 30 seconds

module.exports = router;