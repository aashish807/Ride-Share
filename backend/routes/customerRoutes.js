const express = require('express');
const { body } = require('express-validator');
const customerController = require('../controllers/customerController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/book',
  authenticate,
  authorizeRoles('customer'),
  [
    body('pickup_lat').isFloat().withMessage('pickup_lat is required'),
    body('pickup_lng').isFloat().withMessage('pickup_lng is required'),
    body('drop_lat').isFloat().withMessage('drop_lat is required'),
    body('drop_lng').isFloat().withMessage('drop_lng is required'),
    body('distance_km').optional().isFloat({ min: 0 }),
    body('duration_minutes').optional().isInt({ min: 0 }),
  ],
  customerController.bookRide,
);

router.get(
  '/history',
  authenticate,
  authorizeRoles('customer'),
  customerController.history,
);

router.post(
  '/cancel/:rideId',
  authenticate,
  authorizeRoles('customer'),
  customerController.cancelRide,
);

module.exports = router;

