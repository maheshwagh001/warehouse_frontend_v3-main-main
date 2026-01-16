import React, { useEffect, useState } from 'react';
import { productAPI } from '../services/api';
import { Link } from 'react-router-dom';
import { useToast } from '../components/Toast';
import './LowStockAlerts.css';

function LowStockAlerts() {
  const { showToast } = useToast();
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadLowStockProducts();
  }, []);

  const loadLowStockProducts = async () => {
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const response = await productAPI.getLowStock(warehouseId);
      setLowStockProducts(response.data || []);
    } catch (error) {
      console.error('Error loading low stock products:', error);
      showToast('Error loading low stock alerts: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStockLevel = (product) => {
    if (product.quantity === 0) return { level: 'out-of-stock', label: 'Out of Stock', color: '#DC2626' };
    const percentage = (product.quantity / product.thresholdQuantity) * 100;
    if (percentage < 50) return { level: 'critical', label: 'Critical', color: '#DC2626' };
    return { level: 'below-threshold', label: 'Below Threshold', color: '#F59E0B' };
  };

  if (loading) {
    return <div className="loading">Loading low stock alerts...</div>;
  }

  return (
    <div className="low-stock-alerts">
      <div className="page-header">
        <h1>Low Stock Alerts</h1>
        <button onClick={loadLowStockProducts} className="btn-refresh" disabled={loading}>
          {loading ? '⏳' : '🔄'}
        </button>
      </div>

      {lowStockProducts.length === 0 ? (
        <div className="empty-state">
          <div className="success-icon">✅</div>
          <h2>All Products Stocked</h2>
          <p>No products are currently below their threshold quantity.</p>
        </div>
      ) : (
        <>
          <div className="alert-summary">
            <div className="summary-card critical">
              <h3>Out of Stock</h3>
              <p className="count">
                {lowStockProducts.filter(p => getStockLevel(p).level === 'out-of-stock').length}
              </p>
            </div>
            <div className="summary-card critical">
              <h3>Critical</h3>
              <p className="count">
                {lowStockProducts.filter(p => getStockLevel(p).level === 'critical').length}
              </p>
            </div>
            <div className="summary-card warning">
              <h3>Below Threshold</h3>
              <p className="count">
                {lowStockProducts.filter(p => getStockLevel(p).level === 'below-threshold').length}
              </p>
            </div>
          </div>

          <div className="alerts-list">
            {lowStockProducts.map((product) => {
              const stockLevel = getStockLevel(product);
              const percentage = product.thresholdQuantity > 0 
                ? Math.round((product.quantity / product.thresholdQuantity) * 100) 
                : 0;
              
              return (
                <div key={product.skuId} className={`alert-card compact ${stockLevel.level === 'out-of-stock' ? 'out-of-stock' : stockLevel.level}`}>
                  <div className="alert-header">
                    <div className="alert-title">
                      <span className="product-name">{product.productName}</span>
                      <span className="sku">SKU: {product.skuId}</span>
                    </div>
                    <span className="stock-badge" style={{ backgroundColor: `${stockLevel.color}20`, color: stockLevel.color }}>
                      {stockLevel.label}
                    </span>
                  </div>

                  <div className="alert-body">
                    <div className="stock-info-compact">
                      <span className="quantity">{product.quantity}</span>
                      <span className="separator">/</span>
                      <span className="threshold">{product.thresholdQuantity}</span>
                      <span className="percentage">({percentage}%)</span>
                    </div>
                  </div>

                  <div className="alert-actions">
                    <Link to="/manufacturer-orders" className="btn-order">
                      Order
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default LowStockAlerts;
