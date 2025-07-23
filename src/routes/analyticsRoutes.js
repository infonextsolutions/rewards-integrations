const express = require('express');
const { body, query } = require('express-validator');
const AnalyticsController = require('../controllers/analyticsController');

const router = express.Router();
const analyticsController = new AnalyticsController();

const moengageEventValidation = [
  body('customerId').notEmpty().withMessage('Customer ID is required'),
  body('eventName').notEmpty().withMessage('Event name is required'),
  body('attributes').optional().isObject().withMessage('Attributes must be an object')
];

const moengageUserValidation = [
  body('customerId').notEmpty().withMessage('Customer ID is required'),
  body('attributes').isObject().withMessage('Attributes must be an object')
];

const moengagePushValidation = [
  body('campaignName').notEmpty().withMessage('Campaign name is required'),
  body('message').notEmpty().withMessage('Message is required'),
  body('title').notEmpty().withMessage('Title is required')
];

const moengageSegmentValidation = [
  body('name').notEmpty().withMessage('Segment name is required'),
  body('criteria').isObject().withMessage('Criteria must be an object')
];

const moengageJourneyValidation = [
  body('name').notEmpty().withMessage('Journey name is required'),
  body('trigger').isObject().withMessage('Trigger must be an object'),
  body('steps').isArray().withMessage('Steps must be an array')
];

const supersetDashboardValidation = [
  body('title').notEmpty().withMessage('Dashboard title is required'),
  body('slug').notEmpty().withMessage('Slug is required')
];

const supersetChartValidation = [
  body('name').notEmpty().withMessage('Chart name is required'),
  body('datasourceId').isNumeric().withMessage('Datasource ID must be numeric'),
  body('vizType').notEmpty().withMessage('Visualization type is required')
];

const supersetQueryValidation = [
  body('databaseId').isNumeric().withMessage('Database ID must be numeric'),
  body('sql').notEmpty().withMessage('SQL query is required')
];

const tuneInstallValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('deviceId').notEmpty().withMessage('Device ID is required'),
  body('ipAddress').isIP().withMessage('Valid IP address is required')
];

const tuneEventValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('deviceId').notEmpty().withMessage('Device ID is required'),
  body('eventName').notEmpty().withMessage('Event name is required')
];

const tuneStatsValidation = [
  query('startDate').notEmpty().withMessage('Start date is required'),
  query('endDate').notEmpty().withMessage('End date is required')
];

const bytebrewEventValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('eventName').notEmpty().withMessage('Event name is required'),
  body('sessionId').notEmpty().withMessage('Session ID is required')
];

const bytebrewPurchaseValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('productId').notEmpty().withMessage('Product ID is required'),
  body('price').isNumeric().withMessage('Price must be numeric'),
  body('transactionId').notEmpty().withMessage('Transaction ID is required'),
  body('sessionId').notEmpty().withMessage('Session ID is required')
];

const bytebrewAdEventValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('eventType').notEmpty().withMessage('Event type is required'),
  body('adNetwork').notEmpty().withMessage('Ad network is required'),
  body('adFormat').notEmpty().withMessage('Ad format is required'),
  body('sessionId').notEmpty().withMessage('Session ID is required')
];

router.post('/moengage/event', moengageEventValidation, analyticsController.trackMoengageEvent.bind(analyticsController));
router.post('/moengage/user-attributes', moengageUserValidation, analyticsController.updateMoengageUserAttributes.bind(analyticsController));
router.post('/moengage/push-notification', moengagePushValidation, analyticsController.sendMoengagePushNotification.bind(analyticsController));
router.post('/moengage/segment', moengageSegmentValidation, analyticsController.createMoengageSegment.bind(analyticsController));
router.get('/moengage/segments', analyticsController.getMoengageSegments.bind(analyticsController));
router.post('/moengage/journey', moengageJourneyValidation, analyticsController.createMoengageJourney.bind(analyticsController));
router.get('/moengage/analytics', analyticsController.getMoengageAnalytics.bind(analyticsController));

router.get('/superset/dashboards', analyticsController.getSupersetDashboards.bind(analyticsController));
router.get('/superset/dashboard/:dashboardId', analyticsController.getSupersetDashboard.bind(analyticsController));
router.post('/superset/dashboard', supersetDashboardValidation, analyticsController.createSupersetDashboard.bind(analyticsController));
router.get('/superset/charts', analyticsController.getSupersetCharts.bind(analyticsController));
router.post('/superset/chart', supersetChartValidation, analyticsController.createSupersetChart.bind(analyticsController));
router.post('/superset/query', supersetQueryValidation, analyticsController.executeSupersetQuery.bind(analyticsController));

router.post('/tune/install', tuneInstallValidation, analyticsController.trackTuneInstall.bind(analyticsController));
router.post('/tune/event', tuneEventValidation, analyticsController.trackTuneEvent.bind(analyticsController));
router.get('/tune/stats', tuneStatsValidation, analyticsController.getTuneStats.bind(analyticsController));
router.get('/tune/revenue', tuneStatsValidation, analyticsController.getTuneRevenueReports.bind(analyticsController));
router.post('/tune/callback', analyticsController.handleTuneCallback.bind(analyticsController));

router.post('/bytebrew/event', bytebrewEventValidation, analyticsController.trackBytebrewEvent.bind(analyticsController));
router.post('/bytebrew/purchase', bytebrewPurchaseValidation, analyticsController.trackBytebrewPurchase.bind(analyticsController));
router.post('/bytebrew/ad-event', bytebrewAdEventValidation, analyticsController.trackBytebrewAdEvent.bind(analyticsController));
router.get('/bytebrew/analytics', analyticsController.getBytebrewAnalyticsReports.bind(analyticsController));
router.get('/bytebrew/retention', analyticsController.getBytebrewRetentionReports.bind(analyticsController));

module.exports = router;