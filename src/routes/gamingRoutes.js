const express = require('express');
const { body } = require('express-validator');
const GamingController = require('../controllers/gamingController');

const router = express.Router();
const gamingController = new GamingController();

const bitlabsSurveyStartValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('surveyId').notEmpty().withMessage('Survey ID is required'),
  body('clickId').notEmpty().withMessage('Click ID is required'),
  body('sessionId').notEmpty().withMessage('Session ID is required')
];

const bitlabsSurveyCompleteValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('surveyId').notEmpty().withMessage('Survey ID is required'),
  body('clickId').notEmpty().withMessage('Click ID is required'),
  body('status').notEmpty().withMessage('Status is required'),
  body('payout').isNumeric().withMessage('Payout must be numeric')
];

const besitosOfferStartValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('offerId').notEmpty().withMessage('Offer ID is required'),
  body('deviceId').notEmpty().withMessage('Device ID is required'),
  body('ipAddress').isIP().withMessage('Valid IP address is required')
];

const besitosOfferCompleteValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('offerId').notEmpty().withMessage('Offer ID is required'),
  body('status').notEmpty().withMessage('Status is required'),
  body('payoutAmount').isNumeric().withMessage('Payout amount must be numeric')
];

const adgemConversionValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('offerId').notEmpty().withMessage('Offer ID is required'),
  body('payout').isNumeric().withMessage('Payout must be numeric'),
  body('eventId').notEmpty().withMessage('Event ID is required')
];

const tapjoyCurrencyValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('amount').isNumeric().withMessage('Amount must be numeric')
];

const adjoeInitValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('playtimeEnabled').optional().isBoolean().withMessage('Playtime enabled must be boolean'),
  body('offerwallEnabled').optional().isBoolean().withMessage('Offerwall enabled must be boolean')
];

const adjoePlaytimeValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('gamePackage').notEmpty().withMessage('Game package is required'),
  body('playtimeMinutes').isNumeric().withMessage('Playtime minutes must be numeric'),
  body('sessionId').notEmpty().withMessage('Session ID is required')
];

const appsamuraiInstallValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('offerId').notEmpty().withMessage('Offer ID is required'),
  body('deviceId').notEmpty().withMessage('Device ID is required'),
  body('ipAddress').isIP().withMessage('Valid IP address is required')
];

const appsamuraiConversionValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('offerId').notEmpty().withMessage('Offer ID is required'),
  body('eventName').notEmpty().withMessage('Event name is required'),
  body('payout').isNumeric().withMessage('Payout must be numeric')
];

router.get('/bitlabs/surveys/:userId', gamingController.getBitlabsSurveys.bind(gamingController));
router.post('/bitlabs/survey/start', bitlabsSurveyStartValidation, gamingController.startBitlabsSurvey.bind(gamingController));
router.post('/bitlabs/survey/complete', bitlabsSurveyCompleteValidation, gamingController.completeBitlabsSurvey.bind(gamingController));
router.get('/bitlabs/rewards/:userId', gamingController.getBitlabsRewards.bind(gamingController));
router.post('/bitlabs/callback', gamingController.handleBitlabsCallback.bind(gamingController));

router.get('/besitos/offers/:userId', gamingController.getBesitosOffers.bind(gamingController));
router.post('/besitos/offer/start', besitosOfferStartValidation, gamingController.startBesitosOffer.bind(gamingController));
router.post('/besitos/offer/complete', besitosOfferCompleteValidation, gamingController.completeBesitosOffer.bind(gamingController));
router.get('/besitos/rewards/:userId', gamingController.getBesitosRewards.bind(gamingController));
router.post('/besitos/callback', gamingController.handleBesitosCallback.bind(gamingController));

router.get('/adgem/offers/:userId', gamingController.getAdgemOffers.bind(gamingController));
router.post('/adgem/conversion', adgemConversionValidation, gamingController.trackAdgemConversion.bind(gamingController));
router.get('/adgem/balance/:userId', gamingController.getAdgemBalance.bind(gamingController));
router.post('/adgem/callback', gamingController.handleAdgemCallback.bind(gamingController));

router.get('/tapjoy/offers/:userId', gamingController.getTapjoyOffers.bind(gamingController));
router.post('/tapjoy/award-currency', tapjoyCurrencyValidation, gamingController.awardTapjoyCurrency.bind(gamingController));
router.get('/tapjoy/balance/:userId', gamingController.getTapjoyBalance.bind(gamingController));
router.post('/tapjoy/spend-currency', tapjoyCurrencyValidation, gamingController.spendTapjoyCurrency.bind(gamingController));
router.post('/tapjoy/callback', gamingController.handleTapjoyCallback.bind(gamingController));

router.post('/adjoe/init', adjoeInitValidation, gamingController.initializeAdjoe.bind(gamingController));
router.get('/adjoe/offers/:userId', gamingController.getAdjoeOffers.bind(gamingController));
router.post('/adjoe/playtime', adjoePlaytimeValidation, gamingController.trackAdjoePlaytime.bind(gamingController));
router.get('/adjoe/rewards/:userId', gamingController.getAdjoeRewards.bind(gamingController));
router.get('/adjoe/recommendations/:userId', gamingController.getAdjoeGameRecommendations.bind(gamingController));
router.post('/adjoe/callback', gamingController.handleAdjoeCallback.bind(gamingController));

router.get('/appsamurai/offers/:userId', gamingController.getAppsamuraiOffers.bind(gamingController));
router.post('/appsamurai/install', appsamuraiInstallValidation, gamingController.trackAppsamuraiInstall.bind(gamingController));
router.post('/appsamurai/conversion', appsamuraiConversionValidation, gamingController.trackAppsamuraiConversion.bind(gamingController));
router.get('/appsamurai/rewards/:userId', gamingController.getAppsamuraiRewards.bind(gamingController));
router.post('/appsamurai/callback', gamingController.handleAppsamuraiCallback.bind(gamingController));

module.exports = router;