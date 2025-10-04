import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import { useCart } from '../contexts/CartContext';
import Loading from '../components/Loading';
import { toast } from 'react-toastify';

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart, getItemQuantity } = useCart();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const response = await apiService.getProduct(id);
      setProduct(response.data);
    } catch (error) {
      console.error('Error loading product:', error);
      toast.error('Không thể tải thông tin sản phẩm');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = (delta) => {
    setQuantity(prev => Math.max(1, prev + delta));
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate('/cart');
  };

  if (loading) {
    return <Loading text="Đang tải thông tin sản phẩm..." />;
  }

  if (!product) {
    return (
      <div className="card text-center">
        <h2>Không tìm thấy sản phẩm</h2>
        <p className="text-muted">Sản phẩm bạn đang tìm không tồn tại.</p>
        <Link to="/" className="btn">Về trang chủ</Link>
      </div>
    );
  }

  return (
    <div className="card">
      <Link to="/" className="btn ghost mb-3">← Trở về</Link>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '420px 1fr', 
        gap: '20px',
        marginTop: '14px'
      }}>
        <div>
          <img 
            src={product.img} 
            alt={product.title}
            style={{ 
              width: '100%', 
              height: '420px', 
              objectFit: 'cover', 
              borderRadius: '8px' 
            }}
          />
        </div>
        
        <div>
          <h2>{product.title}</h2>
          <p className="text-muted">{product.desc}</p>
          
          <div className="mt-3">
            <strong className="price" style={{ fontSize: '24px' }}>
              {product.price.toLocaleString()} VND
            </strong>
          </div>

          {product.stock !== undefined && (
            <div className="mt-2 text-muted">
              Còn lại: {product.stock} sản phẩm
            </div>
          )}
          
          <div className="mt-3">
            <label className="form-label">Số lượng:</label>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleQuantityChange(-1)}
                className="btn ghost"
                style={{ width: '34px', height: '34px', padding: '0' }}
              >
                -
              </button>
              <div style={{ 
                padding: '8px 16px', 
                border: '1px solid var(--border)',
                borderRadius: '8px',
                minWidth: '60px',
                textAlign: 'center'
              }}>
                {quantity}
              </div>
              <button 
                onClick={() => handleQuantityChange(1)}
                className="btn ghost"
                style={{ width: '34px', height: '34px', padding: '0' }}
                disabled={product.stock && quantity >= product.stock}
              >
                +
              </button>
            </div>
          </div>
          
          <div className="mt-4 flex gap-3">
            <button 
              className="btn" 
              onClick={handleBuyNow}
              disabled={product.stock === 0}
            >
              Mua ngay
            </button>
            <button 
              className="btn ghost" 
              onClick={handleAddToCart}
              disabled={isInCart(product.id) || product.stock === 0}
            >
              {isInCart(product.id) 
                ? `Trong giỏ (${getItemQuantity(product.id)})`
                : product.stock === 0 
                  ? 'Hết hàng'
                  : 'Thêm vào giỏ hàng'
              }
            </button>
          </div>

          {product.stock === 0 && (
            <div className="mt-3" style={{ 
              padding: '12px',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#991b1b',
              borderRadius: '8px',
              fontSize: '14px'
            }}>
              ⚠️ Sản phẩm này hiện đã hết hàng
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;