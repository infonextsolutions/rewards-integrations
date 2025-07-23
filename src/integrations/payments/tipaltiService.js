const axios = require('axios');
const crypto = require('crypto');
const logger = require('../../utils/logger');

class TipaltiService {
  constructor() {
    this.apiKey = process.env.TIPALTI_API_KEY;
    this.baseURL = process.env.TIPALTI_BASE_URL || 'https://api.tipalti.com';
    this.payerEntityId = process.env.TIPALTI_PAYER_ENTITY_ID;
    this.isSandbox = process.env.TIPALTI_SANDBOX === 'true';
  }

  generateSignature(data, timestamp) {
    const payload = JSON.stringify(data) + timestamp;
    return crypto.createHmac('sha256', this.apiKey).update(payload).digest('hex');
  }

  async createPayee(payeeData) {
    try {
      const timestamp = Date.now().toString();
      const payload = {
        payerEntityId: this.payerEntityId,
        payeeId: payeeData.payeeId,
        firstName: payeeData.firstName,
        lastName: payeeData.lastName,
        email: payeeData.email,
        country: payeeData.country,
        currency: payeeData.currency || 'USD',
        address1: payeeData.address1,
        city: payeeData.city,
        state: payeeData.state,
        zip: payeeData.zip,
        phone: payeeData.phone
      };

      const signature = this.generateSignature(payload, timestamp);

      const response = await axios.post(`${this.baseURL}/v2/payees`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'X-Tipalti-Timestamp': timestamp,
          'X-Tipalti-Signature': signature
        }
      });

      logger.info('Tipalti payee created successfully', { payeeId: payeeData.payeeId });
      return response.data;
    } catch (error) {
      logger.error('Tipalti payee creation failed', { 
        error: error.message, 
        payeeId: payeeData.payeeId 
      });
      throw error;
    }
  }

  async updatePayee(payeeData) {
    try {
      const timestamp = Date.now().toString();
      const payload = {
        payerEntityId: this.payerEntityId,
        firstName: payeeData.firstName,
        lastName: payeeData.lastName,
        email: payeeData.email,
        country: payeeData.country,
        address1: payeeData.address1,
        city: payeeData.city,
        state: payeeData.state,
        zip: payeeData.zip,
        phone: payeeData.phone
      };

      const signature = this.generateSignature(payload, timestamp);

      const response = await axios.put(`${this.baseURL}/v2/payees/${payeeData.payeeId}`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'X-Tipalti-Timestamp': timestamp,
          'X-Tipalti-Signature': signature
        }
      });

      logger.info('Tipalti payee updated successfully', { payeeId: payeeData.payeeId });
      return response.data;
    } catch (error) {
      logger.error('Tipalti payee update failed', { 
        error: error.message, 
        payeeId: payeeData.payeeId 
      });
      throw error;
    }
  }

  async createPayment(paymentData) {
    try {
      const timestamp = Date.now().toString();
      const payload = {
        payerEntityId: this.payerEntityId,
        payeeId: paymentData.payeeId,
        amount: paymentData.amount,
        currency: paymentData.currency || 'USD',
        description: paymentData.description,
        referenceCode: paymentData.referenceCode,
        paymentDate: paymentData.paymentDate || new Date().toISOString().split('T')[0],
        paymentMethod: paymentData.paymentMethod || 'ACH'
      };

      const signature = this.generateSignature(payload, timestamp);

      const response = await axios.post(`${this.baseURL}/v2/payments`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'X-Tipalti-Timestamp': timestamp,
          'X-Tipalti-Signature': signature
        }
      });

      logger.info('Tipalti payment created successfully', { 
        payeeId: paymentData.payeeId,
        amount: paymentData.amount,
        paymentId: response.data.paymentId
      });
      return response.data;
    } catch (error) {
      logger.error('Tipalti payment creation failed', { 
        error: error.message, 
        payeeId: paymentData.payeeId 
      });
      throw error;
    }
  }

  async getPaymentStatus(paymentId) {
    try {
      const response = await axios.get(`${this.baseURL}/v2/payments/${paymentId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Tipalti payment status retrieved', { paymentId });
      return response.data;
    } catch (error) {
      logger.error('Tipalti payment status retrieval failed', { 
        error: error.message, 
        paymentId 
      });
      throw error;
    }
  }

  async getPayeeBalance(payeeId) {
    try {
      const response = await axios.get(`${this.baseURL}/v2/payees/${payeeId}/balance`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Tipalti payee balance retrieved', { payeeId });
      return response.data;
    } catch (error) {
      logger.error('Tipalti payee balance retrieval failed', { 
        error: error.message, 
        payeeId 
      });
      throw error;
    }
  }

  async cancelPayment(paymentId) {
    try {
      const timestamp = Date.now().toString();
      const payload = { paymentId };
      const signature = this.generateSignature(payload, timestamp);

      const response = await axios.delete(`${this.baseURL}/v2/payments/${paymentId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'X-Tipalti-Timestamp': timestamp,
          'X-Tipalti-Signature': signature
        }
      });

      logger.info('Tipalti payment cancelled successfully', { paymentId });
      return response.data;
    } catch (error) {
      logger.error('Tipalti payment cancellation failed', { 
        error: error.message, 
        paymentId 
      });
      throw error;
    }
  }
}

module.exports = TipaltiService;