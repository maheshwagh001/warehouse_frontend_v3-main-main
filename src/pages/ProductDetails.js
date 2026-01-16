import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productAPI, batchAPI } from '../services/api';
import { useToast } from '../components/Toast';
import './ProductDetails.css';

function ProductDetails() {
  const { skuId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [product, setProduct] = useState(null);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProductDetails();
  }, [skuId]);

  const loadProductDetails = async () => {
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const [productRes, batchesRes] = await Promise.all([
        productAPI.getById(skuId, warehouseId).catch(() => ({ data: null })),
        batchAPI.getAll(warehouseId, skuId).catch(() => ({ data: [] })),
      ]);
      setProduct(productRes.data);
      setBatches(batchesRes.data || []);
    } catch (error) {
      console.error('Error loading product details:', error);
      showToast('Error loading product details', 'error');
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

  if (loading) {
    return <div className="loading">Loading product details...</div>;
  }

  if (!product) {
    return (
      <div className="product-details">
        <div className="error-state">
          <p>Product not found</p>
          <button onClick={() => navigate('/products')} className="btn-primary">
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  const isLowStock = (product.quantity || 0) < (product.thresholdQuantity || 0);

  return (
    <div className="product-details">
      <div className="page-header">
        <button onClick={() => navigate('/products')} className="btn-back">
          ← Back to Products
        </button>
      </div>

      <div className="product-details-container">
        <div className="product-main-info">
          <div className="product-header">
            <h2>{product.productName}</h2>
            <span 
              className="storage-badge"
              style={{ backgroundColor: getStorageTypeColor(product.storageType) }}
            >
              {product.storageType}
            </span>
          </div>
          
          <div className="product-info-grid">
            <div className="info-item">
              <label>SKU ID</label>
              <span className="sku-value">{product.skuId}</span>
            </div>
            
            <div className="info-item">
              <label>Manufacturer</label>
              <span>{product.manufacturerName}</span>
            </div>
            
            <div className="info-item">
              <label>Category</label>
              <span>{product.category}</span>
            </div>
            
            <div className="info-item">
              <label>Storage</label>
              <span>{product.storageType}</span>
            </div>
            
            <div className="info-item">
              <label>Price</label>
              <span className="price-value">${product.price ? parseFloat(product.price).toFixed(2) : '0.00'}</span>
            </div>
            
            <div className="info-item">
              <label>Quantity</label>
              <span className={isLowStock ? 'low-stock-value' : 'quantity-value'}>
                {product.quantity || 0}
              </span>
              {isLowStock && (
                <span className="quantity-helper-text">Quantity is below threshold (shown in red)</span>
              )}
            </div>
            
            <div className="info-item">
              <label>Threshold</label>
              <span>{product.thresholdQuantity || 0}</span>
            </div>
            
            <div className="info-item">
              <label>Prescription</label>
              <span>{product.requiredPrescription ? 'Yes' : 'No'}</span>
            </div>
          </div>

          {product.description && (
            <div className="info-item full-width">
              <label>Description</label>
              <p>{product.description}</p>
            </div>
          )}
        </div>

        <div className="product-batches">
          <h3>Product Batches</h3>
          {batches.length === 0 ? (
            <div className="empty-state">No batches available for this product.</div>
          ) : (
            <table className="batches-table">
              <thead>
                <tr>
                  <th>Batch ID</th>
                  <th>Quantity</th>
                  <th>Expiry Date</th>
                  <th>Zone ID</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((batch) => (
                  <tr key={batch.batchId}>
                    <td>{batch.batchId}</td>
                    <td>{batch.quantity}</td>
                    <td>{new Date(batch.expiry).toLocaleDateString()}</td>
                    <td>{batch.zoneId || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      </div>
  );
}

export default ProductDetails;
