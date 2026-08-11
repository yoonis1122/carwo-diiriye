const express = require('express');
const brandController = require('../controllers/brandController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect); // All brand routes protected

router.route('/')
  .post(brandController.createBrand)
  .get(brandController.getAllBrands);

router.route('/:id')
  .get(brandController.getBrand)
  .put(brandController.updateBrand)
  .delete(brandController.deleteBrand);

module.exports = router;