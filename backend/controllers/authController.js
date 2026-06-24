const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { validationResult } = require('express-validator');
const { User } = require('../models');
const { sendVerificationEmail } = require('../utils/emailer');

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },
  );
}

exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, password, phone, role, vehicle_model, vehicle_plate } = req.body;

  try {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    if (role === 'rider' && (!vehicle_model || !vehicle_plate)) {
      return res
        .status(400)
        .json({ message: 'Vehicle information is required for rider registration' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: role || 'customer',
      vehicle_model: role === 'rider' ? vehicle_model : null,
      vehicle_plate: role === 'rider' ? vehicle_plate : null,
    });

    return res.status(201).json({
      message: 'Registration successful.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user);

    return res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

exports.profile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
    });

    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch profile', error: error.message });
  }
};

exports.verifyEmail = async (req, res) => {
  const { token } = req.query;

  if (!token) {
    return res.status(400).json({ message: 'Verification token is required' });
  }

  try {
    const user = await User.findOne({ where: { email_verification_token: token } });
    if (!user) return res.status(404).json({ message: 'Invalid or expired verification token' });

    const generatedAt = user.email_verification_generated_at ? new Date(user.email_verification_generated_at) : null;
    const expiryMs = 24 * 60 * 60 * 1000;
    if (generatedAt && Date.now() - generatedAt.getTime() > expiryMs) {
      return res.status(400).json({ message: 'Verification token has expired. Please request a new one.' });
    }

    user.email_verified = true;
    user.email_verification_token = null;
    user.email_verification_generated_at = null;
    await user.save();

    return res.json({ message: 'Email verified successfully', email_verified: true });
  } catch (err) {
    console.error('Email verification error:', err);
    return res.status(500).json({ message: 'Email verification failed', error: err.message });
  }
};

exports.resendVerification = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email is required' });

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.email_verified) return res.status(400).json({ message: 'Email already verified' });

    const token = crypto.randomBytes(32).toString('hex');
    user.email_verification_token = token;
    user.email_verification_generated_at = new Date();
    await user.save();

    const emailResult = await sendVerificationEmail(email, token);
    if (!emailResult.success) console.warn('Resend verification email failed:', emailResult.error);

    return res.json({ message: 'Verification email sent', previewUrl: emailResult.previewUrl || null });
  } catch (err) {
    console.error('Resend verification error:', err);
    return res.status(500).json({ message: 'Failed to resend verification email', error: err.message });
  }
};
