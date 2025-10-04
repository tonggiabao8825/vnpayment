const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const VNPayPayment = require('../services/VNPayPayment');

// Initialize payment services
const vnPayPayment = new VNPayPayment();

// POST /api/payment/create - Create payment URL
router.post('/create', async (req, res) => {
  try {
    const { orderId, paymentMethod } = req.body;
    
    if (!orderId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        error: 'Order ID and payment method are required'
      });
    }
    
    // Get order details
    const order = Order.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }
    
    // Get client IP address properly
    const ipAddr = req.headers['x-forwarded-for'] ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
        '127.0.0.1';
    
    // Prepare payment info
    const paymentInfo = {
      orderId: order.id,
      amount: order.total,
      orderInfo: `Thanh toán đơn hàng ${order.id}`,
      redirectUrl: `${req.protocol}://${req.get('host')}/api/webhooks/vnpay`,
      ipnUrl: `${req.protocol}://${req.get('host')}/api/webhooks/vnpay_ipn`,
      ipAddress: ipAddr
    };
    
    let result;
    
    switch (paymentMethod.toLowerCase()) {
      case 'vnpay':
        result = vnPayPayment.createPayment(paymentInfo);
        break;
      default:
        return res.status(400).json({
          success: false,
          error: 'Unsupported payment method'
        });
    }
    
    if (result.success) {
      // Update order with payment info
      Order.updateOrderStatus(orderId, 'processing', {
        method: paymentMethod,
        createdAt: new Date().toISOString()
      });
    }
    
    res.json({
      success: result.success,
      data: {
        payUrl: result.payUrl,
        paymentMethod,
        orderId,
        amount: order.total
      }
    });
    
  } catch (error) {
    console.error('Payment creation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/payment/methods - Get available payment methods
router.get('/methods', (req, res) => {
  try {
    const methods = [
      {
        id: 'vnpay',
        name: 'VNPay',
        description: 'Thanh toán qua cổng VNPay',
        icon: '🏦',
        enabled: !!(process.env.VNPAY_TMN_CODE && process.env.VNPAY_HASH_SECRET)
      }
    ];
    
    res.json({
      success: true,
      data: methods
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/payment/status/:orderId - Check payment status
router.get('/status/:orderId', (req, res) => {
  try {
    const order = Order.getOrderById(req.params.orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }
    
    res.json({
      success: true,
      data: {
        orderId: order.id,
        status: order.status,
        paymentInfo: order.paymentInfo,
        total: order.total
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/payment/test - Test VNPay payment creation (for Postman)
router.post('/test', async (req, res) => {
  try {
    const { amount = 100000, orderId, orderInfo = 'Test payment' } = req.body;
    
    // Generate random order ID if not provided
    const testOrderId = orderId || 'TEST' + Date.now();
    
    // Get client IP address properly
    const ipAddr = req.headers['x-forwarded-for'] ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
        '127.0.0.1';
    
    // Prepare payment info
    const paymentInfo = {
      orderId: testOrderId,
      amount: amount,
      orderInfo: orderInfo,
      redirectUrl: `${req.protocol}://${req.get('host')}/api/webhooks/vnpay`,
      ipnUrl: `${req.protocol}://${req.get('host')}/api/webhooks/vnpay_ipn`,
      ipAddress: ipAddr
    };

    console.log('=== TEST API CALL ===');
    console.log('Payment Info:', paymentInfo);
    console.log('====================');

    const result = vnPayPayment.createPayment(paymentInfo);

    res.json({
      success: result.success,
      data: {
        payUrl: result.payUrl,
        paymentMethod: 'vnpay',
        orderId: testOrderId,
        amount: amount,
        orderInfo: orderInfo,
        debugInfo: {
          ipAddress: ipAddr,
          redirectUrl: paymentInfo.redirectUrl,
          ipnUrl: paymentInfo.ipnUrl
        }
      }
    });

  } catch (error) {
    console.error('Test payment creation error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      stack: error.stack
    });
  }
});

// GET /api/payment/config - Get VNPay configuration (for debugging)
router.get('/config', (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        vnpay: {
          tmnCode: process.env.VNPAY_TMN_CODE ? process.env.VNPAY_TMN_CODE.substring(0, 4) + '***' : 'MISSING',
          hashSecret: process.env.VNPAY_HASH_SECRET ? '***' + process.env.VNPAY_HASH_SECRET.substring(-4) : 'MISSING',
          url: process.env.VNPAY_URL || 'MISSING',
          frontendUrl: process.env.FRONTEND_URL || 'MISSING'
        },
        server: {
          host: req.get('host'),
          protocol: req.protocol,
          ip: req.ip,
          userAgent: req.get('user-agent')
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;