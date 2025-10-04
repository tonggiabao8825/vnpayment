# Payment Demo - Mộc Miên An Shop

Demo ứng dụng thương mại điện tử với tích hợp thanh toán ví điện tử

## Cấu trúc dự án

```
payment-demo/
├── frontend/          # React application
├── backend/           # Node.js API server
├── shared/           # Shared types and utilities
└── README.md
```

## Tính năng

### Frontend (React)
- Trang chủ với banner slider và danh sách sản phẩm
- Chi tiết sản phẩm
- Giỏ hàng và checkout
- Trang thanh toán với VNPay
- Theo dõi trạng thái đơn hàng

### Backend (Node.js)
- API quản lý sản phẩm
- API giỏ hàng và đơn hàng
- Tích hợp thanh toán với VNPay
- Webhook xử lý callback từ VNPay gateway

## Cài đặt

### Frontend
```bash
cd frontend
npm install
npm start
```

### Backend
```bash
cd backend
npm install
npm run dev
```

## Environment Variables

Xem file `.env.example` trong mỗi thư mục để biết các biến môi trường cần thiết.