import React, { useEffect, useState } from 'react';
import { manufacturerOrderAPI, productAPI } from '../services/api';
import { useToast } from '../components/Toast';
import EnumDropdown, { ManufacturerNameOptions } from '../components/EnumDropdown';
import SearchableDropdown from '../components/SearchableDropdown';
import './ManufacturerOrder.css';

function ManufacturerOrder() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [orderItems, setOrderItems] = useState([{
    skuId: '',
    manufacturerName: '',
    quantity: '',
  }]);
  const [calculations, setCalculations] = useState({});
  const [loading, setLoading] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [errors, setErrors] = useState({}); // { [itemIndex]: { skuId: 'error', manufacturerName: 'error', quantity: 'error' } }
  const [touched, setTouched] = useState({}); // { [itemIndex]: { skuId: true, manufacturerName: true, quantity: true } }

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const response = await productAPI.getAll(warehouseId);
      setProducts(response.data || []);
    } catch (error) {
      console.error('Error loading products:', error);
      showToast('Error loading products', 'error');
    }
  };

  const addOrderItem = () => {
    setOrderItems([...orderItems, {
      skuId: '',
      manufacturerName: '',
      quantity: '',
    }]);
  };

  const removeOrderItem = (index) => {
    if (orderItems.length > 1) {
      const newItems = orderItems.filter((_, i) => i !== index);
      setOrderItems(newItems);
      const newCalculations = { ...calculations };
      delete newCalculations[index];
      setCalculations(newCalculations);
      
      // Clean up errors and touched for removed item and reindex
      const newErrors = {};
      Object.keys(errors).forEach(key => {
        const keyIndex = parseInt(key);
        if (keyIndex < index) {
          newErrors[keyIndex] = errors[key];
        } else if (keyIndex > index) {
          newErrors[keyIndex - 1] = errors[key];
        }
      });
      setErrors(newErrors);
      
      const newTouched = {};
      Object.keys(touched).forEach(key => {
        const keyIndex = parseInt(key);
        if (keyIndex < index) {
          newTouched[keyIndex] = touched[key];
        } else if (keyIndex > index) {
          newTouched[keyIndex - 1] = touched[key];
        }
      });
      setTouched(newTouched);
      
      // Update cart items indices
      setCartItems(cartItems
        .filter(ci => ci.index !== index)
        .map(ci => ci.index > index ? { ...ci, index: ci.index - 1 } : ci)
      );
    }
  };

  const validateField = (index, field, value) => {
    const newErrors = { ...errors };
    if (!newErrors[index]) {
      newErrors[index] = {};
    }
    
    switch (field) {
      case 'skuId':
        if (!value || value.trim() === '') {
          newErrors[index].skuId = 'Product (SKU) is required';
        } else {
          delete newErrors[index].skuId;
        }
        break;
      case 'manufacturerName':
        if (!value || value.trim() === '') {
          newErrors[index].manufacturerName = 'Manufacturer is required';
        } else {
          delete newErrors[index].manufacturerName;
        }
        break;
      case 'quantity':
        if (!value || value.trim() === '') {
          newErrors[index].quantity = 'Quantity is required';
        } else if (isNaN(value) || parseInt(value) <= 0) {
          newErrors[index].quantity = 'Quantity must be a positive number greater than 0';
        } else if (!Number.isInteger(parseFloat(value))) {
          newErrors[index].quantity = 'Quantity must be a whole number';
        } else {
          delete newErrors[index].quantity;
        }
        break;
      default:
        break;
    }
    
    // Clean up empty error objects
    if (Object.keys(newErrors[index]).length === 0) {
      delete newErrors[index];
    }
    
    setErrors(newErrors);
    return !newErrors[index] || Object.keys(newErrors[index]).length === 0;
  };

  const handleFieldChange = (index, field, value) => {
    updateOrderItem(index, field, value);
    
    // Mark field as touched
    const newTouched = { ...touched };
    if (!newTouched[index]) {
      newTouched[index] = {};
    }
    newTouched[index][field] = true;
    setTouched(newTouched);
    
    // Validate field
    validateField(index, field, value);
  };

  const handleFieldBlur = (index, field) => {
    // Mark field as touched
    const newTouched = { ...touched };
    if (!newTouched[index]) {
      newTouched[index] = {};
    }
    newTouched[index][field] = true;
    setTouched(newTouched);
    
    // Validate field
    const item = orderItems[index];
    validateField(index, field, item[field]);
  };

  const validateOrderItem = (index) => {
    const item = orderItems[index];
    let isValid = true;
    
    // Validate all fields
    isValid = validateField(index, 'skuId', item.skuId) && isValid;
    isValid = validateField(index, 'manufacturerName', item.manufacturerName) && isValid;
    isValid = validateField(index, 'quantity', item.quantity) && isValid;
    
    // Mark all fields as touched
    const newTouched = { ...touched };
    if (!newTouched[index]) {
      newTouched[index] = {};
    }
    newTouched[index].skuId = true;
    newTouched[index].manufacturerName = true;
    newTouched[index].quantity = true;
    setTouched(newTouched);
    
    return isValid;
  };

  const updateOrderItem = (index, field, value) => {
    const newItems = [...orderItems];
    newItems[index][field] = value;
    setOrderItems(newItems);
    
    // Clear calculation for this item if SKU or manufacturer changed
    if (field === 'skuId' || field === 'manufacturerName') {
      const newCalculations = { ...calculations };
      delete newCalculations[index];
      setCalculations(newCalculations);
    }
  };

  const handleAddToCart = async (index) => {
    const item = orderItems[index];
    
    // Validate all fields for this item
    if (!validateOrderItem(index)) {
      const itemErrors = errors[index] || {};
      const firstError = Object.values(itemErrors)[0];
      if (firstError) {
        showToast(`Product ${index + 1}: ${firstError}`, 'error');
      } else {
        showToast('Please fix all validation errors for this item', 'error');
      }
      return;
    }

    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const request = {
        warehouseId,
        skuId: item.skuId,
        manufacturerName: item.manufacturerName,
        quantity: parseInt(item.quantity),
      };

      const response = await manufacturerOrderAPI.calculateOrder(request);
      const calculationData = response.data;
      setCalculations({ ...calculations, [index]: calculationData });
      
      // Add to cart
      const cartItem = {
        index,
        skuId: item.skuId,
        manufacturerName: item.manufacturerName,
        quantity: parseInt(item.quantity),
        calculation: calculationData,
        productName: products.find(p => p.skuId === item.skuId)?.productName || item.skuId
      };
      
      setCartItems([...cartItems.filter(ci => ci.index !== index), cartItem]);
      showToast('Added to cart successfully', 'success');
    } catch (error) {
      showToast('Error calculating order: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      showToast('Please add at least one product to cart', 'warning');
      return;
    }

    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      
      // Prepare bulk order with all cart items
      const bulkOrderItems = cartItems.map((cartItem) => {
        return {
          skuId: cartItem.skuId,
          manufacturerName: cartItem.manufacturerName,
          quantity: cartItem.quantity,
          expiry: cartItem.calculation ? new Date(cartItem.calculation.expiry).toISOString().split('T')[0] : null
        };
      });

      await manufacturerOrderAPI.placeBulkOrder({
        warehouseId,
        items: bulkOrderItems
      });
      
      showToast(`Successfully placed order for ${cartItems.length} product(s) in one PO!`, 'success');
      
      // Reset form and cart
      setOrderItems([{ skuId: '', manufacturerName: '', quantity: '' }]);
      setCalculations({});
      setCartItems([]);
      setErrors({});
      setTouched({});
    } catch (error) {
      showToast('Error placing order: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = (index) => {
    setCartItems(cartItems.filter(ci => ci.index !== index));
    const newCalculations = { ...calculations };
    delete newCalculations[index];
    setCalculations(newCalculations);
  };

  const totalPrice = cartItems.reduce((sum, cartItem) => 
    sum + (parseFloat(cartItem.calculation?.totalPrice) || 0), 0
  );

  return (
    <div className="manufacturer-order">
      <div className="page-header">
        <h1>Buy Products from Manufacturer</h1>
      </div>

      <div className="order-form-container">
        <div className="order-form">
          <h2>Place Order</h2>

          {orderItems.map((item, index) => (
            <div key={index} className="order-item-card">
              <div className="order-item-header">
                <h3>Product {index + 1}</h3>
                {orderItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeOrderItem(index)}
                    className="btn-remove"
                    disabled={loading}
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <SearchableDropdown
                    label="Select Product (SKU)"
                    options={products.map(p => ({
                      value: p.skuId,
                      label: `${p.skuId} - ${p.productName}`
                    }))}
                    value={item.skuId}
                    onChange={(value) => handleFieldChange(index, 'skuId', value)}
                    onBlur={() => handleFieldBlur(index, 'skuId')}
                    placeholder="Search and select a product..."
                    required
                    aria-required="true"
                    aria-invalid={touched[index]?.skuId && errors[index]?.skuId ? 'true' : 'false'}
                    aria-describedby={touched[index]?.skuId && errors[index]?.skuId ? `skuId-${index}-error` : undefined}
                    className={touched[index]?.skuId && errors[index]?.skuId ? 'error' : ''}
                  />
                  {touched[index]?.skuId && errors[index]?.skuId && (
                    <span id={`skuId-${index}-error`} className="error-message" role="alert">{errors[index].skuId}</span>
                  )}
                </div>

                <div className="form-group">
                  <EnumDropdown
                    label="Manufacturer"
                    options={ManufacturerNameOptions}
                    value={item.manufacturerName}
                    onChange={(value) => handleFieldChange(index, 'manufacturerName', value)}
                    onBlur={() => handleFieldBlur(index, 'manufacturerName')}
                    required
                    aria-required="true"
                    aria-invalid={touched[index]?.manufacturerName && errors[index]?.manufacturerName ? 'true' : 'false'}
                    aria-describedby={touched[index]?.manufacturerName && errors[index]?.manufacturerName ? `manufacturerName-${index}-error` : undefined}
                    className={touched[index]?.manufacturerName && errors[index]?.manufacturerName ? 'error' : ''}
                  />
                  {touched[index]?.manufacturerName && errors[index]?.manufacturerName && (
                    <span id={`manufacturerName-${index}-error`} className="error-message" role="alert">{errors[index].manufacturerName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>
                    Quantity
                    <span className="required-indicator" aria-label="required"> *</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || parseInt(value) > 0) {
                        handleFieldChange(index, 'quantity', value);
                      }
                    }}
                    onBlur={() => handleFieldBlur(index, 'quantity')}
                    required
                    aria-required="true"
                    aria-invalid={touched[index]?.quantity && errors[index]?.quantity ? 'true' : 'false'}
                    aria-describedby={touched[index]?.quantity && errors[index]?.quantity ? `quantity-${index}-error` : `quantity-${index}-help`}
                    className={touched[index]?.quantity && errors[index]?.quantity ? 'error' : ''}
                  />
                  {touched[index]?.quantity && errors[index]?.quantity && (
                    <span id={`quantity-${index}-error`} className="error-message" role="alert">{errors[index].quantity}</span>
                  )}
                  {!errors[index]?.quantity && (
                    <span id={`quantity-${index}-help`} className="helper-text">Enter the quantity as a whole number</span>
                  )}
                </div>
              </div>

              <div className="order-item-actions">
                {calculations[index] && (
                  <div className="calculation-result">
                    <div className="calculation-details">
                      <div className="calc-item">
                        <span>Price Per Unit:</span>
                        <span>${calculations[index].pricePerUnit}</span>
                      </div>
                      <div className="calc-item calc-total">
                        <span>Total Price:</span>
                        <span>${calculations[index].totalPrice}</span>
                      </div>
                      <div className="calc-item">
                        <span>Expiry Date:</span>
                        <span>{new Date(calculations[index].expiry).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                )}
                <div className="buy-button-container">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(index)}
                    className="btn-buy"
                    disabled={loading || !item.skuId || !item.manufacturerName || !item.quantity || cartItems.some(ci => ci.index === index)}
                  >
                    {cartItems.some(ci => ci.index === index) ? 'Added to Cart' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div className="form-actions">
            <button
              type="button"
              onClick={addOrderItem}
              className="btn-add-item"
              disabled={loading}
            >
              + Add Another Product
            </button>
          </div>

          {cartItems.length > 0 && (
            <div className="order-summary">
              <h3>Cart ({cartItems.length} items)</h3>
              <div className="cart-items">
                {cartItems.map((cartItem) => (
                  <div key={cartItem.index} className="cart-item">
                    <div className="cart-item-info">
                      <span className="cart-item-name">{cartItem.productName}</span>
                      <span className="cart-item-details">Qty: {cartItem.quantity} | ${parseFloat(cartItem.calculation?.totalPrice || 0).toFixed(2)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(cartItem.index)}
                      className="btn-remove-cart"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <div className="summary-total">
                <span>Total Order Value:</span>
                <span className="total-amount">${totalPrice.toFixed(2)}</span>
              </div>
              <div className="place-order-container">
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  className="btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Placing Order...' : `Place Order (${cartItems.length} items)`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ManufacturerOrder;
