const axios = require('axios');
const { JWT } = require('google-auth-library');
const logger = require('../../utils/logger');

class GooglePlayIntegrityService {
  constructor() {
    this.packageName = process.env.GOOGLE_PLAY_PACKAGE_NAME;
    this.serviceAccountKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
    this.baseURL = 'https://playintegrity.googleapis.com/v1';
  }

  async getAccessToken() {
    try {
      const serviceAccount = JSON.parse(this.serviceAccountKey);
      const client = new JWT({
        email: serviceAccount.client_email,
        key: serviceAccount.private_key,
        scopes: ['https://www.googleapis.com/auth/playintegrity']
      });

      const tokens = await client.authorize();
      return tokens.access_token;
    } catch (error) {
      logger.error('Failed to get Google access token', { error: error.message });
      throw error;
    }
  }

  async verifyIntegrityToken(integrityToken) {
    try {
      const accessToken = await this.getAccessToken();
      
      const response = await axios.post(
        `${this.baseURL}/apps/${this.packageName}:decodeIntegrityToken`,
        {
          integrity_token: integrityToken
        },
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const decodedToken = response.data.tokenPayloadExternal;
      
      logger.info('Google Play Integrity token verified', { 
        verdict: decodedToken.appIntegrity?.verdict,
        deviceIntegrity: decodedToken.deviceIntegrity?.verdict
      });

      return {
        isValid: this.evaluateIntegrity(decodedToken),
        details: decodedToken,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Google Play Integrity verification failed', { error: error.message });
      throw error;
    }
  }

  evaluateIntegrity(decodedToken) {
    const appIntegrityVerdict = decodedToken.appIntegrity?.verdict;
    const deviceIntegrityVerdict = decodedToken.deviceIntegrity?.verdict;
    
    const validAppVerdicts = ['PLAY_RECOGNIZED', 'UNRECOGNIZED_VERSION'];
    const validDeviceVerdicts = ['MEETS_DEVICE_INTEGRITY', 'MEETS_BASIC_INTEGRITY'];
    
    const isAppIntegrityValid = validAppVerdicts.includes(appIntegrityVerdict);
    const isDeviceIntegrityValid = deviceIntegrityVerdict && 
      deviceIntegrityVerdict.some(verdict => validDeviceVerdicts.includes(verdict));
    
    return isAppIntegrityValid && isDeviceIntegrityValid;
  }

  async checkRequestDetails(requestDetails) {
    try {
      return {
        requestPackageName: requestDetails.requestPackageName,
        timestampMillis: requestDetails.timestampMillis,
        nonce: requestDetails.nonce,
        isValidTimestamp: this.isTimestampValid(requestDetails.timestampMillis)
      };
    } catch (error) {
      logger.error('Request details check failed', { error: error.message });
      throw error;
    }
  }

  isTimestampValid(timestampMillis, maxAgeMinutes = 5) {
    const now = Date.now();
    const timestamp = parseInt(timestampMillis);
    const maxAge = maxAgeMinutes * 60 * 1000;
    
    return (now - timestamp) <= maxAge;
  }
}

module.exports = GooglePlayIntegrityService;