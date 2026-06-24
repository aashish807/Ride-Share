const express = require('express');
const mapController = require('../controllers/mapController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/distance', authenticate, mapController.getDistance);
router.get('/route', authenticate, mapController.getRoute);
router.get('/geocode', authenticate, mapController.geocodeAddress);

module.exports = router;

