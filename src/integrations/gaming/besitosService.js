const axios = require('axios');
const crypto = require('crypto');
const logger = require('../../utils/logger');

class BesitosService {
  constructor() {
    this.apiKey = process.env.BESITOS_API_KEY;
    this.publisherKey = process.env.BESITOS_PUBLISHER_KEY;
    this.secretKey = process.env.BESITOS_SECRET_KEY;
    this.baseURL = 'https://api.besitoscorp.com/v1';
  }

  generateSignature(data) {
    return crypto.createHmac('sha256', this.secretKey).update(JSON.stringify(data)).digest('hex');
  }

  async getOffers(userId, options = {}) {
    try {
      const params = new URLSearchParams({
        user_id: userId,
        publisher_key: this.publisherKey,
        country: options.country || 'US',
        device_type: options.deviceType || 'mobile',
        os: options.os || 'android',
        limit: options.limit || 50
      });

      const response = await axios.get(`${this.baseURL}/offers?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Besitos offers retrieved successfully', { 
        userId,
        offerCount: response.data.offers?.length || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Besitos offers retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async startOffer(offerData) {
    try {
      const payload = {
        user_id: offerData.userId,
        offer_id: offerData.offerId,
        publisher_key: this.publisherKey,
        device_id: offerData.deviceId,
        ip_address: offerData.ipAddress
      };

      const signature = this.generateSignature(payload);
      payload.signature = signature;

      const response = await axios.post(`${this.baseURL}/offers/start`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Besitos offer started successfully', { 
        userId: offerData.userId,
        offerId: offerData.offerId
      });

      return response.data;
    } catch (error) {
      logger.error('Besitos offer start failed', { 
        error: error.message,
        userId: offerData.userId,
        offerId: offerData.offerId
      });
      throw error;
    }
  }

  async completeOffer(completionData) {
    try {
      const payload = {
        user_id: completionData.userId,
        offer_id: completionData.offerId,
        completion_status: completionData.status,
        payout_amount: completionData.payoutAmount,
        completion_time: completionData.completionTime || new Date().toISOString()
      };

      const signature = this.generateSignature(payload);
      payload.signature = signature;

      const response = await axios.post(`${this.baseURL}/offers/complete`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Besitos offer completed successfully', { 
        userId: completionData.userId,
        offerId: completionData.offerId,
        payoutAmount: completionData.payoutAmount
      });

      return response.data;
    } catch (error) {
      logger.error('Besitos offer completion failed', { 
        error: error.message,
        userId: completionData.userId,
        offerId: completionData.offerId
      });
      throw error;
    }
  }

  async getUserRewards(userId) {
    try {
      const response = await axios.get(`${this.baseURL}/users/${userId}/rewards`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Besitos user rewards retrieved successfully', { 
        userId,
        totalRewards: response.data.total_rewards || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Besitos user rewards retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async handleCallback(callbackData, signature) {
    try {
      const expectedSignature = this.generateSignature(callbackData);

      if (signature !== expectedSignature) {
        throw new Error('Invalid callback signature');
      }

      const result = {
        success: true,
        userId: callbackData.user_id,
        offerId: callbackData.offer_id,
        status: callbackData.status,
        payout: callbackData.payout,
        timestamp: new Date().toISOString()
      };

      logger.info('Besitos callback processed successfully', { 
        userId: callbackData.user_id,
        offerId: callbackData.offer_id,
        status: callbackData.status
      });

      return result;
    } catch (error) {
      logger.error('Besitos callback processing failed', { 
        error: error.message,
        userId: callbackData.user_id
      });
      throw error;
    }
  }
}

module.exports = BesitosService;