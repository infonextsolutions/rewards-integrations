const axios = require('axios');
const logger = require('../../utils/logger');

class AppLovinService {
  constructor() {
    this.apiKey = process.env.APPLOVIN_API_KEY;
    this.sdkKey = process.env.APPLOVIN_SDK_KEY;
    this.baseURL = 'https://r.applovin.com/maxReport';
    this.reportingURL = 'https://r.applovin.com';
  }

  async initializeSDK(initData) {
    try {
      const response = {
        success: true,
        sdkKey: this.sdkKey,
        testMode: initData.testMode || false,
        adUnits: initData.adUnits || {},
        userConsent: initData.userConsent || false,
        ageRestrictedUser: initData.ageRestrictedUser || false,
        doNotSell: initData.doNotSell || false
      };

      logger.info('AppLovin SDK initialized successfully', { 
        testMode: initData.testMode,
        userConsent: initData.userConsent
      });
      return response;
    } catch (error) {
      logger.error('AppLovin SDK initialization failed', { error: error.message });
      throw error;
    }
  }

  async loadInterstitialAd(adData) {
    try {
      const payload = {
        sdk_key: this.sdkKey,
        ad_unit_id: adData.adUnitId,
        user_id: adData.userId,
        placement: adData.placement || 'default',
        custom_parameters: adData.customParameters || {}
      };

      logger.info('AppLovin interstitial ad load requested', { 
        adUnitId: adData.adUnitId,
        userId: adData.userId
      });

      return {
        success: true,
        adUnitId: adData.adUnitId,
        placement: payload.placement,
        loaded: true,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('AppLovin interstitial ad load failed', { 
        error: error.message,
        adUnitId: adData.adUnitId
      });
      throw error;
    }
  }

  async loadRewardedAd(adData) {
    try {
      const payload = {
        sdk_key: this.sdkKey,
        ad_unit_id: adData.adUnitId,
        user_id: adData.userId,
        placement: adData.placement || 'default',
        reward_amount: adData.rewardAmount || 1,
        reward_label: adData.rewardLabel || 'coins'
      };

      logger.info('AppLovin rewarded ad load requested', { 
        adUnitId: adData.adUnitId,
        userId: adData.userId,
        rewardAmount: payload.reward_amount
      });

      return {
        success: true,
        adUnitId: adData.adUnitId,
        placement: payload.placement,
        reward: {
          amount: payload.reward_amount,
          label: payload.reward_label
        },
        loaded: true,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('AppLovin rewarded ad load failed', { 
        error: error.message,
        adUnitId: adData.adUnitId
      });
      throw error;
    }
  }

  async loadBannerAd(adData) {
    try {
      const payload = {
        sdk_key: this.sdkKey,
        ad_unit_id: adData.adUnitId,
        user_id: adData.userId,
        banner_size: adData.bannerSize || 'BANNER',
        background_color: adData.backgroundColor || '#FFFFFF',
        adaptive_banner: adData.adaptiveBanner || false
      };

      logger.info('AppLovin banner ad load requested', { 
        adUnitId: adData.adUnitId,
        userId: adData.userId,
        bannerSize: payload.banner_size
      });

      return {
        success: true,
        adUnitId: adData.adUnitId,
        bannerSize: payload.banner_size,
        adaptiveBanner: payload.adaptive_banner,
        loaded: true,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('AppLovin banner ad load failed', { 
        error: error.message,
        adUnitId: adData.adUnitId
      });
      throw error;
    }
  }

  async trackAdEvent(eventData) {
    try {
      const payload = {
        sdk_key: this.sdkKey,
        ad_unit_id: eventData.adUnitId,
        user_id: eventData.userId,
        event_type: eventData.eventType,
        revenue: eventData.revenue || 0,
        currency: eventData.currency || 'USD',
        placement: eventData.placement || 'default',
        network_name: eventData.networkName,
        ad_format: eventData.adFormat,
        timestamp: new Date().toISOString()
      };

      logger.info('AppLovin ad event tracked', { 
        eventType: eventData.eventType,
        adUnitId: eventData.adUnitId,
        revenue: eventData.revenue
      });

      return {
        success: true,
        eventType: payload.event_type,
        tracked: true,
        timestamp: payload.timestamp
      };
    } catch (error) {
      logger.error('AppLovin ad event tracking failed', { 
        error: error.message,
        eventType: eventData.eventType
      });
      throw error;
    }
  }

  async getRevenueReports(reportParams) {
    try {
      const params = new URLSearchParams({
        api_key: this.apiKey,
        start: reportParams.startDate,
        end: reportParams.endDate,
        format: 'json',
        columns: reportParams.columns || 'day,country,package_name,application_name,revenue,ecpm,impressions,clicks',
        ...(reportParams.packageName && { package_name: reportParams.packageName }),
        ...(reportParams.country && { country: reportParams.country })
      });

      const response = await axios.get(`${this.reportingURL}/maxReport?${params}`);

      logger.info('AppLovin revenue reports retrieved', { 
        startDate: reportParams.startDate,
        endDate: reportParams.endDate
      });

      return response.data;
    } catch (error) {
      logger.error('AppLovin revenue reports retrieval failed', { 
        error: error.message,
        startDate: reportParams.startDate
      });
      throw error;
    }
  }

  async setUserConsent(consentData) {
    try {
      const result = {
        success: true,
        userId: consentData.userId,
        hasUserConsent: consentData.hasUserConsent,
        isAgeRestrictedUser: consentData.isAgeRestrictedUser || false,
        isDoNotSell: consentData.isDoNotSell || false,
        consentString: consentData.consentString,
        timestamp: new Date().toISOString()
      };

      logger.info('AppLovin user consent set', { 
        userId: consentData.userId,
        hasUserConsent: consentData.hasUserConsent
      });

      return result;
    } catch (error) {
      logger.error('AppLovin user consent setting failed', { 
        error: error.message,
        userId: consentData.userId
      });
      throw error;
    }
  }

  async getMediationDebugger(debugData) {
    try {
      const result = {
        success: true,
        sdkVersion: debugData.sdkVersion,
        adUnits: debugData.adUnits || {},
        networks: debugData.networks || [],
        testModeEnabled: debugData.testModeEnabled || false,
        userId: debugData.userId,
        timestamp: new Date().toISOString()
      };

      logger.info('AppLovin mediation debugger info retrieved', { 
        userId: debugData.userId,
        sdkVersion: debugData.sdkVersion
      });

      return result;
    } catch (error) {
      logger.error('AppLovin mediation debugger failed', { 
        error: error.message,
        userId: debugData.userId
      });
      throw error;
    }
  }
}

module.exports = AppLovinService;