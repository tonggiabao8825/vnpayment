import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';

function ProductCard({ product }) {
  const { addToCart, isInCart, getItemQuantity } = useCart();

  const handleAddToCart = () => {
    addToCart(product, 1);
  };

  return (
    <div className="product">
      <img src={product.img} alt={product.title} />
      <div className="title">{product.title}</div>
      <div className="desc text-muted">{product.desc}</div>
      <div className="price">{product.price.toLocaleString()} VND</div>
      <div className="controls">
        <Link to={`/product/${product.id}`} className="btn">
          Xem
        </Link>
        <button 
          className="btn ghost" 
          onClick={handleAddToCart}
          disabled={isInCart(product.id)}
        >
          {isInCart(product.id) 
            ? `Trong giỏ (${getItemQuantity(product.id)})`
            : 'Thêm vào giỏ'
          }
        </button>
      </div>
    </div>
  );
}

export default ProductCard;