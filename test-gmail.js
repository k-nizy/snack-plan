require('dotenv').config();
const nodemailer = require('nodemailer');

console.log('🔍 Testing Gmail Configuration...');
console.log('GMAIL_USER:', process.env.GMAIL_USER);
console.log('GMAIL_APP_PASSWORD:', process.env.GMAIL_APP_PASSWORD ? '***configured***' : 'NOT SET');

async function testGmail() {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
      }
    });

    console.log('📧 Testing Gmail connection...');
    
    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: 'nizykevin98@gmail.com',
      subject: '🍽️ Test Email from Rwanda Meal Planner',
      html: `
        <h1>Test Email</h1>
        <p>This is a test email from your Rwanda Meal Planner!</p>
        <p>If you receive this, your Gmail configuration is working perfectly! 🎉</p>
        <p>Time: ${new Date().toLocaleString()}</p>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully!');
    console.log('📧 Message ID:', info.messageId);
    console.log('📬 Check your inbox: nizykevin98@gmail.com');
    
  } catch (error) {
    console.error('❌ Gmail test failed:', error.message);
    
    if (error.message.includes('Invalid login')) {
      console.log('🔧 Possible solutions:');
      console.log('1. Check your Gmail App Password is correct');
      console.log('2. Make sure 2FA is enabled on your Google account');
      console.log('3. Verify the password has no spaces');
    }
  }
}

testGmail();