import React, { useEffect, useState } from 'react';
import { warehouseAPI, productAPI } from '../services/api';
import { useToast } from '../components/Toast';
import './LiveZonePlan.css';

function LiveZonePlan() {
  const { showToast } = useToast();
  const [zoneData, setZoneData] = useState({
    ambient: { currentCapacity: 0, totalCapacity: 0, products: [] },
    frozen: { currentCapacity: 0, totalCapacity: 0, products: [] },
    refrigerated: { currentCapacity: 0, totalCapacity: 0, products: [] },
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadZoneData();
  }, []);

  const loadZoneData = async () => {
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      
      // Fetch zones to get capacity data
      const zonesResponse = await warehouseAPI.getZones(warehouseId);
      const zones = zonesResponse.data || [];
      
      // Fetch products to get product count
      const productsResponse = await productAPI.getAll(warehouseId);
      const products = productsResponse.data || [];

      // Group zones and products by storage type
      const grouped = {
        ambient: { currentCapacity: 0, totalCapacity: 0, products: [] },
        frozen: { currentCapacity: 0, totalCapacity: 0, products: [] },
        refrigerated: { currentCapacity: 0, totalCapacity: 0, products: [] },
      };

      // Process zones to get capacity
      zones.forEach((zone) => {
        const storageType = zone.storageType?.toLowerCase() || 'ambient';
        if (grouped[storageType]) {
          grouped[storageType].currentCapacity += zone.currentCapacity || 0;
          grouped[storageType].totalCapacity += zone.totalCapacity || 0;
        }
      });

      // Process products to get product list
      products.forEach((product) => {
        const storageType = product.storageType?.toLowerCase() || 'ambient';
        if (grouped[storageType]) {
          grouped[storageType].products.push(product);
        }
      });

      setZoneData(grouped);
    } catch (error) {
      console.error('Error loading zone data:', error);
      showToast('Error loading zone data: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const getFillPercentage = (currentCapacity, totalCapacity) => {
    if (!totalCapacity || totalCapacity === 0) return 0;
    return Math.min((currentCapacity / totalCapacity) * 100, 100);
  };

  const getStorageTypeColor = (type) => {
    switch (type.toLowerCase()) {
      case 'ambient':
        return '#6B46C1'; // Purple
      case 'frozen':
        return '#0EA5E9'; // Blue
      case 'refrigerated':
        return '#10B981'; // Green
      default:
        return '#6B7280'; // Gray
    }
  };

  const getStorageTypeLabel = (type) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <div className="live-zone-plan">
      <div className="page-header">
        <h1>Live Zone Plan</h1>
        <button onClick={loadZoneData} className="btn-refresh" disabled={loading}>
          {loading ? '⏳' : '🔄'}
        </button>
      </div>

      {loading && zoneData.ambient.currentCapacity === 0 && 
       zoneData.frozen.currentCapacity === 0 && 
       zoneData.refrigerated.currentCapacity === 0 ? (
        <div className="loading">Loading zone data...</div>
      ) : (
        <div className="zone-containers">
          {Object.entries(zoneData).map(([storageType, data]) => {
            const fillPercentage = getFillPercentage(data.currentCapacity, data.totalCapacity);
            const color = getStorageTypeColor(storageType);
            // Ensure minimum height for visual consistency when fill is very low
            const displayHeight = Math.max(fillPercentage, 5);
            
            return (
              <div key={storageType} className="zone-container-card">
                <div className="zone-header">
                  <h2>{getStorageTypeLabel(storageType)}</h2>
                  <div className="zone-stats">
                    <span className="quantity-label">Capacity:</span>
                    <span className="quantity-value">{data.currentCapacity.toLocaleString()} / {data.totalCapacity.toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="container-visualization">
                  <div className="container-outline">
                    <div
                      className="container-fill"
                      style={{
                        height: `${displayHeight}%`,
                        backgroundColor: color,
                        opacity: fillPercentage > 0 ? 0.8 : 0.3,
                      }}
                    >
                      <span className="fill-percentage">
                        {fillPercentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="zone-details">
                  <div className="detail-item">
                    <span>Total Products:</span>
                    <span>{data.products.length}</span>
                  </div>
                  <div className="detail-item">
                    <span>Current Capacity:</span>
                    <span className="highlight">{data.currentCapacity.toLocaleString()}</span>
                  </div>
                  <div className="detail-item">
                    <span>Total Capacity:</span>
                    <span>{data.totalCapacity.toLocaleString()}</span>
                  </div>
                  <div className="detail-item">
                    <span>Capacity Used:</span>
                    <span>{fillPercentage.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LiveZonePlan;
