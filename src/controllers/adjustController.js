const AdjustService = require('../integrations/adjust/adjustService');
const { validationResult } = require('express-validator');
const logger = require('../utils/logger');

class AdjustController {
  constructor() {
    this.adjustService = new AdjustService();
  }

  async trackEvent(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.adjustService.trackEvent(req.body);
      
      res.json({
        success: true,
        data: result,
        message: 'Event tracked successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  async trackSession(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.adjustService.trackSession(req.body);
      
      res.json({
        success: true,
        data: result,
        message: 'Session tracked successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  async getFraudPreventionData(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.adjustService.getFraudPreventionData(userId);
      
      res.json({
        success: true,
        data: result,
        message: 'Fraud prevention data retrieved successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  async handleCallback(req, res, next) {
    try {
      const signature = req.headers['x-adjust-signature'];
      const result = await this.adjustService.handleCallback(req.body, signature);
      
      res.json({
        success: true,
        data: result,
        message: 'Callback processed successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AdjustController;