const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/dashboard', authenticate, authorizeRoles('admin'), adminController.dashboard);
router.get('/users', authenticate, authorizeRoles('admin'), adminController.listUsers);
router.get('/rides', authenticate, authorizeRoles('admin'), adminController.listRides);

module.exports = router;

