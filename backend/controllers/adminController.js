const { Op } = require('sequelize');
const { User, Ride } = require('../models');

exports.dashboard = async (req, res) => {
  try {
    const [userCount, riderCount, customerCount, activeRides, completedRides, revenue] = await Promise.all([
      User.count(),
      User.count({ where: { role: 'rider' } }),
      User.count({ where: { role: 'customer' } }),
      Ride.count({ where: { status: { [Op.in]: ['accepted', 'arrived', 'ongoing'] } } }),
      Ride.count({ where: { status: 'completed' } }),
      Ride.sum('fare', { where: { status: 'completed' } }),
    ]);

    return res.json({
      summary: {
        users: userCount,
        riders: riderCount,
        customers: customerCount,
        activeRides,
        completedRides,
        revenue: revenue || 0,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch dashboard metrics', error: error.message });
  }
};

exports.listUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['created_at', 'DESC']],
    });
    return res.json({ users });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
};

exports.listRides = async (req, res) => {
  try {
    const rides = await Ride.findAll({
      include: [
        { model: User, as: 'customer', attributes: ['id', 'name', 'phone'] },
        { model: User, as: 'rider', attributes: ['id', 'name', 'phone'] },
      ],
      order: [['created_at', 'DESC']],
    });
    return res.json({ rides });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch rides', error: error.message });
  }
};

