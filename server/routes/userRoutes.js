const express = require('express');
const multer = require('multer');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

const upload = multer({ dest: 'uploads/' });

router.use(protect);

router.get('/', userController.getAllUsers);
router.get('/roles', userController.getRoles);
router.put('/profile/avatar', upload.single('image'), userController.updateProfileAvatar);
router.get('/:id', userController.getUserById);
router.post('/', upload.single('image'), userController.createUser);
router.put('/:id', upload.single('image'), userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;
