const express = require('express');
const unitController = require('../controllers/unitController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect); // All unit routes protected

router.route('/')
  .post(unitController.createUnit)
  .get(unitController.getAllUnits);

router.route('/:id')
  .get(unitController.getUnit)
  .put(unitController.updateUnit)
  .delete(unitController.deleteUnit);

module.exports = router;