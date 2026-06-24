const { validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { Ride, User } = require('../models');
const { getOnlineRiders } = require('../sockets/socket');

function updateSocketLocation(riderId, lat, lng) {
  const { riderLocations } = getOnlineRiders();
  if (lat && lng) {
    riderLocations.set(Number(riderId), { lat: Number(lat), lng: Number(lng), updatedAt: Date.now() });
  }
}

exports.toggleAvailability = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { is_online, lat, lng } = req.body;

  try {
    const rider = await User.findByPk(req.user.id);
    if (!rider || rider.role !== 'rider') {
      return res.status(403).json({ message: 'Access denied' });
    }

    rider.is_online = Boolean(is_online);
    rider.lat = lat || rider.lat;
    rider.lng = lng || rider.lng;
    await rider.save();

    updateSocketLocation(rider.id, lat, lng);

    return res.json({ message: 'Availability updated', rider });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update availability', error: error.message });
  }
};

exports.nearbyRides = async (req, res) => {
  try {
    const rides = await Ride.findAll({
      where: {
        status: 'booked',
        [Op.or]: [{ rider_id: null }, { rider_id: req.user.id }],
      },
      include: [{ model: User, as: 'customer', attributes: ['id', 'name', 'phone'] }],
      order: [['created_at', 'ASC']],
    });

    return res.json({ rides });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch rides', error: error.message });
  }
};

exports.acceptRide = async (req, res) => {
  const { rideId } = req.params;

  try {
    const ride = await Ride.findByPk(rideId);
    if (!ride || !['booked', 'accepted'].includes(ride.status)) {
      return res.status(404).json({ message: 'Ride unavailable' });
    }

    ride.rider_id = req.user.id;
    ride.status = 'accepted';
    await ride.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('rideResponse', {
        rideId: ride.id,
        status: 'accepted',
        riderId: req.user.id,
        customerId: ride.customer_id,
      });
    }

    return res.json({ message: 'Ride accepted', ride });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to accept ride', error: error.message });
  }
};

function generateOTP() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

exports.bookRide = async (req, res) => {
  try {
    const otp = generateOTP();

    const ride = await Ride.create({
      customerId: req.user.id,
      pickup: req.body.pickup,
      drop: req.body.drop,
      amount: req.body.amount,
      otp: otp,
    });

    res.json({
      success: true,
      ride,
      otp, // show on customer dashboard
    });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};

 exports.verifyOTP = async (req, res) => {
  try {
    const { rideId, otp } = req.body;

    const ride = await Ride.findOne({ where: { id: rideId } });

    if (!ride) return res.status(404).json({ success: false });

    if (ride.otp === otp) {
      ride.otpVerified = true;
      ride.status = "ONGOING";

      await ride.save();

      return res.json({ success: true, message: "Ride OTP verified!" });
    }

    res.json({ success: false, message: "Invalid OTP" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false });
  }
};


exports.updateRideStatus = async (req, res) => {
  const { rideId } = req.params;
  const { status, lat, lng } = req.body;

  const allowedStatuses = ['accepted', 'arrived', 'ongoing', 'completed', 'cancelled'];
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status provided' });
  }

  try {
    const ride = await Ride.findOne({
      where: {
        id: rideId,
        rider_id: req.user.id,
      },
    });

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    ride.status = status;
    await ride.save();

    if (lat && lng) {
      const rider = await User.findByPk(req.user.id);
      rider.lat = lat;
      rider.lng = lng;
      await rider.save();
      updateSocketLocation(req.user.id, lat, lng);
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('rideStatusUpdate', {
        rideId: ride.id,
        status,
        customerId: ride.customer_id,
      });
    }

    return res.json({ message: 'Ride status updated', ride });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update ride status', error: error.message });
  }
};

exports.history = async (req, res) => {
  try {
    const rides = await Ride.findAll({
      where: { rider_id: req.user.id },
      include: [{ model: User, as: 'customer', attributes: ['id', 'name', 'phone'] }],
      order: [['created_at', 'DESC']],
    });

    const totalEarnings = rides
      .filter((ride) => ride.status === 'completed' && ride.fare)
      .reduce((sum, ride) => sum + ride.fare, 0);

    return res.json({ rides, summary: { totalEarnings } });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch history', error: error.message });
  }
};

