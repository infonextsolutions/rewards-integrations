const axios = require('axios');
const crypto = require('crypto');
const logger = require('../../utils/logger');

class BitlabsService {
  constructor() {
    this.apiToken = process.env.BITLABS_API_TOKEN;
    this.appToken = process.env.BITLABS_APP_TOKEN;
    this.secretKey = process.env.BITLABS_SECRET_KEY;
    this.baseURL = 'https://api.bitlabs.ai/v1';
  }

  generateSignature(data, timestamp) {
    const payload = JSON.stringify(data) + timestamp;
    return crypto.createHmac('sha256', this.secretKey).update(payload).digest('hex');
  }

  async getSurveys(userId, options = {}) {
    try {
      const params = new URLSearchParams({
        uid: userId,
        os: options.os || 'android',
        locale: options.locale || 'en',
        ...options.filters
      });

      const response = await axios.get(`${this.baseURL}/surveys?${params}`, {
        headers: {
          'X-Api-Token': this.apiToken,
          'X-App-Token': this.appToken
        }
      });

      logger.info('BitLabs surveys retrieved successfully', { 
        userId,
        surveyCount: response.data.data?.surveys?.length || 0
      });

      return response.data;
    } catch (error) {
      logger.error('BitLabs surveys retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async getOfferWalls(userId, options = {}) {
    try {
      const params = new URLSearchParams({
        uid: userId,
        os: options.os || 'android',
        locale: options.locale || 'en'
      });

      const response = await axios.get(`${this.baseURL}/offerwalls?${params}`, {
        headers: {
          'X-Api-Token': this.apiToken,
          'X-App-Token': this.appToken
        }
      });

      logger.info('BitLabs offer walls retrieved successfully', { 
        userId,
        offerWallCount: response.data.data?.length || 0
      });

      return response.data;
    } catch (error) {
      logger.error('BitLabs offer walls retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async startSurvey(surveyData) {
    try {
      const payload = {
        uid: surveyData.userId,
        survey_id: surveyData.surveyId,
        click_id: surveyData.clickId,
        session_id: surveyData.sessionId
      };

      const response = await axios.post(`${this.baseURL}/surveys/start`, payload, {
        headers: {
          'X-Api-Token': this.apiToken,
          'X-App-Token': this.appToken,
          'Content-Type': 'application/json'
        }
      });

      logger.info('BitLabs survey started successfully', { 
        userId: surveyData.userId,
        surveyId: surveyData.surveyId,
        clickId: surveyData.clickId
      });

      return response.data;
    } catch (error) {
      logger.error('BitLabs survey start failed', { 
        error: error.message,
        userId: surveyData.userId,
        surveyId: surveyData.surveyId
      });
      throw error;
    }
  }

  async completeSurvey(completionData) {
    try {
      const payload = {
        uid: completionData.userId,
        survey_id: completionData.surveyId,
        click_id: completionData.clickId,
        status: completionData.status,
        payout: completionData.payout,
        currency: completionData.currency || 'USD'
      };

      const response = await axios.post(`${this.baseURL}/surveys/complete`, payload, {
        headers: {
          'X-Api-Token': this.apiToken,
          'X-App-Token': this.appToken,
          'Content-Type': 'application/json'
        }
      });

      logger.info('BitLabs survey completed successfully', { 
        userId: completionData.userId,
        surveyId: completionData.surveyId,
        payout: completionData.payout
      });

      return response.data;
    } catch (error) {
      logger.error('BitLabs survey completion failed', { 
        error: error.message,
        userId: completionData.userId,
        surveyId: completionData.surveyId
      });
      throw error;
    }
  }

  async getUserActivity(userId, options = {}) {
    try {
      const params = new URLSearchParams({
        uid: userId,
        limit: options.limit || 50,
        offset: options.offset || 0,
        ...(options.startDate && { start_date: options.startDate }),
        ...(options.endDate && { end_date: options.endDate })
      });

      const response = await axios.get(`${this.baseURL}/users/activity?${params}`, {
        headers: {
          'X-Api-Token': this.apiToken,
          'X-App-Token': this.appToken
        }
      });

      logger.info('BitLabs user activity retrieved successfully', { userId });
      return response.data;
    } catch (error) {
      logger.error('BitLabs user activity retrieval failed', { 
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async getRewards(userId) {
    try {
      const response = await axios.get(`${this.baseURL}/users/${userId}/rewards`, {
        headers: {
          'X-Api-Token': this.apiToken,
          'X-App-Token': this.appToken
        }
      });

      logger.info('BitLabs user rewards retrieved successfully', { 
        userId,
        totalRewards: response.data.data?.total_rewards || 0
      });

      return response.data;
    } catch (error) {
      logger.error('BitLabs user rewards retrieval failed', { 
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
        userId: callbackData.uid,
        surveyId: callbackData.survey_id,
        status: callbackData.status,
        payout: callbackData.payout,
        currency: callbackData.currency,
        clickId: callbackData.click_id,
        timestamp: new Date().toISOString()
      };

      logger.info('BitLabs callback processed successfully', { 
        userId: callbackData.uid,
        surveyId: callbackData.survey_id,
        status: callbackData.status
      });

      return result;
    } catch (error) {
      logger.error('BitLabs callback processing failed', { 
        error: error.message,
        userId: callbackData.uid
      });
      throw error;
    }
  }

  async skipSurvey(skipData) {
    try {
      const payload = {
        uid: skipData.userId,
        survey_id: skipData.surveyId,
        click_id: skipData.clickId,
        reason: skipData.reason || 'user_skip'
      };

      const response = await axios.post(`${this.baseURL}/surveys/skip`, payload, {
        headers: {
          'X-Api-Token': this.apiToken,
          'X-App-Token': this.appToken,
          'Content-Type': 'application/json'
        }
      });

      logger.info('BitLabs survey skipped successfully', { 
        userId: skipData.userId,
        surveyId: skipData.surveyId,
        reason: skipData.reason
      });

      return response.data;
    } catch (error) {
      logger.error('BitLabs survey skip failed', { 
        error: error.message,
        userId: skipData.userId,
        surveyId: skipData.surveyId
      });
      throw error;
    }
  }

  async getStatistics(options = {}) {
    try {
      const params = new URLSearchParams({
        start_date: options.startDate || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        end_date: options.endDate || new Date().toISOString().split('T')[0],
        ...(options.country && { country: options.country })
      });

      const response = await axios.get(`${this.baseURL}/statistics?${params}`, {
        headers: {
          'X-Api-Token': this.apiToken,
          'X-App-Token': this.appToken
        }
      });

      logger.info('BitLabs statistics retrieved successfully', { 
        startDate: options.startDate,
        endDate: options.endDate
      });

      return response.data;
    } catch (error) {
      logger.error('BitLabs statistics retrieval failed', { 
        error: error.message
      });
      throw error;
    }
  }
}

module.exports = BitlabsService;