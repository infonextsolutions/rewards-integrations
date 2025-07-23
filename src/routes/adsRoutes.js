const express = require('express');
const { body, query } = require('express-validator');
const AdsController = require('../controllers/adsController');

const router = express.Router();
const adsController = new AdsController();

const appLovinInitValidation = [
  body('testMode').optional().isBoolean().withMessage('Test mode must be boolean'),
  body('userConsent').optional().isBoolean().withMessage('User consent must be boolean')
];

const adLoadValidation = [
  body('adUnitId').notEmpty().withMessage('Ad unit ID is required'),
  body('userId').notEmpty().withMessage('User ID is required'),
  body('placement').optional().isString().withMessage('Placement must be string')
];

const adEventValidation = [
  body('adUnitId').notEmpty().withMessage('Ad unit ID is required'),
  body('userId').notEmpty().withMessage('User ID is required'),
  body('eventType').notEmpty().withMessage('Event type is required'),
  body('revenue').optional().isNumeric().withMessage('Revenue must be numeric')
];

const userConsentValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('hasUserConsent').isBoolean().withMessage('Has user consent must be boolean'),
  body('isAgeRestrictedUser').optional().isBoolean().withMessage('Age restricted must be boolean'),
  body('isDoNotSell').optional().isBoolean().withMessage('Do not sell must be boolean')
];

const googleConsentInitValidation = [
  body('testDeviceIds').optional().isArray().withMessage('Test device IDs must be array'),
  body('debugGeography').optional().isString().withMessage('Debug geography must be string'),
  body('tagForUnderAgeOfConsent').optional().isBoolean().withMessage('Under age tag must be boolean')
];

const consentRequestValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('mockConsentStatus').optional().isString().withMessage('Mock consent status must be string')
];

const consentFormValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('isConsentFormAvailable').isBoolean().withMessage('Form availability must be boolean'),
  body('mockUserChoice').optional().isString().withMessage('Mock user choice must be string')
];

const privacyFormValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('mockUserAction').optional().isString().withMessage('Mock user action must be string')
];

const consentEventValidation = [
  body('eventType').notEmpty().withMessage('Event type is required'),
  body('userId').notEmpty().withMessage('User ID is required'),
  body('action').notEmpty().withMessage('Action is required')
];

const revenueReportsValidation = [
  query('startDate').notEmpty().withMessage('Start date is required'),
  query('endDate').notEmpty().withMessage('End date is required')
];

router.post('/applovin/init', appLovinInitValidation, adsController.initializeAppLovinSDK.bind(adsController));
router.post('/applovin/interstitial', adLoadValidation, adsController.loadInterstitialAd.bind(adsController));
router.post('/applovin/rewarded', adLoadValidation, adsController.loadRewardedAd.bind(adsController));
router.post('/applovin/banner', adLoadValidation, adsController.loadBannerAd.bind(adsController));
router.post('/applovin/event', adEventValidation, adsController.trackAdEvent.bind(adsController));
router.get('/applovin/reports', revenueReportsValidation, adsController.getRevenueReports.bind(adsController));
router.post('/applovin/consent', userConsentValidation, adsController.setUserConsent.bind(adsController));

router.post('/google-consent/init', googleConsentInitValidation, adsController.initializeGoogleConsent.bind(adsController));
router.post('/google-consent/request-update', consentRequestValidation, adsController.requestConsentUpdate.bind(adsController));
router.post('/google-consent/show-form', consentFormValidation, adsController.showConsentForm.bind(adsController));
router.post('/google-consent/show-privacy', privacyFormValidation, adsController.showPrivacyOptionsForm.bind(adsController));
router.get('/google-consent/status/:userId', adsController.getConsentStatus.bind(adsController));
router.post('/google-consent/reset/:userId', adsController.resetConsent.bind(adsController));
router.post('/google-consent/event', consentEventValidation, adsController.trackConsentEvent.bind(adsController));
router.get('/privacy-policy', adsController.getPrivacyPolicy.bind(adsController));

module.exports = router;