# 💳 Payment System Documentation

## 📋 Tổng quan

Hệ thống thanh toán này được thiết kế để xử lý thanh toán trực tuyến thông qua **MoMo eWallet**, cung cấp trải nghiệm thanh toán mượt mà và an toàn cho người dùng Việt Nam.

## 🏗️ Kiến trúc hệ thống

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │───▶│   Backend API   │───▶│   MoMo API      │
│   (React)       │    │   (Node.js)     │    │   (Gateway)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   Database      │
                       │   (In-memory)   │
                       └─────────────────┘
```

## 🔧 Cài đặt và Cấu hình

### 1. Clone Repository
```bash
git clone <repository-url>
cd payment-demo
```

### 2. Cài đặt Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Cấu hình Environment Variables

Tạo file `.env` trong thư mục `backend/`:

```env
# Backend Environment Variables
PORT=5000
NODE_ENV=development

# MoMo Sandbox credentials
MOMO_PARTNER_CODE=MOMO
MOMO_ACCESS_KEY=F8BBA842ECF85
MOMO_SECRET_KEY=K951B6PE1waDMi640xX08PD3vg6EkVlz
MOMO_ENDPOINT=https://test-payment.momo.vn/v2/gateway/api/create

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000
```

### 4. Khởi chạy Ứng dụng
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm start
```

## 🎯 Tính năng chính

### ✅ Đã triển khai
- **Thanh toán MoMo**: Tích hợp đầy đủ với MoMo eWallet
- **Quản lý đơn hàng**: Tạo, theo dõi, cập nhật trạng thái đơn hàng
- **Webhook xử lý**: Xử lý callback từ MoMo (IPN & Return URL)
- **Retry Logic**: Tự động thử lại khi API timeout
- **Logging chi tiết**: Debug và monitor giao dịch
- **Validation**: Kiểm tra dữ liệu đầu vào và chữ ký
- **Error Handling**: Xử lý lỗi thân thiện người dùng

### 🔄 Luồng thanh toán

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant M as MoMo API
    
    U->>F: Chọn sản phẩm và checkout
    F->>B: POST /api/orders (tạo đơn hàng)
    B-->>F: Order ID
    
    F->>B: POST /api/payment/create
    B->>M: Request payment URL
    M-->>B: Payment URL + Order details
    B-->>F: Payment URL
    
    F->>U: Redirect to MoMo
    U->>M: Thanh toán trên MoMo
    M->>B: Webhook callback (IPN)
    M->>U: Redirect về website
    
    B->>B: Verify signature & update order
    B-->>F: Payment result
    F-->>U: Hiển thị kết quả
```

## 📡 API Endpoints

### 1. Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2025-10-05T16:38:38.568Z",
  "environment": "development"
}
```

### 2. Danh sách phương thức thanh toán
```http
GET /api/payment/methods
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "momo",
      "name": "MoMo",
      "description": "Thanh toán qua ví điện tử MoMo",
      "icon": "💰",
      "enabled": true
    }
  ]
}
```

### 3. Tạo đơn hàng
```http
POST /api/orders
Content-Type: application/json

{
  "customer": {
    "name": "Nguyễn Văn A",
    "email": "user@example.com",
    "phone": "0123456789",
    "address": "123 Đường ABC, Quận 1, TP.HCM"
  },
  "items": [
    {
      "id": "p1",
      "qty": 2
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "ORD_1759682379972_50543f2f",
    "customer": { ... },
    "items": [ ... ],
    "total": 458000,
    "status": "pending"
  }
}
```

### 4. Tạo URL thanh toán
```http
POST /api/payment/create
Content-Type: application/json

{
  "orderId": "ORD_1759682379972_50543f2f",
  "paymentMethod": "momo",
  "orderInfo": "Thanh toán đơn hàng #123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "payUrl": "https://test-payment.momo.vn/v2/gateway/pay?t=...",
    "paymentMethod": "momo",
    "orderId": "ORD_1759682379972_50543f2f",
    "amount": 458000
  }
}
```

### 5. Kiểm tra trạng thái thanh toán
```http
GET /api/payment/status/:orderId
```

### 6. Test kết nối MoMo
```http
GET /api/payment/test-connection
```

### 7. Test thanh toán MoMo
```http
POST /api/payment/test-momo
Content-Type: application/json

{
  "amount": 50000,
  "orderId": "TEST_123",
  "orderInfo": "Test payment"
}
```

### 8. Cấu hình hệ thống
```http
GET /api/payment/config
```

## 🔐 Bảo mật

### 1. Signature Verification
- Tất cả request đến MoMo được ký bằng HMAC-SHA256
- Callback từ MoMo được verify signature để đảm bảo tính toàn vẹn
- Secret key được bảo vệ trong environment variables

### 2. Input Validation
- Validate tất cả dữ liệu đầu vào
- Kiểm tra định dạng số tiền, Order ID
- Sanitize user input

### 3. Error Handling
- Không expose sensitive information trong error messages
- Log chi tiết cho debugging nhưng response user-friendly
- Rate limiting để chống spam

## 🛠️ MoMo Integration Details

### 1. API Configuration
```javascript
// Environment variables required
MOMO_PARTNER_CODE=MOMO
MOMO_ACCESS_KEY=F8BBA842ECF85  
MOMO_SECRET_KEY=K951B6PE1waDMi640xX08PD3vg6EkVlz
MOMO_ENDPOINT=https://test-payment.momo.vn/v2/gateway/api/create
```

### 2. Request Format
```javascript
const requestBody = {
  partnerCode: "MOMO",
  partnerName: "Test",
  storeId: "MOMO", 
  requestId: "MOMO1759682387965",
  amount: 458000,
  orderId: "ORD_123",
  orderInfo: "Payment description",
  redirectUrl: "http://localhost:5001/api/webhooks/momo",
  ipnUrl: "http://localhost:5001/api/webhooks/momo",
  lang: "vi",
  extraData: "",
  requestType: "payWithATM",
  signature: "generated_hmac_signature"
}
```

### 3. Signature Generation
```javascript
const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${ipnUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}&requestId=${requestId}&requestType=${requestType}`;

const signature = crypto.createHmac('sha256', secretKey)
  .update(rawSignature)
  .digest('hex');
```

### 4. Response Handling
```javascript
// Success response
{
  "partnerCode": "MOMO",
  "orderId": "ORD_123", 
  "requestId": "MOMO1759682387965",
  "amount": 458000,
  "responseTime": 1759682404199,
  "message": "Thành công.",
  "resultCode": 0,
  "payUrl": "https://test-payment.momo.vn/v2/gateway/pay?t=..."
}
```

## 🔄 Webhook Processing

### 1. IPN (Instant Payment Notification)
```http
POST /api/webhooks/momo
```

Xử lý thông báo tức thì từ MoMo khi trạng thái thanh toán thay đổi.

### 2. Return URL
```http
GET /api/webhooks/momo
```

Xử lý khi người dùng được redirect về website sau khi thanh toán.

### 3. Signature Verification Flow
```javascript
// Extract signature from MoMo callback
const receivedSignature = params.signature;

// Recreate signature from callback data
const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&message=${message}&orderId=${orderId}&orderInfo=${orderInfo}&orderType=${orderType}&partnerCode=${partnerCode}&payType=${payType}&requestId=${requestId}&responseTime=${responseTime}&resultCode=${resultCode}&transId=${transId}`;

const expectedSignature = crypto.createHmac('sha256', secretKey)
  .update(rawSignature) 
  .digest('hex');

const isValid = receivedSignature === expectedSignature;
```

## 📊 Error Codes & Messages

### MoMo Result Codes
| Code | Ý nghĩa |
|------|---------|
| 0 | Giao dịch thành công |
| 9000 | Giao dịch được khởi tạo, chờ người dùng xác nhận |
| 8000 | Giao dịch đang được xử lý |
| 7000 | Giao dịch bị từ chối bởi người dùng |
| 6000 | Giao dịch bị từ chối do quá thời gian |
| 5000 | Giao dịch bị từ chối bởi hệ thống |
| 4000 | Giao dịch bị lỗi do số dư không đủ |
| 20 | Yêu cầu sai format |
| 21 | Amount không hợp lệ |
| 40 | RequestId bị trùng |

### Application Error Handling
```javascript
// Network errors
ECONNABORTED: "MoMo API timeout - Vui lòng thử lại sau"
ECONNREFUSED: "Không thể kết nối đến MoMo API"  
ENOTFOUND: "Không tìm thấy MoMo API server"

// Business logic errors  
"Missing required payment parameters"
"Invalid amount: must be a positive integer"
"Order not found"
"Unsupported payment method"
```

## 🔧 Retry Logic & Timeout

### 1. Configuration
```javascript
const retryConfig = {
  maxRetries: 2,        // Số lần thử lại tối đa
  timeout: 15000,       // Timeout cho mỗi request (15s)
  waitTime: [1000, 2000] // Thời gian chờ giữa các lần retry
}
```

### 2. Implementation
```javascript
async sendRequestWithRetry(requestBody, maxRetries = 2) {
  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      const response = await axios.post(endpoint, requestBody, {
        timeout: 15000,
        headers: { 'Content-Type': 'application/json' }
      });
      return response;
    } catch (error) {
      if (attempt < maxRetries + 1) {
        await new Promise(resolve => 
          setTimeout(resolve, attempt * 1000)
        );
      }
    }
  }
  throw lastError;
}
```

## 📈 Monitoring & Logging

### 1. Payment Flow Logging
```javascript
// Request logging
console.log('=== MoMo Payment Creation ===');
console.log('Partner Code:', partnerCode);
console.log('Order ID:', orderId);
console.log('Amount:', amount);
console.log('Raw Signature:', rawSignature);

// Response logging  
console.log('=== MoMo API Response ===');
console.log('Status:', response.status);
console.log('Result Code:', responseData.resultCode);
```

### 2. Error Tracking
```javascript
// Network errors
console.error('⏰ Request timeout');
console.error('🔌 Connection refused'); 
console.error('🌐 DNS lookup failed');

// Business errors
console.error('❌ Invalid signature');
console.error('💰 Payment failed');
```

## 🧪 Testing

### 1. Unit Tests
```bash
cd backend
npm test
```

### 2. API Testing với curl
```bash
# Test health
curl http://localhost:5001/health

# Test payment methods
curl http://localhost:5001/api/payment/methods

# Test connection
curl http://localhost:5001/api/payment/test-connection

# Create test order
curl -X POST http://localhost:5001/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customer":{"name":"Test"},"items":[{"id":"p1","qty":1}]}'

# Create payment
curl -X POST http://localhost:5001/api/payment/create \
  -H "Content-Type: application/json" \  
  -d '{"orderId":"ORD_123","paymentMethod":"momo"}'
```

### 3. Frontend Testing
- Tạo đơn hàng từ giao diện
- Thực hiện thanh toán MoMo
- Kiểm tra kết quả thanh toán
- Test các trường hợp lỗi

## 🚀 Production Deployment

### 1. Environment Setup
```env
NODE_ENV=production
PORT=5000

# Production MoMo credentials
MOMO_PARTNER_CODE=your_production_partner_code
MOMO_ACCESS_KEY=your_production_access_key
MOMO_SECRET_KEY=your_production_secret_key
MOMO_ENDPOINT=https://payment.momo.vn/v2/gateway/api/create

FRONTEND_URL=https://yourdomain.com
```

### 2. Security Considerations
- Sử dụng HTTPS cho tất cả endpoints
- Implement rate limiting
- Add request logging và monitoring
- Backup và recovery plan
- Regular security audits

### 3. Performance Optimization
- Connection pooling cho axios
- Caching cho product data
- Database indexing cho orders
- Load balancing
- CDN cho static assets

## 📞 Support & Troubleshooting

### 1. Common Issues

**"Bad format request (Code: 20)"**
- Kiểm tra required fields trong request body
- Verify signature generation
- Check parameter names và types

**"Request timeout"**  
- Network connectivity issues
- MoMo API server busy
- Retry logic sẽ tự động xử lý

**"Invalid signature"**
- Secret key không đúng
- Parameter order trong signature
- Encoding issues

### 2. Debug Tools
```bash
# Check logs
tail -f logs/payment.log

# Monitor network
netstat -an | grep :5001

# Test connectivity  
curl -v http://localhost:5001/health
```

### 3. Contact Information
- **Technical Support**: developer@company.com
- **MoMo Support**: https://developers.momo.vn/
- **Documentation**: https://developers.momo.vn/v3/

---

## 📝 Changelog

### v1.0.0 (2025-10-05)
- ✅ Initial release với MoMo integration
- ✅ Complete payment flow
- ✅ Webhook handling
- ✅ Error handling & retry logic
- ✅ Comprehensive logging
- ✅ API documentation

---

**🎉 Hệ thống thanh toán đã sẵn sàng để triển khai và sử dụng!**