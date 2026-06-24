const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// Use table name strings in references to avoid circular requires
const Ride = sequelize.define(
  'Ride',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    rider_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    pickup_lat: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: false,
    },
    pickup_lng: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: false,
    },
    drop_lat: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: false,
    },
    drop_lng: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: false,
    },
    distance: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    fare: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('booked', 'accepted', 'arrived', 'ongoing', 'completed', 'cancelled'),
      allowNull: false,
      defaultValue: 'booked',
    },
    otp: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    otpVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    paymentStatus: {
      type: DataTypes.STRING,
      defaultValue: 'PENDING',
    },
    paymentId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: 'rides',
  },
);

// Associations are set up in models/index.js to avoid circular imports
module.exports = Ride;


