const express = require('express');
const { getHubs, createHub, toggleHubOperational } = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', getHubs);
router.post('/', authGuard, authorize('admin'), createHub);
router.patch('/:id', authGuard, authorize('agent', 'admin'), toggleHubOperational);

module.exports = router;
