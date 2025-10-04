import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiService } from '../services/api';
import Loading from '../components/Loading';
import { toast } from 'react-toastify';

const ORDER_STATUSES = [
  { id: 'all', name: 'Tất cả', color: 'var(--muted)' },
  { id: 'pending', name: 'Chờ xác nhận', color: '#b45309' },
  { id: 'processing', name: 'Đang xử lý', color: '#1e3a8a' },
  { id: 'completed', name: 'Đã hoàn thành', color: '#065f46' },
  { id: 'failed', name: 'Thất bại', color: '#991b1b' }
];

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, selectedStatus]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await apiService.getOrders();
      setOrders(response.data);
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Không thể tải danh sách đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    if (selectedStatus === 'all') {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(orders.filter(order => order.status === selectedStatus));
    }
  };

  const getStatusColor = (status) => {
    const statusInfo = ORDER_STATUSES.find(s => s.id === status);
    return statusInfo ? statusInfo.color : 'var(--muted)';
  };

  const getStatusCounts = () => {
    const counts = orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {});
    
    return ORDER_STATUSES.map(status => ({
      ...status,
      count: status.id === 'all' ? orders.length : (counts[status.id] || 0)
    }));
  };

  const createSampleOrders = async () => {
    // Tạo đơn hàng mẫu để demo
    const sampleOrders = [
      {
        customer: { name: 'Khách hàng mẫu', phone: '0123456789', address: 'Hà Nội' },
        items: [
          { id: 'p1', qty: 1 }
        ],
        paymentMethod: 'momo',
        shippingAddress: 'Hà Nội'
      },
      {
        customer: { name: 'Khách hàng mẫu 2', phone: '0987654321', address: 'TP.HCM' },
        items: [
          { id: 'p2', qty: 1 }
        ],
        paymentMethod: 'vnpay',
        shippingAddress: 'TP.HCM'
      }
    ];

    try {
      for (const orderData of sampleOrders) {
        await apiService.createOrder(orderData);
      }
      toast.success('Đã tạo đơn hàng mẫu');
      loadOrders();
    } catch (error) {
      console.error('Error creating sample orders:', error);
      toast.error('Không thể tạo đơn hàng mẫu');
    }
  };

  if (loading) {
    return <Loading text="Đang tải danh sách đơn hàng..." />;
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2>Đơn hàng của tôi</h2>
        <Link to="/" className="btn ghost">← Về trang chủ</Link>
      </div>

      {/* Status filter pills */}
      <div className="flex gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
        {getStatusCounts().map(status => (
          <button
            key={status.id}
            onClick={() => setSelectedStatus(status.id)}
            className={`btn ${selectedStatus === status.id ? '' : 'ghost'}`}
            style={{
              backgroundColor: selectedStatus === status.id ? status.color : 'transparent',
              borderColor: status.color,
              color: selectedStatus === status.id ? '#fff' : status.color
            }}
          >
            {status.name} ({status.count})
          </button>
        ))}
      </div>

      {/* Orders list */}
      {filteredOrders.length === 0 ? (
        <div className="text-center" style={{ padding: '40px' }}>
          {orders.length === 0 ? (
            <>
              <h3 className="text-muted">Chưa có đơn hàng nào</h3>
              <p className="text-muted mb-3">
                Bạn chưa có đơn hàng nào. Hãy bắt đầu mua sắm!
              </p>
              <div className="flex gap-2 justify-center">
                <Link to="/" className="btn">Bắt đầu mua sắm</Link>
                <button onClick={createSampleOrders} className="btn ghost">
                  Tạo đơn mẫu
                </button>
              </div>
            </>
          ) : (
            <div className="text-muted">
              Không có đơn hàng nào với trạng thái "{ORDER_STATUSES.find(s => s.id === selectedStatus)?.name}"
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredOrders.map(order => (
            <div key={order.id} className="card">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <strong>{order.id}</strong>
                  <div className="text-muted" style={{ fontSize: '13px' }}>
                    {new Date(order.createdAt).toLocaleString('vi-VN')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span 
                    className="status"
                    style={{ 
                      backgroundColor: `${getStatusColor(order.status)}20`,
                      color: getStatusColor(order.status)
                    }}
                  >
                    {ORDER_STATUSES.find(s => s.id === order.status)?.name || order.status}
                  </span>
                </div>
              </div>

              <div className="mb-3">
                {order.items?.map(item => (
                  <div key={item.id} style={{ fontSize: '13px', marginBottom: '4px' }}>
                    {item.title} x {item.qty}
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center">
                <div className="text-muted">
                  Phương thức: {order.paymentMethod?.toUpperCase() || 'N/A'}
                </div>
                <div>
                  <strong>{order.total.toLocaleString()} VND</strong>
                </div>
              </div>

              {order.paymentInfo?.transactionId && (
                <div className="mt-2 text-muted" style={{ fontSize: '12px' }}>
                  Mã GD: {order.paymentInfo.transactionId}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default OrdersPage;