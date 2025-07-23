const BitlabsService = require('../integrations/gaming/bitlabsService');
const BesitosService = require('../integrations/gaming/besitosService');
const AdgemService = require('../integrations/gaming/adgemService');
const TapjoyService = require('../integrations/gaming/tapjoyService');
const AdjoeService = require('../integrations/gaming/adjoeService');
const AppsamuraiService = require('../integrations/gaming/appsamuraiService');
const { validationResult } = require('express-validator');
const logger = require('../utils/logger');

class GamingController {
  constructor() {
    this.bitlabsService = new BitlabsService();
    this.besitosService = new BesitosService();
    this.adgemService = new AdgemService();
    this.tapjoyService = new TapjoyService();
    this.adjoeService = new AdjoeService();
    this.appsamuraiService = new AppsamuraiService();
  }

  async getBitlabsSurveys(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.bitlabsService.getSurveys(userId, req.query);
      res.json({ success: true, data: result, message: 'BitLabs surveys retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async startBitlabsSurvey(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.bitlabsService.startSurvey(req.body);
      res.json({ success: true, data: result, message: 'BitLabs survey started successfully' });
    } catch (error) {
      next(error);
    }
  }

  async completeBitlabsSurvey(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.bitlabsService.completeSurvey(req.body);
      res.json({ success: true, data: result, message: 'BitLabs survey completed successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getBitlabsRewards(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.bitlabsService.getRewards(userId);
      res.json({ success: true, data: result, message: 'BitLabs rewards retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getBesitosOffers(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.besitosService.getOffers(userId, req.query);
      res.json({ success: true, data: result, message: 'Besitos offers retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async startBesitosOffer(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.besitosService.startOffer(req.body);
      res.json({ success: true, data: result, message: 'Besitos offer started successfully' });
    } catch (error) {
      next(error);
    }
  }

  async completeBesitosOffer(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.besitosService.completeOffer(req.body);
      res.json({ success: true, data: result, message: 'Besitos offer completed successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getBesitosRewards(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.besitosService.getUserRewards(userId);
      res.json({ success: true, data: result, message: 'Besitos rewards retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getAdgemOffers(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.adgemService.getOffers(userId, req.query);
      res.json({ success: true, data: result, message: 'Adgem offers retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async trackAdgemConversion(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.adgemService.trackConversion(req.body);
      res.json({ success: true, data: result, message: 'Adgem conversion tracked successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getAdgemBalance(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.adgemService.getUserBalance(userId);
      res.json({ success: true, data: result, message: 'Adgem balance retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getTapjoyOffers(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.tapjoyService.getOffers(userId, req.query);
      res.json({ success: true, data: result, message: 'Tapjoy offers retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async awardTapjoyCurrency(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.tapjoyService.awardCurrency(req.body);
      res.json({ success: true, data: result, message: 'Tapjoy currency awarded successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getTapjoyBalance(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.tapjoyService.getCurrencyBalance(userId);
      res.json({ success: true, data: result, message: 'Tapjoy balance retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async spendTapjoyCurrency(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.tapjoyService.spendCurrency(req.body);
      res.json({ success: true, data: result, message: 'Tapjoy currency spent successfully' });
    } catch (error) {
      next(error);
    }
  }

  async initializeAdjoe(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.adjoeService.initializeSDK(req.body);
      res.json({ success: true, data: result, message: 'Adjoe SDK initialized successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getAdjoeOffers(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.adjoeService.getOffers(userId, req.query);
      res.json({ success: true, data: result, message: 'Adjoe offers retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async trackAdjoePlaytime(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.adjoeService.trackPlaytime(req.body);
      res.json({ success: true, data: result, message: 'Adjoe playtime tracked successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getAdjoeRewards(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.adjoeService.getPlaytimeRewards(userId);
      res.json({ success: true, data: result, message: 'Adjoe rewards retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getAdjoeGameRecommendations(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.adjoeService.getGameRecommendations(userId, req.query);
      res.json({ success: true, data: result, message: 'Adjoe game recommendations retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getAppsamuraiOffers(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.appsamuraiService.getOffers(userId, req.query);
      res.json({ success: true, data: result, message: 'Appsamurai offers retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async trackAppsamuraiInstall(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.appsamuraiService.trackInstall(req.body);
      res.json({ success: true, data: result, message: 'Appsamurai install tracked successfully' });
    } catch (error) {
      next(error);
    }
  }

  async trackAppsamuraiConversion(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.appsamuraiService.trackConversion(req.body);
      res.json({ success: true, data: result, message: 'Appsamurai conversion tracked successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getAppsamuraiRewards(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.appsamuraiService.getUserRewards(userId);
      res.json({ success: true, data: result, message: 'Appsamurai rewards retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async handleBitlabsCallback(req, res, next) {
    try {
      const signature = req.headers['x-bitlabs-signature'];
      const result = await this.bitlabsService.handleCallback(req.body, signature);
      res.json({ success: true, data: result, message: 'BitLabs callback processed successfully' });
    } catch (error) {
      next(error);
    }
  }

  async handleBesitosCallback(req, res, next) {
    try {
      const signature = req.headers['x-besitos-signature'];
      const result = await this.besitosService.handleCallback(req.body, signature);
      res.json({ success: true, data: result, message: 'Besitos callback processed successfully' });
    } catch (error) {
      next(error);
    }
  }

  async handleAdgemCallback(req, res, next) {
    try {
      const signature = req.headers['x-adgem-signature'];
      const result = await this.adgemService.handleCallback(req.body, signature);
      res.json({ success: true, data: result, message: 'Adgem callback processed successfully' });
    } catch (error) {
      next(error);
    }
  }

  async handleTapjoyCallback(req, res, next) {
    try {
      const result = await this.tapjoyService.handleCallback(req.body);
      res.json({ success: true, data: result, message: 'Tapjoy callback processed successfully' });
    } catch (error) {
      next(error);
    }
  }

  async handleAdjoeCallback(req, res, next) {
    try {
      const signature = req.headers['x-adjoe-signature'];
      const result = await this.adjoeService.handleCallback(req.body, signature);
      res.json({ success: true, data: result, message: 'Adjoe callback processed successfully' });
    } catch (error) {
      next(error);
    }
  }

  async handleAppsamuraiCallback(req, res, next) {
    try {
      const signature = req.headers['x-appsamurai-signature'];
      const result = await this.appsamuraiService.handleCallback(req.body, signature);
      res.json({ success: true, data: result, message: 'Appsamurai callback processed successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = GamingController;