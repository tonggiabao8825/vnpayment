import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';

function CartPage() {
  const navigate = useNavigate();
  const { 
    items, 
    total, 
    itemCount, 
    updateCartItem, 
    removeFromCart, 
    clearCart 
  } = useCart();

  const cartItems = Object.values(items);

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else {
      updateCartItem(productId, newQuantity);
    }
  };

  const handleContinueToCheckout = () => {
    navigate('/checkout');
  };

  if (itemCount === 0) {
    return (
      <div className="card text-center">
        <h2>Giỏ hàng trống</h2>
        <p className="text-muted">Bạn chưa có sản phẩm nào trong giỏ hàng.</p>
        <Link to="/" className="btn">Tiếp tục mua sắm</Link>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2>Giỏ hàng ({itemCount} sản phẩm)</h2>
        <button 
          onClick={clearCart}
          className="btn ghost"
        >
          Xóa tất cả
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {cartItems.map(item => (
          <div 
            key={item.id}
            className="card"
            style={{ 
              display: 'flex',
              gap: '12px',
              alignItems: 'center',
              padding: '16px'
            }}
          >
            <img 
              src={item.img} 
              alt={item.title}
              style={{ 
                width: '78px', 
                height: '78px', 
                objectFit: 'cover', 
                borderRadius: '8px' 
              }}
            />
            
            <div style={{ flex: 1 }}>
              <div className="font-bold">{item.title}</div>
              <div className="text-muted" style={{ fontSize: '13px' }}>
                {item.desc}
              </div>
              <div className="mt-2" style={{ fontSize: '16px', fontWeight: '600' }}>
                {item.price.toLocaleString()} VND
              </div>
            </div>
            
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'flex-end', 
              gap: '8px' 
            }}>
              <div style={{ fontSize: '16px', fontWeight: '700' }}>
                {(item.price * item.qty).toLocaleString()} VND
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleQuantityChange(item.id, item.qty - 1)}
                  className="btn ghost"
                  style={{ width: '32px', height: '32px', padding: '0' }}
                >
                  -
                </button>
                <div style={{ 
                  padding: '4px 12px',
                  border: '1px solid var(--border)',
                  borderRadius: '4px',
                  minWidth: '40px',
                  textAlign: 'center'
                }}>
                  {item.qty}
                </div>
                <button 
                  onClick={() => handleQuantityChange(item.id, item.qty + 1)}
                  className="btn ghost"
                  style={{ width: '32px', height: '32px', padding: '0' }}
                >
                  +
                </button>
              </div>
              
              <button 
                onClick={() => removeFromCart(item.id)}
                className="btn ghost"
                style={{ 
                  color: 'var(--error)',
                  fontSize: '12px',
                  padding: '4px 8px'
                }}
              >
                Xóa
              </button>
            </div>
          </div>
        ))}
      </div>

      <div 
        className="flex items-center justify-between mt-4"
        style={{ 
          borderTop: '1px solid var(--border)',
          paddingTop: '16px'
        }}
      >
        <div>
          <Link to="/" className="btn ghost">
            ← Tiếp tục mua sắm
          </Link>
        </div>
        
        <div className="flex items-center gap-4">
          <div style={{ fontSize: '18px' }}>
            <strong>Tổng: {total.toLocaleString()} VND</strong>
          </div>
          <button 
            onClick={handleContinueToCheckout}
            className="btn"
          >
            Thanh toán
          </button>
        </div>
      </div>
    </div>
  );
}

export default CartPage;