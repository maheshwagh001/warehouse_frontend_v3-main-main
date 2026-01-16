import React, { useEffect, useState } from 'react';
import { manufacturerOrderAPI } from '../services/api';
import { useToast } from '../components/Toast';
import './ReceivingDashboard.css';

function ReceivingDashboard() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterManufacturer, setFilterManufacturer] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('ordertime'); // Default sort by order time
  const [currentPage, setCurrentPage] = useState(1);
  const [dateError, setDateError] = useState('');
  const itemsPerPage = 5;

  useEffect(() => {
    loadOrders();
  }, []);

  const handleExportCSV = async () => {
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const api = (await import('../services/api')).default;
      const token = localStorage.getItem('jwtToken');
      
      const params = new URLSearchParams({
        warehouseId,
        sortBy: sortBy || 'ordertime'
      });
      
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      
      const response = await api.get(`/manufacturer-orders/export/csv?${params.toString()}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `manufacturer-orders-${warehouseId}-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      showToast('CSV exported successfully!', 'success');
    } catch (error) {
      console.error('Error exporting CSV:', error);
      showToast('Error exporting CSV: ' + (error.response?.data?.message || error.message), 'error');
    }
  };

  const loadOrders = async () => {
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const response = await manufacturerOrderAPI.getAll(warehouseId);
      const ordersData = response.data || [];
      
      // Flatten orders with orderItems - convert to array of items
      const flattenedOrders = [];
      if (Array.isArray(ordersData)) {
        ordersData.forEach(order => {
          if (order.orderItems && Array.isArray(order.orderItems) && order.orderItems.length > 0) {
            // New structure with orderItems
            order.orderItems.forEach(item => {
              flattenedOrders.push({
                orderId: order.orderId,
                poNumber: order.poNumber,
                orderTime: order.orderTime,
                productName: item.productName,
                manufacturerName: item.manufacturerName,
                quantity: item.quantity,
                expiry: item.expiry,
                skuId: item.skuId
              });
            });
          } else if (order.orderId) {
            // Old structure (backward compatibility) - skip if no orderId (invalid)
            flattenedOrders.push(order);
          }
        });
      }
      
      setOrders(flattenedOrders);
    } catch (error) {
      console.error('Error loading orders:', error);
      showToast('Error loading manufacture order history: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="receiving-dashboard">
      <div className="page-header">
        <h1>Manufacture Order History</h1>
        <button onClick={loadOrders} className="btn-refresh" disabled={loading}>
          {loading ? '⏳' : '🔄'}
        </button>
      </div>

      {orders.length > 0 && (
        <div className="filters" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Search by Order ID, PO Number, Product..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="search-input"
            style={{ flex: '1 1 300px' }}
          />
          <select
            value={filterManufacturer}
            onChange={(e) => {
              setFilterManufacturer(e.target.value);
              setCurrentPage(1);
            }}
            className="filter-select"
            style={{ flex: '0 1 200px' }}
          >
            <option value="all">All Manufacturers</option>
            {[...new Set(orders.map(o => o.manufacturerName).filter(Boolean))].sort().map(manufacturer => (
              <option key={manufacturer} value={manufacturer}>{manufacturer}</option>
            ))}
          </select>
          <div style={{ flex: '0 1 150px', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <input
              type="date"
              placeholder="Start Date"
              value={startDate}
              onChange={(e) => {
                const newStartDate = e.target.value;
                setStartDate(newStartDate);
                setCurrentPage(1);
                
                // Validate date range
                if (newStartDate && endDate && newStartDate > endDate) {
                  setDateError('Start date must be before end date');
                } else {
                  setDateError('');
                }
              }}
              max={endDate || undefined}
              style={{ 
                padding: '0.875rem 1rem', 
                border: (dateError && startDate && endDate && startDate > endDate) ? '1px solid #EF4444' : '1px solid #D1D5DB', 
                borderRadius: '6px',
                boxSizing: 'border-box'
              }}
            />
          </div>
          <div style={{ flex: '0 1 150px', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <input
              type="date"
              placeholder="End Date"
              value={endDate}
              onChange={(e) => {
                const newEndDate = e.target.value;
                setEndDate(newEndDate);
                setCurrentPage(1);
                
                // Validate date range
                if (startDate && newEndDate && startDate > newEndDate) {
                  setDateError('Start date must be before end date');
                } else {
                  setDateError('');
                }
              }}
              min={startDate || undefined}
              style={{ 
                padding: '0.875rem 1rem', 
                border: (dateError && startDate && endDate && startDate > endDate) ? '1px solid #EF4444' : '1px solid #D1D5DB', 
                borderRadius: '6px',
                boxSizing: 'border-box'
              }}
            />
          </div>
          {dateError && startDate && endDate && startDate > endDate && (
            <div style={{ flex: '1 1 100%', marginTop: '-0.5rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#EF4444', display: 'block' }}>{dateError}</span>
            </div>
          )}
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            style={{ flex: '0 1 180px', padding: '0.875rem 1rem', border: '1px solid #D1D5DB', borderRadius: '6px' }}
          >
            <option value="ordertime">Sort by Date (Recent First)</option>
            <option value="orderid">Sort by Order ID</option>
            <option value="ponumber">Sort by PO Number</option>
            <option value="productname">Sort by Product Name</option>
            <option value="manufacturer">Sort by Manufacturer</option>
          </select>
          <button
            onClick={handleExportCSV}
            className="btn-export"
            style={{ flex: '0 1 auto', padding: '0.875rem 1.5rem', background: '#10B981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
          >
            Export CSV
          </button>
        </div>
      )}

      {loading && orders.length === 0 ? (
        <div className="loading">Loading manufacture order history...</div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <p>No orders placed yet.</p>
          <p>Orders will appear here after you place them from the Buy Products page.</p>
        </div>
      ) : (() => {
        const filteredOrders = orders.filter(order => {
          const matchesSearch = 
            order.orderId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.poNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.manufacturerName?.toLowerCase().includes(searchTerm.toLowerCase());
          
          const matchesManufacturer = filterManufacturer === 'all' || order.manufacturerName === filterManufacturer;
          
          // Date filtering - only apply if dates are valid
          let matchesDate = true;
          if ((startDate || endDate) && !dateError && !(startDate && endDate && startDate > endDate)) {
            const orderDate = order.orderTime ? new Date(order.orderTime) : null;
            if (orderDate) {
              if (startDate) {
                const start = new Date(startDate);
                start.setHours(0, 0, 0, 0);
                if (orderDate < start) {
                  matchesDate = false;
                }
              }
              if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                if (orderDate > end) {
                  matchesDate = false;
                }
              }
            } else {
              matchesDate = false; // Exclude orders without date
            }
          }
          
          return matchesSearch && matchesManufacturer && matchesDate;
        });
        
        // Sort orders
        const sortedOrders = [...filteredOrders].sort((a, b) => {
          if (sortBy === 'ordertime' || sortBy === 'date') {
            const dateA = a.orderTime ? new Date(a.orderTime).getTime() : 0;
            const dateB = b.orderTime ? new Date(b.orderTime).getTime() : 0;
            return dateB - dateA; // Most recent first
          } else if (sortBy === 'orderid') {
            return (a.orderId || '').localeCompare(b.orderId || '');
          } else if (sortBy === 'ponumber') {
            return (a.poNumber || '').localeCompare(b.poNumber || '');
          } else if (sortBy === 'productname') {
            return (a.productName || '').localeCompare(b.productName || '');
          } else if (sortBy === 'manufacturer') {
            return (a.manufacturerName || '').localeCompare(b.manufacturerName || '');
          }
          return 0;
        });

        const totalPages = Math.ceil(sortedOrders.length / itemsPerPage);
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedOrders = sortedOrders.slice(startIndex, endIndex);

        return sortedOrders.length === 0 ? (
          <div className="empty-state">No orders match the selected filters.</div>
        ) : (
          <>
            <div className="orders-table-container">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>PO Number</th>
                    <th>Product</th>
                    <th>Manufacturer</th>
                    <th>Quantity</th>
                    <th>Expiry</th>
                    <th>Order Time</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedOrders.map((order, idx) => (
                    <tr key={`${order.orderId}-${order.skuId}-${idx}`}>
                      <td>{order.orderId}</td>
                      <td>{order.poNumber}</td>
                      <td>{order.productName}</td>
                      <td>{order.manufacturerName}</td>
                      <td>{order.quantity}</td>
                      <td>{order.expiry ? new Date(order.expiry).toLocaleDateString() : 'N/A'}</td>
                      <td>{order.orderTime ? new Date(order.orderTime).toLocaleString() : 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
                  Tab {currentPage} of {totalPages} ({sortedOrders.length} orders)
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
        );
      })()}
    </div>
  );
}

export default ReceivingDashboard;
