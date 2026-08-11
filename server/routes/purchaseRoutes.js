const express = require('express');
const purchaseController = require('../controllers/purchaseController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .post(purchaseController.createPurchase)
  .get(purchaseController.getAllPurchases);

router.route('/:id')
  .get(purchaseController.getPurchase)
  .put(purchaseController.updatePurchase)
  .delete(purchaseController.deletePurchase);

module.exports = router;
