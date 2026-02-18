// src/services/payment/razorpay.js

/**
 * Load Razorpay script dynamically
 */
export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    // Check if already loaded
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

/**
 * Open Razorpay Checkout
 * Per PDF spec: key, amount in paise, currency INR, theme #4A90E2
 */
export const openRazorpayCheckout = ({
  amount, // in rupees - we convert to paise inside
  jobId,
  transactionId,
  customerPhone,
  customerName,
  onSuccess,
  onFailure,
}) => {
  return new Promise(async (resolve, reject) => {
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      reject(
        new Error(
          'Razorpay SDK failed to load. Check your internet connection.'
        )
      );
      return;
    }

    const options = {
      key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
      amount: Math.round(amount * 100), // Convert rupees to paise
      currency: 'INR',
      name: 'GigMatcher',
      description: `Payment for Job #${jobId.substring(0, 8)}`,
      image: '/logo192.png',
      order_id: transactionId, // Use transaction ID as reference
      handler: function (response) {
        // Payment successful
        onSuccess({
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_order_id: response.razorpay_order_id || transactionId,
          razorpay_signature: response.razorpay_signature,
        });
        resolve(response);
      },
      prefill: {
        name: customerName || '',
        contact: customerPhone || '',
      },
      notes: {
        job_id: jobId,
        transaction_id: transactionId,
        platform: 'GigMatcher',
      },
      theme: {
        color: '#4A90E2', // Per PDF spec
      },
      modal: {
        ondismiss: function () {
          onFailure && onFailure(new Error('Payment cancelled by user'));
          resolve(null);
        },
      },
      // Payment methods - UPI first per PDF spec
      config: {
        display: {
          preferences: {
            show_default_blocks: true,
          },
          blocks: {
            utib: {
              name: 'Pay using UPI',
              instruments: [{ method: 'upi' }],
            },
          },
          sequence: ['block.utib'],
        },
      },
    };

    try {
      const rzp = new window.Razorpay(options);

      rzp.on('payment.failed', function (response) {
        onFailure && onFailure(new Error(response.error.description));
        resolve(null);
      });

      rzp.open();
    } catch (err) {
      reject(err);
    }
  });
};

/**
 * Format amount for display
 */
export const formatAmount = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount);
};
