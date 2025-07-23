const axios = require('axios');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const logger = require('../../utils/logger');

class PayPayService {
  constructor() {
    this.apiKey = process.env.PAYPAY_API_KEY;
    this.apiSecret = process.env.PAYPAY_API_SECRET;
    this.merchantId = process.env.PAYPAY_MERCHANT_ID;
    this.baseURL = process.env.PAYPAY_SANDBOX === 'true' 
      ? 'https://stg-api.paypay.ne.jp' 
      : 'https://api.paypay.ne.jp';
  }

  generateSignature(method, resourcePath, body, timestamp, nonce) {
    const bodyHash = crypto.createHash('md5').update(body).digest('base64');
    const signatureRawData = [method, resourcePath, bodyHash, 'application/json;charset=UTF-8', timestamp, nonce].join('\n');
    
    return crypto.createHmac('sha256', this.apiSecret)
      .update(signatureRawData)
      .digest('base64');
  }

  async createPayment(paymentData) {
    try {
      const timestamp = Date.now().toString();
      const nonce = uuidv4();
      const resourcePath = '/v2/codes';
      
      const payload = {
        merchantPaymentId: paymentData.merchantPaymentId || uuidv4(),
        amount: {
          amount: paymentData.amount,
          currency: 'JPY'
        },
        codeType: 'ORDER_QR',
        orderDescription: paymentData.description,
        isAuthorization: paymentData.isAuthorization || false,
        redirectUrl: paymentData.redirectUrl,
        redirectType: paymentData.redirectType || 'WEB_LINK',
        userAgent: paymentData.userAgent
      };

      const body = JSON.stringify(payload);
      const signature = this.generateSignature('POST', resourcePath, body, timestamp, nonce);

      const response = await axios.post(`${this.baseURL}${resourcePath}`, payload, {
        headers: {
          'Authorization': `hmac OPA-Auth:${this.apiKey}:${signature}`,
          'X-ASSUME-MERCHANT': this.merchantId,
          'Content-Type': 'application/json;charset=UTF-8',
          'X-PAYPAY-REQUEST-ID': nonce,
          'X-PAYPAY-TIMESTAMP': timestamp
        }
      });

      logger.info('PayPay payment created successfully', { 
        merchantPaymentId: payload.merchantPaymentId,
        codeId: response.data.resultInfo.codeId
      });
      return response.data;
    } catch (error) {
      logger.error('PayPay payment creation failed', { 
        error: error.message,
        merchantPaymentId: paymentData.merchantPaymentId
      });
      throw error;
    }
  }

  async getPaymentDetails(merchantPaymentId) {
    try {
      const timestamp = Date.now().toString();
      const nonce = uuidv4();
      const resourcePath = `/v2/payments/${merchantPaymentId}`;
      
      const signature = this.generateSignature('GET', resourcePath, '', timestamp, nonce);

      const response = await axios.get(`${this.baseURL}${resourcePath}`, {
        headers: {
          'Authorization': `hmac OPA-Auth:${this.apiKey}:${signature}`,
          'X-ASSUME-MERCHANT': this.merchantId,
          'X-PAYPAY-REQUEST-ID': nonce,
          'X-PAYPAY-TIMESTAMP': timestamp
        }
      });

      logger.info('PayPay payment details retrieved', { merchantPaymentId });
      return response.data;
    } catch (error) {
      logger.error('PayPay payment details retrieval failed', { 
        error: error.message,
        merchantPaymentId
      });
      throw error;
    }
  }

  async cancelPayment(merchantPaymentId) {
    try {
      const timestamp = Date.now().toString();
      const nonce = uuidv4();
      const resourcePath = `/v2/payments/${merchantPaymentId}/cancel`;
      
      const payload = {};
      const body = JSON.stringify(payload);
      const signature = this.generateSignature('DELETE', resourcePath, body, timestamp, nonce);

      const response = await axios.delete(`${this.baseURL}${resourcePath}`, {
        headers: {
          'Authorization': `hmac OPA-Auth:${this.apiKey}:${signature}`,
          'X-ASSUME-MERCHANT': this.merchantId,
          'Content-Type': 'application/json;charset=UTF-8',
          'X-PAYPAY-REQUEST-ID': nonce,
          'X-PAYPAY-TIMESTAMP': timestamp
        }
      });

      logger.info('PayPay payment cancelled successfully', { merchantPaymentId });
      return response.data;
    } catch (error) {
      logger.error('PayPay payment cancellation failed', { 
        error: error.message,
        merchantPaymentId
      });
      throw error;
    }
  }

  async capturePayment(merchantPaymentId, captureData) {
    try {
      const timestamp = Date.now().toString();
      const nonce = uuidv4();
      const resourcePath = `/v2/payments/capture`;
      
      const payload = {
        merchantPaymentId,
        amount: {
          amount: captureData.amount,
          currency: 'JPY'
        },
        merchantCaptureId: captureData.merchantCaptureId || uuidv4(),
        requestedAt: Date.now()
      };

      const body = JSON.stringify(payload);
      const signature = this.generateSignature('POST', resourcePath, body, timestamp, nonce);

      const response = await axios.post(`${this.baseURL}${resourcePath}`, payload, {
        headers: {
          'Authorization': `hmac OPA-Auth:${this.apiKey}:${signature}`,
          'X-ASSUME-MERCHANT': this.merchantId,
          'Content-Type': 'application/json;charset=UTF-8',
          'X-PAYPAY-REQUEST-ID': nonce,
          'X-PAYPAY-TIMESTAMP': timestamp
        }
      });

      logger.info('PayPay payment captured successfully', { 
        merchantPaymentId,
        merchantCaptureId: payload.merchantCaptureId
      });
      return response.data;
    } catch (error) {
      logger.error('PayPay payment capture failed', { 
        error: error.message,
        merchantPaymentId
      });
      throw error;
    }
  }

  async refundPayment(refundData) {
    try {
      const timestamp = Date.now().toString();
      const nonce = uuidv4();
      const resourcePath = `/v2/refunds`;
      
      const payload = {
        merchantRefundId: refundData.merchantRefundId || uuidv4(),
        paymentId: refundData.paymentId,
        amount: {
          amount: refundData.amount,
          currency: 'JPY'
        },
        reason: refundData.reason,
        requestedAt: Date.now()
      };

      const body = JSON.stringify(payload);
      const signature = this.generateSignature('POST', resourcePath, body, timestamp, nonce);

      const response = await axios.post(`${this.baseURL}${resourcePath}`, payload, {
        headers: {
          'Authorization': `hmac OPA-Auth:${this.apiKey}:${signature}`,
          'X-ASSUME-MERCHANT': this.merchantId,
          'Content-Type': 'application/json;charset=UTF-8',
          'X-PAYPAY-REQUEST-ID': nonce,
          'X-PAYPAY-TIMESTAMP': timestamp
        }
      });

      logger.info('PayPay refund processed successfully', { 
        merchantRefundId: payload.merchantRefundId,
        paymentId: refundData.paymentId
      });
      return response.data;
    } catch (error) {
      logger.error('PayPay refund processing failed', { 
        error: error.message,
        paymentId: refundData.paymentId
      });
      throw error;
    }
  }
}

module.exports = PayPayService;