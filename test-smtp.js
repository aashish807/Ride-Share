#!/usr/bin/env node
require('dotenv').config({ path: './backend/.env' });
const { sendMail } = require('./backend/utils/smtp');

async function test() {
  console.log('🧪 Testing SMTP email functionality...\n');

  try {
    console.log('📧 Sending test email...');
    const result = await sendMail({
      to: 'test@example.com',
      subject: 'Test Email from Rapido Clone',
      html: '<h1>Hello!</h1><p>This is a test email from the SMTP module.</p>',
      text: 'Hello! This is a test email from the SMTP module.',
    });

    console.log('✅ Email sent successfully!');
    console.log(`   Message ID: ${result.info.messageId}`);

    if (result.isTestAccount) {
      console.log('\n🎭 Using Ethereal test account for development.');
      console.log(`👀 Preview URL: ${result.previewUrl}`);
      console.log('\n   Open the preview URL above to view the test email in your browser.');
    } else {
      console.log('\n✉️  Email sent via configured SMTP server.');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

test();
