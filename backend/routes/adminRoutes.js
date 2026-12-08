const express = require('express');
const {
  getAllUsers,
  createAgent,
  removeUser,
  resetUserPassword,
  getAnalytics,
} = require('../controllers/adminController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.use(authGuard, authorize('admin'));

router.get('/users', getAllUsers);
router.post('/agents', createAgent);
router.delete('/users/:id', removeUser);
router.patch('/users/:id/password', resetUserPassword);
router.get('/analytics', getAnalytics);

module.exports = router;
