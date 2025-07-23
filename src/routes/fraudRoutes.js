const express = require('express');
const { body } = require('express-validator');
const FraudController = require('../controllers/fraudController');

const router = express.Router();
const fraudController = new FraudController();

const playIntegrityValidation = [
  body('integrityToken').notEmpty().withMessage('Integrity token is required')
];

const userVerificationValidation = [
  body('sessionId').notEmpty().withMessage('Session ID is required'),
  body('userId').notEmpty().withMessage('User ID is required'),
  body('ipAddress').notEmpty().isIP().withMessage('Valid IP address is required')
];

const faceVerificationValidation = [
  body('sessionId').notEmpty().withMessage('Session ID is required'),
  body('userId').notEmpty().withMessage('User ID is required'),
  body('imageData').notEmpty().withMessage('Image data is required')
];

const geolocationValidation = [
  body('sessionId').notEmpty().withMessage('Session ID is required'),
  body('userId').notEmpty().withMessage('User ID is required'),
  body('ipAddress').notEmpty().isIP().withMessage('Valid IP address is required'),
  body('latitude').isNumeric().withMessage('Latitude must be a number'),
  body('longitude').isNumeric().withMessage('Longitude must be a number')
];

const botDetectionValidation = [
  body('sessionId').notEmpty().withMessage('Session ID is required'),
  body('userId').notEmpty().withMessage('User ID is required'),
  body('userAgent').notEmpty().withMessage('User agent is required')
];

const vpnProxyValidation = [
  body('sessionId').notEmpty().withMessage('Session ID is required'),
  body('userId').notEmpty().withMessage('User ID is required'),
  body('ipAddress').notEmpty().isIP().withMessage('Valid IP address is required')
];

const cloudflareBotValidation = [
  body('ipAddress').notEmpty().isIP().withMessage('Valid IP address is required'),
  body('userAgent').notEmpty().withMessage('User agent is required')
];

// Google Play Integrity API endpoints
router.post('/google-play-integrity', playIntegrityValidation, fraudController.verifyPlayIntegrity.bind(fraudController));
router.get('/google-play-integrity/test-config', fraudController.testPlayIntegrityConfig.bind(fraudController));
router.get('/google-play-integrity/test-guide', fraudController.getPlayIntegrityTestGuide.bind(fraudController));
router.post('/google-play-integrity/mock-test', fraudController.mockPlayIntegrityTest.bind(fraudController));

// Other fraud detection endpoints
router.post('/verify-user', userVerificationValidation, fraudController.verifyUser.bind(fraudController));
router.post('/verify-face', faceVerificationValidation, fraudController.verifyFace.bind(fraudController));
router.post('/check-geolocation', geolocationValidation, fraudController.checkGeolocation.bind(fraudController));
router.post('/detect-bot', botDetectionValidation, fraudController.detectBot.bind(fraudController));
router.post('/check-vpn-proxy', vpnProxyValidation, fraudController.checkVpnProxy.bind(fraudController));
router.post('/cloudflare-bot', cloudflareBotValidation, fraudController.checkCloudflareBot.bind(fraudController));
router.get('/threat-intelligence/:ipAddress', fraudController.getThreatIntelligence.bind(fraudController));

module.exports = router;