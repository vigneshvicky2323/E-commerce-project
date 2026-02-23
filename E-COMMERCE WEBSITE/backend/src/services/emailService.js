const nodemailer = require('nodemailer');

// Email service configuration
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send email utility
const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text
    };
    
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: ' + info.response);
    return info;
  } catch (error) {
    console.error('Email send error:', error);
    throw error;
  }
};

// Send welcome email
const sendWelcomeEmail = async (userEmail, userName) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #4caf50, #66bb6a); color: white; padding: 30px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px;">Welcome to VK Food Hub!</h1>
        <p style="margin: 10px 0; font-size: 16px;">Hi ${userName},</p>
        <p style="margin: 10px 0;">Thank you for joining VK Food Hub. We're excited to have you on board!</p>
        <p style="margin: 10px 0;">Start exploring delicious food from your favorite restaurants.</p>
      </div>
      <div style="padding: 30px; background: #f9f9f9;">
        <h3 style="color: #333; margin-bottom: 20px;">What's Next?</h3>
        <ul style="color: #666; line-height: 1.6;">
          <li>Browse restaurants and explore cuisines</li>
          <li>Place your first order and enjoy delicious food</li>
          <li>Track your orders in real-time</li>
          <li>Earn loyalty points with every order</li>
        </ul>
        <div style="text-align: center; margin-top: 30px;">
          <a href="http://localhost:3000/restaurants" style="background: #4caf50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Start Exploring</a>
        </div>
      </div>
      <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
        <p>&copy; 2024 VK Food Hub. All rights reserved.</p>
        <p>This is an automated email. Please do not reply to this message.</p>
      </div>
    </div>
  `;
  
  return await sendEmail({
    to: userEmail,
    subject: 'Welcome to VK Food Hub! 🍔',
    html,
    text: `Welcome to VK Food Hub, ${userName}! Start exploring delicious food today.`
  });
};

// Send order confirmation email
const sendOrderConfirmationEmail = async (userEmail, userName, orderDetails) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #4caf50, #66bb6a); color: white; padding: 30px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px;">Order Confirmed! 🎉</h1>
        <p style="margin: 10px 0; font-size: 16px;">Hi ${userName},</p>
        <p style="margin: 10px 0;">Your order has been confirmed and is being prepared!</p>
      </div>
      <div style="padding: 30px; background: #f9f9f9;">
        <h3 style="color: #333; margin-bottom: 20px;">Order Details</h3>
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <p><strong>Order ID:</strong> ${orderDetails.id}</p>
          <p><strong>Restaurant:</strong> ${orderDetails.restaurant}</p>
          <p><strong>Total Amount:</strong> ₹${orderDetails.totalAmount}</p>
          <p><strong>Estimated Delivery:</strong> ${orderDetails.deliveryTime}</p>
        </div>
        <div style="text-align: center;">
          <a href="http://localhost:3000/order-tracking/${orderDetails.id}" style="background: #4caf50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Track Your Order</a>
        </div>
      </div>
      <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
        <p>&copy; 2024 VK Food Hub. All rights reserved.</p>
        <p>This is an automated email. Please do not reply to this message.</p>
      </div>
    </div>
  `;
  
  return await sendEmail({
    to: userEmail,
    subject: `Order Confirmed - ${orderDetails.id} 🍔`,
    html,
    text: `Your order ${orderDetails.id} has been confirmed. Track it at: http://localhost:3000/order-tracking/${orderDetails.id}`
  });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendOrderConfirmationEmail
};
