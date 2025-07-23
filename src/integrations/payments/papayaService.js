const axios = require('axios');
const crypto = require('crypto');
const logger = require('../../utils/logger');

class PapayaService {
  constructor() {
    this.apiKey = process.env.PAPAYA_API_KEY;
    this.merchantId = process.env.PAPAYA_MERCHANT_ID;
    this.baseURL = 'https://api.papayapay.com/v1';
    this.webhookSecret = process.env.PAPAYA_WEBHOOK_SECRET;
  }

  generateSignature(payload, secret) {
    return crypto.createHmac('sha256', secret).update(JSON.stringify(payload)).digest('hex');
  }

  async getBillers() {
    try {
      const response = await axios.get(`${this.baseURL}/billers`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Papaya billers retrieved successfully');
      return response.data;
    } catch (error) {
      logger.error('Papaya billers retrieval failed', { error: error.message });
      throw error;
    }
  }

  async createBillPayment(paymentData) {
    try {
      const payload = {
        merchant_id: this.merchantId,
        user_id: paymentData.userId,
        biller_id: paymentData.billerId,
        account_number: paymentData.accountNumber,
        amount: paymentData.amount,
        currency: 'USD',
        reference_number: paymentData.referenceNumber,
        callback_url: paymentData.callbackUrl,
        metadata: paymentData.metadata || {}
      };

      const response = await axios.post(`${this.baseURL}/payments`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Papaya bill payment created successfully', { 
        userId: paymentData.userId,
        billerId: paymentData.billerId,
        paymentId: response.data.payment_id
      });
      return response.data;
    } catch (error) {
      logger.error('Papaya bill payment creation failed', { 
        error: error.message, 
        userId: paymentData.userId 
      });
      throw error;
    }
  }

  async getPaymentStatus(paymentId) {
    try {
      const response = await axios.get(`${this.baseURL}/payments/${paymentId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Papaya payment status retrieved', { paymentId });
      return response.data;
    } catch (error) {
      logger.error('Papaya payment status retrieval failed', { 
        error: error.message, 
        paymentId 
      });
      throw error;
    }
  }

  async validateBillAccount(validationData) {
    try {
      const payload = {
        biller_id: validationData.billerId,
        account_number: validationData.accountNumber
      };

      const response = await axios.post(`${this.baseURL}/validation`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Papaya bill account validated', { 
        billerId: validationData.billerId,
        accountNumber: validationData.accountNumber
      });
      return response.data;
    } catch (error) {
      logger.error('Papaya bill account validation failed', { 
        error: error.message, 
        billerId: validationData.billerId 
      });
      throw error;
    }
  }

  async cancelPayment(paymentId) {
    try {
      const response = await axios.delete(`${this.baseURL}/payments/${paymentId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Papaya payment cancelled successfully', { paymentId });
      return response.data;
    } catch (error) {
      logger.error('Papaya payment cancellation failed', { 
        error: error.message, 
        paymentId 
      });
      throw error;
    }
  }

  async handleWebhook(payload, signature) {
    try {
      const expectedSignature = this.generateSignature(payload, this.webhookSecret);
      
      if (signature !== expectedSignature) {
        throw new Error('Invalid webhook signature');
      }

      logger.info('Papaya webhook received and verified', { 
        eventType: payload.event_type,
        paymentId: payload.payment_id
      });

      return {
        status: 'success',
        message: 'Webhook processed successfully',
        data: payload
      };
    } catch (error) {
      logger.error('Papaya webhook processing failed', { 
        error: error.message 
      });
      throw error;
    }
  }

  async getUserPaymentHistory(userId, options = {}) {
    try {
      const params = new URLSearchParams({
        user_id: userId,
        limit: options.limit || 50,
        offset: options.offset || 0,
        ...(options.startDate && { start_date: options.startDate }),
        ...(options.endDate && { end_date: options.endDate })
      });

      const response = await axios.get(`${this.baseURL}/payments/history?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      logger.info('Papaya user payment history retrieved', { userId });
      return response.data;
    } catch (error) {
      logger.error('Papaya user payment history retrieval failed', { 
        error: error.message, 
        userId 
      });
      throw error;
    }
  }
}

module.exports = PapayaService;