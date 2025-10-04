import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { apiService } from '../services/api';
import Loading from '../components/Loading';
import { toast } from 'react-toastify';

function CheckoutPage() {
  const navigate = useNavigate();
  const { getCartItems, total, clearCart } = useCart();
  
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    paymentMethod: 'momo'
  });

  const cartItems = getCartItems();

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
      return;
    }
    loadPaymentMethods();
  }, [cartItems.length, navigate]);

  const loadPaymentMethods = async () => {
    try {
      setLoading(true);
      const response = await apiService.getPaymentMethods();
      setPaymentMethods(response.data);
      
      // Set first enabled method as default
      const enabledMethod = response.data.find(method => method.enabled);
      if (enabledMethod) {
        setFormData(prev => ({ ...prev, paymentMethod: enabledMethod.id }));
      }
    } catch (error) {
      console.error('Error loading payment methods:', error);
      toast.error('Không thể tải phương thức thanh toán');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim()) {
      toast.error('Vui lòng nhập đầy đủ thông tin giao hàng');
      return;
    }

    try {
      setSubmitting(true);
      
      // Create order
      const orderData = {
        customer: {
          name: formData.name,
          phone: formData.phone,
          address: formData.address
        },
        items: cartItems.map(item => ({
          id: item.id,
          qty: item.qty
        })),
        paymentMethod: formData.paymentMethod,
        shippingAddress: formData.address
      };

      const orderResponse = await apiService.createOrder(orderData);
      const order = orderResponse.data;

      // Create payment
      const paymentResponse = await apiService.createPayment(
        order.id, 
        formData.paymentMethod
      );

      if (paymentResponse.success) {
        // Clear cart after successful order creation
        clearCart();
        
        // Redirect to payment URL
        window.location.href = paymentResponse.data.payUrl;
      } else {
        toast.error('Không thể tạo link thanh toán');
      }
      
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error(error.message || 'Không thể tạo đơn hàng');
    } finally {
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="card text-center">
        <h2>Giỏ hàng trống</h2>
        <p className="text-muted">Không có sản phẩm nào để thanh toán.</p>
        <Link to="/" className="btn">Tiếp tục mua sắm</Link>
      </div>
    );
  }

  if (loading) {
    return <Loading text="Đang tải thông tin thanh toán..." />;
  }

  return (
    <div className="card">
      <Link to="/cart" className="btn ghost mb-3">← Trở về giỏ hàng</Link>
      
      <h2>Chi tiết thanh toán</h2>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 380px', 
        gap: '16px', 
        marginTop: '16px' 
      }}>
        <div>
          <form onSubmit={handleSubmit}>
            <h3>Địa chỉ giao hàng</h3>
            <div className="form-group">
              <label className="form-label">Họ và tên *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Nhập họ và tên"
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Số điện thoại *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Nhập số điện thoại"
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Địa chỉ *</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Số, đường, phường, quận, thành phố"
                required
              />
            </div>

            <h3 className="mt-4">Phương thức thanh toán</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {paymentMethods.map(method => (
                <label 
                  key={method.id}
                  className={`payment-method ${formData.paymentMethod === method.id ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    checked={formData.paymentMethod === method.id}
                    onChange={handleInputChange}
                    disabled={!method.enabled}
                  />
                  <span style={{ fontSize: '18px' }}>{method.icon}</span>
                  <div>
                    <strong>{method.name}</strong>
                    <div className="text-muted" style={{ fontSize: '12px' }}>
                      {method.description}
                    </div>
                    {!method.enabled && (
                      <div style={{ fontSize: '12px', color: 'var(--error)' }}>
                        Tạm thời không khả dụng
                      </div>
                    )}
                  </div>
                </label>
              ))}
            </div>

            <div className="mt-4">
              <button 
                type="submit" 
                className="btn"
                disabled={submitting || !paymentMethods.some(m => m.enabled)}
              >
                {submitting ? (
                  <>
                    <div className="loading" style={{ width: '16px', height: '16px' }}></div>
                    Đang xử lý...
                  </>
                ) : (
                  'Đặt hàng'
                )}
              </button>
            </div>
          </form>
        </div>

        <div>
          <h3>Chi tiết đơn hàng</h3>
          <div className="card">
            {cartItems.map(item => (
              <div 
                key={item.id}
                className="flex justify-between mb-2"
                style={{ fontSize: '14px' }}
              >
                <div>
                  {item.title} x {item.qty}
                </div>
                <div>
                  {(item.price * item.qty).toLocaleString()} VND
                </div>
              </div>
            ))}
            
            <div 
              className="flex justify-between mt-3"
              style={{ 
                borderTop: '1px solid var(--border)',
                paddingTop: '10px',
                fontSize: '16px',
                fontWeight: '700'
              }}
            >
              <div>Tổng:</div>
              <div>{total.toLocaleString()} VND</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;