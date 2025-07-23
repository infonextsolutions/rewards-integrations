const axios = require('axios');
const crypto = require('crypto');
const logger = require('../../utils/logger');

class MoengageService {
  constructor() {
    this.appId = process.env.MOENGAGE_APP_ID;
    this.dataApiId = process.env.MOENGAGE_DATA_API_ID;
    this.dataApiKey = process.env.MOENGAGE_DATA_API_KEY;
    this.baseURL = 'https://api.moengage.com';
  }

  generateAuth() {
    const credentials = `${this.dataApiId}:${this.dataApiKey}`;
    return Buffer.from(credentials).toString('base64');
  }

  async trackEvent(eventData) {
    try {
      const payload = {
        customer_id: eventData.customerId,
        event_name: eventData.eventName,
        created_time: eventData.createdTime || new Date().toISOString(),
        attributes: eventData.attributes || {},
        user_attributes: eventData.userAttributes || {}
      };

      const response = await axios.post(`${this.baseURL}/v1/event/${this.appId}`, payload, {
        headers: {
          'Authorization': `Basic ${this.generateAuth()}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('MoEngage event tracked successfully', { 
        customerId: eventData.customerId,
        eventName: eventData.eventName
      });

      return response.data;
    } catch (error) {
      logger.error('MoEngage event tracking failed', { 
        error: error.message,
        customerId: eventData.customerId,
        eventName: eventData.eventName
      });
      throw error;
    }
  }

  async updateUserAttributes(userData) {
    try {
      const payload = {
        customer_id: userData.customerId,
        attributes: userData.attributes,
        created_time: userData.createdTime || new Date().toISOString()
      };

      const response = await axios.post(`${this.baseURL}/v1/customer/${this.appId}`, payload, {
        headers: {
          'Authorization': `Basic ${this.generateAuth()}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('MoEngage user attributes updated successfully', { 
        customerId: userData.customerId,
        attributeCount: Object.keys(userData.attributes).length
      });

      return response.data;
    } catch (error) {
      logger.error('MoEngage user attributes update failed', { 
        error: error.message,
        customerId: userData.customerId
      });
      throw error;
    }
  }

  async sendPushNotification(notificationData) {
    try {
      const payload = {
        targetAudience: {
          type: notificationData.audienceType || 'SEGMENT',
          value: notificationData.audienceValue || 'ALL'
        },
        campaignName: notificationData.campaignName,
        message: {
          alert: notificationData.message,
          title: notificationData.title,
          sound: notificationData.sound || 'default',
          badge: notificationData.badge || 1
        },
        platform: notificationData.platform || 'both',
        customPayload: notificationData.customPayload || {},
        schedule: notificationData.schedule || { type: 'now' }
      };

      const response = await axios.post(`${this.baseURL}/v1/push/${this.appId}`, payload, {
        headers: {
          'Authorization': `Basic ${this.generateAuth()}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('MoEngage push notification sent successfully', { 
        campaignName: notificationData.campaignName,
        audienceType: notificationData.audienceType
      });

      return response.data;
    } catch (error) {
      logger.error('MoEngage push notification failed', { 
        error: error.message,
        campaignName: notificationData.campaignName
      });
      throw error;
    }
  }

  async createSegment(segmentData) {
    try {
      const payload = {
        name: segmentData.name,
        description: segmentData.description,
        criteria: segmentData.criteria,
        isActive: segmentData.isActive !== false
      };

      const response = await axios.post(`${this.baseURL}/v1/segments/${this.appId}`, payload, {
        headers: {
          'Authorization': `Basic ${this.generateAuth()}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('MoEngage segment created successfully', { 
        segmentName: segmentData.name
      });

      return response.data;
    } catch (error) {
      logger.error('MoEngage segment creation failed', { 
        error: error.message,
        segmentName: segmentData.name
      });
      throw error;
    }
  }

  async getSegments() {
    try {
      const response = await axios.get(`${this.baseURL}/v1/segments/${this.appId}`, {
        headers: {
          'Authorization': `Basic ${this.generateAuth()}`
        }
      });

      logger.info('MoEngage segments retrieved successfully', { 
        segmentCount: response.data.segments?.length || 0
      });

      return response.data;
    } catch (error) {
      logger.error('MoEngage segments retrieval failed', { 
        error: error.message
      });
      throw error;
    }
  }

  async createJourney(journeyData) {
    try {
      const payload = {
        name: journeyData.name,
        description: journeyData.description,
        trigger: journeyData.trigger,
        steps: journeyData.steps,
        settings: {
          timezone: journeyData.timezone || 'UTC',
          frequency: journeyData.frequency || 'once',
          status: journeyData.status || 'draft'
        }
      };

      const response = await axios.post(`${this.baseURL}/v1/journeys/${this.appId}`, payload, {
        headers: {
          'Authorization': `Basic ${this.generateAuth()}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('MoEngage journey created successfully', { 
        journeyName: journeyData.name
      });

      return response.data;
    } catch (error) {
      logger.error('MoEngage journey creation failed', { 
        error: error.message,
        journeyName: journeyData.name
      });
      throw error;
    }
  }

  async getJourneys() {
    try {
      const response = await axios.get(`${this.baseURL}/v1/journeys/${this.appId}`, {
        headers: {
          'Authorization': `Basic ${this.generateAuth()}`
        }
      });

      logger.info('MoEngage journeys retrieved successfully', { 
        journeyCount: response.data.journeys?.length || 0
      });

      return response.data;
    } catch (error) {
      logger.error('MoEngage journeys retrieval failed', { 
        error: error.message
      });
      throw error;
    }
  }

  async sendInAppMessage(inAppData) {
    try {
      const payload = {
        targetAudience: {
          type: inAppData.audienceType || 'SEGMENT',
          value: inAppData.audienceValue || 'ALL'
        },
        campaignName: inAppData.campaignName,
        message: {
          type: inAppData.messageType || 'popup',
          title: inAppData.title,
          content: inAppData.content,
          imageUrl: inAppData.imageUrl,
          actionButton: inAppData.actionButton || {}
        },
        triggers: inAppData.triggers || ['app_open'],
        schedule: inAppData.schedule || { type: 'now' }
      };

      const response = await axios.post(`${this.baseURL}/v1/in-app/${this.appId}`, payload, {
        headers: {
          'Authorization': `Basic ${this.generateAuth()}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('MoEngage in-app message sent successfully', { 
        campaignName: inAppData.campaignName,
        messageType: inAppData.messageType
      });

      return response.data;
    } catch (error) {
      logger.error('MoEngage in-app message failed', { 
        error: error.message,
        campaignName: inAppData.campaignName
      });
      throw error;
    }
  }

  async getAnalytics(analyticsParams) {
    try {
      const params = new URLSearchParams({
        start_date: analyticsParams.startDate,
        end_date: analyticsParams.endDate,
        metrics: analyticsParams.metrics || 'events,users,sessions',
        ...(analyticsParams.segmentId && { segment_id: analyticsParams.segmentId }),
        ...(analyticsParams.eventName && { event_name: analyticsParams.eventName })
      });

      const response = await axios.get(`${this.baseURL}/v1/analytics/${this.appId}?${params}`, {
        headers: {
          'Authorization': `Basic ${this.generateAuth()}`
        }
      });

      logger.info('MoEngage analytics retrieved successfully', { 
        startDate: analyticsParams.startDate,
        endDate: analyticsParams.endDate,
        metrics: analyticsParams.metrics
      });

      return response.data;
    } catch (error) {
      logger.error('MoEngage analytics retrieval failed', { 
        error: error.message,
        startDate: analyticsParams.startDate
      });
      throw error;
    }
  }

  async getCohortAnalysis(cohortParams) {
    try {
      const params = new URLSearchParams({
        start_date: cohortParams.startDate,
        end_date: cohortParams.endDate,
        cohort_type: cohortParams.cohortType || 'daily',
        return_metric: cohortParams.returnMetric || 'retention'
      });

      const response = await axios.get(`${this.baseURL}/v1/cohort-analysis/${this.appId}?${params}`, {
        headers: {
          'Authorization': `Basic ${this.generateAuth()}`
        }
      });

      logger.info('MoEngage cohort analysis retrieved successfully', { 
        cohortType: cohortParams.cohortType,
        returnMetric: cohortParams.returnMetric
      });

      return response.data;
    } catch (error) {
      logger.error('MoEngage cohort analysis failed', { 
        error: error.message,
        cohortType: cohortParams.cohortType
      });
      throw error;
    }
  }
}

module.exports = MoengageService;