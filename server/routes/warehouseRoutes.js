const express = require('express');
const warehouseController = require('../controllers/warehouseController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect); // All warehouse routes protected

router.route('/')
  .post(warehouseController.createWarehouse)
  .get(warehouseController.getAllWarehouses);

router.route('/:id')
  .get(warehouseController.getWarehouse)
  .put(warehouseController.updateWarehouse)
  .delete(warehouseController.deleteWarehouse);

module.exports = router;