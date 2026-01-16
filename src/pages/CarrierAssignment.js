import React, { useEffect, useState } from 'react';
import { carrierAPI } from '../services/api';
import { useToast } from '../components/Toast';
import './CarrierAssignment.css';

function CarrierAssignment() {
  const { showToast } = useToast();
  const [pendingOrders, setPendingOrders] = useState([]);
  const [availableCarriers, setAvailableCarriers] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedCarrierId, setSelectedCarrierId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPendingOrders();
  }, []);

  const loadPendingOrders = async () => {
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const response = await carrierAPI.getPending(warehouseId);
      setPendingOrders(response.data || []);
    } catch (error) {
      console.error('Error loading pending orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGetCarriers = async (order) => {
    setSelectedOrder(order);
    
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const response = await carrierAPI.getAvailable(warehouseId, order.carrierType);
      setAvailableCarriers(response.data || []);
    } catch (error) {
      showToast('Error loading carriers: ' + (error.response?.data?.message || error.message), 'error');
      setAvailableCarriers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignCarrier = async () => {
    if (!selectedOrder || !selectedCarrierId) {
      showToast('Please select a carrier', 'warning');
      return;
    }

    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      await carrierAPI.assignCarrier(selectedOrder.pickPackId, selectedCarrierId, warehouseId);
      showToast('Carrier assigned successfully!', 'success');
      setSelectedOrder(null);
      setSelectedCarrierId('');
      setAvailableCarriers([]);
      loadPendingOrders();
    } catch (error) {
      showToast('Error assigning carrier: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSetDeliveryTime = async (order, timeInHours) => {
    if (!timeInHours || timeInHours <= 0) {
      showToast('Please enter valid delivery time', 'warning');
      return;
    }

    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      await carrierAPI.updateDeliveryTime(order.pickPackId, parseInt(timeInHours), warehouseId);
      showToast('Delivery time updated successfully!', 'success');
      loadPendingOrders();
    } catch (error) {
      showToast('Error updating delivery time: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="carrier-assignment">
      <div className="page-header">
        <h1>Carrier Assignment</h1>
        <button onClick={loadPendingOrders} className="btn-refresh" disabled={loading}>
          {loading ? '⏳' : '🔄'}
        </button>
      </div>

      <div className="assignment-info">
        <p>Assign carriers to pick & pack orders. Each quadrant has 3 carriers per storage type (9 total per quadrant).</p>
      </div>

      {pendingOrders.length === 0 ? (
        <div className="empty-state">No orders pending carrier assignment.</div>
      ) : (
        <div className="orders-list">
          {pendingOrders.map((order) => (
            <div key={order.pickPackId} className="assignment-card">
              <div className="card-header">
                <div>
                  <h3>Pick Pack ID: {order.pickPackId}</h3>
                  <p>Order ID: {order.orderId} | SKU: {order.skuId}</p>
                </div>
                <span className={`carrier-badge ${order.carrierType}`}>
                  {order.carrierType}
                </span>
              </div>

              <div className="card-body">
                <div className="info-grid">
                  <div className="info-item">
                    <label>Quantity:</label>
                    <span>{order.quantity}</span>
                  </div>
                  <div className="info-item">
                    <label>Location:</label>
                    <span>{order.locationPinCode}</span>
                  </div>
                  <div className="info-item">
                    <label>Batch ID:</label>
                    <span>{order.batchId || 'N/A'}</span>
                  </div>
                  {order.carrierId && (
                    <div className="info-item">
                      <label>Assigned Carrier:</label>
                      <span>{order.carrierId}</span>
                    </div>
                  )}
                </div>

                {!order.carrierId ? (
                  <div className="carrier-assignment-section">
                    {selectedOrder?.pickPackId === order.pickPackId && availableCarriers.length > 0 ? (
                      <div className="carrier-selection">
                        <label>Select FedEx Carrier:</label>
                        <select
                          value={selectedCarrierId}
                          onChange={(e) => setSelectedCarrierId(e.target.value)}
                          className="carrier-select"
                        >
                          <option value="">Select FedEx Carrier</option>
                          {availableCarriers.map((carrier) => (
                            <option key={carrier.carrierId} value={carrier.carrierId}>
                              {carrier.carrierId} - Quadrant {carrier.quadrant} - {carrier.carrierType}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={handleAssignCarrier}
                          className="btn-assign"
                          disabled={!selectedCarrierId || loading}
                        >
                          Assign Carrier
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleGetCarriers(order)}
                        className="btn-get-carriers"
                        disabled={loading}
                      >
                        {loading && selectedOrder?.pickPackId === order.pickPackId ? 'Loading...' : 'Assign Carrier'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="delivery-time-section">
                    <label>Delivery Time (hours):</label>
                    <input
                      type="number"
                      min="1"
                      defaultValue={order.approxTimeRequiredToDeliver || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || parseInt(value) > 0) {
                          e.target.value = value;
                        }
                      }}
                      onBlur={(e) => {
                        if (e.target.value && parseInt(e.target.value) > 0) {
                          handleSetDeliveryTime(order, e.target.value);
                        }
                      }}
                      placeholder="Enter time in hours"
                      className="time-input"
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CarrierAssignment;
