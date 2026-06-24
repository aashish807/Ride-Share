CREATE DATABASE IF NOT EXISTS rapido_clone;
USE rapido_clone;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(15),
  role ENUM('customer','rider','admin') NOT NULL DEFAULT 'customer',
  vehicle_model VARCHAR(50),
  vehicle_plate VARCHAR(20),
  lat DECIMAL(10,7),
  lng DECIMAL(10,7),
  is_online BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rides (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  rider_id INT,
  pickup_lat DECIMAL(10,7) NOT NULL,
  pickup_lng DECIMAL(10,7) NOT NULL,
  drop_lat DECIMAL(10,7) NOT NULL,
  drop_lng DECIMAL(10,7) NOT NULL,
  distance FLOAT,
  fare FLOAT,
  status ENUM('booked','accepted','arrived','ongoing','completed','cancelled') NOT NULL DEFAULT 'booked',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_rides_customer FOREIGN KEY (customer_id) REFERENCES users(id),
  CONSTRAINT fk_rides_rider FOREIGN KEY (rider_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ride_id INT NOT NULL,
  amount FLOAT NOT NULL,
  payment_method ENUM('cash','online') NOT NULL DEFAULT 'cash',
  status ENUM('success','pending','failed') NOT NULL DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_transactions_ride FOREIGN KEY (ride_id) REFERENCES rides(id)
);

