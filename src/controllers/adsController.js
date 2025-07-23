const AppLovinService = require('../integrations/ads/appLovinService');
const GoogleConsentService = require('../integrations/ads/googleConsentService');
const { validationResult } = require('express-validator');
const logger = require('../utils/logger');

class AdsController {
  constructor() {
    this.appLovinService = new AppLovinService();
    this.googleConsentService = new GoogleConsentService();
  }

  async initializeAppLovinSDK(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.appLovinService.initializeSDK(req.body);
      res.json({ success: true, data: result, message: 'AppLovin SDK initialized successfully' });
    } catch (error) {
      next(error);
    }
  }

  async loadInterstitialAd(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.appLovinService.loadInterstitialAd(req.body);
      res.json({ success: true, data: result, message: 'Interstitial ad loaded successfully' });
    } catch (error) {
      next(error);
    }
  }

  async loadRewardedAd(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.appLovinService.loadRewardedAd(req.body);
      res.json({ success: true, data: result, message: 'Rewarded ad loaded successfully' });
    } catch (error) {
      next(error);
    }
  }

  async loadBannerAd(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.appLovinService.loadBannerAd(req.body);
      res.json({ success: true, data: result, message: 'Banner ad loaded successfully' });
    } catch (error) {
      next(error);
    }
  }

  async trackAdEvent(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.appLovinService.trackAdEvent(req.body);
      res.json({ success: true, data: result, message: 'Ad event tracked successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getRevenueReports(req, res, next) {
    try {
      const result = await this.appLovinService.getRevenueReports(req.query);
      res.json({ success: true, data: result, message: 'Revenue reports retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async setUserConsent(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.appLovinService.setUserConsent(req.body);
      res.json({ success: true, data: result, message: 'User consent set successfully' });
    } catch (error) {
      next(error);
    }
  }

  async initializeGoogleConsent(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.googleConsentService.initializeConsentSDK(req.body);
      res.json({ success: true, data: result, message: 'Google Consent SDK initialized successfully' });
    } catch (error) {
      next(error);
    }
  }

  async requestConsentUpdate(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.googleConsentService.requestConsentInfoUpdate(req.body);
      res.json({ success: true, data: result, message: 'Consent info update requested successfully' });
    } catch (error) {
      next(error);
    }
  }

  async showConsentForm(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.googleConsentService.loadAndShowConsentForm(req.body);
      res.json({ success: true, data: result, message: 'Consent form shown successfully' });
    } catch (error) {
      next(error);
    }
  }

  async showPrivacyOptionsForm(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.googleConsentService.loadAndShowPrivacyOptionsForm(req.body);
      res.json({ success: true, data: result, message: 'Privacy options form shown successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getConsentStatus(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.googleConsentService.getConsentStatus(userId);
      res.json({ success: true, data: result, message: 'Consent status retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async resetConsent(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await this.googleConsentService.resetConsentInformation(userId);
      res.json({ success: true, data: result, message: 'Consent information reset successfully' });
    } catch (error) {
      next(error);
    }
  }

  async trackConsentEvent(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.googleConsentService.trackConsentEvent(req.body);
      res.json({ success: true, data: result, message: 'Consent event tracked successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getPrivacyPolicy(req, res, next) {
    try {
      const result = await this.googleConsentService.getPrivacyPolicy();
      res.json({ success: true, data: result, message: 'Privacy policy retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AdsController;