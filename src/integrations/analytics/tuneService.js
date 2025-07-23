const axios = require('axios');
const crypto = require('crypto');
const logger = require('../../utils/logger');

class TuneService {
  constructor() {
    this.apiKey = process.env.TUNE_API_KEY;
    this.advertiserId = process.env.TUNE_ADVERTISER_ID;
    this.baseURL = 'https://api.mobileapptracking.com/v2';
  }

  generateSignature(params, timestamp, method, endpoint) {
    const sortedParams = Object.keys(params).sort().map(key => `${key}=${params[key]}`).join('&');
    const stringToSign = [method.toUpperCase(), endpoint, sortedParams, timestamp].join('\n');
    return crypto.createHmac('sha256', this.apiKey).update(stringToSign).digest('hex');
  }

  async trackInstall(installData) {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const endpoint = '/advertiser/stats/installs';
      
      const params = {
        advertiser_id: this.advertiserId,
        user_id: installData.userId,
        device_id: installData.deviceId,
        ip: installData.ipAddress,
        user_agent: installData.userAgent,
        os_version: installData.osVersion,
        device_brand: installData.deviceBrand,
        device_model: installData.deviceModel,
        carrier: installData.carrier,
        country_code: installData.countryCode,
        language: installData.language,
        timestamp
      };

      const signature = this.generateSignature(params, timestamp, 'POST', endpoint);
      params.signature = signature;

      const response = await axios.post(`${this.baseURL}${endpoint}`, params, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      logger.info('Tune install tracked successfully', { 
        userId: installData.userId,
        deviceId: installData.deviceId
      });

      return response.data;
    } catch (error) {
      logger.error('Tune install tracking failed', { 
        error: error.message,
        userId: installData.userId
      });
      throw error;
    }
  }

  async trackEvent(eventData) {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const endpoint = '/advertiser/stats/events';
      
      const params = {
        advertiser_id: this.advertiserId,
        user_id: eventData.userId,
        device_id: eventData.deviceId,
        event_name: eventData.eventName,
        revenue: eventData.revenue || 0,
        currency_code: eventData.currencyCode || 'USD',
        event_attributes: JSON.stringify(eventData.eventAttributes || {}),
        timestamp
      };

      const signature = this.generateSignature(params, timestamp, 'POST', endpoint);
      params.signature = signature;

      const response = await axios.post(`${this.baseURL}${endpoint}`, params, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      logger.info('Tune event tracked successfully', { 
        userId: eventData.userId,
        eventName: eventData.eventName,
        revenue: eventData.revenue
      });

      return response.data;
    } catch (error) {
      logger.error('Tune event tracking failed', { 
        error: error.message,
        userId: eventData.userId,
        eventName: eventData.eventName
      });
      throw error;
    }
  }

  async getStats(statsParams) {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const endpoint = '/advertiser/stats';
      
      const params = {
        advertiser_id: this.advertiserId,
        start_date: statsParams.startDate,
        end_date: statsParams.endDate,
        group_by: statsParams.groupBy || 'site_id',
        timezone: statsParams.timezone || 'America/New_York',
        format: 'json',
        timestamp,
        ...(statsParams.siteId && { site_id: statsParams.siteId }),
        ...(statsParams.country && { country_code: statsParams.country })
      };

      const signature = this.generateSignature(params, timestamp, 'GET', endpoint);
      params.signature = signature;

      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`${this.baseURL}${endpoint}?${queryString}`);

      logger.info('Tune stats retrieved successfully', { 
        startDate: statsParams.startDate,
        endDate: statsParams.endDate,
        groupBy: statsParams.groupBy
      });

      return response.data;
    } catch (error) {
      logger.error('Tune stats retrieval failed', { 
        error: error.message,
        startDate: statsParams.startDate
      });
      throw error;
    }
  }

  async getCohortReports(cohortParams) {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const endpoint = '/advertiser/stats/cohort';
      
      const params = {
        advertiser_id: this.advertiserId,
        start_date: cohortParams.startDate,
        end_date: cohortParams.endDate,
        cohort_type: cohortParams.cohortType || 'install',
        group_by: cohortParams.groupBy || 'site_id',
        format: 'json',
        timestamp
      };

      const signature = this.generateSignature(params, timestamp, 'GET', endpoint);
      params.signature = signature;

      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`${this.baseURL}${endpoint}?${queryString}`);

      logger.info('Tune cohort reports retrieved successfully', { 
        startDate: cohortParams.startDate,
        endDate: cohortParams.endDate,
        cohortType: cohortParams.cohortType
      });

      return response.data;
    } catch (error) {
      logger.error('Tune cohort reports retrieval failed', { 
        error: error.message,
        startDate: cohortParams.startDate
      });
      throw error;
    }
  }

  async getRevenueReports(revenueParams) {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const endpoint = '/advertiser/stats/revenue';
      
      const params = {
        advertiser_id: this.advertiserId,
        start_date: revenueParams.startDate,
        end_date: revenueParams.endDate,
        group_by: revenueParams.groupBy || 'day',
        timezone: revenueParams.timezone || 'UTC',
        format: 'json',
        timestamp
      };

      const signature = this.generateSignature(params, timestamp, 'GET', endpoint);
      params.signature = signature;

      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`${this.baseURL}${endpoint}?${queryString}`);

      logger.info('Tune revenue reports retrieved successfully', { 
        startDate: revenueParams.startDate,
        endDate: revenueParams.endDate
      });

      return response.data;
    } catch (error) {
      logger.error('Tune revenue reports retrieval failed', { 
        error: error.message,
        startDate: revenueParams.startDate
      });
      throw error;
    }
  }

  async getLogs(logParams) {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const endpoint = '/advertiser/logs';
      
      const params = {
        advertiser_id: this.advertiserId,
        start_date: logParams.startDate,
        end_date: logParams.endDate,
        log_type: logParams.logType || 'install',
        limit: logParams.limit || 1000,
        format: 'json',
        timestamp
      };

      const signature = this.generateSignature(params, timestamp, 'GET', endpoint);
      params.signature = signature;

      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`${this.baseURL}${endpoint}?${queryString}`);

      logger.info('Tune logs retrieved successfully', { 
        startDate: logParams.startDate,
        endDate: logParams.endDate,
        logType: logParams.logType
      });

      return response.data;
    } catch (error) {
      logger.error('Tune logs retrieval failed', { 
        error: error.message,
        startDate: logParams.startDate
      });
      throw error;
    }
  }

  async getPartners() {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const endpoint = '/advertiser/partners';
      
      const params = {
        advertiser_id: this.advertiserId,
        format: 'json',
        timestamp
      };

      const signature = this.generateSignature(params, timestamp, 'GET', endpoint);
      params.signature = signature;

      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`${this.baseURL}${endpoint}?${queryString}`);

      logger.info('Tune partners retrieved successfully', { 
        partnerCount: response.data.data?.length || 0
      });

      return response.data;
    } catch (error) {
      logger.error('Tune partners retrieval failed', { 
        error: error.message
      });
      throw error;
    }
  }

  async createPostback(postbackData) {
    try {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const endpoint = '/advertiser/postbacks';
      
      const params = {
        advertiser_id: this.advertiserId,
        partner_id: postbackData.partnerId,
        postback_url: postbackData.postbackUrl,
        postback_type: postbackData.postbackType || 'install',
        status: postbackData.status || 'active',
        timestamp
      };

      const signature = this.generateSignature(params, timestamp, 'POST', endpoint);
      params.signature = signature;

      const response = await axios.post(`${this.baseURL}${endpoint}`, params, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      logger.info('Tune postback created successfully', { 
        partnerId: postbackData.partnerId,
        postbackType: postbackData.postbackType
      });

      return response.data;
    } catch (error) {
      logger.error('Tune postback creation failed', { 
        error: error.message,
        partnerId: postbackData.partnerId
      });
      throw error;
    }
  }

  async handleCallback(callbackData) {
    try {
      const result = {
        success: true,
        advertiserId: callbackData.advertiser_id,
        siteId: callbackData.site_id,
        userId: callbackData.user_id,
        eventType: callbackData.event_type,
        revenue: callbackData.revenue,
        timestamp: new Date().toISOString()
      };

      logger.info('Tune callback processed successfully', { 
        advertiserId: callbackData.advertiser_id,
        eventType: callbackData.event_type,
        userId: callbackData.user_id
      });

      return result;
    } catch (error) {
      logger.error('Tune callback processing failed', { 
        error: error.message,
        userId: callbackData.user_id
      });
      throw error;
    }
  }
}

module.exports = TuneService;