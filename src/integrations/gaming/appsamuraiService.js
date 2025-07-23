const axios = require('axios');
const crypto = require('crypto');
const logger = require('../../utils/logger');

class AppsamuraiService {
  constructor() {
    this.apiKey = process.env.APPSAMURAI_API_KEY;
    this.publisherId = process.env.APPSAMURAI_PUBLISHER_ID;
    this.secretKey = process.env.APPSAMURAI_SECRET_KEY;
    this.baseURL = 'https://api.appsamurai.com/v1';
  }

  generateSignature(data) {
    return crypto.createHmac('sha256', this.secretKey).update(JSON.stringify(data)).digest('hex');
  }

  async getOffers(userId, options = {}) {
    try {
      const params = new URLSearchParams({
        publisher_id: this.publisherId,
        user_id: userId,
        country: options.country || 'US',
        platform: options.platform || 'android',
        device_type: options.deviceType || 'phone',
        limit: options.limit || 50,
        category: options.category || 'all'
      });

      const response = await axios.get(`${this.baseURL}/offers?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Appsamurai offers retrieved successfully', { 
        userId,
        offerCount: response.data.offers?.length || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Appsamurai offers retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async trackInstall(installData) {
    try {
      const payload = {
        publisher_id: this.publisherId,
        user_id: installData.userId,
        offer_id: installData.offerId,
        device_id: installData.deviceId,
        ip_address: installData.ipAddress,
        install_timestamp: installData.installTimestamp || new Date().toISOString()
      };

      const signature = this.generateSignature(payload);
      payload.signature = signature;

      const response = await axios.post(`${this.baseURL}/installs`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Appsamurai install tracked successfully', { 
        userId: installData.userId,
        offerId: installData.offerId
      });

      return response.data;
    } catch (error) {
      logger.error('Appsamurai install tracking failed', { 
        error: error.message,
        userId: installData.userId,
        offerId: installData.offerId
      });
      throw error;
    }
  }

  async trackConversion(conversionData) {
    try {
      const payload = {
        publisher_id: this.publisherId,
        user_id: conversionData.userId,
        offer_id: conversionData.offerId,
        event_name: conversionData.eventName,
        payout: conversionData.payout,
        currency: conversionData.currency || 'USD',
        conversion_timestamp: conversionData.conversionTimestamp || new Date().toISOString()
      };

      const signature = this.generateSignature(payload);
      payload.signature = signature;

      const response = await axios.post(`${this.baseURL}/conversions`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Appsamurai conversion tracked successfully', { 
        userId: conversionData.userId,
        offerId: conversionData.offerId,
        eventName: conversionData.eventName,
        payout: conversionData.payout
      });

      return response.data;
    } catch (error) {
      logger.error('Appsamurai conversion tracking failed', { 
        error: error.message,
        userId: conversionData.userId,
        offerId: conversionData.offerId
      });
      throw error;
    }
  }

  async getUserActivity(userId, options = {}) {
    try {
      const params = new URLSearchParams({
        publisher_id: this.publisherId,
        user_id: userId,
        start_date: options.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        end_date: options.endDate || new Date().toISOString().split('T')[0],
        limit: options.limit || 100
      });

      const response = await axios.get(`${this.baseURL}/users/activity?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Appsamurai user activity retrieved successfully', { 
        userId,
        activityCount: response.data.activities?.length || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Appsamurai user activity retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async getOfferDetails(offerId, userId) {
    try {
      const params = new URLSearchParams({
        publisher_id: this.publisherId,
        offer_id: offerId,
        user_id: userId
      });

      const response = await axios.get(`${this.baseURL}/offers/details?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Appsamurai offer details retrieved successfully', { 
        offerId,
        userId
      });

      return response.data;
    } catch (error) {
      logger.error('Appsamurai offer details retrieval failed', { 
        error: error.message,
        offerId,
        userId
      });
      throw error;
    }
  }

  async getUserRewards(userId) {
    try {
      const params = new URLSearchParams({
        publisher_id: this.publisherId,
        user_id: userId
      });

      const response = await axios.get(`${this.baseURL}/users/rewards?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Appsamurai user rewards retrieved successfully', { 
        userId,
        totalRewards: response.data.total_rewards || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Appsamurai user rewards retrieval failed', { 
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
        eventType: callbackData.event_type,
        payout: callbackData.payout,
        currency: callbackData.currency,
        timestamp: new Date().toISOString()
      };

      logger.info('Appsamurai callback processed successfully', { 
        userId: callbackData.user_id,
        offerId: callbackData.offer_id,
        eventType: callbackData.event_type
      });

      return result;
    } catch (error) {
      logger.error('Appsamurai callback processing failed', { 
        error: error.message,
        userId: callbackData.user_id
      });
      throw error;
    }
  }

  async getReports(reportParams) {
    try {
      const params = new URLSearchParams({
        publisher_id: this.publisherId,
        start_date: reportParams.startDate,
        end_date: reportParams.endDate,
        ...(reportParams.country && { country: reportParams.country }),
        ...(reportParams.platform && { platform: reportParams.platform })
      });

      const response = await axios.get(`${this.baseURL}/reports?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Appsamurai reports retrieved successfully', { 
        startDate: reportParams.startDate,
        endDate: reportParams.endDate
      });

      return response.data;
    } catch (error) {
      logger.error('Appsamurai reports retrieval failed', { 
        error: error.message,
        startDate: reportParams.startDate
      });
      throw error;
    }
  }

  async getCategories() {
    try {
      const response = await axios.get(`${this.baseURL}/categories`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Appsamurai categories retrieved successfully');
      return response.data;
    } catch (error) {
      logger.error('Appsamurai categories retrieval failed', { 
        error: error.message
      });
      throw error;
    }
  }

  async getCountries() {
    try {
      const response = await axios.get(`${this.baseURL}/countries`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Appsamurai countries retrieved successfully');
      return response.data;
    } catch (error) {
      logger.error('Appsamurai countries retrieval failed', { 
        error: error.message
      });
      throw error;
    }
  }
}

module.exports = AppsamuraiService;