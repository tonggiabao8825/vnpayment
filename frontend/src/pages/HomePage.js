import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import { toast } from 'react-toastify';

function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  const bannerImages = [
    'https://picsum.photos/923/450?random=1',
    'https://picsum.photos/923/450?random=2',
    'https://picsum.photos/923/450?random=3',
    'https://picsum.photos/923/450?random=4'
  ];

  const brandImages = [
    'https://picsum.photos/120?random=11',
    'https://picsum.photos/120?random=12',
    'https://picsum.photos/120?random=13',
    'https://picsum.photos/120?random=14',
    'https://picsum.photos/120?random=15'
  ];

  useEffect(() => {
    loadProducts();
  }, []);

  // Auto-slide banner
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % bannerImages.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [bannerImages.length]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await apiService.getProducts({ limit: 6 });
      setProducts(response.data.products);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Không thể tải danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const nextSlide = () => {
    setCurrentSlide(prev => (prev + 1) % bannerImages.length);
  };

  const prevSlide = () => {
    setCurrentSlide(prev => (prev - 1 + bannerImages.length) % bannerImages.length);
  };

  return (
    <div>
      {/* Banner Slider */}
      <div className="card" style={{ 
        position: 'relative', 
        overflow: 'hidden', 
        height: '450px',
        background: '#e6f5ea' 
      }}>
        <div 
          className="flex"
          style={{ 
            transform: `translateX(-${currentSlide * 100}%)`,
            transition: 'transform 0.6s ease',
            height: '100%'
          }}
        >
          {bannerImages.map((img, index) => (
            <div 
              key={index}
              style={{ 
                minWidth: '100%',
                height: '100%'
              }}
            >
              <img 
                src={img} 
                alt={`Banner ${index + 1}`}
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  objectFit: 'cover' 
                }}
              />
            </div>
          ))}
        </div>
        
        {/* Navigation arrows */}
        <button 
          onClick={prevSlide}
          style={{
            position: 'absolute',
            top: '50%',
            left: '12px',
            transform: 'translateY(-50%)',
            background: 'rgba(0,0,0,0.35)',
            color: '#fff',
            border: 'none',
            padding: '10px',
            borderRadius: '50%',
            cursor: 'pointer'
          }}
        >
          ◀
        </button>
        <button 
          onClick={nextSlide}
          style={{
            position: 'absolute',
            top: '50%',
            right: '12px',
            transform: 'translateY(-50%)',
            background: 'rgba(0,0,0,0.35)',
            color: '#fff',
            border: 'none',
            padding: '10px',
            borderRadius: '50%',
            cursor: 'pointer'
          }}
        >
          ▶
        </button>

        {/* Slide indicators */}
        <div 
          style={{
            position: 'absolute',
            bottom: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '8px'
          }}
        >
          {bannerImages.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                border: 'none',
                background: index === currentSlide ? '#fff' : 'rgba(255,255,255,0.5)',
                cursor: 'pointer'
              }}
            />
          ))}
        </div>
      </div>

      {/* Brand logos */}
      <div className="flex gap-3 mt-3">
        {brandImages.map((img, index) => (
          <div 
            key={index}
            className="card"
            style={{ 
              flex: 1,
              padding: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <img 
              src={img} 
              alt={`Brand ${index + 1}`}
              style={{ 
                width: '72px', 
                height: '72px', 
                objectFit: 'cover', 
                borderRadius: '8px' 
              }}
            />
          </div>
        ))}
      </div>

      {/* Featured Products */}
      <h3 className="mt-4 mb-3">Sản phẩm nổi bật</h3>
      
      {loading ? (
        <Loading text="Đang tải sản phẩm..." />
      ) : (
        <div className="grid grid-3">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {products.length === 0 && !loading && (
        <div className="text-center text-muted" style={{ padding: '40px' }}>
          Không có sản phẩm nào để hiển thị
        </div>
      )}
    </div>
  );
}

export default HomePage;