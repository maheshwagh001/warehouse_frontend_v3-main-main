import React from 'react';
import './EnumDropdown.css';

/**
 * Reusable Enum Dropdown Component
 * 
 * @param {Object} props
 * @param {string} props.label - Label for the dropdown
 * @param {Array} props.options - Array of enum values or {value, label} objects
 * @param {string} props.value - Selected value
 * @param {Function} props.onChange - onChange handler
 * @param {boolean} props.required - Whether field is required
 * @param {string} props.placeholder - Placeholder text
 * @param {string} props.className - Additional CSS classes
 */
function EnumDropdown({ 
  label, 
  options, 
  value, 
  onChange,
  onBlur,
  required = false, 
  placeholder = 'Select...',
  className = '',
  'aria-required': ariaRequired,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy
}) {
  // Normalize options: if array of strings, convert to {value, label}
  const normalizedOptions = options.map(option => {
    if (typeof option === 'string') {
      // Capitalize first letter and replace underscores with spaces
      const label = option.charAt(0).toUpperCase() + option.slice(1).replace(/_/g, ' ');
      return { value: option, label };
    }
    return option;
  });

  return (
    <div className={`enum-dropdown-container ${className}`}>
      {label && (
        <label className="enum-dropdown-label" htmlFor={`enum-dropdown-${label.replace(/\s+/g, '-').toLowerCase()}`}>
          {label}
          {required && <span className="required-indicator" aria-label="required"> *</span>}
        </label>
      )}
      <select
        id={`enum-dropdown-${label?.replace(/\s+/g, '-').toLowerCase() || 'default'}`}
        className={`enum-dropdown ${className.includes('error') ? 'error' : ''}`}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        required={required}
        aria-required={ariaRequired !== undefined ? ariaRequired : required}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
      >
        <option value="">{placeholder}</option>
        {normalizedOptions.map((option, index) => (
          <option key={index} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default EnumDropdown;

// Predefined enum options for easy import
export const StorageTypeOptions = ['ambient', 'frozen', 'refrigerated'];

export const CategoryOptions = [
  'vaccine',
  'antibiotics',
  'oncology',
  'irrigationsolution',
  'diabetes',
  'skincare',
  'painrelief',
  'hearthealth',
  'eyecare'
];

export const DosageFormOptions = ['tablet', 'ointment', 'syrup', 'capsule'];

export const ConcernOptions = ['fever', 'pain', 'infection'];

export const ManufacturerNameOptions = [
  'pfizer',
  'johnsonjohnson',
  'merkcoinc',
  'novartis'
];

export const CarrierTypeOptions = ['ambient', 'frozen', 'refrigerated'];
