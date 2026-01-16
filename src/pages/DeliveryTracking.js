import React, { useEffect, useState } from 'react';
import { carrierAPI, pickPackAPI } from '../services/api';
import './DeliveryTracking.css';

function DeliveryTracking() {
  const [carriers, setCarriers] = useState([]);
  const [pickPackOrders, setPickPackOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedCarrier, setSelectedCarrier] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const [carriersRes, pickPackRes] = await Promise.all([
        carrierAPI.getAll().catch(() => ({ data: [] })),
        pickPackAPI.getAll(warehouseId).catch(() => ({ data: [] })),
      ]);
      setCarriers(carriersRes.data || []);
      setPickPackOrders(pickPackRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getOrdersForCarrier = (carrierId) => {
    return pickPackOrders.filter(order => order.carrierId === carrierId);
  };

  const parseOrdersList = (ordersList) => {
    try {
      return JSON.parse(ordersList || '[]');
    } catch {
      return [];
    }
  };

  const handleOrderClick = (order, carrier) => {
    setSelectedOrder(order);
    setSelectedCarrier(carrier);
  };

  const closeTimelineModal = () => {
    setSelectedOrder(null);
    setSelectedCarrier(null);
  };

  const getTimelineStages = (order) => {
    // Since we're on Delivery Tracking page, all orders shown here have:
    // - Order Received: Always completed (order exists)
    // - Order Pick and Packed: Always completed (has pickPackId)
    // - Carrier Assignment: Always completed (has carrierId)
    // - In Transit: Current stage (has carrierId and is being delivered)
    return [
      {
        stage: 'Order Received',
        completed: true,
        isCurrent: false,
        description: 'Order has been received in the system'
      },
      {
        stage: 'Order Pick and Packed',
        completed: true,
        isCurrent: false,
        description: 'Order has been picked and packed'
      },
      {
        stage: 'Carrier Assignment',
        completed: true,
        isCurrent: false,
        description: `Carrier ${order.carrierId} has been assigned`
      },
      {
        stage: 'In Transit',
        completed: true,
        isCurrent: true,
        description: 'Order is currently in transit to delivery location'
      }
    ];
  };

  return (
    <div className="delivery-tracking">
      <div className="page-header">
        <h1>Delivery Tracking</h1>
        <button onClick={loadData} className="btn-refresh" disabled={loading}>
          {loading ? '⏳' : '🔄'}
        </button>
      </div>

      {carriers.length === 0 ? (
        <div className="empty-state">
          <p>No carriers assigned yet.</p>
          <p>Carriers will appear here after they are assigned to pick & pack orders.</p>
        </div>
      ) : (
        <div className="carriers-grid">
          {carriers.map((carrier) => {
            const carrierOrders = getOrdersForCarrier(carrier.carrierId);
            const ordersList = parseOrdersList(carrier.ordersList);
            
            return (
              <div key={carrier.carrierId} className="carrier-card">
                <div className="carrier-header">
                  <div>
                    <h3>{carrier.carrierId}</h3>
                    <p>{carrier.quadrant}</p>
                  </div>
                  <span className={`carrier-type-badge ${carrier.carrierType}`}>
                    {carrier.carrierType}
                  </span>
                </div>

                <div className="carrier-stats">
                  <div className="stat">
                    <span className="stat-label">Orders:</span>
                    <span className="stat-value">{carrierOrders.length}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Assigned:</span>
                    <span className="stat-value" title={new Date(carrier.assignedTime).toLocaleString()}>
                      {new Date(carrier.assignedTime).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {carrierOrders.length > 0 && (
                  <div className="orders-list">
                    <h4>Orders on this Carrier:</h4>
                    <table className="orders-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Location</th>
                          <th>Time (hours)</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {carrierOrders.map((order) => {
                          const orderInfo = ordersList.find(o => o.order_id === order.orderId) || {};
                          return (
                            <tr 
                              key={order.pickPackId}
                              className="order-row-clickable"
                              onClick={() => handleOrderClick(order, carrier)}
                            >
                              <td>{order.orderId}</td>
                              <td>{order.locationPinCode}</td>
                              <td>
                                {order.approxTimeRequiredToDeliver || orderInfo.time_in_hours || 'N/A'}
                              </td>
                              <td>
                                <span className="status-in-transit">In Transit</span>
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
          })}
        </div>
      )}

      {selectedOrder && (
        <div className="timeline-modal-overlay" onClick={closeTimelineModal}>
          <div className="timeline-modal" onClick={(e) => e.stopPropagation()}>
            <div className="timeline-modal-header">
              <h2>Order Timeline</h2>
              <button className="timeline-modal-close" onClick={closeTimelineModal}>×</button>
            </div>
            <div className="timeline-modal-content">
              <div className="timeline-order-info">
                <div className="timeline-info-item">
                  <span className="timeline-info-label">Order ID:</span>
                  <span className="timeline-info-value">{selectedOrder.orderId}</span>
                </div>
                <div className="timeline-info-item">
                  <span className="timeline-info-label">Location:</span>
                  <span className="timeline-info-value">{selectedOrder.locationPinCode}</span>
                </div>
                {selectedCarrier && (
                  <div className="timeline-info-item">
                    <span className="timeline-info-label">Carrier:</span>
                    <span className="timeline-info-value">{selectedCarrier.carrierId}</span>
                  </div>
                )}
              </div>
              <div className="timeline-stages">
                {getTimelineStages(selectedOrder).map((stage, index) => (
                  <div key={index} className={`timeline-stage ${stage.completed ? 'completed' : 'pending'} ${stage.isCurrent ? 'current' : ''}`}>
                    <div className="timeline-stage-indicator">
                      <div className="timeline-stage-icon">
                        {stage.completed ? (stage.isCurrent ? '🚚' : '✓') : '○'}
                      </div>
                      {index < getTimelineStages(selectedOrder).length - 1 && (
                        <div className="timeline-stage-line"></div>
                      )}
                    </div>
                    <div className="timeline-stage-content">
                      <h3 className="timeline-stage-title">{stage.stage}</h3>
                      <p className="timeline-stage-description">{stage.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DeliveryTracking;
