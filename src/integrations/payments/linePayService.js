const axios = require('axios');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const logger = require('../../utils/logger');

class LinePayService {
  constructor() {
    this.channelId = process.env.LINE_PAY_CHANNEL_ID;
    this.channelSecret = process.env.LINE_PAY_CHANNEL_SECRET;
    this.baseURL = process.env.LINE_PAY_SANDBOX === 'true'
      ? 'https://sandbox-api-pay.line.me'
      : 'https://api-pay.line.me';
  }

  generateSignature(uri, body, nonce) {
    const message = this.channelSecret + uri + body + nonce;
    return crypto.createHmac('sha256', this.channelSecret).update(message).digest('base64');
  }

  async requestPayment(paymentData) {
    try {
      const nonce = Date.now().toString();
      const uri = '/v3/payments/request';
      
      const payload = {
        amount: paymentData.amount,
        currency: paymentData.currency || 'JPY',
        orderId: paymentData.orderId || uuidv4(),
        packages: [{
          id: paymentData.packageId || 'package1',
          amount: paymentData.amount,
          name: paymentData.packageName || 'Jackson App Package',
          products: paymentData.products || [{
            name: paymentData.productName || 'Reward Cashout',
            quantity: 1,
            price: paymentData.amount
          }]
        }],
        redirectUrls: {
          confirmUrl: paymentData.confirmUrl,
          cancelUrl: paymentData.cancelUrl
        },
        options: {
          payment: {
            capture: paymentData.autoCapture !== false
          },
          display: {
            locale: paymentData.locale || 'ja'
          }
        }
      };

      const body = JSON.stringify(payload);
      const signature = this.generateSignature(uri, body, nonce);

      const response = await axios.post(`${this.baseURL}${uri}`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'X-LINE-ChannelId': this.channelId,
          'X-LINE-Authorization-Nonce': nonce,
          'X-LINE-Authorization': signature
        }
      });

      logger.info('Line Pay payment request created successfully', {
        orderId: payload.orderId,
        transactionId: response.data.info.transactionId
      });
      return response.data;
    } catch (error) {
      logger.error('Line Pay payment request failed', {
        error: error.message,
        orderId: paymentData.orderId
      });
      throw error;
    }
  }

  async confirmPayment(transactionId, confirmData) {
    try {
      const nonce = Date.now().toString();
      const uri = `/v3/payments/${transactionId}/confirm`;
      
      const payload = {
        amount: confirmData.amount,
        currency: confirmData.currency || 'JPY'
      };

      const body = JSON.stringify(payload);
      const signature = this.generateSignature(uri, body, nonce);

      const response = await axios.post(`${this.baseURL}${uri}`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'X-LINE-ChannelId': this.channelId,
          'X-LINE-Authorization-Nonce': nonce,
          'X-LINE-Authorization': signature
        }
      });

      logger.info('Line Pay payment confirmed successfully', {
        transactionId,
        orderId: response.data.info.orderId
      });
      return response.data;
    } catch (error) {
      logger.error('Line Pay payment confirmation failed', {
        error: error.message,
        transactionId
      });
      throw error;
    }
  }

  async getPaymentDetails(transactionId) {
    try {
      const nonce = Date.now().toString();
      const uri = `/v3/payments`;
      const queryParams = `?transactionId=${transactionId}`;
      const fullUri = uri + queryParams;
      
      const signature = this.generateSignature(fullUri, '', nonce);

      const response = await axios.get(`${this.baseURL}${fullUri}`, {
        headers: {
          'X-LINE-ChannelId': this.channelId,
          'X-LINE-Authorization-Nonce': nonce,
          'X-LINE-Authorization': signature
        }
      });

      logger.info('Line Pay payment details retrieved', { transactionId });
      return response.data;
    } catch (error) {
      logger.error('Line Pay payment details retrieval failed', {
        error: error.message,
        transactionId
      });
      throw error;
    }
  }

  async refundPayment(transactionId, refundData) {
    try {
      const nonce = Date.now().toString();
      const uri = `/v3/payments/${transactionId}/refund`;
      
      const payload = {
        refundAmount: refundData.amount
      };

      const body = JSON.stringify(payload);
      const signature = this.generateSignature(uri, body, nonce);

      const response = await axios.post(`${this.baseURL}${uri}`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'X-LINE-ChannelId': this.channelId,
          'X-LINE-Authorization-Nonce': nonce,
          'X-LINE-Authorization': signature
        }
      });

      logger.info('Line Pay refund processed successfully', {
        transactionId,
        refundTransactionId: response.data.info.refundTransactionId
      });
      return response.data;
    } catch (error) {
      logger.error('Line Pay refund processing failed', {
        error: error.message,
        transactionId
      });
      throw error;
    }
  }

  async checkPaymentStatus(transactionId) {
    try {
      const nonce = Date.now().toString();
      const uri = `/v3/payments/authorizations`;
      const queryParams = `?transactionId=${transactionId}`;
      const fullUri = uri + queryParams;
      
      const signature = this.generateSignature(fullUri, '', nonce);

      const response = await axios.get(`${this.baseURL}${fullUri}`, {
        headers: {
          'X-LINE-ChannelId': this.channelId,
          'X-LINE-Authorization-Nonce': nonce,
          'X-LINE-Authorization': signature
        }
      });

      logger.info('Line Pay payment status checked', { transactionId });
      return response.data;
    } catch (error) {
      logger.error('Line Pay payment status check failed', {
        error: error.message,
        transactionId
      });
      throw error;
    }
  }

  async voidAuthorization(transactionId) {
    try {
      const nonce = Date.now().toString();
      const uri = `/v3/payments/authorizations/${transactionId}/void`;
      
      const signature = this.generateSignature(uri, '', nonce);

      const response = await axios.post(`${this.baseURL}${uri}`, {}, {
        headers: {
          'Content-Type': 'application/json',
          'X-LINE-ChannelId': this.channelId,
          'X-LINE-Authorization-Nonce': nonce,
          'X-LINE-Authorization': signature
        }
      });

      logger.info('Line Pay authorization voided successfully', { transactionId });
      return response.data;
    } catch (error) {
      logger.error('Line Pay authorization void failed', {
        error: error.message,
        transactionId
      });
      throw error;
    }
  }
}

module.exports = LinePayService;