const express = require("express");
const Router = express.Router();
const razorpay = require("razorpay");
const crypto = require("crypto");
const Order = require("../../models/Order.js");
const Buyer = require("../../models/Buyer.js");
const fetchUser = require("../../middleware/fetchUserr.js");
require("dotenv").config();

// Initialize Razorpay instance
const instance = new razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ROUTE 1: Get Razorpay Key: GET "/api/payment/get-key"
Router.get("/get-key", (req, res) => {
  try {
    res.status(200).json({
      success: true,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to get Razorpay key" });
  }
});

// ROUTE 2: Create Razorpay Order: POST "/api/payment/create-order"
Router.post("/create-order", fetchUser, async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Invalid amount" });
    }

    // Convert amount to paise (Razorpay uses smallest currency unit)
    const amountInPaise = Math.round(amount * 100);

    const options = {
      amount: amountInPaise,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await instance.orders.create(options);

    res.status(200).json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (error) {
    console.error("Error creating Razorpay order:", error);
    res.status(500).json({ error: "Failed to create order" });
  }
});

// ROUTE 2: Verify Payment: POST "/api/payment/verify-payment"
Router.post("/verify-payment", fetchUser, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderIds } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing payment details" });
    }

    // Create signature
    const generated_signature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    // Verify signature
    if (generated_signature === razorpay_signature) {
      // Payment successful - update order payment status
      if (orderIds && Array.isArray(orderIds)) {
        for (const orderId of orderIds) {
          await Order.findByIdAndUpdate(orderId, {
            payment_status: "Paid",
            payment_method: "Razorpay",
          });
        }
      }

      // Empty the cart after successful payment
      await Buyer.findByIdAndUpdate(req.user.id, { cart: [] });

      res.status(200).json({
        success: true,
        message: "Payment verified successfully",
      });
    } else {
      // Payment failed
      if (orderIds && Array.isArray(orderIds)) {
        for (const orderId of orderIds) {
          await Order.findByIdAndUpdate(orderId, {
            payment_status: "Failed",
          });
        }
      }

      res.status(400).json({
        success: false,
        error: "Payment verification failed",
      });
    }
  } catch (error) {
    console.error("Error verifying payment:", error);
    res.status(500).json({ error: "Failed to verify payment" });
  }
});

module.exports = Router;

