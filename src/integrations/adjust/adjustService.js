const axios = require('axios');
const crypto = require('crypto');
const logger = require('../../utils/logger');

class AdjustService {
  constructor() {
    this.baseURL = 'https://app.adjust.com';
    this.appToken = process.env.ADJUST_APP_TOKEN;
    this.apiToken = process.env.ADJUST_API_TOKEN;
    this.environment = process.env.ADJUST_ENVIRONMENT || 'production';
    this.fraudPreventionSecret = process.env.ADJUST_FRAUD_SECRET;
  }

  generateSignature(payload, secret) {
    return crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(payload))
      .digest('hex');
  }

  async trackEvent(eventData) {
    try {
      const payload = {
        app_token: this.appToken,
        environment: this.environment,
        event_token: eventData.eventToken,
        user_id: eventData.userId,
        revenue: eventData.revenue,
        currency: eventData.currency || 'USD',
        callback_params: eventData.callbackParams || {},
        partner_params: eventData.partnerParams || {},
        created_at: new Date().toISOString()
      };

      if (this.fraudPreventionSecret) {
        payload.signature = this.generateSignature(payload, this.fraudPreventionSecret);
      }

      const response = await axios.post(`${this.baseURL}/event`, payload, {
        headers: {
          'Authorization': `Token token=${this.apiToken}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Adjust event tracked successfully', { eventData, response: response.data });
      return response.data;
    } catch (error) {
      logger.error('Adjust event tracking failed', { error: error.message, eventData });
      throw error;
    }
  }

  async trackSession(sessionData) {
    try {
      const payload = {
        app_token: this.appToken,
        environment: this.environment,
        user_id: sessionData.userId,
        device_id: sessionData.deviceId,
        ip_address: sessionData.ipAddress,
        user_agent: sessionData.userAgent,
        session_start: sessionData.sessionStart,
        session_length: sessionData.sessionLength
      };

      if (this.fraudPreventionSecret) {
        payload.signature = this.generateSignature(payload, this.fraudPreventionSecret);
      }

      const response = await axios.post(`${this.baseURL}/session`, payload, {
        headers: {
          'Authorization': `Token token=${this.apiToken}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Adjust session tracked successfully', { sessionData });
      return response.data;
    } catch (error) {
      logger.error('Adjust session tracking failed', { error: error.message, sessionData });
      throw error;
    }
  }

  async getFraudPreventionData(userId) {
    try {
      const response = await axios.get(`${this.baseURL}/fraud_prevention/${userId}`, {
        headers: {
          'Authorization': `Token token=${this.apiToken}`
        }
      });

      return response.data;
    } catch (error) {
      logger.error('Adjust fraud prevention data fetch failed', { error: error.message, userId });
      throw error;
    }
  }

  async handleCallback(callbackData, signature) {
    try {
      if (this.fraudPreventionSecret) {
        const expectedSignature = this.generateSignature(callbackData, this.fraudPreventionSecret);
        if (signature !== expectedSignature) {
          throw new Error('Invalid callback signature');
        }
      }

      logger.info('Adjust callback received', { callbackData });
      
      return {
        status: 'success',
        message: 'Callback processed successfully'
      };
    } catch (error) {
      logger.error('Adjust callback processing failed', { error: error.message, callbackData });
      throw error;
    }
  }
}

module.exports = AdjustService;