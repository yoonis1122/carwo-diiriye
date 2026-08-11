const express = require('express');
const multer = require('multer');
const productController = require('../controllers/productController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Multer config for temp storage
const upload = multer({ dest: 'uploads/' });

router.use(protect);

router.route('/')
  .post(upload.single('image'), productController.createProduct)
  .get(productController.getAllProducts);

router.route('/:id')
  .get(productController.getProduct)
  .put(upload.single('image'), productController.updateProduct)
  .delete(productController.deleteProduct);

module.exports = router;
