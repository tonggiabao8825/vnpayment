import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';

function Header() {
  const { itemCount } = useCart();

  return (
    <header className="header">
      <div className="container">
        <div className="topbar">
          <Link to="/" className="logo">
            <div className="mark">MM</div>
            <div>
              <div style={{ fontSize: '16px' }}>Mộc miên an</div>
              <div style={{ fontSize: '12px', opacity: 0.9 }}>Shop mẹ & bé</div>
            </div>
          </Link>

          <div className="search">
            <input 
              placeholder="Tìm kiếm sản phẩm, ví dụ: sữa công thức, bỉm..." 
            />
          </div>

          <div className="top-actions">
            <Link to="/cart" className="action">
              Giỏ hàng <span className="count">{itemCount}</span>
            </Link>
            <Link to="/orders" className="action">
              Xin chào, <strong>Khách</strong>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;