import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import Layout from './components/Layout';
import Login from './components/Login';
import Dashboard from './pages/Dashboard';
import ProductManagement from './pages/ProductManagement';
import ManufacturerOrder from './pages/ManufacturerOrder';
import ReceivingDashboard from './pages/ReceivingDashboard';
import Putaway from './pages/Putaway';
import PickPack from './pages/PickPack';
import CarrierAssignment from './pages/CarrierAssignment';
import DeliveryTracking from './pages/DeliveryTracking';
import LowStockAlerts from './pages/LowStockAlerts';
import BatchExpiryTracking from './pages/BatchExpiryTracking';
import LiveZonePlan from './pages/LiveZonePlan';
import RealTimeStockVisibility from './pages/RealTimeStockVisibility';
import PendingOrders from './pages/PendingOrders';
import ProductDetails from './pages/ProductDetails';
import './App.css';

// Protected Route Component
function ProtectedRoute({ children }) {
  // Use React state to check authentication
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  
  useEffect(() => {
    // Simple auth check - just verify user logged in
    const authStatus = localStorage.getItem('isAuthenticated') === 'true';
    const warehouseId = localStorage.getItem('warehouseId');
    
    if (authStatus && warehouseId) {
      setIsAuthenticated(true);
    } else {
      // Clear stale data
      localStorage.removeItem('warehouseId');
      localStorage.removeItem('username');
      localStorage.removeItem('token');
      localStorage.removeItem('isAuthenticated');
      setIsAuthenticated(false);
    }
    setIsChecking(false);
  }, []);
  
  // Show loading while checking
  if (isChecking) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div>Loading...</div>
      </div>
    );
  }
  
  // Redirect if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

function App() {
  return (
    <ToastProvider>
      <Router>
        <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />
        
        {/* Protected routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout>
              <Navigate to="/dashboard" replace />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/products" element={
          <ProtectedRoute>
            <Layout>
              <ProductManagement />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/manufacturer-orders" element={
          <ProtectedRoute>
            <Layout>
              <ManufacturerOrder />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/receiving" element={
          <ProtectedRoute>
            <Layout>
              <ReceivingDashboard />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/putaway" element={
          <ProtectedRoute>
            <Layout>
              <Putaway />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/pick-pack" element={
          <ProtectedRoute>
            <Layout>
              <PickPack />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/carrier-assignment" element={
          <ProtectedRoute>
            <Layout>
              <CarrierAssignment />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/delivery-tracking" element={
          <ProtectedRoute>
            <Layout>
              <DeliveryTracking />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/low-stock" element={
          <ProtectedRoute>
            <Layout>
              <LowStockAlerts />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/batch-expiry" element={
          <ProtectedRoute>
            <Layout>
              <BatchExpiryTracking />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/live-zone-plan" element={
          <ProtectedRoute>
            <Layout>
              <LiveZonePlan />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/real-time-stock" element={
          <ProtectedRoute>
            <Layout>
              <RealTimeStockVisibility />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/pending-orders" element={
          <ProtectedRoute>
            <Layout>
              <PendingOrders />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/product-details/:skuId" element={
          <ProtectedRoute>
            <Layout>
              <ProductDetails />
            </Layout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
    </ToastProvider>
  );
}

export default App;
