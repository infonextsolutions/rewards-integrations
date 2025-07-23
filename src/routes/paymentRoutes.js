const express = require('express');
const { body } = require('express-validator');
const PaymentController = require('../controllers/paymentController');

const router = express.Router();
const paymentController = new PaymentController();

const tipaltiPayeeValidation = [
  body('payeeId').notEmpty().withMessage('Payee ID is required'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('country').notEmpty().withMessage('Country is required')
];

const tipaltiPaymentValidation = [
  body('payeeId').notEmpty().withMessage('Payee ID is required'),
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('description').notEmpty().withMessage('Description is required')
];

const papayaBillPaymentValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('billerId').notEmpty().withMessage('Biller ID is required'),
  body('accountNumber').notEmpty().withMessage('Account number is required'),
  body('amount').isNumeric().withMessage('Amount must be a number')
];

const papayaBillValidation = [
  body('billerId').notEmpty().withMessage('Biller ID is required'),
  body('accountNumber').notEmpty().withMessage('Account number is required')
];

const paypayPaymentValidation = [
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('description').notEmpty().withMessage('Description is required'),
  body('redirectUrl').isURL().withMessage('Valid redirect URL is required')
];

const linePayPaymentValidation = [
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('confirmUrl').isURL().withMessage('Valid confirm URL is required'),
  body('cancelUrl').isURL().withMessage('Valid cancel URL is required')
];

const linePayConfirmValidation = [
  body('amount').isNumeric().withMessage('Amount must be a number')
];

const kakaoPayReadyValidation = [
  body('partnerOrderId').notEmpty().withMessage('Partner order ID is required'),
  body('partnerUserId').notEmpty().withMessage('Partner user ID is required'),
  body('itemName').notEmpty().withMessage('Item name is required'),
  body('totalAmount').isNumeric().withMessage('Total amount must be a number'),
  body('approvalUrl').isURL().withMessage('Valid approval URL is required'),
  body('failUrl').isURL().withMessage('Valid fail URL is required'),
  body('cancelUrl').isURL().withMessage('Valid cancel URL is required')
];

const kakaoPayApproveValidation = [
  body('tid').notEmpty().withMessage('TID is required'),
  body('partnerOrderId').notEmpty().withMessage('Partner order ID is required'),
  body('partnerUserId').notEmpty().withMessage('Partner user ID is required'),
  body('pgToken').notEmpty().withMessage('PG token is required')
];

router.post('/tipalti/payee', tipaltiPayeeValidation, paymentController.createTipaltiPayee.bind(paymentController));
router.post('/tipalti/payment', tipaltiPaymentValidation, paymentController.createTipaltiPayment.bind(paymentController));
router.get('/tipalti/payment/:paymentId', paymentController.getTipaltiPaymentStatus.bind(paymentController));

router.get('/papaya/billers', paymentController.getPapayaBillers.bind(paymentController));
router.post('/papaya/bill-payment', papayaBillPaymentValidation, paymentController.createPapayaBillPayment.bind(paymentController));
router.post('/papaya/validate-account', papayaBillValidation, paymentController.validatePapayaBillAccount.bind(paymentController));
router.post('/papaya/webhook', paymentController.handlePapayaWebhook.bind(paymentController));

router.post('/paypay/payment', paypayPaymentValidation, paymentController.createPayPayPayment.bind(paymentController));
router.get('/paypay/payment/:merchantPaymentId', paymentController.getPayPayPaymentDetails.bind(paymentController));

router.post('/linepay/request', linePayPaymentValidation, paymentController.requestLinePayPayment.bind(paymentController));
router.post('/linepay/confirm/:transactionId', linePayConfirmValidation, paymentController.confirmLinePayPayment.bind(paymentController));

router.post('/kakaopay/ready', kakaoPayReadyValidation, paymentController.readyKakaoPayPayment.bind(paymentController));
router.post('/kakaopay/approve', kakaoPayApproveValidation, paymentController.approveKakaoPayPayment.bind(paymentController));

module.exports = router;