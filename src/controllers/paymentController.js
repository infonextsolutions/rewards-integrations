const TipaltiService = require('../integrations/payments/tipaltiService');
const PapayaService = require('../integrations/payments/papayaService');
const PayPayService = require('../integrations/payments/paypayService');
const LinePayService = require('../integrations/payments/linePayService');
const KakaoPayService = require('../integrations/payments/kakaoPayService');
const { validationResult } = require('express-validator');
const logger = require('../utils/logger');

class PaymentController {
  constructor() {
    this.tipaltiService = new TipaltiService();
    this.papayaService = new PapayaService();
    this.paypayService = new PayPayService();
    this.linePayService = new LinePayService();
    this.kakaoPayService = new KakaoPayService();
  }

  async createTipaltiPayee(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.tipaltiService.createPayee(req.body);
      res.json({ success: true, data: result, message: 'Tipalti payee created successfully' });
    } catch (error) {
      next(error);
    }
  }

  async createTipaltiPayment(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.tipaltiService.createPayment(req.body);
      res.json({ success: true, data: result, message: 'Tipalti payment created successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getTipaltiPaymentStatus(req, res, next) {
    try {
      const { paymentId } = req.params;
      const result = await this.tipaltiService.getPaymentStatus(paymentId);
      res.json({ success: true, data: result, message: 'Payment status retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async createPapayaBillPayment(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.papayaService.createBillPayment(req.body);
      res.json({ success: true, data: result, message: 'Papaya bill payment created successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getPapayaBillers(req, res, next) {
    try {
      const result = await this.papayaService.getBillers();
      res.json({ success: true, data: result, message: 'Papaya billers retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async validatePapayaBillAccount(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.papayaService.validateBillAccount(req.body);
      res.json({ success: true, data: result, message: 'Bill account validated successfully' });
    } catch (error) {
      next(error);
    }
  }

  async createPayPayPayment(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.paypayService.createPayment(req.body);
      res.json({ success: true, data: result, message: 'PayPay payment created successfully' });
    } catch (error) {
      next(error);
    }
  }

  async getPayPayPaymentDetails(req, res, next) {
    try {
      const { merchantPaymentId } = req.params;
      const result = await this.paypayService.getPaymentDetails(merchantPaymentId);
      res.json({ success: true, data: result, message: 'PayPay payment details retrieved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async requestLinePayPayment(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.linePayService.requestPayment(req.body);
      res.json({ success: true, data: result, message: 'Line Pay payment request created successfully' });
    } catch (error) {
      next(error);
    }
  }

  async confirmLinePayPayment(req, res, next) {
    try {
      const { transactionId } = req.params;
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.linePayService.confirmPayment(transactionId, req.body);
      res.json({ success: true, data: result, message: 'Line Pay payment confirmed successfully' });
    } catch (error) {
      next(error);
    }
  }

  async readyKakaoPayPayment(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.kakaoPayService.readyPayment(req.body);
      res.json({ success: true, data: result, message: 'KakaoPay payment ready successfully' });
    } catch (error) {
      next(error);
    }
  }

  async approveKakaoPayPayment(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.kakaoPayService.approvePayment(req.body);
      res.json({ success: true, data: result, message: 'KakaoPay payment approved successfully' });
    } catch (error) {
      next(error);
    }
  }

  async handlePapayaWebhook(req, res, next) {
    try {
      const signature = req.headers['x-papaya-signature'];
      const result = await this.papayaService.handleWebhook(req.body, signature);
      res.json({ success: true, data: result, message: 'Webhook processed successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = PaymentController;