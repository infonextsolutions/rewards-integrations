const axios = require('axios');
const crypto = require('crypto');
const logger = require('../../utils/logger');

class TapjoyService {
  constructor() {
    this.apiKey = process.env.TAPJOY_API_KEY;
    this.appId = process.env.TAPJOY_APP_ID;
    this.secretKey = process.env.TAPJOY_SECRET_KEY;
    this.baseURL = 'https://api.tapjoy.com';
  }

  generateSignature(data) {
    const sortedKeys = Object.keys(data).sort();
    const signatureString = sortedKeys.map(key => `${key}=${data[key]}`).join('&');
    return crypto.createHmac('sha1', this.secretKey).update(signatureString).digest('hex');
  }

  async getOffers(userId, options = {}) {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const params = {
        api_key: this.apiKey,
        app_id: this.appId,
        user_id: userId,
        timestamp,
        format: 'json',
        device_id: options.deviceId || '',
        country_code: options.countryCode || 'US',
        platform: options.platform || 'android'
      };

      const signature = this.generateSignature(params);
      params.signature = signature;

      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`${this.baseURL}/connect/offers?${queryString}`);

      logger.info('Tapjoy offers retrieved successfully', { 
        userId,
        offerCount: response.data.offers?.length || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Tapjoy offers retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async awardCurrency(awardData) {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const params = {
        api_key: this.apiKey,
        app_id: this.appId,
        user_id: awardData.userId,
        currency: awardData.amount,
        timestamp,
        format: 'json'
      };

      const signature = this.generateSignature(params);
      params.signature = signature;

      const response = await axios.post(`${this.baseURL}/connect/award_currency`, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      logger.info('Tapjoy currency awarded successfully', { 
        userId: awardData.userId,
        amount: awardData.amount
      });

      return response.data;
    } catch (error) {
      logger.error('Tapjoy currency award failed', { 
        error: error.message,
        userId: awardData.userId,
        amount: awardData.amount
      });
      throw error;
    }
  }

  async getCurrencyBalance(userId) {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const params = {
        api_key: this.apiKey,
        app_id: this.appId,
        user_id: userId,
        timestamp,
        format: 'json'
      };

      const signature = this.generateSignature(params);
      params.signature = signature;

      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`${this.baseURL}/connect/get_currency_balance?${queryString}`);

      logger.info('Tapjoy currency balance retrieved successfully', { 
        userId,
        balance: response.data.currency_balance || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Tapjoy currency balance retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async spendCurrency(spendData) {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const params = {
        api_key: this.apiKey,
        app_id: this.appId,
        user_id: spendData.userId,
        currency: spendData.amount,
        timestamp,
        format: 'json'
      };

      const signature = this.generateSignature(params);
      params.signature = signature;

      const response = await axios.post(`${this.baseURL}/connect/spend_currency`, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      logger.info('Tapjoy currency spent successfully', { 
        userId: spendData.userId,
        amount: spendData.amount
      });

      return response.data;
    } catch (error) {
      logger.error('Tapjoy currency spend failed', { 
        error: error.message,
        userId: spendData.userId,
        amount: spendData.amount
      });
      throw error;
    }
  }

  async getAppInfo() {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const params = {
        api_key: this.apiKey,
        app_id: this.appId,
        timestamp,
        format: 'json'
      };

      const signature = this.generateSignature(params);
      params.signature = signature;

      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`${this.baseURL}/connect/get_app_info?${queryString}`);

      logger.info('Tapjoy app info retrieved successfully', { 
        appId: this.appId
      });

      return response.data;
    } catch (error) {
      logger.error('Tapjoy app info retrieval failed', { 
        error: error.message,
        appId: this.appId
      });
      throw error;
    }
  }

  async handleCallback(callbackData) {
    try {
      const expectedSignature = this.generateSignature(callbackData);
      const receivedSignature = callbackData.signature;

      if (expectedSignature !== receivedSignature) {
        throw new Error('Invalid callback signature');
      }

      const result = {
        success: true,
        userId: callbackData.user_id,
        currency: parseInt(callbackData.currency) || 0,
        verifier: callbackData.verifier,
        timestamp: new Date().toISOString()
      };

      logger.info('Tapjoy callback processed successfully', { 
        userId: callbackData.user_id,
        currency: callbackData.currency
      });

      return result;
    } catch (error) {
      logger.error('Tapjoy callback processing failed', { 
        error: error.message,
        userId: callbackData.user_id
      });
      throw error;
    }
  }

  async trackEvent(eventData) {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const params = {
        api_key: this.apiKey,
        app_id: this.appId,
        user_id: eventData.userId,
        event: eventData.eventName,
        timestamp,
        format: 'json',
        ...(eventData.value && { value: eventData.value }),
        ...(eventData.category && { category: eventData.category })
      };

      const signature = this.generateSignature(params);
      params.signature = signature;

      const response = await axios.post(`${this.baseURL}/connect/track_event`, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      logger.info('Tapjoy event tracked successfully', { 
        userId: eventData.userId,
        eventName: eventData.eventName
      });

      return response.data;
    } catch (error) {
      logger.error('Tapjoy event tracking failed', { 
        error: error.message,
        userId: eventData.userId,
        eventName: eventData.eventName
      });
      throw error;
    }
  }
}

module.exports = TapjoyService;