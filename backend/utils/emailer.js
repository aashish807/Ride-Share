const { sendMail } = require('./smtp');
require('dotenv').config();

/**
 * Send email verification link to user
 * @param {string} email - recipient email
 * @param {string} token - email verification token
 * @returns {Promise<{success: boolean, previewUrl?: string, error?: string}>}
 */
async function sendVerificationEmail(email, token) {
  try {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const verifyLink = `${frontendUrl}/verify-email?token=${token}`;

    const subject = 'Verify Your Email - Rapido Clone';
    const html = `
      <h2>Welcome to Rapido Clone!</h2>
      <p>Thank you for registering. Please verify your email address by clicking the link below:</p>
      <p>
        <a href="${verifyLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block;">
          Verify Email
        </a>
      </p>
      <p>Or copy and paste this link in your browser:</p>
      <p><code>${verifyLink}</code></p>
      <p>This link expires in 24 hours.</p>
      <hr />
      <p style="font-size: 12px; color: #666;">If you did not register for this account, please ignore this email.</p>
    `;

    const text = `
      Welcome to Rapido Clone!
      
      Please verify your email by visiting this link:
      ${verifyLink}
      
      Or copy and paste the link above in your browser.
      This link expires in 24 hours.
      
      If you did not register for this account, please ignore this email.
    `;

    const result = await sendMail({
      to: email,
      subject,
      html,
      text,
    });

    if (result.previewUrl) {
      console.log(`📧 Verification email sent to ${email}`);
      console.log(`👀 Preview URL (Ethereal test account): ${result.previewUrl}`);
    } else {
      console.log(`📧 Verification email sent to ${email} via SMTP`);
    }

    return { success: true, previewUrl: result.previewUrl };
  } catch (error) {
    console.error(`❌ Failed to send verification email to ${email}:`, error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Send password reset email (optional, for future use)
 * @param {string} email - recipient email
 * @param {string} token - reset token
 * @returns {Promise<{success: boolean, previewUrl?: string, error?: string}>}
 */
async function sendPasswordResetEmail(email, token) {
  try {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetLink = `${frontendUrl}/reset-password?token=${token}`;

    const subject = 'Reset Your Password - Rapido Clone';
    const html = `
      <h2>Password Reset Request</h2>
      <p>You requested to reset your password. Click the link below to proceed:</p>
      <p>
        <a href="${resetLink}" style="background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block;">
          Reset Password
        </a>
      </p>
      <p>Or copy and paste this link:</p>
      <p><code>${resetLink}</code></p>
      <p>This link expires in 1 hour.</p>
      <hr />
      <p style="font-size: 12px; color: #666;">If you did not request this, please ignore this email or contact support.</p>
    `;

    const text = `
      Password Reset Request
      
      Click this link to reset your password:
      ${resetLink}
      
      This link expires in 1 hour.
      
      If you did not request this, please ignore this email.
    `;

    const result = await sendMail({
      to: email,
      subject,
      html,
      text,
    });

    if (result.previewUrl) {
      console.log(`📧 Password reset email sent to ${email}`);
      console.log(`👀 Preview URL (Ethereal test account): ${result.previewUrl}`);
    } else {
      console.log(`📧 Password reset email sent to ${email} via SMTP`);
    }

    return { success: true, previewUrl: result.previewUrl };
  } catch (error) {
    console.error(`❌ Failed to send password reset email to ${email}:`, error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Send ride confirmation email (optional, for future use)
 * @param {string} email - recipient email
 * @param {object} rideData - ride details (id, amount, customer, rider, etc.)
 * @returns {Promise<{success: boolean, previewUrl?: string, error?: string}>}
 */
async function sendRideConfirmationEmail(email, rideData = {}) {
  try {
    const { rideId = 'N/A', amount = 'N/A', status = 'N/A' } = rideData;

    const subject = `Ride Confirmation #${rideId} - Rapido Clone`;
    const html = `
      <h2>Ride Confirmation</h2>
      <p>Your ride has been confirmed!</p>
      <table style="border-collapse: collapse; width: 100%; margin: 20px 0;">
        <tr style="background-color: #f0f0f0;">
          <td style="border: 1px solid #ddd; padding: 8px;"><strong>Ride ID:</strong></td>
          <td style="border: 1px solid #ddd; padding: 8px;">${rideId}</td>
        </tr>
        <tr>
          <td style="border: 1px solid #ddd; padding: 8px;"><strong>Amount:</strong></td>
          <td style="border: 1px solid #ddd; padding: 8px;">₹${amount}</td>
        </tr>
        <tr style="background-color: #f0f0f0;">
          <td style="border: 1px solid #ddd; padding: 8px;"><strong>Status:</strong></td>
          <td style="border: 1px solid #ddd; padding: 8px;">${status}</td>
        </tr>
      </table>
      <hr />
      <p style="font-size: 12px; color: #666;">Thank you for using Rapido Clone!</p>
    `;

    const text = `
      Ride Confirmation
      
      Ride ID: ${rideId}
      Amount: ₹${amount}
      Status: ${status}
      
      Thank you for using Rapido Clone!
    `;

    const result = await sendMail({
      to: email,
      subject,
      html,
      text,
    });

    if (result.previewUrl) {
      console.log(`📧 Ride confirmation email sent to ${email}`);
      console.log(`👀 Preview URL (Ethereal test account): ${result.previewUrl}`);
    } else {
      console.log(`📧 Ride confirmation email sent to ${email} via SMTP`);
    }

    return { success: true, previewUrl: result.previewUrl };
  } catch (error) {
    console.error(`❌ Failed to send ride confirmation email to ${email}:`, error.message);
    return { success: false, error: error.message };
  }
}

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendRideConfirmationEmail,
};
