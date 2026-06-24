const { validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { Ride, User } = require('../models');
const { calculateFare } = require('../utils/fareCalculator');
const { getOnlineRiders } = require('../sockets/socket');
const { validateDehradunRide } = require('../utils/cityValidator');

function haversineDistance(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

exports.bookRide = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    pickup_lat,
    pickup_lng,
    drop_lat,
    drop_lng,
    distance_km,
    duration_minutes,
  } = req.body;

  const pickupLat = Number(pickup_lat);
  const pickupLng = Number(pickup_lng);
  const dropLat = Number(drop_lat);
  const dropLng = Number(drop_lng);

  if ([pickupLat, pickupLng, dropLat, dropLng].some((value) => Number.isNaN(value))) {
    return res.status(400).json({ message: 'Invalid coordinates provided' });
  }

  // Validate that both locations are within Dehradun
  const cityValidation = validateDehradunRide(pickupLat, pickupLng, dropLat, dropLng);
  if (!cityValidation.valid) {
    return res.status(400).json({ message: cityValidation.message });
  }

  try {
    const riderQuery = await User.findAll({
      where: {
        role: 'rider',
        is_online: true,
        lat: { [Op.ne]: null },
        lng: { [Op.ne]: null },
      },
    });

    if (!riderQuery.length) {
      return res.status(404).json({ message: 'No riders available at the moment' });
    }

    const { riderLocations } = getOnlineRiders();

    let selectedRider = null;
    let minDistance = Number.POSITIVE_INFINITY;

    riderQuery.forEach((rider) => {
      const currentLocation =
        riderLocations.get(rider.id) || {
          lat: Number(rider.lat),
          lng: Number(rider.lng),
        };

      if (!currentLocation.lat || !currentLocation.lng) {
        return;
      }

      const distance = haversineDistance(pickupLat, pickupLng, Number(currentLocation.lat), Number(currentLocation.lng));
      if (distance < minDistance) {
        minDistance = distance;
        selectedRider = rider;
      }
    });

    if (!selectedRider) {
      return res.status(404).json({ message: 'No riders available nearby' });
    }

    const rideDistance = distance_km ? Number(distance_km) : Number(minDistance.toFixed(2)) || 0;
    const rideDuration = duration_minutes || Math.ceil((rideDistance / 25) * 60); // fallback estimate
    const fare = calculateFare(rideDistance, rideDuration);

    const ride = await Ride.create({
      customer_id: req.user.id,
      rider_id: selectedRider.id,
      pickup_lat: pickupLat,
      pickup_lng: pickupLng,
      drop_lat: dropLat,
      drop_lng: dropLng,
      distance: rideDistance,
      fare,
      status: 'booked',
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('rideRequest', {
        id: ride.id,
        customerId: req.user.id,
        riderId: selectedRider.id,
        pickup: { lat: pickup_lat, lng: pickup_lng },
        drop: { lat: drop_lat, lng: drop_lng },
        fare,
        distance: rideDistance,
      });
    }

    return res.status(201).json({ message: 'Ride booked', ride });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to book ride', error: error.message });
  }
};

exports.history = async (req, res) => {
  try {
    const rides = await Ride.findAll({
      where: { customer_id: req.user.id },
      include: [
        { model: User, as: 'rider', attributes: ['id', 'name', 'phone', 'vehicle_model', 'vehicle_plate'] },
      ],
      order: [['created_at', 'DESC']],
    });

    return res.json({ rides });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch history', error: error.message });
  }
};

exports.cancelRide = async (req, res) => {
  const { rideId } = req.params;

  try {
    const ride = await Ride.findOne({
      where: {
        id: rideId,
        customer_id: req.user.id,
        status: { [Op.in]: ['booked', 'accepted', 'arrived'] },
      },
    });

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found or cannot be cancelled' });
    }

    ride.status = 'cancelled';
    await ride.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('rideStatusUpdate', {
        rideId: ride.id,
        status: 'cancelled',
        customerId: req.user.id,
      });
    }

    return res.json({ message: 'Ride cancelled', ride });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to cancel ride', error: error.message });
  }
};

