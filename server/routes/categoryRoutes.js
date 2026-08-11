const express = require('express');
const categoryController = require('../controllers/categoryController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect); // All category routes protected

router.route('/')
  .post(categoryController.createCategory)
  .get(categoryController.getAllCategories);

router.route('/:id')
  .get(categoryController.getCategory)
  .put(categoryController.updateCategory)
  .delete(categoryController.deleteCategory);

module.exports = router;
