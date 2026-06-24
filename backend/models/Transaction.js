const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const Ride = require('./Ride');

const Transaction = sequelize.define(
  'Transaction',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    ride_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'rides',
        key: 'id',
      },
    },
    amount: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    payment_method: {
      type: DataTypes.ENUM('cash', 'online'),
      allowNull: false,
      defaultValue: 'cash',
    },
    status: {
      type: DataTypes.ENUM('success', 'pending', 'failed'),
      allowNull: false,
      defaultValue: 'pending',
    },
  },
  {
    tableName: 'transactions',
  },
);

Ride.hasOne(Transaction, {
  foreignKey: 'ride_id',
  as: 'transaction',
});

Transaction.belongsTo(Ride, {
  foreignKey: 'ride_id',
  as: 'ride',
});

module.exports = Transaction;

