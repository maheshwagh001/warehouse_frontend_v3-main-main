import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { productAPI } from '../services/api';
import { useToast } from '../components/Toast';
import EnumDropdown, { 
  CategoryOptions, 
  StorageTypeOptions, 
  DosageFormOptions, 
  ConcernOptions 
} from '../components/EnumDropdown';
import SearchableDropdown from '../components/SearchableDropdown';
import './ProductManagement.css';

function ProductManagement() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    skuId: '',
    productName: '',
    manufacturerName: '',
    category: '',
    description: '',
    storageType: '',
    price: '',
    profitMargin: '5.00',
    requiredPrescription: false,
    url: '',
    dosageForm: '',
    thresholdQuantity: '',
    strength: '',
    concern: '',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStorageType, setFilterStorageType] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const response = await productAPI.getAll(warehouseId);
      setProducts(response.data || []);
    } catch (error) {
      console.error('Error loading products:', error);
      showToast('Error loading products: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const validateField = (name, value) => {
    const newErrors = { ...errors };
    
    switch (name) {
      case 'skuId':
        if (!value || value.trim() === '') {
          newErrors.skuId = 'SKU ID is required';
        } else {
          delete newErrors.skuId;
        }
        break;
      case 'productName':
        if (!value || value.trim() === '') {
          newErrors.productName = 'Product Name is required';
        } else if (!/^[a-zA-Z0-9\s]+$/.test(value)) {
          newErrors.productName = 'Product Name cannot contain special characters';
        } else {
          delete newErrors.productName;
        }
        break;
      case 'manufacturerName':
        if (!value || value.trim() === '') {
          newErrors.manufacturerName = 'Manufacturer Name is required';
        } else {
          delete newErrors.manufacturerName;
        }
        break;
      case 'category':
        if (!value) {
          newErrors.category = 'Category is required';
        } else {
          delete newErrors.category;
        }
        break;
      case 'storageType':
        if (!value) {
          newErrors.storageType = 'Storage Type is required';
        } else {
          delete newErrors.storageType;
        }
        break;
      case 'dosageForm':
        if (!value) {
          newErrors.dosageForm = 'Dosage Form is required';
        } else {
          delete newErrors.dosageForm;
        }
        break;
      case 'concern':
        if (!value) {
          newErrors.concern = 'Concern is required';
        } else {
          delete newErrors.concern;
        }
        break;
      case 'price':
        if (!value || value <= 0) {
          newErrors.price = 'Price must be greater than 0';
        } else {
          delete newErrors.price;
        }
        break;
      case 'thresholdQuantity':
        if (!value || value <= 0) {
          newErrors.thresholdQuantity = 'Threshold Quantity must be greater than 0';
        } else {
          delete newErrors.thresholdQuantity;
        }
        break;
      case 'description':
        if (!value || value.trim() === '') {
          newErrors.description = 'Description is required';
        } else {
          delete newErrors.description;
        }
        break;
      case 'strength':
        if (!value || value.trim() === '') {
          newErrors.strength = 'Strength is required';
        } else {
          delete newErrors.strength;
        }
        break;
      case 'url':
        if (!value || value.trim() === '') {
          newErrors.url = 'URL is required';
        } else if (!/^https?:\/\/.+/.test(value)) {
          newErrors.url = 'URL must be a valid http or https URL';
        } else {
          delete newErrors.url;
        }
        break;
      default:
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFieldChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
    setTouched({ ...touched, [name]: true });
    validateField(name, value);
  };

  const handleFieldBlur = (name) => {
    setTouched({ ...touched, [name]: true });
    validateField(name, formData[name]);
  };

  const validateForm = () => {
    const fields = ['skuId', 'productName', 'manufacturerName', 'category', 'storageType', 
                    'dosageForm', 'concern', 'price', 'thresholdQuantity', 'description', 
                    'strength'];
    let isValid = true;
    
    fields.forEach(field => {
      if (!validateField(field, formData[field])) {
        isValid = false;
      }
    });
    
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showToast('Please fix all validation errors', 'error');
      return;
    }
    
    setLoading(true);
    try {
      const warehouseId = localStorage.getItem('warehouseId') || '001';
      const productData = {
        ...formData,
        warehouseId,
        quantity: 0,
        price: parseFloat(formData.price),
        profitMargin: parseFloat(formData.profitMargin),
        thresholdQuantity: parseInt(formData.thresholdQuantity),
      };

      if (editingProduct) {
        await productAPI.update(editingProduct.skuId, productData);
        showToast('Product updated successfully!', 'success');
      } else {
        await productAPI.create(productData);
        showToast('Product created successfully!', 'success');
      }
      
      resetForm();
      loadProducts();
    } catch (error) {
      showToast('Error saving product: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      skuId: '',
      productName: '',
      manufacturerName: '',
      category: '',
      description: '',
      storageType: '',
      price: '',
      profitMargin: '5.00',
      requiredPrescription: false,
      url: '',
      dosageForm: '',
      thresholdQuantity: '',
      strength: '',
      concern: '',
    });
    setErrors({});
    setTouched({});
    setEditingProduct(null);
    setShowForm(false);
  };

  const handleFormToggle = () => {
    if (showForm) {
      resetForm();
    } else {
      resetForm(); // Clear form when opening
      setShowForm(true);
    }
  };

  const handleEdit = (product) => {
    setFormData({
      skuId: product.skuId,
      productName: product.productName,
      manufacturerName: product.manufacturerName,
      category: product.category,
      description: product.description || '',
      storageType: product.storageType,
      price: product.price.toString(),
      profitMargin: product.profitMargin?.toString() || '5.00',
      requiredPrescription: product.requiredPrescription || false,
      url: product.url || '',
      dosageForm: product.dosageForm,
      thresholdQuantity: product.thresholdQuantity.toString(),
      strength: product.strength || '',
      concern: product.concern,
    });
    setEditingProduct(product);
    setErrors({});
    setTouched({});
    setShowForm(true);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.skuId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.manufacturerName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || 
      product.category?.toLowerCase() === filterCategory.toLowerCase();
    const matchesStorage = filterStorageType === 'all' || 
      product.storageType?.toLowerCase() === filterStorageType.toLowerCase();
    
    return matchesSearch && matchesCategory && matchesStorage;
  });

  return (
    <div className="product-management">
      <div className="page-header">
        <h1>Product Management</h1>
        <button 
          className="btn-primary" 
          onClick={handleFormToggle}
        >
          {showForm ? 'Cancel' : '+ Add Product'}
        </button>
      </div>

      {showForm && (
        <div className="product-form-container">
          <form onSubmit={handleSubmit} className="product-form">
            <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
            
            <div className="form-grid">
              <div className="form-group">
                <label>
                  SKU ID
                  <span className="required-indicator" aria-label="required"> *</span>
                </label>
                <input
                  type="text"
                  value={formData.skuId}
                  onChange={(e) => handleFieldChange('skuId', e.target.value)}
                  onBlur={(e) => validateField('skuId', e.target.value)}
                  required
                  disabled={!!editingProduct}
                  aria-required="true"
                  aria-invalid={touched.skuId && errors.skuId ? 'true' : 'false'}
                  aria-describedby={touched.skuId && errors.skuId ? 'skuId-error' : undefined}
                  className={touched.skuId && errors.skuId ? 'error' : ''}
                />
                {touched.skuId && errors.skuId && (
                  <span id="skuId-error" className="error-message" role="alert">{errors.skuId}</span>
                )}
              </div>

              <div className="form-group">
                <label>
                  Product Name
                  <span className="required-indicator" aria-label="required"> *</span>
                </label>
                <input
                  type="text"
                  value={formData.productName}
                  onChange={(e) => handleFieldChange('productName', e.target.value)}
                  onBlur={(e) => validateField('productName', e.target.value)}
                  required
                  aria-required="true"
                  aria-invalid={touched.productName && errors.productName ? 'true' : 'false'}
                  aria-describedby={touched.productName && errors.productName ? 'productName-error' : undefined}
                  className={touched.productName && errors.productName ? 'error' : ''}
                />
                {touched.productName && errors.productName && (
                  <span id="productName-error" className="error-message" role="alert">{errors.productName}</span>
                )}
              </div>

              <div className="form-group">
                <label>
                  Manufacturer Name
                  <span className="required-indicator" aria-label="required"> *</span>
                </label>
                <input
                  type="text"
                  value={formData.manufacturerName}
                  onChange={(e) => handleFieldChange('manufacturerName', e.target.value)}
                  onBlur={(e) => validateField('manufacturerName', e.target.value)}
                  required
                  aria-required="true"
                  aria-invalid={touched.manufacturerName && errors.manufacturerName ? 'true' : 'false'}
                  aria-describedby={touched.manufacturerName && errors.manufacturerName ? 'manufacturerName-error' : undefined}
                  className={touched.manufacturerName && errors.manufacturerName ? 'error' : ''}
                />
                {touched.manufacturerName && errors.manufacturerName && (
                  <span id="manufacturerName-error" className="error-message" role="alert">{errors.manufacturerName}</span>
                )}
              </div>

              <div className="form-group">
                <label>
                  Category
                  <span className="required-indicator" aria-label="required"> *</span>
                </label>
                <div>
                  <SearchableDropdown
                    options={CategoryOptions}
                    value={formData.category}
                    onChange={(value) => {
                      handleFieldChange('category', value);
                      setTouched({ ...touched, category: true });
                    }}
                    onBlur={() => handleFieldBlur('category')}
                    required
                    aria-required="true"
                    aria-invalid={touched.category && errors.category ? 'true' : 'false'}
                    aria-describedby={touched.category && errors.category ? 'category-error' : undefined}
                    className={touched.category && errors.category ? 'error' : ''}
                  />
                  {touched.category && errors.category && (
                    <span id="category-error" className="error-message" role="alert">{errors.category}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>
                  Storage Type
                  <span className="required-indicator" aria-label="required"> *</span>
                </label>
                <div>
                  <SearchableDropdown
                    options={StorageTypeOptions}
                    value={formData.storageType}
                    onChange={(value) => {
                      handleFieldChange('storageType', value);
                      setTouched({ ...touched, storageType: true });
                    }}
                    onBlur={() => handleFieldBlur('storageType')}
                    required
                    aria-required="true"
                    aria-invalid={touched.storageType && errors.storageType ? 'true' : 'false'}
                    aria-describedby={touched.storageType && errors.storageType ? 'storageType-error' : undefined}
                    className={touched.storageType && errors.storageType ? 'error' : ''}
                  />
                  {touched.storageType && errors.storageType && (
                    <span id="storageType-error" className="error-message" role="alert">{errors.storageType}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>
                  Dosage Form
                  <span className="required-indicator" aria-label="required"> *</span>
                </label>
                <div>
                  <SearchableDropdown
                    options={DosageFormOptions}
                    value={formData.dosageForm}
                    onChange={(value) => {
                      handleFieldChange('dosageForm', value);
                      setTouched({ ...touched, dosageForm: true });
                    }}
                    onBlur={() => handleFieldBlur('dosageForm')}
                    required
                    aria-required="true"
                    aria-invalid={touched.dosageForm && errors.dosageForm ? 'true' : 'false'}
                    aria-describedby={touched.dosageForm && errors.dosageForm ? 'dosageForm-error' : undefined}
                    className={touched.dosageForm && errors.dosageForm ? 'error' : ''}
                  />
                  {touched.dosageForm && errors.dosageForm && (
                    <span id="dosageForm-error" className="error-message" role="alert">{errors.dosageForm}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>
                  Concern
                  <span className="required-indicator" aria-label="required"> *</span>
                </label>
                <div>
                  <SearchableDropdown
                    options={ConcernOptions}
                    value={formData.concern}
                    onChange={(value) => {
                      handleFieldChange('concern', value);
                      setTouched({ ...touched, concern: true });
                    }}
                    onBlur={() => handleFieldBlur('concern')}
                    required
                    aria-required="true"
                    aria-invalid={touched.concern && errors.concern ? 'true' : 'false'}
                    aria-describedby={touched.concern && errors.concern ? 'concern-error' : undefined}
                    className={touched.concern && errors.concern ? 'error' : ''}
                  />
                  {touched.concern && errors.concern && (
                    <span id="concern-error" className="error-message" role="alert">{errors.concern}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>
                  Price (USD)
                  <span className="required-indicator" aria-label="required"> *</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={formData.price}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || parseFloat(value) >= 0) {
                      handleFieldChange('price', value);
                    }
                  }}
                  onBlur={(e) => handleFieldBlur('price')}
                  required
                  aria-required="true"
                  aria-invalid={touched.price && errors.price ? 'true' : 'false'}
                  aria-describedby={touched.price && errors.price ? 'price-error' : undefined}
                  className={touched.price && errors.price ? 'error' : ''}
                />
                {touched.price && errors.price && (
                  <span id="price-error" className="error-message" role="alert">{errors.price}</span>
                )}
                <span className="helper-text">Enter the price in USD format (e.g., 10.99)</span>
              </div>

              

              <div className="form-group">
                <label>
                  Threshold Quantity
                  <span className="required-indicator" aria-label="required"> *</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.thresholdQuantity}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || parseInt(value) > 0) {
                      handleFieldChange('thresholdQuantity', value);
                    }
                  }}
                  onBlur={(e) => handleFieldBlur('thresholdQuantity')}
                  required
                  aria-required="true"
                  aria-invalid={touched.thresholdQuantity && errors.thresholdQuantity ? 'true' : 'false'}
                  aria-describedby={touched.thresholdQuantity && errors.thresholdQuantity ? 'thresholdQuantity-error' : 'thresholdQuantity-help'}
                  className={touched.thresholdQuantity && errors.thresholdQuantity ? 'error' : ''}
                />
                {touched.thresholdQuantity && errors.thresholdQuantity && (
                  <span id="thresholdQuantity-error" className="error-message" role="alert">{errors.thresholdQuantity}</span>
                )}
                {!errors.thresholdQuantity && (
                  <span id="thresholdQuantity-help" className="helper-text">Minimum quantity before low stock alert</span>
                )}
              </div>

              <div className="form-group">
                <label>
                  Strength
                  <span className="required-indicator" aria-label="required"> *</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., 500mg, 50ml"
                  value={formData.strength}
                  onChange={(e) => handleFieldChange('strength', e.target.value)}
                  onBlur={(e) => handleFieldBlur('strength')}
                  required
                  aria-required="true"
                  aria-invalid={touched.strength && errors.strength ? 'true' : 'false'}
                  aria-describedby={touched.strength && errors.strength ? 'strength-error' : 'strength-help'}
                  className={touched.strength && errors.strength ? 'error' : ''}
                />
                {touched.strength && errors.strength && (
                  <span id="strength-error" className="error-message" role="alert">{errors.strength}</span>
                )}
                {!errors.strength && (
                  <span id="strength-help" className="helper-text">Product strength or dosage information</span>
                )}
              </div>

              <div className="form-group full-width">
                <label>
                  Description
                  <span className="required-indicator" aria-label="required"> *</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleFieldChange('description', e.target.value)}
                  onBlur={(e) => handleFieldBlur('description')}
                  rows="3"
                  required
                  aria-required="true"
                  aria-invalid={touched.description && errors.description ? 'true' : 'false'}
                  aria-describedby={touched.description && errors.description ? 'description-error' : 'description-help'}
                  className={touched.description && errors.description ? 'error' : ''}
                />
                {touched.description && errors.description && (
                  <span id="description-error" className="error-message" role="alert">{errors.description}</span>
                )}
                {!errors.description && (
                  <span id="description-help" className="helper-text">Provide a detailed description of the product</span>
                )}
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.requiredPrescription}
                    onChange={(e) => handleFieldChange('requiredPrescription', e.target.checked)}
                  />
                  Required Prescription
                </label>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" onClick={resetForm} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Saving...' : editingProduct ? 'Update Product' : 'Add Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="products-table-container">
        <div className="table-header">
          <h2>All Products</h2>
          <div className="filters">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="search-input"
            />
            <select
              value={filterCategory}
              onChange={(e) => {
                setFilterCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="filter-select"
            >
              <option value="all">All Categories</option>
              {CategoryOptions.map(opt => {
                const value = typeof opt === 'string' ? opt : opt.value;
                const label = typeof opt === 'string' ? 
                  opt.charAt(0).toUpperCase() + opt.slice(1).replace(/([A-Z])/g, ' $1').trim() : 
                  opt.label;
                return <option key={value} value={value}>{label}</option>;
              })}
            </select>
            <select
              value={filterStorageType}
              onChange={(e) => {
                setFilterStorageType(e.target.value);
                setCurrentPage(1);
              }}
              className="filter-select"
            >
              <option value="all">All Storage Types</option>
              {StorageTypeOptions.map(opt => {
                const value = typeof opt === 'string' ? opt : opt.value;
                const label = typeof opt === 'string' ? 
                  opt.charAt(0).toUpperCase() + opt.slice(1) : 
                  opt.label;
                return <option key={value} value={value}>{label}</option>;
              })}
            </select>
          </div>
        </div>
        
        {loading && !showForm ? (
          <div className="loading">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">No products found. Add your first product above.</div>
        ) : (
          <>
            <div className="table-info-note">
              <span className="info-icon">ℹ️</span>
              <span className="info-text">Quantities shown in <span className="red-quantity-example">red</span> indicate low stock (quantity below threshold)</span>
            </div>
            <table className="products-table">
              <thead>
                <tr>
                  <th>SKU ID</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Storage</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Threshold</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts
                  .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                  .map((product) => (
                  <tr key={product.skuId}>
                    <td>{product.skuId}</td>
                    <td>
                      <button
                        className="product-name-link"
                        onClick={() => navigate(`/product-details/${product.skuId}`)}
                      >
                        {product.productName}
                      </button>
                    </td>
                    <td>{product.category}</td>
                    <td>{product.storageType}</td>
                    <td>
                      <span className={product.quantity <= product.thresholdQuantity ? 'low-stock' : ''}>
                        {product.quantity}
                      </span>
                    </td>
                    <td>${product.price}</td>
                    <td>{product.thresholdQuantity}</td>
                    <td>
                      <button 
                        className="btn-edit"
                        onClick={() => handleEdit(product)}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn-edit"
                        onClick={() => handleEdit(product)}
                      >
                        delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {Math.ceil(filteredProducts.length / itemsPerPage) > 1 && (
              <div className="pagination">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  Previous
                </button>
                <span className="pagination-info">
                  Page {currentPage} of {Math.ceil(filteredProducts.length / itemsPerPage)}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(Math.ceil(filteredProducts.length / itemsPerPage), prev + 1))}
                  disabled={currentPage === Math.ceil(filteredProducts.length / itemsPerPage)}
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

export default ProductManagement;
