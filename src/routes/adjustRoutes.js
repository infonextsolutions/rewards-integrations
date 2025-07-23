const express = require('express');
const { body } = require('express-validator');
const AdjustController = require('../controllers/adjustController');

const router = express.Router();
const adjustController = new AdjustController();

const eventValidation = [
  body('eventToken').notEmpty().withMessage('Event token is required'),
  body('userId').notEmpty().withMessage('User ID is required'),
  body('revenue').optional().isNumeric().withMessage('Revenue must be a number'),
  body('currency').optional().isLength({ min: 3, max: 3 }).withMessage('Currency must be 3 characters')
];

const sessionValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('deviceId').notEmpty().withMessage('Device ID is required'),
  body('sessionStart').notEmpty().isISO8601().withMessage('Session start must be valid ISO date'),
  body('sessionLength').optional().isNumeric().withMessage('Session length must be a number')
];

router.post('/event', eventValidation, adjustController.trackEvent.bind(adjustController));
router.post('/session', sessionValidation, adjustController.trackSession.bind(adjustController));
router.get('/fraud/:userId', adjustController.getFraudPreventionData.bind(adjustController));
router.post('/callback', adjustController.handleCallback.bind(adjustController));

module.exports = router;