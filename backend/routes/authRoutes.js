const express = require('express');
const { register, login, getProfile, updateProfile } = require('../controllers/authController');
const authGuard = require('../middleware/authGuard');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authGuard, getProfile);
router.patch('/me', authGuard, updateProfile);

module.exports = router;
