import React, { useState, useRef, useEffect } from 'react';
import './SearchableDropdown.css';

/**
 * Searchable Dropdown Component with search functionality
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
function SearchableDropdown({ 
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
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  // Normalize options: if array of strings, convert to {value, label}
  const normalizedOptions = options.map(option => {
    if (typeof option === 'string') {
      // Capitalize first letter and replace underscores with spaces
      const label = option.charAt(0).toUpperCase() + option.slice(1).replace(/_/g, ' ');
      return { value: option, label };
    }
    return option;
  });

  // Filter options based on search term
  const filteredOptions = normalizedOptions.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    option.value.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get selected option label
  const selectedOption = normalizedOptions.find(opt => opt.value === value);
  const displayValue = selectedOption ? selectedOption.label : placeholder;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        if (isOpen && onBlur) {
          onBlur();
        }
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onBlur]);

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className={`searchable-dropdown-container ${className}`} ref={dropdownRef}>
      {label && (
        <label className="searchable-dropdown-label">
          {label}
          {required && <span className="required-indicator" aria-label="required"> *</span>}
        </label>
      )}
      <div className={`searchable-dropdown ${className.includes('error') ? 'error' : ''}`}>
        <div
          className="searchable-dropdown-trigger"
          onClick={() => setIsOpen(!isOpen)}
          role="combobox"
          aria-expanded={isOpen}
          aria-required={ariaRequired !== undefined ? ariaRequired : required}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsOpen(!isOpen);
            } else if (e.key === 'Escape' && isOpen) {
              setIsOpen(false);
            }
          }}
        >
          <span className={value ? 'selected-value' : 'placeholder'}>
            {displayValue}
          </span>
          <span className="dropdown-arrow">{isOpen ? '▲' : '▼'}</span>
        </div>
        {isOpen && (
          <div className="searchable-dropdown-menu">
            <input
              type="text"
              className="searchable-dropdown-search"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              autoFocus
            />
            <div className="searchable-dropdown-options">
              {filteredOptions.length === 0 ? (
                <div className="searchable-dropdown-no-results">No results found</div>
              ) : (
                filteredOptions.map((option, index) => (
                  <div
                    key={index}
                    className={`searchable-dropdown-option ${value === option.value ? 'selected' : ''}`}
                    onClick={() => handleSelect(option.value)}
                  >
                    {option.label}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchableDropdown;
