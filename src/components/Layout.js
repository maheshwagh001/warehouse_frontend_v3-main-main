import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { warehouseAPI } from '../services/api';
import './Layout.css';

// Professional SVG Icons
const HomeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);

const WarehouseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21h18"></path>
    <path d="M5 21V7l7-4v18"></path>
    <path d="M19 21V11l-7-4"></path>
    <path d="M9 9v6"></path>
    <path d="M15 13v6"></path>
  </svg>
);

const InventoryIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
    <line x1="12" y1="22.08" x2="12" y2="12"></line>
  </svg>
);

const LogisticsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13"></rect>
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
    <circle cx="5.5" cy="18.5" r="2.5"></circle>
    <circle cx="18.5" cy="18.5" r="2.5"></circle>
  </svg>
);

// Warehouse Submenu Icons
const ZonePlanIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
    <line x1="8" y1="2" x2="8" y2="18"></line>
    <line x1="16" y1="6" x2="16" y2="22"></line>
  </svg>
);

const PalletsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="3" y1="9" x2="21" y2="9"></line>
    <line x1="9" y1="21" x2="9" y2="9"></line>
    <rect x="5" y="5" width="3" height="3"></rect>
    <rect x="5" y="12" width="3" height="3"></rect>
    <rect x="12" y="5" width="7" height="3"></rect>
    <rect x="12" y="12" width="7" height="3"></rect>
  </svg>
);

const PickPackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 4 7 4 1 12 7 20 16 20 23 12"></polyline>
    <line x1="7" y1="12" x2="16" y2="12"></line>
  </svg>
);

const BuyProductIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1"></circle>
    <circle cx="20" cy="21" r="1"></circle>
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
  </svg>
);

// Inventory Submenu Icons
const AddProductIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="8" x2="12" y2="16"></line>
    <line x1="8" y1="12" x2="16" y2="12"></line>
  </svg>
);

const OrderHistoryIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
  </svg>
);

const StockVisibilityIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);

const LowStockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1 20h22l-9.29-16.14a2 2 0 0 0-3.42 0z"></path>
    <line x1="12" y1="9" x2="12" y2="13"></line>
    <line x1="12" y1="17" x2="12.01" y2="17"></line>
  </svg>
);

const BatchExpiryIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
  </svg>
);

// Logistics Submenu Icons
const PendingOrdersIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
);

const DeliveryTrackingIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

const CarrierAssignmentIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13"></rect>
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
    <circle cx="5.5" cy="18.5" r="2.5"></circle>
    <circle cx="18.5" cy="18.5" r="2.5"></circle>
  </svg>
);

function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [warehouseId] = useState(localStorage.getItem('warehouseId') || '001');
  const [username] = useState(localStorage.getItem('username') || '');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showWarehouseProfile, setShowWarehouseProfile] = useState(false);
  const [warehouseData, setWarehouseData] = useState(null);
  const [loadingWarehouse, setLoadingWarehouse] = useState(false);
  
  // Track which sections are expanded
  const [expandedSections, setExpandedSections] = useState({
    inventory: true,
    logistics: true,
    warehouse: true,
  });

  // Auto-expand sections based on current route
  useEffect(() => {
    const path = location.pathname;
    if (path.startsWith('/products') || path.startsWith('/receiving') || 
        path.startsWith('/real-time-stock') || path.startsWith('/low-stock') || 
        path.startsWith('/batch-expiry')) {
      setExpandedSections(prev => ({ ...prev, inventory: true }));
    }
    if (path.startsWith('/delivery-tracking') || path.startsWith('/carrier-assignment') || path.startsWith('/pending-orders')) {
      setExpandedSections(prev => ({ ...prev, logistics: true }));
    }
    if (path.startsWith('/live-zone-plan') || path.startsWith('/putaway') || 
        path.startsWith('/pick-pack') || path.startsWith('/manufacturer-orders')) {
      setExpandedSections(prev => ({ ...prev, warehouse: true }));
    }
  }, [location.pathname]);

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('warehouseId');
      localStorage.removeItem('username');
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('jwtToken');
      // Clear any navigation state and redirect to login
      window.location.href = '/login';
    }
  };

  const handleWarehouseClick = async () => {
    setShowWarehouseProfile(true);
    setLoadingWarehouse(true);
    try {
      const response = await warehouseAPI.getById(warehouseId);
      setWarehouseData(response.data);
    } catch (error) {
      console.error('Error loading warehouse data:', error);
      setWarehouseData(null);
    } finally {
      setLoadingWarehouse(false);
    }
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const menuStructure = {
    dashboard: { path: '/dashboard', label: 'Home', icon: <HomeIcon /> },
    warehouse: {
      label: 'Warehouse',
      icon: <WarehouseIcon />,
      items: [
        { path: '/live-zone-plan', label: 'Zone Live Plan', icon: <ZonePlanIcon /> },
        { path: '/putaway', label: 'Pallets for Received Product', icon: <PalletsIcon /> },
        { path: '/pick-pack', label: 'Pending Pick & Pack', icon: <PickPackIcon /> },
        { path: '/manufacturer-orders', label: 'Buy Product', icon: <BuyProductIcon /> },
      ]
    },
    inventory: {
      label: 'Inventory',
      icon: <InventoryIcon />,
      items: [
        { path: '/products', label: 'Add Product', icon: <AddProductIcon /> },
        { path: '/receiving', label: 'Manufacturer Order History', icon: <OrderHistoryIcon /> },
        { path: '/real-time-stock', label: 'Realtime Stock Visibility', icon: <StockVisibilityIcon /> },
        { path: '/low-stock', label: 'Low Stocks Alerts', icon: <LowStockIcon /> },
        { path: '/batch-expiry', label: 'Batch and Expiry Report', icon: <BatchExpiryIcon /> },
      ]
    },
    logistics: {
      label: 'Logistics',
      icon: <LogisticsIcon />,
      items: [
        { path: '/pending-orders', label: 'Pending Orders', icon: <PendingOrdersIcon /> },
        { path: '/delivery-tracking', label: 'Delivery Tracking', icon: <DeliveryTrackingIcon /> },
        { path: '/carrier-assignment', label: 'Carrier Assignment', icon: <CarrierAssignmentIcon /> },
      ]
    }
  };

  return (
    <div className="layout-container">
      {/* Header */}
      <header className="layout-header">
        <div className="header-left">
          <button 
            className={`sidebar-toggle ${sidebarOpen ? 'active' : ''}`}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
            aria-expanded={sidebarOpen}
          >
            <span className="hamburger-icon">
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
            </span>
          </button>
          <h1 className="app-title">BlueWall Drugs - Logistics and Warehouse Management</h1>
        </div>
        <div className="header-right">
          <button 
            className="warehouse-badge" 
            onClick={handleWarehouseClick}
            title="View Warehouse Profile"
          >
            Warehouse: {warehouseId}
          </button>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            Logout
          </button>
        </div>
      </header>

      <div className="layout-body">
        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <nav className="sidebar-nav">
            {/* Dashboard - Standalone */}
            <Link
              to={menuStructure.dashboard.path}
              className={`nav-item ${location.pathname === menuStructure.dashboard.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{menuStructure.dashboard.icon}</span>
              <span className="nav-label">{menuStructure.dashboard.label}</span>
            </Link>

            {/* Warehouse Section */}
            <div className="nav-section">
              <div 
                className="nav-section-header"
                onClick={() => toggleSection('warehouse')}
              >
                <span className="nav-icon">{menuStructure.warehouse.icon}</span>
                <span className="nav-label">{menuStructure.warehouse.label}</span>
                <span className={`nav-arrow ${expandedSections.warehouse ? 'expanded' : ''}`}>
                  ▶
                </span>
              </div>
              {expandedSections.warehouse && (
                <div className="nav-subitems">
                  {menuStructure.warehouse.items.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`nav-subitem ${location.pathname === item.path ? 'active' : ''}`}
                    >
                      <span className="nav-icon">{item.icon}</span>
                      <span className="nav-label">{item.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Inventory Section */}
            <div className="nav-section">
              <div 
                className="nav-section-header"
                onClick={() => toggleSection('inventory')}
              >
                <span className="nav-icon">{menuStructure.inventory.icon}</span>
                <span className="nav-label">{menuStructure.inventory.label}</span>
                <span className={`nav-arrow ${expandedSections.inventory ? 'expanded' : ''}`}>
                  ▶
                </span>
              </div>
              {expandedSections.inventory && (
                <div className="nav-subitems">
                  {menuStructure.inventory.items.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`nav-subitem ${location.pathname === item.path ? 'active' : ''}`}
                    >
                      <span className="nav-icon">{item.icon}</span>
                      <span className="nav-label">{item.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Logistics Section */}
            <div className="nav-section">
              <div 
                className="nav-section-header"
                onClick={() => toggleSection('logistics')}
              >
                <span className="nav-icon">{menuStructure.logistics.icon}</span>
                <span className="nav-label">{menuStructure.logistics.label}</span>
                <span className={`nav-arrow ${expandedSections.logistics ? 'expanded' : ''}`}>
                  ▶
                </span>
              </div>
              {expandedSections.logistics && (
                <div className="nav-subitems">
                  {menuStructure.logistics.items.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`nav-subitem ${location.pathname === item.path ? 'active' : ''}`}
                    >
                      <span className="nav-icon">{item.icon}</span>
                      <span className="nav-label">{item.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          {children}
        </main>
      </div>

      {/* Footer */}
      <footer className="layout-footer">
        <p>© 2026 BlueWall Drugs. All rights reserved. | Warehouse and Logistics Manager</p>
      </footer>

      {/* Warehouse Profile Modal */}
      {showWarehouseProfile && (
        <div className="modal-overlay" onClick={() => setShowWarehouseProfile(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Warehouse Profile</h2>
              <button className="modal-close" onClick={() => setShowWarehouseProfile(false)}>×</button>
            </div>
            <div className="modal-body">
              {loadingWarehouse ? (
                <div className="loading">Loading warehouse information...</div>
              ) : warehouseData ? (
                <div className="warehouse-profile">
                  <div className="profile-item">
                    <label>Warehouse ID:</label>
                    <span>{warehouseData.warehouseId || warehouseId}</span>
                  </div>
                  <div className="profile-item">
                    <label>Username:</label>
                    <span>{warehouseData.username || 'N/A'}</span>
                  </div>
                  <div className="profile-item">
                    <label>Location:</label>
                    <span>{warehouseData.location || (warehouseData.latitude && warehouseData.longitude ? 
                      `${warehouseData.latitude}, ${warehouseData.longitude}` : 'N/A')}</span>
                  </div>
                  
                  <div className="profile-item">
                    <label>Pincode:</label>
                    <span>{warehouseData.pincode || warehouseData.locationPinCode || 'N/A'}</span>
                  </div>
                  <div className="profile-item">
                    <label>Total Zones:</label>
                    <span>{warehouseData.totalZones || (warehouseData.zones ? warehouseData.zones.length : 0)}</span>
                  </div>
                </div>
              ) : (
                <div className="error-state">
                  <p>Unable to load warehouse information.</p>
                  <p className="warehouse-id-fallback">Warehouse ID: {warehouseId}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Layout;
