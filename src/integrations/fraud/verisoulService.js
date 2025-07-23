const axios = require('axios');
const logger = require('../../utils/logger');

class VerisoulService {
  constructor() {
    this.apiKey = process.env.VERISOUL_API_KEY;
    this.baseURL = 'https://api.verisoul.ai/v1';
  }

  async verifyUser(userVerificationData) {
    try {
      const payload = {
        session_id: userVerificationData.sessionId,
        user_id: userVerificationData.userId,
        email: userVerificationData.email,
        phone: userVerificationData.phone,
        ip_address: userVerificationData.ipAddress,
        user_agent: userVerificationData.userAgent,
        device_fingerprint: userVerificationData.deviceFingerprint
      };

      const response = await axios.post(`${this.baseURL}/verify`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Verisoul user verification completed', { 
        userId: userVerificationData.userId,
        result: response.data 
      });

      return response.data;
    } catch (error) {
      logger.error('Verisoul user verification failed', { 
        error: error.message, 
        userId: userVerificationData.userId 
      });
      throw error;
    }
  }

  async performFaceVerification(faceVerificationData) {
    try {
      const payload = {
        session_id: faceVerificationData.sessionId,
        user_id: faceVerificationData.userId,
        image_data: faceVerificationData.imageData,
        liveness_check: faceVerificationData.livenessCheck || true
      };

      const response = await axios.post(`${this.baseURL}/face-verify`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Verisoul face verification completed', { 
        userId: faceVerificationData.userId,
        result: response.data 
      });

      return response.data;
    } catch (error) {
      logger.error('Verisoul face verification failed', { 
        error: error.message, 
        userId: faceVerificationData.userId 
      });
      throw error;
    }
  }

  async checkGeolocation(geolocationData) {
    try {
      const payload = {
        session_id: geolocationData.sessionId,
        user_id: geolocationData.userId,
        ip_address: geolocationData.ipAddress,
        latitude: geolocationData.latitude,
        longitude: geolocationData.longitude
      };

      const response = await axios.post(`${this.baseURL}/geo-check`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Verisoul geolocation check completed', { 
        userId: geolocationData.userId,
        result: response.data 
      });

      return response.data;
    } catch (error) {
      logger.error('Verisoul geolocation check failed', { 
        error: error.message, 
        userId: geolocationData.userId 
      });
      throw error;
    }
  }

  async detectBot(botDetectionData) {
    try {
      const payload = {
        session_id: botDetectionData.sessionId,
        user_id: botDetectionData.userId,
        user_agent: botDetectionData.userAgent,
        device_fingerprint: botDetectionData.deviceFingerprint,
        behavioral_data: botDetectionData.behavioralData
      };

      const response = await axios.post(`${this.baseURL}/bot-detection`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Verisoul bot detection completed', { 
        userId: botDetectionData.userId,
        result: response.data 
      });

      return response.data;
    } catch (error) {
      logger.error('Verisoul bot detection failed', { 
        error: error.message, 
        userId: botDetectionData.userId 
      });
      throw error;
    }
  }

  async checkVpnProxy(vpnProxyData) {
    try {
      const payload = {
        session_id: vpnProxyData.sessionId,
        user_id: vpnProxyData.userId,
        ip_address: vpnProxyData.ipAddress
      };

      const response = await axios.post(`${this.baseURL}/vpn-proxy-check`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Verisoul VPN/Proxy check completed', { 
        userId: vpnProxyData.userId,
        result: response.data 
      });

      return response.data;
    } catch (error) {
      logger.error('Verisoul VPN/Proxy check failed', { 
        error: error.message, 
        userId: vpnProxyData.userId 
      });
      throw error;
    }
  }
}

module.exports = VerisoulService;