import React, { useEffect, useState } from 'react';
import { batchAPI } from '../services/api';
import { useToast } from '../components/Toast';
import './BatchExpiryTracking.css';

function BatchExpiryTracking() {
  const { showToast } = useToast();
  const [expiringBatches, setExpiringBatches] = useState([]);
  const [allBatches, setAllBatches] = useState([]);
  const [daysFilter, setDaysFilter] = useState(30);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('expiring'); // 'expiring' or 'all'

  useEffect(() => {
    loadBatches();
  }, [daysFilter, viewMode]);

  const loadBatches = async () => {
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      
      if (viewMode === 'expiring') {
        const response = await batchAPI.getExpiringSoon(warehouseId, daysFilter);
        setExpiringBatches(response.data || []);
      } else {
        const response = await batchAPI.getAll(warehouseId);
        setAllBatches(response.data || []);
      }
    } catch (error) {
      console.error('Error loading batches:', error);
      showToast('Error loading batches: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const getDaysUntilExpiry = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getExpiryStatus = (expiryDate) => {
    const days = getDaysUntilExpiry(expiryDate);
    if (days < 0) return { status: 'expired', label: 'Expired', color: '#DC2626' };
    if (days <= 7) return { status: 'critical', label: 'Critical', color: '#DC2626' };
    if (days <= 30) return { status: 'warning', label: 'Warning', color: '#F59E0B' };
    return { status: 'good', label: 'Good', color: '#10B981' };
  };

  const batches = viewMode === 'expiring' ? expiringBatches : allBatches;
  const sortedBatches = [...batches].sort((a, b) => {
    const dateA = new Date(a.expiry);
    const dateB = new Date(b.expiry);
    return dateA - dateB; // FEFO - First Expiry First Out
  });

  const exportToCSV = () => {
    if (sortedBatches.length === 0) {
      showToast('No data to export', 'warning');
      return;
    }

    const headers = ['Batch ID', 'SKU ID', 'Expiry Date', 'Days Until Expiry', 'Quantity', 'Zone ID', 'Status'];
    const rows = sortedBatches.map(batch => {
      const days = getDaysUntilExpiry(batch.expiry);
      const status = getExpiryStatus(batch.expiry);
      return [
        batch.batchId || '',
        batch.skuId || '',
        new Date(batch.expiry).toLocaleDateString(),
        days < 0 ? `${Math.abs(days)} days ago` : `${days} days`,
        batch.quantity || 0,
        batch.zoneId || 'Not Assigned',
        status.label
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `batch-expiry-report-${viewMode === 'all' ? 'all-batches' : `expiring-${daysFilter}days`}-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV exported successfully!', 'success');
  };

  return (
    <div className="batch-expiry-tracking">
      <div className="page-header">
        <h1>Batch & Expiry Tracking</h1>
        <div className="header-actions">
          {viewMode === 'all' && sortedBatches.length > 0 && (
            <button onClick={exportToCSV} className="btn-export" disabled={loading}>
              Export as CSV
            </button>
          )}
          <button onClick={loadBatches} className="btn-refresh" disabled={loading}>
            {loading ? '⏳' : '🔄'}
          </button>
        </div>
      </div>

      <div className="filters-section">
        <div className="view-toggle">
          <button
            className={`toggle-btn ${viewMode === 'expiring' ? 'active' : ''}`}
            onClick={() => setViewMode('expiring')}
          >
            Expiring Soon
          </button>
          <button
            className={`toggle-btn ${viewMode === 'all' ? 'active' : ''}`}
            onClick={() => setViewMode('all')}
          >
            All Batches
          </button>
        </div>

        {viewMode === 'expiring' && (
          <div className="days-filter">
            <label>Days until expiry:</label>
            <select
              value={daysFilter}
              onChange={(e) => setDaysFilter(parseInt(e.target.value))}
            >
              <option value={7}>7 days</option>
              <option value={30}>30 days</option>
              <option value={60}>60 days</option>
              <option value={90}>90 days</option>
            </select>
          </div>
        )}
      </div>

      {loading && batches.length === 0 ? (
        <div className="loading">Loading batches...</div>
      ) : sortedBatches.length === 0 ? (
        <div className="empty-state">
          <p>No batches found {viewMode === 'expiring' ? `expiring within ${daysFilter} days` : ''}.</p>
        </div>
      ) : (
        <>
          <div className="summary-stats">
            <div className="stat-card">
              <h3>Total Batches</h3>
              <p>{sortedBatches.length}</p>
            </div>
            <div className="stat-card critical">
              <h3>Critical (&lt;7 days)</h3>
              <p>
                {sortedBatches.filter(b => getDaysUntilExpiry(b.expiry) <= 7 && getDaysUntilExpiry(b.expiry) >= 0).length}
              </p>
            </div>
            <div className="stat-card warning">
              <h3>Warning (7-30 days)</h3>
              <p>
                {sortedBatches.filter(b => {
                  const days = getDaysUntilExpiry(b.expiry);
                  return days > 7 && days <= 30;
                }).length}
              </p>
            </div>
          </div>

          <div className="batches-table-container">
            <table className="batches-table">
              <thead>
                <tr>
                  <th>Batch ID</th>
                  <th>SKU ID</th>
                  <th>Expiry Date</th>
                  <th>Days Until Expiry</th>
                  <th>Quantity</th>
                  <th>Zone ID</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedBatches.map((batch) => {
                  const days = getDaysUntilExpiry(batch.expiry);
                  const status = getExpiryStatus(batch.expiry);
                  
                  return (
                    <tr key={batch.batchId} className={`batch-row ${status.status}`}>
                      <td>{batch.batchId}</td>
                      <td>{batch.skuId}</td>
                      <td>{new Date(batch.expiry).toLocaleDateString()}</td>
                      <td>
                        <span className={`days-badge ${status.status}`}>
                          {days < 0 ? `${Math.abs(days)} days ago` : `${days} days`}
                        </span>
                      </td>
                      <td>{batch.quantity}</td>
                      <td>{batch.zoneId || 'Not Assigned'}</td>
                      <td>
                        <span 
                          className="status-badge" 
                          style={{ backgroundColor: `${status.color}20`, color: status.color }}
                        >
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default BatchExpiryTracking;
