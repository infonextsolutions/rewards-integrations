const axios = require('axios');
const logger = require('../../utils/logger');

class KakaoPayService {
  constructor() {
    this.adminKey = process.env.KAKAOPAY_ADMIN_KEY;
    this.cid = process.env.KAKAOPAY_CID || 'TC0ONETIME';
    this.baseURL = 'https://kapi.kakao.com';
  }

  async readyPayment(paymentData) {
    try {
      const payload = {
        cid: this.cid,
        partner_order_id: paymentData.partnerOrderId,
        partner_user_id: paymentData.partnerUserId,
        item_name: paymentData.itemName,
        quantity: paymentData.quantity || 1,
        total_amount: paymentData.totalAmount,
        vat_amount: paymentData.vatAmount || 0,
        tax_free_amount: paymentData.taxFreeAmount || 0,
        approval_url: paymentData.approvalUrl,
        fail_url: paymentData.failUrl,
        cancel_url: paymentData.cancelUrl
      };

      const response = await axios.post(`${this.baseURL}/v1/payment/ready`, payload, {
        headers: {
          'Authorization': `KakaoAK ${this.adminKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        transformRequest: [function (data) {
          return Object.keys(data).map(key => 
            encodeURIComponent(key) + '=' + encodeURIComponent(data[key])
          ).join('&');
        }]
      });

      logger.info('KakaoPay payment ready successful', {
        partnerOrderId: paymentData.partnerOrderId,
        tid: response.data.tid
      });
      return response.data;
    } catch (error) {
      logger.error('KakaoPay payment ready failed', {
        error: error.message,
        partnerOrderId: paymentData.partnerOrderId
      });
      throw error;
    }
  }

  async approvePayment(approvalData) {
    try {
      const payload = {
        cid: this.cid,
        tid: approvalData.tid,
        partner_order_id: approvalData.partnerOrderId,
        partner_user_id: approvalData.partnerUserId,
        pg_token: approvalData.pgToken
      };

      const response = await axios.post(`${this.baseURL}/v1/payment/approve`, payload, {
        headers: {
          'Authorization': `KakaoAK ${this.adminKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        transformRequest: [function (data) {
          return Object.keys(data).map(key => 
            encodeURIComponent(key) + '=' + encodeURIComponent(data[key])
          ).join('&');
        }]
      });

      logger.info('KakaoPay payment approved successfully', {
        partnerOrderId: approvalData.partnerOrderId,
        aid: response.data.aid
      });
      return response.data;
    } catch (error) {
      logger.error('KakaoPay payment approval failed', {
        error: error.message,
        partnerOrderId: approvalData.partnerOrderId
      });
      throw error;
    }
  }

  async inquirePayment(inquiryData) {
    try {
      const payload = {
        cid: this.cid,
        tid: inquiryData.tid
      };

      const response = await axios.post(`${this.baseURL}/v1/payment/order`, payload, {
        headers: {
          'Authorization': `KakaoAK ${this.adminKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        transformRequest: [function (data) {
          return Object.keys(data).map(key => 
            encodeURIComponent(key) + '=' + encodeURIComponent(data[key])
          ).join('&');
        }]
      });

      logger.info('KakaoPay payment inquiry successful', {
        tid: inquiryData.tid
      });
      return response.data;
    } catch (error) {
      logger.error('KakaoPay payment inquiry failed', {
        error: error.message,
        tid: inquiryData.tid
      });
      throw error;
    }
  }

  async cancelPayment(cancelData) {
    try {
      const payload = {
        cid: this.cid,
        tid: cancelData.tid,
        cancel_amount: cancelData.cancelAmount,
        cancel_tax_free_amount: cancelData.cancelTaxFreeAmount || 0,
        cancel_vat_amount: cancelData.cancelVatAmount,
        cancel_available_amount: cancelData.cancelAvailableAmount
      };

      const response = await axios.post(`${this.baseURL}/v1/payment/cancel`, payload, {
        headers: {
          'Authorization': `KakaoAK ${this.adminKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        transformRequest: [function (data) {
          return Object.keys(data).map(key => 
            encodeURIComponent(key) + '=' + encodeURIComponent(data[key])
          ).join('&');
        }]
      });

      logger.info('KakaoPay payment cancelled successfully', {
        tid: cancelData.tid,
        aid: response.data.aid
      });
      return response.data;
    } catch (error) {
      logger.error('KakaoPay payment cancellation failed', {
        error: error.message,
        tid: cancelData.tid
      });
      throw error;
    }
  }

  async subscriptionInactive(subscriptionData) {
    try {
      const payload = {
        cid: this.cid,
        sid: subscriptionData.sid
      };

      const response = await axios.post(`${this.baseURL}/v1/payment/manage/subscription/inactive`, payload, {
        headers: {
          'Authorization': `KakaoAK ${this.adminKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        transformRequest: [function (data) {
          return Object.keys(data).map(key => 
            encodeURIComponent(key) + '=' + encodeURIComponent(data[key])
          ).join('&');
        }]
      });

      logger.info('KakaoPay subscription inactivated successfully', {
        sid: subscriptionData.sid
      });
      return response.data;
    } catch (error) {
      logger.error('KakaoPay subscription inactivation failed', {
        error: error.message,
        sid: subscriptionData.sid
      });
      throw error;
    }
  }

  async subscriptionStatus(subscriptionData) {
    try {
      const payload = {
        cid: this.cid,
        sid: subscriptionData.sid
      };

      const response = await axios.post(`${this.baseURL}/v1/payment/manage/subscription/status`, payload, {
        headers: {
          'Authorization': `KakaoAK ${this.adminKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        transformRequest: [function (data) {
          return Object.keys(data).map(key => 
            encodeURIComponent(key) + '=' + encodeURIComponent(data[key])
          ).join('&');
        }]
      });

      logger.info('KakaoPay subscription status retrieved', {
        sid: subscriptionData.sid
      });
      return response.data;
    } catch (error) {
      logger.error('KakaoPay subscription status retrieval failed', {
        error: error.message,
        sid: subscriptionData.sid
      });
      throw error;
    }
  }
}

module.exports = KakaoPayService;