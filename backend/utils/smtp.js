const nodemailer = require('nodemailer');
require('dotenv').config();

let _cached = null;

async function createTransporter() {
  if (_cached) return _cached;

  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASS,
    SMTP_FROM,
  } = process.env;

  let transporter;
  let isTestAccount = false;
  let testAccountInfo = null;

  try {
    if (SMTP_HOST && SMTP_USER) {
      transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT ? parseInt(SMTP_PORT, 10) : 587,
        secure: SMTP_SECURE === 'true' || SMTP_SECURE === '1',
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASS,
        },
      });
    } else {
      // Fallback: create Ethereal test account for dev
      isTestAccount = true;
      testAccountInfo = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccountInfo.user,
          pass: testAccountInfo.pass,
        },
      });
    }

    // verify transporter
    await transporter.verify();

    _cached = { transporter, isTestAccount, testAccountInfo, from: SMTP_FROM || '"No Reply" <no-reply@example.com>' };
    return _cached;
  } catch (err) {
    // If verification fails and we weren't already using Ethereal, try Ethereal as last resort
    if (!isTestAccount) {
      try {
        isTestAccount = true;
        testAccountInfo = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: testAccountInfo.user,
            pass: testAccountInfo.pass,
          },
        });
        await transporter.verify();
        _cached = { transporter, isTestAccount, testAccountInfo, from: SMTP_FROM || '"No Reply" <no-reply@example.com>' };
        return _cached;
      } catch (err2) {
        throw new Error(`Failed to create SMTP transporter: ${err.message}; fallback failed: ${err2.message}`);
      }
    }

    throw new Error(`Failed to create SMTP transporter: ${err.message}`);
  }
}

async function sendMail(options = {}) {
  const { transporter, isTestAccount } = await createTransporter();

  const mailOptions = Object.assign({}, options);
  if (!mailOptions.from) mailOptions.from = (process.env.SMTP_FROM || '"No Reply" <no-reply@example.com>');

  const info = await transporter.sendMail(mailOptions);
  const previewUrl = nodemailer.getTestMessageUrl(info) || null;
  return { info, previewUrl, isTestAccount };
}

module.exports = {
  createTransporter,
  sendMail,
};
