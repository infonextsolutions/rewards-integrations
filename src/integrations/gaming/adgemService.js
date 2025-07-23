const axios = require('axios');
const crypto = require('crypto');
const logger = require('../../utils/logger');

class AdgemService {
  constructor() {
    this.apiKey = process.env.ADGEM_API_KEY;
    this.appHash = process.env.ADGEM_APP_HASH;
    this.secretKey = process.env.ADGEM_SECRET_KEY;
    this.baseURL = 'https://api.adgem.com/v1';
  }

  generateSignature(data, timestamp) {
    const payload = JSON.stringify(data) + timestamp + this.secretKey;
    return crypto.createHash('sha256').update(payload).digest('hex');
  }

  async getOffers(userId, options = {}) {
    try {
      const timestamp = Date.now().toString();
      const params = new URLSearchParams({
        user_id: userId,
        app_hash: this.appHash,
        country_code: options.countryCode || 'US',
        device_id: options.deviceId || '',
        platform: options.platform || 'android',
        timestamp
      });

      const signature = this.generateSignature({ user_id: userId, app_hash: this.appHash }, timestamp);
      params.append('signature', signature);

      const response = await axios.get(`${this.baseURL}/offers?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Adgem offers retrieved successfully', { 
        userId,
        offerCount: response.data.data?.length || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Adgem offers retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async trackConversion(conversionData) {
    try {
      const timestamp = Date.now().toString();
      const payload = {
        user_id: conversionData.userId,
        app_hash: this.appHash,
        offer_id: conversionData.offerId,
        payout: conversionData.payout,
        currency: conversionData.currency || 'USD',
        event_id: conversionData.eventId,
        timestamp
      };

      const signature = this.generateSignature(payload, timestamp);
      payload.signature = signature;

      const response = await axios.post(`${this.baseURL}/conversions`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Adgem conversion tracked successfully', { 
        userId: conversionData.userId,
        offerId: conversionData.offerId,
        payout: conversionData.payout
      });

      return response.data;
    } catch (error) {
      logger.error('Adgem conversion tracking failed', { 
        error: error.message,
        userId: conversionData.userId,
        offerId: conversionData.offerId
      });
      throw error;
    }
  }

  async getUserBalance(userId) {
    try {
      const timestamp = Date.now().toString();
      const params = new URLSearchParams({
        user_id: userId,
        app_hash: this.appHash,
        timestamp
      });

      const signature = this.generateSignature({ user_id: userId, app_hash: this.appHash }, timestamp);
      params.append('signature', signature);

      const response = await axios.get(`${this.baseURL}/users/balance?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Adgem user balance retrieved successfully', { 
        userId,
        balance: response.data.balance || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Adgem user balance retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async getOfferDetails(offerId, userId) {
    try {
      const timestamp = Date.now().toString();
      const params = new URLSearchParams({
        offer_id: offerId,
        user_id: userId,
        app_hash: this.appHash,
        timestamp
      });

      const signature = this.generateSignature({ offer_id: offerId, user_id: userId, app_hash: this.appHash }, timestamp);
      params.append('signature', signature);

      const response = await axios.get(`${this.baseURL}/offers/details?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Adgem offer details retrieved successfully', { 
        offerId,
        userId
      });

      return response.data;
    } catch (error) {
      logger.error('Adgem offer details retrieval failed', { 
        error: error.message,
        offerId,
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
        offerId: callbackData.offer_id,
        status: callbackData.status,
        payout: callbackData.payout,
        currency: callbackData.currency,
        timestamp: new Date().toISOString()
      };

      logger.info('Adgem callback processed successfully', { 
        userId: callbackData.user_id,
        offerId: callbackData.offer_id,
        status: callbackData.status
      });

      return result;
    } catch (error) {
      logger.error('Adgem callback processing failed', { 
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
        app_hash: this.appHash,
        start_date: reportParams.startDate,
        end_date: reportParams.endDate,
        timestamp,
        ...(reportParams.userId && { user_id: reportParams.userId }),
        ...(reportParams.country && { country: reportParams.country })
      });

      const signature = this.generateSignature({ 
        app_hash: this.appHash, 
        start_date: reportParams.startDate, 
        end_date: reportParams.endDate 
      }, timestamp);
      params.append('signature', signature);

      const response = await axios.get(`${this.baseURL}/reports?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Adgem reports retrieved successfully', { 
        startDate: reportParams.startDate,
        endDate: reportParams.endDate
      });

      return response.data;
    } catch (error) {
      logger.error('Adgem reports retrieval failed', { 
        error: error.message,
        startDate: reportParams.startDate
      });
      throw error;
    }
  }
}

module.exports = AdgemService;