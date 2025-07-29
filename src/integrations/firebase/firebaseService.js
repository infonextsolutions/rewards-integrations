const axios = require('axios');
const logger = require('../../utils/logger');

class FirebaseService {
  constructor() {
    this.apiSecret = process.env.FIREBASE_MEASUREMENT_PROTOCOL_SECRET || process.env.FIREBASE_API_KEY;
    this.projectId = process.env.FIREBASE_PROJECT_ID;
    this.measurementId = process.env.FIREBASE_MEASUREMENT_ID;
    this.baseURL = `https://www.google-analytics.com`;
  }

  generateClientId(userId = null) {
    if (userId) {
      return `user_${userId}_${Date.now()}`;
    }
    return `${Date.now()}.${Math.random().toString(36).substr(2, 9)}`;
  }

  async trackEvent(eventData) {
    try {
      if (!this.apiSecret || !this.measurementId) {
        throw new Error('Firebase Analytics not properly configured. Missing API secret or Measurement ID.');
      }

      const payload = {
        client_id: eventData.clientId || this.generateClientId(),
        events: [{
          name: eventData.eventName,
          params: {
            ...eventData.parameters,
            engagement_time_msec: eventData.engagementTime || 100,
            session_id: eventData.sessionId || `session_${Date.now()}`
          }
        }]
      };

      const response = await axios.post(
        `${this.baseURL}/mp/collect?measurement_id=${this.measurementId}&api_secret=${this.apiSecret}`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      logger.info('Firebase event tracked successfully', { eventData });
      return { success: true, status: response.status };
    } catch (error) {
      logger.error('Firebase event tracking failed', { error: error.message, eventData });
      throw error;
    }
  }

  async trackUserProperty(propertyData) {
    try {
      const payload = {
        client_id: propertyData.clientId,
        user_properties: {
          [propertyData.propertyName]: {
            value: propertyData.propertyValue
          }
        }
      };

      const response = await axios.post(
        `${this.baseURL}/mp/collect?measurement_id=${this.measurementId}&api_secret=${this.apiSecret}`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      logger.info('Firebase user property set successfully', { propertyData });
      return { success: true, status: response.status };
    } catch (error) {
      logger.error('Firebase user property setting failed', { error: error.message, propertyData });
      throw error;
    }
  }

  async trackPurchase(purchaseData) {
    try {
      const payload = {
        client_id: purchaseData.clientId,
        events: [{
          name: 'purchase',
          params: {
            transaction_id: purchaseData.transactionId,
            value: purchaseData.value,
            currency: purchaseData.currency || 'USD',
            items: purchaseData.items || [],
            engagement_time_msec: 100
          }
        }]
      };

      const response = await axios.post(
        `${this.baseURL}/mp/collect?measurement_id=${this.measurementId}&api_secret=${this.apiSecret}`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      logger.info('Firebase purchase tracked successfully', { purchaseData });
      return { success: true, status: response.status };
    } catch (error) {
      logger.error('Firebase purchase tracking failed', { error: error.message, purchaseData });
      throw error;
    }
  }

  async trackCustomEvent(customEventData) {
    try {
      const payload = {
        client_id: customEventData.clientId,
        events: [{
          name: customEventData.eventName,
          params: {
            ...customEventData.customParameters,
            engagement_time_msec: customEventData.engagementTime || 100
          }
        }]
      };

      const response = await axios.post(
        `${this.baseURL}/mp/collect?measurement_id=${this.measurementId}&api_secret=${this.apiSecret}`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      logger.info('Firebase custom event tracked successfully', { customEventData });
      return { success: true, status: response.status };
    } catch (error) {
      logger.error('Firebase custom event tracking failed', { error: error.message, customEventData });
      throw error;
    }
  }
}

module.exports = FirebaseService;