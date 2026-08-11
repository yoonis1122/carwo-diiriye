const express = require('express');
const expenseCategoryController = require('../controllers/expenseCategoryController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .post(expenseCategoryController.createExpenseCategory)
  .get(expenseCategoryController.getAllExpenseCategorys);

router.route('/:id')
  .get(expenseCategoryController.getExpenseCategory)
  .put(expenseCategoryController.updateExpenseCategory)
  .delete(expenseCategoryController.deleteExpenseCategory);

module.exports = router;