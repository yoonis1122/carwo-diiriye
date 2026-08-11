const express = require('express');
const expenseController = require('../controllers/expenseController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .post(expenseController.createExpense)
  .get(expenseController.getAllExpenses);

router.route('/:id')
  .get(expenseController.getExpense)
  .put(expenseController.updateExpense)
  .delete(expenseController.deleteExpense);

module.exports = router;
