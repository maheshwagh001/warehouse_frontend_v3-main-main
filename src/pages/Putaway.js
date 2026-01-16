import React, { useEffect, useState } from 'react';
import { receivingAPI } from '../services/api';
import { useToast } from '../components/Toast';
import './Putaway.css';

function Putaway() {
  const { showToast } = useToast();
  const [receivedOrders, setReceivedOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [capacityInputs, setCapacityInputs] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPages, setCurrentPages] = useState({ ambient: 1, frozen: 1, refrigerated: 1 });
  const itemsPerPage = 3;

  useEffect(() => {
    loadReceivedOrders();
  }, []);

  const loadReceivedOrders = async () => {
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const response = await receivingAPI.getAll(warehouseId);
      setReceivedOrders(response.data || []);
    } catch (error) {
      console.error('Error loading received orders:', error);
      showToast('Error loading received orders: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePutaway = async (receiptId) => {
    const capacity = capacityInputs[receiptId];
    if (!capacity || capacity <= 0) {
      showToast('Please enter a valid capacity for this order', 'error');
      return;
    }

    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      await receivingAPI.performPutaway(receiptId, warehouseId, capacity);
      showToast(`Putaway completed successfully! Capacity: ${capacity}. Product batches created and assigned to zones.`, 'success');
      const newCapacityInputs = { ...capacityInputs };
      delete newCapacityInputs[receiptId];
      setCapacityInputs(newCapacityInputs);
      loadReceivedOrders();
    } catch (error) {
      showToast('Error performing putaway: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = receivedOrders.filter(order => {
    const searchLower = searchTerm.toLowerCase();
    return (
      order.poNumber?.toLowerCase().includes(searchLower) ||
      order.skuId?.toLowerCase().includes(searchLower) ||
      order.manufacturerName?.toLowerCase().includes(searchLower) ||
      order.storageType?.toLowerCase().includes(searchLower)
    );
  });

  const groupedByStorageType = {
    ambient: filteredOrders.filter(o => o.storageType?.toLowerCase() === 'ambient'),
    frozen: filteredOrders.filter(o => o.storageType?.toLowerCase() === 'frozen'),
    refrigerated: filteredOrders.filter(o => o.storageType?.toLowerCase() === 'refrigerated'),
  };

  return (
    <div className="putaway-page">
      <div className="page-header">
        <h1>Product Receiving Dashboard</h1>
        <button onClick={loadReceivedOrders} className="btn-refresh" disabled={loading}>
          {loading ? '⏳' : '🔄'}
        </button>
      </div>

      {receivedOrders.length > 0 && (
        <div className="search-container">
          <input
            type="text"
            placeholder="Search by PO Number, SKU, Manufacturer, Storage Type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      )}

      {loading && receivedOrders.length === 0 ? (
        <div className="loading">Loading received orders...</div>
      ) : receivedOrders.length === 0 ? (
        <div className="empty-state">
          <p>No orders received from manufacturers yet.</p>
          <p>Orders will appear here after they are placed and delivery time has elapsed.</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="empty-state">
          <p>No orders match your search criteria.</p>
        </div>
      ) : (
        <>
          <div className="summary-cards">
            <div className="summary-card">
              <h3>Total Received</h3>
              <p className="summary-value">{filteredOrders.length}</p>
            </div>
            <div className="summary-card">
              <h3>Ambient</h3>
              <p className="summary-value">{groupedByStorageType.ambient.length}</p>
            </div>
            <div className="summary-card">
              <h3>Frozen</h3>
              <p className="summary-value">{groupedByStorageType.frozen.length}</p>
            </div>
            <div className="summary-card">
              <h3>Refrigerated</h3>
              <p className="summary-value">{groupedByStorageType.refrigerated.length}</p>
            </div>
          </div>

          <div className="received-orders-grid">
            {Object.entries(groupedByStorageType).map(([storageType, orders]) => {
              if (orders.length === 0) return null;
              
              const currentPage = currentPages[storageType] || 1;
              const totalPagesForType = Math.ceil(orders.length / itemsPerPage);
              const startIndex = (currentPage - 1) * itemsPerPage;
              const endIndex = startIndex + itemsPerPage;
              const paginatedOrders = orders.slice(startIndex, endIndex);
              
              return (
                <div key={storageType} className="storage-section">
                  <h2 className={`section-title ${storageType}`}>
                    {storageType.charAt(0).toUpperCase() + storageType.slice(1)} Storage
                  </h2>
                  <div className="orders-list">
                    {paginatedOrders.map((order) => (
                      <div key={order.receiptId} className="order-card">
                        <div className="order-header">
                          <div>
                            <h3>PO: {order.poNumber}</h3>
                            <p className="order-sku">SKU: {order.skuId}</p>
                          </div>
                          <span className={`storage-badge ${order.storageType}`}>
                            {order.storageType}
                          </span>
                        </div>
                        <div className="order-details">
                          <div className="detail-item">
                            <span>Manufacturer:</span>
                            <span>{order.manufacturerName}</span>
                          </div>
                          <div className="detail-item">
                            <span>Quantity:</span>
                            <span>{order.quantity}</span>
                          </div>
                          <div className="detail-item">
                            <span>Expiry:</span>
                            <span>{new Date(order.expiry).toLocaleDateString()}</span>
                          </div>
                          <div className="detail-item">
                            <span>Received:</span>
                            <span>{new Date(order.receivedTime).toLocaleString()}</span>
                          </div>
                          <div className="detail-item">
                            <label>Capacity:</label>
                            <input
                              type="number"
                              min="1"
                              value={capacityInputs[order.receiptId] || ''}
                              onChange={(e) => setCapacityInputs({
                                ...capacityInputs,
                                [order.receiptId]: parseInt(e.target.value) || ''
                              })}
                              placeholder="Enter capacity"
                              className="capacity-input"
                            />
                          </div>
                        </div>
                        <button
                          onClick={() => handlePutaway(order.receiptId)}
                          className="btn-putaway"
                          disabled={loading || !capacityInputs[order.receiptId] || capacityInputs[order.receiptId] <= 0}
                        >
                          Perform Putaway
                        </button>
                      </div>
                    ))}
                  </div>
                  {totalPagesForType > 1 && (
                    <div className="pagination">
                      <button
                        onClick={() => setCurrentPages(prev => ({ ...prev, [storageType]: Math.max(1, (prev[storageType] || 1) - 1) }))}
                        disabled={(currentPages[storageType] || 1) === 1}
                        className="pagination-btn"
                      >
                        Previous
                      </button>
                      <span className="pagination-info">
                        Tab {currentPages[storageType] || 1} of {totalPagesForType}
                      </span>
                      <button
                        onClick={() => setCurrentPages(prev => ({ ...prev, [storageType]: Math.min(totalPagesForType, (prev[storageType] || 1) + 1) }))}
                        disabled={(currentPages[storageType] || 1) === totalPagesForType}
                        className="pagination-btn"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default Putaway;
