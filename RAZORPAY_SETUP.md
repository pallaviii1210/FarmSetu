# Razorpay Payment Integration Setup Guide

## Overview
This guide explains how to set up Razorpay payment integration for the FarmSetu project.

## Prerequisites
1. A Razorpay account (sign up at https://razorpay.com/)
2. Access to Razorpay Dashboard (https://dashboard.razorpay.com/)

## Setup Steps

### 1. Get Razorpay API Keys

1. Log in to your Razorpay Dashboard
2. Go to **Settings** > **API Keys**
3. Generate **Test Keys** for development (or **Live Keys** for production)
4. Copy your **Key ID** (starts with `rzp_test_` for test mode) and **Key Secret**

### 2. Configure Backend Environment Variables

1. Navigate to the `Backend` directory
2. Create a `.env` file if it doesn't exist (or update the existing one)
3. Add the following environment variables:

```env
# Razorpay Configuration (Test Mode)
RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

**Important**: 
- Replace `YOUR_KEY_ID` with your actual Razorpay Key ID
- Replace `your_razorpay_key_secret` with your actual Razorpay Key Secret
- For production, use live keys (they start with `rzp_live_`)

### 3. Test the Integration

1. Start your backend server
2. Start your frontend application
3. Navigate to the checkout page
4. Select "Pay Online (Razorpay)" as the payment method
5. Click "Pay Now"
6. You should see the Razorpay checkout modal

### 4. Test Payment

Razorpay provides test card numbers for testing:
- **Success**: `4111 1111 1111 1111`
- **Failure**: `4111 1111 1111 1234`
- Use any future expiry date (e.g., 12/25)
- Use any CVV (e.g., 123)
- Use any name

## Features Implemented

### Backend Routes
1. **GET /api/payment/get-key** - Returns Razorpay Key ID for frontend
2. **POST /api/payment/create-order** - Creates a Razorpay order
3. **POST /api/payment/verify-payment** - Verifies payment signature and updates order status

### Frontend Features
1. Payment method selection (COD or Razorpay)
2. Razorpay checkout modal integration
3. Payment verification and order confirmation
4. Error handling for failed payments

### Order Status Updates
- Orders with Razorpay payment show `payment_status: "Paid"` after successful payment
- Orders with COD show `payment_status: "Pending"` until delivery

## Troubleshooting

### Payment Modal Not Opening
- Check browser console for errors
- Verify Razorpay script is loaded in `index.html`
- Ensure Razorpay Key ID is correctly configured in backend `.env`

### Payment Verification Failing
- Verify `RAZORPAY_KEY_SECRET` is correctly set in backend `.env`
- Check backend logs for signature verification errors
- Ensure payment details are being sent correctly from frontend

### Orders Not Updating After Payment
- Check backend logs for errors
- Verify order IDs are being passed correctly in payment verification
- Ensure database connection is working

## Security Notes

1. **Never commit `.env` file** - It contains sensitive keys
2. **Use test keys for development** - Test keys start with `rzp_test_`
3. **Use live keys only in production** - Live keys start with `rzp_live_`
4. **Keep Key Secret secure** - Never expose it in frontend code
5. **Always verify payment signatures** - Payment verification is done on the backend

## Production Deployment

When deploying to production:

1. Generate **Live Keys** from Razorpay Dashboard
2. Update `.env` file with live keys
3. Update Razorpay account settings for production
4. Test payment flow thoroughly before going live
5. Set up webhooks for payment status updates (optional)

## Support

For Razorpay-related issues:
- Razorpay Documentation: https://razorpay.com/docs/
- Razorpay Support: https://razorpay.com/support/

For FarmSetu-specific issues:
- Check backend logs
- Check frontend console for errors
- Verify environment variables are set correctly

