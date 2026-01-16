import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { productAPI } from '../services/api';
import { useToast } from '../components/Toast';
import './RealTimeStockVisibility.css';

function RealTimeStockVisibility() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStorageType, setFilterStorageType] = useState('all');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const response = await productAPI.getAll(warehouseId);
      setProducts(response.data || []);
    } catch (error) {
      console.error('Error loading products:', error);
      showToast('Error loading products: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStorageTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'ambient':
        return '#6B46C1';
      case 'frozen':
        return '#0EA5E9';
      case 'refrigerated':
        return '#10B981';
      default:
        return '#6B7280';
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = 
      product.skuId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.manufacturerName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStorage = 
      filterStorageType === 'all' || 
      product.storageType?.toLowerCase() === filterStorageType.toLowerCase();
    
    return matchesSearch && matchesStorage;
  });

  return (
    <div className="real-time-stock">
      <div className="page-header">
        <h1>Real Time Stock Visibility</h1>
        <button onClick={loadProducts} className="btn-refresh" disabled={loading}>
          {loading ? '⏳' : '🔄'}
        </button>
      </div>

      <div className="filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by SKU, Product Name, or Manufacturer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-box">
          <label htmlFor="storage-filter">Storage Type:</label>
          <select
            id="storage-filter"
            value={filterStorageType}
            onChange={(e) => setFilterStorageType(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Types</option>
            <option value="ambient">Ambient</option>
            <option value="frozen">Frozen</option>
            <option value="refrigerated">Refrigerated</option>
          </select>
        </div>
      </div>

      {loading && products.length === 0 ? (
        <div className="loading">Loading product data...</div>
      ) : filteredProducts.length === 0 ? (
        <div className="empty-state">
          <p>No products found matching your criteria.</p>
        </div>
      ) : (
        <div className="stock-table-container">
          <div className="table-info-note">
            <span className="info-icon">ℹ️</span>
            <span className="info-text">Quantities shown in <span className="red-quantity-example">red</span> indicate low stock (quantity below threshold)</span>
          </div>
          <table className="stock-table">
            <thead>
              <tr>
                <th>SKU ID</th>
                <th>Product Name</th>
                <th>Manufacturer</th>
                <th>Category</th>
                <th>Storage Type</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Threshold</th>
                <th>Dosage Form</th>
                <th>Strength</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const isLowStock = (product.quantity || 0) < (product.thresholdQuantity || 0);
                const storageColor = getStorageTypeColor(product.storageType);
                
                return (
                  <tr key={product.skuId}>
                    <td className="sku-cell">{product.skuId}</td>
                    <td>
                      <button
                        className="product-name-link"
                        onClick={() => navigate(`/product-details/${product.skuId}`)}
                      >
                        {product.productName}
                      </button>
                    </td>
                    <td>{product.manufacturerName}</td>
                    <td>{product.category}</td>
                    <td>
                      <span 
                        className="storage-badge"
                        style={{ backgroundColor: storageColor }}
                      >
                        {product.storageType}
                      </span>
                    </td>
                    <td className={isLowStock ? 'low-stock' : 'normal-stock'}>
                      {product.quantity || 0}
                    </td>
                    <td>${product.price ? parseFloat(product.price).toFixed(2) : '0.00'}</td>
                    <td>{product.thresholdQuantity || 0}</td>
                    <td>{product.dosageForm}</td>
                    <td>{product.strength || 'N/A'}</td>
                    <td>
                      {isLowStock ? (
                        <span className="status-badge low">Low Stock</span>
                      ) : (
                        <span className="status-badge ok">In Stock</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}

export default RealTimeStockVisibility;
