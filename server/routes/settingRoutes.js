const express = require('express');
const multer = require('multer');
const settingController = require('../controllers/settingController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.use(protect);

router.route('/')
  .get(settingController.getSettings)
  .put(upload.single('logo'), settingController.updateSettings);

module.exports = router;
