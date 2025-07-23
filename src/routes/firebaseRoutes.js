const express = require('express');
const { body } = require('express-validator');
const FirebaseController = require('../controllers/firebaseController');

const router = express.Router();
const firebaseController = new FirebaseController();

const eventValidation = [
  body('clientId').notEmpty().withMessage('Client ID is required'),
  body('eventName').notEmpty().withMessage('Event name is required'),
  body('parameters').optional().isObject().withMessage('Parameters must be an object')
];

const userPropertyValidation = [
  body('clientId').notEmpty().withMessage('Client ID is required'),
  body('propertyName').notEmpty().withMessage('Property name is required'),
  body('propertyValue').notEmpty().withMessage('Property value is required')
];

const purchaseValidation = [
  body('clientId').notEmpty().withMessage('Client ID is required'),
  body('transactionId').notEmpty().withMessage('Transaction ID is required'),
  body('value').isNumeric().withMessage('Value must be a number'),
  body('currency').optional().isLength({ min: 3, max: 3 }).withMessage('Currency must be 3 characters')
];

const customEventValidation = [
  body('clientId').notEmpty().withMessage('Client ID is required'),
  body('eventName').notEmpty().withMessage('Event name is required'),
  body('customParameters').optional().isObject().withMessage('Custom parameters must be an object')
];

router.post('/event', eventValidation, firebaseController.trackEvent.bind(firebaseController));
router.post('/user-property', userPropertyValidation, firebaseController.trackUserProperty.bind(firebaseController));
router.post('/purchase', purchaseValidation, firebaseController.trackPurchase.bind(firebaseController));
router.post('/custom-event', customEventValidation, firebaseController.trackCustomEvent.bind(firebaseController));

// Testing and configuration endpoints
router.get('/test-config', firebaseController.testConfiguration.bind(firebaseController));
router.get('/integration-guide', firebaseController.getIntegrationGuide.bind(firebaseController));
router.get('/rate-limit-status', firebaseController.getRateLimitStatus.bind(firebaseController));

module.exports = router;