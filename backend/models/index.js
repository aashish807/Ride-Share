const User = require('./User');
const Ride = require('./Ride');
const Transaction = require('./Transaction');

// Set up associations here to avoid circular requires inside model files
User.hasMany(Ride, { foreignKey: 'customer_id', as: 'customerRides' });
User.hasMany(Ride, { foreignKey: 'rider_id', as: 'riderRides' });

Ride.belongsTo(User, { foreignKey: 'customer_id', as: 'customer' });
Ride.belongsTo(User, { foreignKey: 'rider_id', as: 'rider' });

module.exports = {
  User,
  Ride,
  Transaction,
};

