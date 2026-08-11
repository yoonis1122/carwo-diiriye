const express = require('express');
const supplierController = require('../controllers/supplierController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .post(supplierController.createSupplier)
  .get(supplierController.getAllSuppliers);

router.route('/:id')
  .get(supplierController.getSupplier)
  .put(supplierController.updateSupplier)
  .delete(supplierController.deleteSupplier);

module.exports = router;