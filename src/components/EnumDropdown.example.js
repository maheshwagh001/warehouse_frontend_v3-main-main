// Example usage of EnumDropdown component

import React, { useState } from 'react';
import EnumDropdown, { 
  StorageTypeOptions, 
  CategoryOptions, 
  DosageFormOptions,
  ConcernOptions,
  ManufacturerNameOptions,
  CarrierTypeOptions
} from './EnumDropdown';

function ExampleForm() {
  const [storageType, setStorageType] = useState('');
  const [category, setCategory] = useState('');
  const [dosageForm, setDosageForm] = useState('');
  const [concern, setConcern] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [carrierType, setCarrierType] = useState('');

  return (
    <form>
      {/* Storage Type Dropdown */}
      <EnumDropdown
        label="Storage Type"
        options={StorageTypeOptions}
        value={storageType}
        onChange={setStorageType}
        required
        placeholder="Select storage type..."
      />

      {/* Category Dropdown */}
      <EnumDropdown
        label="Product Category"
        options={CategoryOptions}
        value={category}
        onChange={setCategory}
        required
      />

      {/* Dosage Form Dropdown */}
      <EnumDropdown
        label="Dosage Form"
        options={DosageFormOptions}
        value={dosageForm}
        onChange={setDosageForm}
        required
      />

      {/* Concern Dropdown */}
      <EnumDropdown
        label="Concern"
        options={ConcernOptions}
        value={concern}
        onChange={setConcern}
        required
      />

      {/* Manufacturer Dropdown */}
      <EnumDropdown
        label="Manufacturer"
        options={ManufacturerNameOptions}
        value={manufacturer}
        onChange={setManufacturer}
        required
      />

      {/* Carrier Type Dropdown */}
      <EnumDropdown
        label="Carrier Type"
        options={CarrierTypeOptions}
        value={carrierType}
        onChange={setCarrierType}
        required
      />

      {/* Custom Options Example */}
      <EnumDropdown
        label="Custom Options"
        options={[
          { value: 'option1', label: 'Option 1' },
          { value: 'option2', label: 'Option 2' },
          { value: 'option3', label: 'Option 3' }
        ]}
        value={''}
        onChange={(value) => console.log('Selected:', value)}
      />
    </form>
  );
}

export default ExampleForm;
