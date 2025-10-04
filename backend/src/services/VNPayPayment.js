const crypto = require('crypto');
const qs = require('qs');

class VNPayPayment {
  constructor() {
    this.tmnCode = process.env.VNPAY_TMN_CODE;
    this.secretKey = process.env.VNPAY_HASH_SECRET;
    this.vnpUrl = process.env.VNPAY_URL;
    
    // Validate required environment variables
    if (!this.tmnCode || !this.secretKey || !this.vnpUrl) {
      throw new Error('Missing required VNPay environment variables. Check VNPAY_TMN_CODE, VNPAY_HASH_SECRET, and VNPAY_URL');
    }
  }

  createPayment(orderInfo) {
    const {
      orderId,
      amount,
      orderInfo: description,
      redirectUrl,
      ipnUrl,
      ipAddress = '127.0.0.1'
    } = orderInfo;

    // Validate input parameters
    if (!orderId || !amount || !description || !redirectUrl) {
      throw new Error('Missing required payment parameters');
    }

    // Ensure orderId is string and clean
    const cleanOrderId = String(orderId).replace(/[^a-zA-Z0-9]/g, '');
    
    // Format datetime according to VNPay requirements (YYYYMMDDHHmmss)
    const date = new Date();
    const createDate = this.formatDate(date);

    // Build parameters exactly like VNPay demo
    let vnp_Params = {};
    vnp_Params['vnp_Version'] = '2.1.0';
    vnp_Params['vnp_Command'] = 'pay';
    vnp_Params['vnp_TmnCode'] = this.tmnCode;
    vnp_Params['vnp_Locale'] = 'vn';
    vnp_Params['vnp_CurrCode'] = 'VND';
    vnp_Params['vnp_TxnRef'] = cleanOrderId;
    vnp_Params['vnp_OrderInfo'] = description;
    vnp_Params['vnp_OrderType'] = 'other';
    vnp_Params['vnp_Amount'] = amount * 100; // VNPay requires amount in VND cents
    vnp_Params['vnp_ReturnUrl'] = redirectUrl;
    vnp_Params['vnp_IpAddr'] = ipAddress;
    vnp_Params['vnp_CreateDate'] = createDate;

    // Add IPN URL if provided
    if (ipnUrl) {
      vnp_Params['vnp_IpnUrl'] = ipnUrl;
    }

    // Sort parameters exactly like VNPay demo
    vnp_Params = this.sortObject(vnp_Params);

    // Create signature exactly like VNPay demo
    const signData = qs.stringify(vnp_Params, { encode: false });
    const hmac = crypto.createHmac("sha512", this.secretKey);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");
    vnp_Params['vnp_SecureHash'] = signed;
    
    // Build final URL
    const vnpUrl = this.vnpUrl + '?' + qs.stringify(vnp_Params, { encode: false });

    // Debug logging
    console.log('=== VNPay Payment Debug ===');
    console.log('TMN Code:', this.tmnCode);
    console.log('Secret Key (first 10 chars):', this.secretKey ? this.secretKey.substring(0, 10) + '...' : 'MISSING');
    console.log('VNP URL:', this.vnpUrl);
    console.log('Order ID (original):', orderId);
    console.log('Order ID (clean):', cleanOrderId);
    console.log('Amount (original):', amount);
    console.log('Amount (VND cents):', amount * 100);
    console.log('Create Date:', createDate);
    console.log('IP Address:', ipAddress);
    console.log('Description:', description);
    console.log('Return URL:', redirectUrl);
    console.log('IPN URL:', ipnUrl);
    console.log('Sign Data:', signData);
    console.log('Signature:', signed);
    console.log('Final URL length:', vnpUrl.length);
    console.log('========================');

    return {
      success: true,
      payUrl: vnpUrl,
      data: vnp_Params
    };
  }

  verifyCallback(params) {
    const vnpSecureHash = params.vnp_SecureHash;
    delete params.vnp_SecureHash;
    delete params.vnp_SecureHashType;

    const sortedParams = this.sortObject(params);
    const signData = qs.stringify(sortedParams, { encode: false });
    
    const hmac = crypto.createHmac('sha512', this.secretKey);
    const signature = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    return {
      isValid: signature === vnpSecureHash,
      isSuccess: params.vnp_ResponseCode === '00',
      transactionId: params.vnp_TransactionNo,
      orderId: params.vnp_TxnRef,
      amount: parseInt(params.vnp_Amount) / 100
    };
  }

  sortObject(obj) {
    const sorted = {};
    const keys = Object.keys(obj).sort();
    keys.forEach(key => {
      sorted[key] = obj[key];
    });
    return sorted;
  }

  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}${month}${day}${hours}${minutes}${seconds}`;
  }
}

module.exports = VNPayPayment;