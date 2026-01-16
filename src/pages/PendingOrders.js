import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userOrderAPI } from '../services/api';
import { useToast } from '../components/Toast';
import './PendingOrders.css';

function PendingOrders() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processingOrder, setProcessingOrder] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    loadPendingOrders();
  }, []);

  const loadPendingOrders = async () => {
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const response = await userOrderAPI.getPending(warehouseId);
      // Sort by status - orders with isExecuted = false first (pending), then executed
      const sorted = (response.data || []).sort((a, b) => {
        if (a.isExecuted === b.isExecuted) return 0;
        return a.isExecuted ? 1 : -1;
      });
      setPendingOrders(sorted);
    } catch (error) {
      console.error('Error loading pending orders:', error);
      showToast('Error loading pending orders: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePickPack = async (orderId) => {
    setProcessingOrder(orderId);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      await userOrderAPI.performPickPack(orderId, warehouseId);
      showToast('Pick & Pack completed successfully! Order is ready for carrier assignment. Using FEFO (First Expiry First Out) logic.', 'success');
      loadPendingOrders();
      // Redirect to carrier assignment page
      navigate('/carrier-assignment');
    } catch (error) {
      showToast('Error performing pick & pack: ' + (error.response?.data?.message || error.message), 'error');
      setProcessingOrder(null);
    }
  };

  const filteredOrders = pendingOrders.filter(order => {
    const searchLower = searchTerm.toLowerCase();
    return (
      order.orderId?.toLowerCase().includes(searchLower) ||
      order.skuId?.toLowerCase().includes(searchLower) ||
      order.locationPinCode?.toLowerCase().includes(searchLower) ||
      order.quantity?.toString().includes(searchLower)
    );
  });

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

  return (
    <div className="pending-orders-page">
      <div className="page-header">
        <h1>Pending Orders</h1>
        <button onClick={loadPendingOrders} className="btn-refresh" disabled={loading}>
          {loading ? '⏳' : '🔄'}
        </button>
      </div>

      {pendingOrders.length > 0 && (
        <div className="search-container">
          <input
            type="text"
            placeholder="Search by Order ID, SKU, Pin Code, Quantity..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="search-input"
          />
        </div>
      )}

      {loading && pendingOrders.length === 0 ? (
        <div className="loading">Loading pending orders...</div>
      ) : filteredOrders.length === 0 ? (
        <div className="empty-state">
          <p>{searchTerm ? 'No orders match your search criteria.' : 'No pending orders.'}</p>
          {!searchTerm && <p>Orders will appear here when customers place orders.</p>}
        </div>
      ) : (
        <>
          <div className="orders-grid">
            {paginatedOrders.map((order) => (
            <div key={order.orderId} className="order-card">
              <div className="order-header">
                <h3>Order ID: {order.orderId}</h3>
                <span className={`order-status ${order.isExecuted ? 'completed' : 'pending'}`}>
                  {order.isExecuted ? 'Completed' : 'Pending'}
                </span>
              </div>
              <div className="order-details">
                <div className="detail-row">
                  <span className="detail-label">SKU:</span>
                  <span className="detail-value">{order.skuId}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Quantity:</span>
                  <span className="detail-value highlight">{order.quantity}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Pin Code:</span>
                  <span className="detail-value">{order.locationPinCode}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Order Time:</span>
                  <span className="detail-value">
                    {new Date(order.orderTime).toLocaleString()}
                  </span>
                </div>
                {order.latitude && order.longitude && (
                  <div className="detail-row">
                    <span className="detail-label">Location:</span>
                    <span className="detail-value">
                      {order.latitude.toFixed(4)}, {order.longitude.toFixed(4)}
                    </span>
                  </div>
                )}
              </div>
              {!order.isExecuted && (
                <button
                  onClick={() => handlePickPack(order.orderId)}
                  className="btn-pick-pack"
                  disabled={processingOrder === order.orderId}
                >
                  {processingOrder === order.orderId ? 'Processing...' : 'Pick & Pack'}
                </button>
              )}
            </div>
          ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="pagination-btn"
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="pagination-btn"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {pendingOrders.length > 0 && (
        <div className="summary-card">
          <h3>Summary</h3>
          <div className="summary-stats">
            <div className="summary-item">
              <span>Total Pending Orders:</span>
              <span className="summary-value">{filteredOrders.length}</span>
            </div>
            <div className="summary-item">
              <span>Total Quantity:</span>
              <span className="summary-value">
                {filteredOrders.reduce((sum, order) => sum + (order.quantity || 0), 0)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PendingOrders;
