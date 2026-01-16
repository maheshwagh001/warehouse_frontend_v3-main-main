import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productAPI, receivingAPI, userOrderAPI, batchAPI } from '../services/api';
import './Dashboard.css';

// Professional SVG Icons for Dashboard
const ReceivingIcon = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
    <polyline points="17 8 12 3 7 8"></polyline>
    <line x1="12" y1="3" x2="12" y2="15"></line>
  </svg>
);

const PickPackIcon = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 4 7 4 1 12 7 20 16 20 23 12"></polyline>
    <line x1="7" y1="12" x2="16" y2="12"></line>
  </svg>
);

const ExpiringIcon = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
  </svg>
);

const AddProductIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="8" x2="12" y2="16"></line>
    <line x1="8" y1="12" x2="16" y2="12"></line>
  </svg>
);

const BuyProductIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1"></circle>
    <circle cx="20" cy="21" r="1"></circle>
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
  </svg>
);

const PutawayIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="3" y1="9" x2="21" y2="9"></line>
    <line x1="9" y1="21" x2="9" y2="9"></line>
    <rect x="5" y="5" width="3" height="3"></rect>
    <rect x="5" y="12" width="3" height="3"></rect>
    <rect x="12" y="5" width="7" height="3"></rect>
    <rect x="12" y="12" width="7" height="3"></rect>
  </svg>
);

const CarrierIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13"></rect>
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
    <circle cx="5.5" cy="18.5" r="2.5"></circle>
    <circle cx="18.5" cy="18.5" r="2.5"></circle>
  </svg>
);

function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockCount: 0,
    pendingReceiving: 0,
    pendingPickPack: 0,
    expiringSoon: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';

      const [products, lowStock, receiving, pickPack, expiring] = await Promise.all([
        productAPI.getAll(warehouseId).catch(() => ({ data: [] })),
        productAPI.getLowStock(warehouseId).catch(() => ({ data: [] })),
        receivingAPI.getAll(warehouseId).catch(() => ({ data: [] })),
        userOrderAPI.getPending(warehouseId).catch(() => ({ data: [] })),
        batchAPI.getExpiringSoon(warehouseId, 30).catch(() => ({ data: [] })),
      ]);

      setStats({
        totalProducts: products.data?.length || 0,
        lowStockCount: lowStock.data?.length || 0,
        pendingReceiving: receiving.data?.length || 0,
        pendingPickPack: pickPack.data?.length || 0,
        expiringSoon: expiring.data?.length || 0,
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Pending Receiving',
      value: stats.pendingReceiving,
      icon: <ReceivingIcon />,
      // color: '#F59E0B',
      link: '/receiving',
    },
    {
      title: 'Pending Pick & Pack',
      value: stats.pendingPickPack,
      icon: <PickPackIcon />,
      // color: '#10B981',
      link: '/pick-pack',
    },
    {
      title: 'Expiring Soon (30 days)',
      value: stats.expiringSoon,
      icon: <ExpiringIcon />,
      // color: '#EF4444',
      link: '/batch-expiry',
    },
  ];

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Warehouse Management Overview</p>
      </div>

      <div className="stats-grid">
        {statCards.map((card, index) => (
          <Link key={index} to={card.link} className="stat-card" style={{ borderTopColor: card.color }}>
            <div className="stat-icon" style={{ backgroundColor: `${card.color}20`, color: card.color }}>
              {card.icon}
            </div>
            <div className="stat-content">
              <h3>{card.title}</h3>
              <p className="stat-value" style={{ color: card.color }}>
                {card.value}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <Link to="/products" className="action-card">
            <span className="action-icon">
              <AddProductIcon />
            </span>
            <span>Add Product</span>
          </Link>
          <Link to="/manufacturer-orders" className="action-card">
            <span className="action-icon">
              <BuyProductIcon />
            </span>
            <span>Buy Products</span>
          </Link>
          <Link to="/receiving" className="action-card">
            <span className="action-icon">
              <ReceivingIcon size={40} />
            </span>
            <span>View Receiving</span>
          </Link>
          <Link to="/putaway" className="action-card">
            <span className="action-icon">
              <PutawayIcon />
            </span>
            <span>Perform Putaway</span>
          </Link>
          <Link to="/pick-pack" className="action-card">
            <span className="action-icon">
              <PickPackIcon size={40} />
            </span>
            <span>Pick & Pack</span>
          </Link>
          <Link to="/carrier-assignment" className="action-card">
            <span className="action-icon">
              <CarrierIcon />
            </span>
            <span>Assign Carrier</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
