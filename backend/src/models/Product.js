// Sample product data (trong thực tế sẽ lấy từ database)
const PRODUCTS = [
  {
    id: 'p1',
    title: 'Bộ quần áo sơ sinh 3 món',
    desc: 'Chất liệu cotton mềm mịn, phù hợp mùa nóng.',
    price: 229000,
    img: 'https://picsum.photos/seed/p1/600/600',
    stock: 50,
    category: 'clothing'
  },
  {
    id: 'p2',
    title: 'Máy hâm sữa đa năng',
    desc: 'Hâm, rã đông nhanh, dễ sử dụng.',
    price: 560000,
    img: 'https://picsum.photos/seed/p2/600/600',
    stock: 25,
    category: 'feeding'
  },
  {
    id: 'p3',
    title: 'Xe đẩy em bé gấp gọn',
    desc: 'Khung nhôm, nhẹ, có mái che.',
    price: 1790000,
    img: 'https://picsum.photos/seed/p3/600/600',
    stock: 10,
    category: 'transport'
  },
  {
    id: 'p4',
    title: 'Tã dán sơ sinh (60pcs)',
    desc: 'Mềm mại, siêu thấm.',
    price: 199000,
    img: 'https://picsum.photos/seed/p4/600/600',
    stock: 100,
    category: 'diaper'
  },
  {
    id: 'p5',
    title: 'Bình sữa cổ hẹp 250ml',
    desc: 'Chống sặc, dễ lau rửa.',
    price: 129000,
    img: 'https://picsum.photos/seed/p5/600/600',
    stock: 30,
    category: 'feeding'
  },
  {
    id: 'p6',
    title: 'Gối chống lật cho bé',
    desc: 'Thiết kế ôm đầu, an toàn.',
    price: 149000,
    img: 'https://picsum.photos/seed/p6/600/600',
    stock: 40,
    category: 'safety'
  }
];

// In-memory storage (trong thực tế sẽ dùng database)
let products = [...PRODUCTS];

module.exports = {
  // Get all products with pagination and filtering
  getAllProducts: (page = 1, limit = 10, category = null, search = null) => {
    let filtered = [...products];
    
    // Filter by category
    if (category) {
      filtered = filtered.filter(p => p.category === category);
    }
    
    // Search in title and description
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(searchLower) ||
        p.desc.toLowerCase().includes(searchLower)
      );
    }
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedProducts = filtered.slice(startIndex, endIndex);
    
    return {
      products: paginatedProducts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(filtered.length / limit),
        totalItems: filtered.length,
        itemsPerPage: limit
      }
    };
  },

  // Get product by ID
  getProductById: (id) => {
    return products.find(p => p.id === id);
  },

  // Update product stock
  updateStock: (id, quantity) => {
    const product = products.find(p => p.id === id);
    if (product && product.stock >= quantity) {
      product.stock -= quantity;
      return true;
    }
    return false;
  },

  // Check if products are in stock
  checkStock: (items) => {
    for (const item of items) {
      const product = products.find(p => p.id === item.id);
      if (!product || product.stock < item.qty) {
        return {
          available: false,
          message: `Sản phẩm "${product?.title || item.id}" không đủ hàng`,
          productId: item.id
        };
      }
    }
    return { available: true };
  }
};