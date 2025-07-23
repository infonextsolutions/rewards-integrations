const axios = require('axios');
const logger = require('../../utils/logger');

class CloudflareService {
  constructor() {
    this.apiToken = process.env.CLOUDFLARE_API_TOKEN;
    this.accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    this.baseURL = 'https://api.cloudflare.com/client/v4';
  }

  async checkBotScore(requestData) {
    try {
      const payload = {
        ip: requestData.ipAddress,
        user_agent: requestData.userAgent,
        url: requestData.url,
        timestamp: new Date().toISOString()
      };

      const response = await axios.post(
        `${this.baseURL}/accounts/${this.accountId}/ai-gateway/bot-management/score`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const botScore = response.data.result.score;
      const classification = this.classifyBotScore(botScore);

      logger.info('Cloudflare bot score checked', {
        ip: requestData.ipAddress,
        score: botScore,
        classification
      });

      return {
        score: botScore,
        classification,
        isBot: botScore > 30,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Cloudflare bot score check failed', {
        error: error.message,
        ip: requestData.ipAddress
      });
      throw error;
    }
  }

  async analyzeTraffic(trafficData) {
    try {
      const payload = {
        zone_id: trafficData.zoneId,
        ip_address: trafficData.ipAddress,
        request_count: trafficData.requestCount,
        time_window: trafficData.timeWindow || '5m'
      };

      const response = await axios.post(
        `${this.baseURL}/zones/${trafficData.zoneId}/analytics/dashboard`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      logger.info('Cloudflare traffic analysis completed', {
        zoneId: trafficData.zoneId,
        result: response.data
      });

      return response.data.result;
    } catch (error) {
      logger.error('Cloudflare traffic analysis failed', {
        error: error.message,
        zoneId: trafficData.zoneId
      });
      throw error;
    }
  }
  async createFirewallRule(ruleData) {
    try {
      const payload = {
        filter: {
          expression: ruleData.expression,
          paused: false
        },
        action: ruleData.action || 'block',
        priority: ruleData.priority || 1000,
        description: ruleData.description
      };

      const response = await axios.post(
        `${this.baseURL}/zones/${ruleData.zoneId}/firewall/rules`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      logger.info('Cloudflare firewall rule created', {
        zoneId: ruleData.zoneId,
        ruleId: response.data.result.id
      });

      return response.data.result;
    } catch (error) {
      logger.error('Cloudflare firewall rule creation failed', {
        error: error.message,
        zoneId: ruleData.zoneId
      });
      throw error;
    }
  }

  async getThreatIntelligence(ipAddress) {
    try {
      const response = await axios.get(
        `${this.baseURL}/ips/${ipAddress}`,
        {
          headers: {
            'Authorization': `Bearer ${this.apiToken}`
          }
        }
      );

      logger.info('Cloudflare threat intelligence retrieved', {
        ip: ipAddress,
        result: response.data
      });

      return response.data.result;
    } catch (error) {
      logger.error('Cloudflare threat intelligence failed', {
        error: error.message,
        ip: ipAddress
      });
      throw error;
    }
  }

  classifyBotScore(score) {
    if (score <= 1) return 'human';
    if (score <= 30) return 'likely_human';
    if (score <= 80) return 'suspicious';
    return 'bot';
  }
}

module.exports = CloudflareService;