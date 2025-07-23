const axios = require('axios');
const crypto = require('crypto');
const logger = require('../../utils/logger');

class BytebrewService {
  constructor() {
    this.apiKey = process.env.BYTEBREW_API_KEY;
    this.gameId = process.env.BYTEBREW_GAME_ID;
    this.baseURL = 'https://api.bytebrew.io/v1';
  }

  generateSignature(payload, timestamp) {
    const data = JSON.stringify(payload) + timestamp + this.apiKey;
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  async trackEvent(eventData) {
    try {
      const timestamp = Date.now().toString();
      const payload = {
        game_id: this.gameId,
        user_id: eventData.userId,
        event_name: eventData.eventName,
        event_value: eventData.eventValue || {},
        custom_data: eventData.customData || {},
        timestamp: eventData.timestamp || timestamp,
        session_id: eventData.sessionId,
        build_version: eventData.buildVersion,
        engine_version: eventData.engineVersion
      };

      const signature = this.generateSignature(payload, timestamp);

      const response = await axios.post(`${this.baseURL}/events`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'X-ByteBrew-Timestamp': timestamp,
          'X-ByteBrew-Signature': signature
        }
      });

      logger.info('ByteBrew event tracked successfully', { 
        userId: eventData.userId,
        eventName: eventData.eventName
      });

      return response.data;
    } catch (error) {
      logger.error('ByteBrew event tracking failed', { 
        error: error.message,
        userId: eventData.userId,
        eventName: eventData.eventName
      });
      throw error;
    }
  }

  async trackPurchase(purchaseData) {
    try {
      const timestamp = Date.now().toString();
      const payload = {
        game_id: this.gameId,
        user_id: purchaseData.userId,
        event_name: 'purchase',
        event_value: {
          product_id: purchaseData.productId,
          product_name: purchaseData.productName,
          price: purchaseData.price,
          currency: purchaseData.currency || 'USD',
          transaction_id: purchaseData.transactionId,
          receipt: purchaseData.receipt
        },
        custom_data: purchaseData.customData || {},
        timestamp: purchaseData.timestamp || timestamp,
        session_id: purchaseData.sessionId
      };

      const signature = this.generateSignature(payload, timestamp);

      const response = await axios.post(`${this.baseURL}/events`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'X-ByteBrew-Timestamp': timestamp,
          'X-ByteBrew-Signature': signature
        }
      });

      logger.info('ByteBrew purchase tracked successfully', { 
        userId: purchaseData.userId,
        productId: purchaseData.productId,
        price: purchaseData.price
      });

      return response.data;
    } catch (error) {
      logger.error('ByteBrew purchase tracking failed', { 
        error: error.message,
        userId: purchaseData.userId,
        productId: purchaseData.productId
      });
      throw error;
    }
  }

  async trackAdEvent(adEventData) {
    try {
      const timestamp = Date.now().toString();
      const payload = {
        game_id: this.gameId,
        user_id: adEventData.userId,
        event_name: `ad_${adEventData.eventType}`,
        event_value: {
          ad_network: adEventData.adNetwork,
          ad_format: adEventData.adFormat,
          ad_placement: adEventData.adPlacement,
          revenue: adEventData.revenue || 0,
          currency: adEventData.currency || 'USD'
        },
        custom_data: adEventData.customData || {},
        timestamp: adEventData.timestamp || timestamp,
        session_id: adEventData.sessionId
      };

      const signature = this.generateSignature(payload, timestamp);

      const response = await axios.post(`${this.baseURL}/events`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'X-ByteBrew-Timestamp': timestamp,
          'X-ByteBrew-Signature': signature
        }
      });

      logger.info('ByteBrew ad event tracked successfully', { 
        userId: adEventData.userId,
        eventType: adEventData.eventType,
        adNetwork: adEventData.adNetwork
      });

      return response.data;
    } catch (error) {
      logger.error('ByteBrew ad event tracking failed', { 
        error: error.message,
        userId: adEventData.userId,
        eventType: adEventData.eventType
      });
      throw error;
    }
  }

  async trackProgression(progressionData) {
    try {
      const timestamp = Date.now().toString();
      const payload = {
        game_id: this.gameId,
        user_id: progressionData.userId,
        event_name: 'progression',
        event_value: {
          progression_status: progressionData.progressionStatus,
          progression_01: progressionData.progression01,
          progression_02: progressionData.progression02 || null,
          progression_03: progressionData.progression03 || null,
          score: progressionData.score || 0
        },
        custom_data: progressionData.customData || {},
        timestamp: progressionData.timestamp || timestamp,
        session_id: progressionData.sessionId
      };

      const signature = this.generateSignature(payload, timestamp);

      const response = await axios.post(`${this.baseURL}/events`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'X-ByteBrew-Timestamp': timestamp,
          'X-ByteBrew-Signature': signature
        }
      });

      logger.info('ByteBrew progression tracked successfully', { 
        userId: progressionData.userId,
        progressionStatus: progressionData.progressionStatus,
        progression01: progressionData.progression01
      });

      return response.data;
    } catch (error) {
      logger.error('ByteBrew progression tracking failed', { 
        error: error.message,
        userId: progressionData.userId
      });
      throw error;
    }
  }

  async getAnalyticsReports(reportParams) {
    try {
      const timestamp = Date.now().toString();
      const params = new URLSearchParams({
        game_id: this.gameId,
        start_date: reportParams.startDate,
        end_date: reportParams.endDate,
        metrics: reportParams.metrics || 'dau,revenue,sessions',
        ...(reportParams.country && { country: reportParams.country }),
        ...(reportParams.platform && { platform: reportParams.platform })
      });

      const signature = this.generateSignature({ game_id: this.gameId }, timestamp);

      const response = await axios.get(`${this.baseURL}/analytics/reports?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-ByteBrew-Timestamp': timestamp,
          'X-ByteBrew-Signature': signature
        }
      });

      logger.info('ByteBrew analytics reports retrieved successfully', { 
        startDate: reportParams.startDate,
        endDate: reportParams.endDate,
        metrics: reportParams.metrics
      });

      return response.data;
    } catch (error) {
      logger.error('ByteBrew analytics reports retrieval failed', { 
        error: error.message,
        startDate: reportParams.startDate
      });
      throw error;
    }
  }

  async getRetentionReports(retentionParams) {
    try {
      const timestamp = Date.now().toString();
      const params = new URLSearchParams({
        game_id: this.gameId,
        start_date: retentionParams.startDate,
        end_date: retentionParams.endDate,
        cohort_size: retentionParams.cohortSize || 'daily'
      });

      const signature = this.generateSignature({ game_id: this.gameId }, timestamp);

      const response = await axios.get(`${this.baseURL}/analytics/retention?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-ByteBrew-Timestamp': timestamp,
          'X-ByteBrew-Signature': signature
        }
      });

      logger.info('ByteBrew retention reports retrieved successfully', { 
        startDate: retentionParams.startDate,
        endDate: retentionParams.endDate
      });

      return response.data;
    } catch (error) {
      logger.error('ByteBrew retention reports retrieval failed', { 
        error: error.message,
        startDate: retentionParams.startDate
      });
      throw error;
    }
  }

  async getFunnelReports(funnelParams) {
    try {
      const timestamp = Date.now().toString();
      const params = new URLSearchParams({
        game_id: this.gameId,
        start_date: funnelParams.startDate,
        end_date: funnelParams.endDate,
        funnel_steps: funnelParams.funnelSteps.join(',')
      });

      const signature = this.generateSignature({ game_id: this.gameId }, timestamp);

      const response = await axios.get(`${this.baseURL}/analytics/funnel?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-ByteBrew-Timestamp': timestamp,
          'X-ByteBrew-Signature': signature
        }
      });

      logger.info('ByteBrew funnel reports retrieved successfully', { 
        startDate: funnelParams.startDate,
        endDate: funnelParams.endDate,
        funnelSteps: funnelParams.funnelSteps
      });

      return response.data;
    } catch (error) {
      logger.error('ByteBrew funnel reports retrieval failed', { 
        error: error.message,
        startDate: funnelParams.startDate
      });
      throw error;
    }
  }

  async getUserSegments(userId) {
    try {
      const timestamp = Date.now().toString();
      const params = new URLSearchParams({
        game_id: this.gameId,
        user_id: userId
      });

      const signature = this.generateSignature({ game_id: this.gameId, user_id: userId }, timestamp);

      const response = await axios.get(`${this.baseURL}/users/segments?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-ByteBrew-Timestamp': timestamp,
          'X-ByteBrew-Signature': signature
        }
      });

      logger.info('ByteBrew user segments retrieved successfully', { userId });
      return response.data;
    } catch (error) {
      logger.error('ByteBrew user segments retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async createRemoteConfig(configData) {
    try {
      const timestamp = Date.now().toString();
      const payload = {
        game_id: this.gameId,
        config_name: configData.configName,
        config_value: configData.configValue,
        user_segments: configData.userSegments || [],
        is_active: configData.isActive !== false
      };

      const signature = this.generateSignature(payload, timestamp);

      const response = await axios.post(`${this.baseURL}/remote-config`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'X-ByteBrew-Timestamp': timestamp,
          'X-ByteBrew-Signature': signature
        }
      });

      logger.info('ByteBrew remote config created successfully', { 
        configName: configData.configName
      });

      return response.data;
    } catch (error) {
      logger.error('ByteBrew remote config creation failed', { 
        error: error.message,
        configName: configData.configName
      });
      throw error;
    }
  }
}

module.exports = BytebrewService;