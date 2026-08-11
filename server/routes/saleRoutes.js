const express = require('express');
const saleController = require('../controllers/saleController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .post(saleController.createSale)
  .get(saleController.getAllSales);

router.route('/:id')
  .get(saleController.getSale)
  .put(saleController.updateSale)
  .delete(saleController.deleteSale);

module.exports = router;
