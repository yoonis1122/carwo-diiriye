const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/summary', protect, dashboardController.getSummary);

module.exports = router;
