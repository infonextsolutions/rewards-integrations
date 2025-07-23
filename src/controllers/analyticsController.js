const MoengageService = require('../integrations/analytics/moengageService');
const SupersetService = require('../integrations/analytics/supersetService');
const TuneService = require('../integrations/analytics/tuneService');
const BytebrewService = require('../integrations/analytics/bytebrewService');
const { validationResult } = require('express-validator');
const logger = require('../utils/logger');

class AnalyticsController {
  constructor() {
    this.moengageService = new MoengageService();
    this.supersetService = new SupersetService();
    this.tuneService = new TuneService();
    this.bytebrewService = new BytebrewService();
  }

  async trackMoengageEvent(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.moengageService.trackEvent(req.body);
      res.json({ success: true, data: result, message: 'MoEngage event tracked successfully' });
    } catch (error) {
      next(error);
    }
  }

  async updateMoengageUserAttributes(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.moengageService.updateUserAttributes(req.body);
      res.json({ success: true, data: result, message: 'MoEngage user attributes updated successfully' });
    } catch (error) {
      next(error);
    }
  }

  async sendMoengagePushNotification(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.moengageService.sendPushNotification(req.body);
      res.json({ success: true, data: result, message: 'MoEngage push notification sent successfully' });
    } catch (error) {
      next(error);
    }
  }

  async createMoengageSegment(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.moengageService.createSegment(req.body);
      res.json({ success: true, data: result, message: 'MoEngage segment created successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getMoengageSegments(req, res, next) {
    try {
      const result = await this.moengageService.getSegments();
      res.json({ success: true, data: result, message: 'MoEngage segments retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async createMoengageJourney(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.moengageService.createJourney(req.body);
      res.json({ success: true, data: result, message: 'MoEngage journey created successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getMoengageAnalytics(req, res, next) {
    try {
      const result = await this.moengageService.getAnalytics(req.query);
      res.json({ success: true, data: result, message: 'MoEngage analytics retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getSupersetDashboards(req, res, next) {
    try {
      const result = await this.supersetService.getDashboards();
      res.json({ success: true, data: result, message: 'Superset dashboards retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getSupersetDashboard(req, res, next) {
    try {
      const { dashboardId } = req.params;
      const result = await this.supersetService.getDashboard(dashboardId);
      res.json({ success: true, data: result, message: 'Superset dashboard retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async createSupersetDashboard(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.supersetService.createDashboard(req.body);
      res.json({ success: true, data: result, message: 'Superset dashboard created successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getSupersetCharts(req, res, next) {
    try {
      const result = await this.supersetService.getCharts();
      res.json({ success: true, data: result, message: 'Superset charts retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async createSupersetChart(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.supersetService.createChart(req.body);
      res.json({ success: true, data: result, message: 'Superset chart created successfully' });
    } catch (error) {
      next(error);
    }
  }

  async executeSupersetQuery(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.supersetService.executeQuery(req.body);
      res.json({ success: true, data: result, message: 'Superset query executed successfully' });
    } catch (error) {
      next(error);
    }
  }

  async trackTuneInstall(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.tuneService.trackInstall(req.body);
      res.json({ success: true, data: result, message: 'Tune install tracked successfully' });
    } catch (error) {
      next(error);
    }
  }

  async trackTuneEvent(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.tuneService.trackEvent(req.body);
      res.json({ success: true, data: result, message: 'Tune event tracked successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getTuneStats(req, res, next) {
    try {
      const result = await this.tuneService.getStats(req.query);
      res.json({ success: true, data: result, message: 'Tune stats retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getTuneRevenueReports(req, res, next) {
    try {
      const result = await this.tuneService.getRevenueReports(req.query);
      res.json({ success: true, data: result, message: 'Tune revenue reports retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async trackBytebrewEvent(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.bytebrewService.trackEvent(req.body);
      res.json({ success: true, data: result, message: 'ByteBrew event tracked successfully' });
    } catch (error) {
      next(error);
    }
  }

  async trackBytebrewPurchase(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.bytebrewService.trackPurchase(req.body);
      res.json({ success: true, data: result, message: 'ByteBrew purchase tracked successfully' });
    } catch (error) {
      next(error);
    }
  }

  async trackBytebrewAdEvent(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.bytebrewService.trackAdEvent(req.body);
      res.json({ success: true, data: result, message: 'ByteBrew ad event tracked successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getBytebrewAnalyticsReports(req, res, next) {
    try {
      const result = await this.bytebrewService.getAnalyticsReports(req.query);
      res.json({ success: true, data: result, message: 'ByteBrew analytics reports retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getBytebrewRetentionReports(req, res, next) {
    try {
      const result = await this.bytebrewService.getRetentionReports(req.query);
      res.json({ success: true, data: result, message: 'ByteBrew retention reports retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async handleTuneCallback(req, res, next) {
    try {
      const result = await this.tuneService.handleCallback(req.body);
      res.json({ success: true, data: result, message: 'Tune callback processed successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AnalyticsController;