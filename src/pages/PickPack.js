import React, { useEffect, useState } from 'react';
import { pickPackAPI } from '../services/api';
import './PickPack.css';

function PickPack() {
  const [pickPackOrders, setPickPackOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const itemsPerPage = 7;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const pickPackRes = await pickPackAPI.getAll(warehouseId).catch(() => ({ data: [] }));
      setPickPackOrders(pickPackRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter orders based on search term
  const filteredOrders = pickPackOrders.filter(order => {
    const searchLower = searchTerm.toLowerCase();
    return (
      order.pickPackId?.toString().includes(searchLower) ||
      order.orderId?.toLowerCase().includes(searchLower) ||
      order.skuId?.toLowerCase().includes(searchLower) ||
      order.carrierId?.toLowerCase().includes(searchLower) ||
      order.locationPinCode?.toLowerCase().includes(searchLower) ||
      order.carrierType?.toLowerCase().includes(searchLower)
    );
  });

  // Paginate filtered orders
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  return (
    <div className="pick-pack-page">
      <div className="page-header">
        <h1>Pick & Pack</h1>
        <button onClick={loadData} className="btn-refresh" disabled={loading}>
          {loading ? '⏳' : '🔄'}
        </button>
      </div>

      {pickPackOrders.length > 0 && (
        <div className="search-container" style={{ marginBottom: '1.5rem' }}>
          <input
            type="text"
            placeholder="Search by Pick Pack ID, Order ID, SKU, Carrier ID, Location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
            style={{
              width: '100%',
              maxWidth: '500px',
              padding: '0.875rem 1rem',
              border: '1px solid #D1D5DB',
              borderRadius: '6px',
              fontSize: '1rem'
            }}
          />
        </div>
      )}

      <div className="pick-pack-orders">
        {loading && pickPackOrders.length === 0 ? (
          <div className="loading">Loading pick & pack orders...</div>
        ) : pickPackOrders.length === 0 ? (
          <div className="empty-state">No pick & pack orders yet.</div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-state">No orders match your search criteria.</div>
        ) : (
          <>
            <table className="pick-pack-table">
              <thead>
                <tr>
                  <th>Pick Pack ID</th>
                  <th>Order ID</th>
                  <th>SKU</th>
                  <th>Quantity</th>
                  <th>Carrier Type</th>
                  <th>Carrier ID</th>
                  <th>Location</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {paginatedOrders.map((order) => (
                  <tr key={order.pickPackId}>
                    <td>{order.pickPackId}</td>
                    <td>{order.orderId}</td>
                    <td>{order.skuId}</td>
                    <td>{order.quantity}</td>
                    <td>
                      <span className={`carrier-badge ${order.carrierType}`}>
                        {order.carrierType}
                      </span>
                    </td>
                    <td>{order.carrierId || 'Not Assigned'}</td>
                    <td>{order.locationPinCode}</td>
                    <td>
                      {order.carrierId ? (
                        <span className="status-assigned">Assigned</span>
                      ) : (
                        <span className="status-pending">Pending</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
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
                  Page {currentPage} of {totalPages} ({filteredOrders.length} orders)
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
      </div>
    </div>
  );
}

export default PickPack;
