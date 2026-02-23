const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Payment processing service
const processPayment = async (orderId, amount, paymentMethodId) => {
  try {
    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Convert to cents
      currency: 'inr',
      payment_method: paymentMethodId,
      confirmation_method: 'manual',
      confirm: true,
      metadata: {
        orderId: orderId
      }
    });

    return {
      success: true,
      paymentIntent,
      message: 'Payment processed successfully'
    };
  } catch (error) {
    console.error('Payment processing error:', error);
    return {
      success: false,
      error: error.message,
      message: 'Payment failed'
    };
  }
};

// Confirm payment
const confirmPayment = async (paymentIntentId) => {
  try {
    const paymentIntent = await stripe.paymentIntents.confirm(paymentIntentId);
    
    return {
      success: true,
      paymentIntent,
      message: 'Payment confirmed successfully'
    };
  } catch (error) {
    console.error('Payment confirmation error:', error);
    return {
      success: false,
      error: error.message,
      message: 'Payment confirmation failed'
    };
  }
};

// Refund payment
const refundPayment = async (paymentIntentId, amount) => {
  try {
    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: amount * 100, // Convert to cents
      reason: 'requested_by_customer'
    });

    return {
      success: true,
      refund,
      message: 'Refund processed successfully'
    };
  } catch (error) {
    console.error('Refund processing error:', error);
    return {
      success: false,
      error: error.message,
      message: 'Refund failed'
    };
  }
};

// Create payment method
const createPaymentMethod = async (cardDetails) => {
  try {
    const paymentMethod = await stripe.paymentMethods.create({
      type: 'card',
      card: {
        number: cardDetails.number,
        exp_month: cardDetails.exp_month,
        exp_year: cardDetails.exp_year,
        cvc: cardDetails.cvc
      }
    });

    return {
      success: true,
      paymentMethod,
      message: 'Payment method created successfully'
    };
  } catch (error) {
    console.error('Payment method creation error:', error);
    return {
      success: false,
      error: error.message,
      message: 'Payment method creation failed'
    };
  }
};

// Get payment method details
const getPaymentMethod = async (paymentMethodId) => {
  try {
    const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);
    
    return {
      success: true,
      paymentMethod,
      message: 'Payment method retrieved successfully'
    };
  } catch (error) {
    console.error('Payment method retrieval error:', error);
    return {
      success: false,
      error: error.message,
      message: 'Payment method retrieval failed'
    };
  }
};

// Handle webhook events
const handleWebhook = async (event) => {
  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        // Handle successful payment
        console.log('Payment succeeded:', event.data.object);
        break;
      case 'payment_intent.payment_failed':
        // Handle failed payment
        console.log('Payment failed:', event.data.object);
        break;
      case 'payment_intent.canceled':
        // Handle canceled payment
        console.log('Payment canceled:', event.data.object);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return {
      success: true,
      event,
      message: 'Webhook processed successfully'
    };
  } catch (error) {
    console.error('Webhook processing error:', error);
    return {
      success: false,
      error: error.message,
      message: 'Webhook processing failed'
    };
  }
};

module.exports = {
  processPayment,
  confirmPayment,
  refundPayment,
  createPaymentMethod,
  getPaymentMethod,
  handleWebhook
};
