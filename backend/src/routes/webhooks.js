const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const VNPayPayment = require('../services/VNPayPayment');
const crypto = require('crypto');
const qs = require('qs');

// Initialize payment services
const vnPayPayment = new VNPayPayment();

// Function to sort object keys (same as VNPay demo)
function sortObject(obj) {
  const sorted = {};
  const keys = Object.keys(obj).sort();
  keys.forEach(key => {
    sorted[key] = obj[key];
  });
  return sorted;
}

// GET /api/webhooks/vnpay_ipn - VNPay IPN (Instant Payment Notification)
router.get('/vnpay_ipn', function (req, res, next) {
  try {
    var vnp_Params = req.query;
    var secureHash = vnp_Params['vnp_SecureHash'];

    delete vnp_Params['vnp_SecureHash'];
    delete vnp_Params['vnp_SecureHashType'];

    vnp_Params = sortObject(vnp_Params);
    var secretKey = process.env.VNPAY_HASH_SECRET;
    var signData = qs.stringify(vnp_Params, { encode: false });
    var hmac = crypto.createHmac("sha512", secretKey);
    var signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");

    console.log('VNPay IPN received:', vnp_Params);
    console.log('Signature verification:', secureHash === signed);

    if (secureHash === signed) {
      var orderId = vnp_Params['vnp_TxnRef'];
      var rspCode = vnp_Params['vnp_ResponseCode'];
      
      // Get order details
      const order = Order.getOrderById(orderId);
      if (!order) {
        console.error('Order not found:', orderId);
        return res.status(200).json({RspCode: '01', Message: 'Order not found'});
      }

      if (rspCode === '00') {
        // Payment successful
        Order.updateOrderStatus(orderId, 'completed', {
          ...order.paymentInfo,
          transactionId: vnp_Params['vnp_TransactionNo'],
          completedAt: new Date().toISOString(),
          verified: true
        });
        
        // Update product stock
        order.items.forEach(item => {
          Product.updateStock(item.id, item.qty);
        });
        
        console.log('Payment completed for order:', orderId);
      } else {
        // Payment failed
        Order.updateOrderStatus(orderId, 'failed', {
          ...order.paymentInfo,
          failedAt: new Date().toISOString(),
          verified: true
        });
        
        console.log('Payment failed for order:', orderId);
      }

      res.status(200).json({RspCode: '00', Message: 'success'});
    } else {
      console.error('Invalid signature for order IPN');
      res.status(200).json({RspCode: '97', Message: 'Fail checksum'});
    }
  } catch (error) {
    console.error('VNPay IPN error:', error);
    res.status(200).json({RspCode: '99', Message: 'Internal server error'});
  }
});

// GET /api/webhooks/vnpay - VNPay payment return URL
router.get('/vnpay', async (req, res) => {
  try {
    console.log('VNPay return received:', req.query);
    
    var vnp_Params = req.query;
    var secureHash = vnp_Params['vnp_SecureHash'];

    delete vnp_Params['vnp_SecureHash'];
    delete vnp_Params['vnp_SecureHashType'];

    vnp_Params = sortObject(vnp_Params);
    var secretKey = process.env.VNPAY_HASH_SECRET;
    var signData = qs.stringify(vnp_Params, { encode: false });
    var hmac = crypto.createHmac("sha512", secretKey);
    var signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");

    console.log('Return URL signature verification:', secureHash === signed);

    if (secureHash === signed) {
      const orderId = vnp_Params['vnp_TxnRef'];
      const responseCode = vnp_Params['vnp_ResponseCode'];
      
      if (responseCode === '00') {
        console.log('Payment successful for order:', orderId);
        res.redirect(`${process.env.FRONTEND_URL}/payment/result?status=success&orderId=${orderId}`);
      } else {
        console.log('Payment failed for order:', orderId);
        res.redirect(`${process.env.FRONTEND_URL}/payment/result?status=failed&orderId=${orderId}`);
      }
    } else {
      console.error('Invalid VNPay signature');
      res.redirect(`${process.env.FRONTEND_URL}/payment/result?status=error&message=Invalid signature`);
    }
    
  } catch (error) {
    console.error('VNPay return error:', error);
    res.redirect(`${process.env.FRONTEND_URL}/payment/result?status=error&message=Internal server error`);
  }
});

module.exports = router;