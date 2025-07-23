const axios = require('axios');
const crypto = require('crypto');
const logger = require('../../utils/logger');

class AdjoeService {
  constructor() {
    this.apiKey = process.env.ADJOE_API_KEY;
    this.appId = process.env.ADJOE_APP_ID;
    this.secretKey = process.env.ADJOE_SECRET_KEY;
    this.baseURL = 'https://api.adjoe.io/v1';
    this.isSandbox = process.env.ADJOE_SANDBOX === 'true';
  }

  generateSignature(data, timestamp) {
    const payload = JSON.stringify(data) + timestamp + this.secretKey;
    return crypto.createHash('sha256').update(payload).digest('hex');
  }

  async initializeSDK(initData) {
    try {
      const result = {
        success: true,
        appId: this.appId,
        userId: initData.userId,
        playtimeEnabled: initData.playtimeEnabled !== false,
        offerwallEnabled: initData.offerwallEnabled !== false,
        isSandbox: this.isSandbox,
        timestamp: new Date().toISOString()
      };

      logger.info('Adjoe SDK initialized successfully', { 
        userId: initData.userId,
        playtimeEnabled: result.playtimeEnabled,
        offerwallEnabled: result.offerwallEnabled
      });

      return result;
    } catch (error) {
      logger.error('Adjoe SDK initialization failed', { 
        error: error.message,
        userId: initData.userId
      });
      throw error;
    }
  }

  async getOffers(userId, options = {}) {
    try {
      const timestamp = Date.now().toString();
      const params = new URLSearchParams({
        app_id: this.appId,
        user_id: userId,
        country: options.country || 'US',
        device_type: options.deviceType || 'mobile',
        os: options.os || 'android',
        limit: options.limit || 50,
        timestamp
      });

      const signature = this.generateSignature({ app_id: this.appId, user_id: userId }, timestamp);
      params.append('signature', signature);

      const response = await axios.get(`${this.baseURL}/offers?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Adjoe offers retrieved successfully', { 
        userId,
        offerCount: response.data.offers?.length || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Adjoe offers retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async trackPlaytime(playtimeData) {
    try {
      const timestamp = Date.now().toString();
      const payload = {
        app_id: this.appId,
        user_id: playtimeData.userId,
        game_package: playtimeData.gamePackage,
        playtime_minutes: playtimeData.playtimeMinutes,
        session_id: playtimeData.sessionId,
        timestamp
      };

      const signature = this.generateSignature(payload, timestamp);
      payload.signature = signature;

      const response = await axios.post(`${this.baseURL}/playtime/track`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Adjoe playtime tracked successfully', { 
        userId: playtimeData.userId,
        gamePackage: playtimeData.gamePackage,
        playtimeMinutes: playtimeData.playtimeMinutes
      });

      return response.data;
    } catch (error) {
      logger.error('Adjoe playtime tracking failed', { 
        error: error.message,
        userId: playtimeData.userId,
        gamePackage: playtimeData.gamePackage
      });
      throw error;
    }
  }

  async getPlaytimeRewards(userId) {
    try {
      const timestamp = Date.now().toString();
      const params = new URLSearchParams({
        app_id: this.appId,
        user_id: userId,
        timestamp
      });

      const signature = this.generateSignature({ app_id: this.appId, user_id: userId }, timestamp);
      params.append('signature', signature);

      const response = await axios.get(`${this.baseURL}/playtime/rewards?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Adjoe playtime rewards retrieved successfully', { 
        userId,
        totalRewards: response.data.total_rewards || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Adjoe playtime rewards retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async getGameRecommendations(userId, options = {}) {
    try {
      const timestamp = Date.now().toString();
      const params = new URLSearchParams({
        app_id: this.appId,
        user_id: userId,
        category: options.category || 'all',
        limit: options.limit || 20,
        timestamp
      });

      const signature = this.generateSignature({ app_id: this.appId, user_id: userId }, timestamp);
      params.append('signature', signature);

      const response = await axios.get(`${this.baseURL}/games/recommendations?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Adjoe game recommendations retrieved successfully', { 
        userId,
        gameCount: response.data.games?.length || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Adjoe game recommendations retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async trackGameInstall(installData) {
    try {
      const timestamp = Date.now().toString();
      const payload = {
        app_id: this.appId,
        user_id: installData.userId,
        game_package: installData.gamePackage,
        install_source: installData.installSource || 'adjoe',
        timestamp
      };

      const signature = this.generateSignature(payload, timestamp);
      payload.signature = signature;

      const response = await axios.post(`${this.baseURL}/games/install`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Adjoe game install tracked successfully', { 
        userId: installData.userId,
        gamePackage: installData.gamePackage
      });

      return response.data;
    } catch (error) {
      logger.error('Adjoe game install tracking failed', { 
        error: error.message,
        userId: installData.userId,
        gamePackage: installData.gamePackage
      });
      throw error;
    }
  }

  async getUserStats(userId) {
    try {
      const timestamp = Date.now().toString();
      const params = new URLSearchParams({
        app_id: this.appId,
        user_id: userId,
        timestamp
      });

      const signature = this.generateSignature({ app_id: this.appId, user_id: userId }, timestamp);
      params.append('signature', signature);

      const response = await axios.get(`${this.baseURL}/users/stats?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Adjoe user stats retrieved successfully', { userId });
      return response.data;
    } catch (error) {
      logger.error('Adjoe user stats retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async handleCallback(callbackData, signature) {
    try {
      const timestamp = callbackData.timestamp || Date.now().toString();
      const expectedSignature = this.generateSignature(callbackData, timestamp);

      if (signature !== expectedSignature) {
        throw new Error('Invalid callback signature');
      }

      const result = {
        success: true,
        userId: callbackData.user_id,
        eventType: callbackData.event_type,
        gamePackage: callbackData.game_package,
        reward: callbackData.reward,
        currency: callbackData.currency,
        timestamp: new Date().toISOString()
      };

      logger.info('Adjoe callback processed successfully', { 
        userId: callbackData.user_id,
        eventType: callbackData.event_type,
        reward: callbackData.reward
      });

      return result;
    } catch (error) {
      logger.error('Adjoe callback processing failed', { 
        error: error.message,
        userId: callbackData.user_id
      });
      throw error;
    }
  }

  async getReports(reportParams) {
    try {
      const timestamp = Date.now().toString();
      const params = new URLSearchParams({
        app_id: this.appId,
        start_date: reportParams.startDate,
        end_date: reportParams.endDate,
        timestamp,
        ...(reportParams.userId && { user_id: reportParams.userId }),
        ...(reportParams.country && { country: reportParams.country })
      });

      const signature = this.generateSignature({ 
        app_id: this.appId, 
        start_date: reportParams.startDate, 
        end_date: reportParams.endDate 
      }, timestamp);
      params.append('signature', signature);

      const response = await axios.get(`${this.baseURL}/reports?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Adjoe reports retrieved successfully', { 
        startDate: reportParams.startDate,
        endDate: reportParams.endDate
      });

      return response.data;
    } catch (error) {
      logger.error('Adjoe reports retrieval failed', { 
        error: error.message,
        startDate: reportParams.startDate
      });
      throw error;
    }
  }
}

module.exports = AdjoeService;