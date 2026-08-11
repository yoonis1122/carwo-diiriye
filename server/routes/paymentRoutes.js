const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middlewares/authMiddleware');

// Public Webhook for Merchant SMS Forwarder App
router.post('/incoming-sms', paymentController.receiveIncomingSms);

// Protected Routes for POS system
router.use(protect);
router.get('/unclaimed', paymentController.getUnclaimedPayments);
router.post('/verify-ref', paymentController.verifyTransactionRef);
router.post('/test-stk-push', paymentController.testStkPush);

module.exports = router;
