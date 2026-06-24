const express = require('express');
const { body } = require('express-validator');
const riderController = require('../controllers/riderController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const { verifyOTP } = require("../controllers/riderController");



const router = express.Router();

router.post(
  '/availability',
  authenticate,
  authorizeRoles('rider'),
  [
    body('is_online').isBoolean().withMessage('is_online must be boolean'),
    body('lat').optional().isFloat(),
    body('lng').optional().isFloat(),
  ],
  riderController.toggleAvailability,
);
router.get("/current", async (req, res) => {
  const ride = await Ride.findOne({
    where: { customerId: req.user.id, status: "REQUESTED" }
  });

  res.json({ ride });
});

router.get("/current-rider", async (req, res) => {
  const ride = await Ride.findOne({
    where: { riderId: req.user.id, status: "REQUESTED" }
  });

  res.json({ ride });
});

router.post("/verify-otp", verifyOTP);

router.get(
  '/rides',
  authenticate,
  authorizeRoles('rider'),
  riderController.nearbyRides,
);

router.post(
  '/accept/:rideId',
  authenticate,
  authorizeRoles('rider'),
  riderController.acceptRide,
);

router.post(
  '/status/:rideId',
  authenticate,
  authorizeRoles('rider'),
  riderController.updateRideStatus,
);

router.get(
  '/history',
  authenticate,
  authorizeRoles('rider'),
  riderController.history,
);

module.exports = router;

