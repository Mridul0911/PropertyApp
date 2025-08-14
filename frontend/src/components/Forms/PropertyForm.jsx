import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useLanguage } from '../../context/LanguageContext';
import { X } from 'lucide-react';

const PropertyForm = ({ onSubmit, onClose, initialData, isLoading }) => {
  const { t } = useLanguage();
  const [propertyType, setPropertyType] = useState(initialData?.type || '');

  // Complete schema with conditional validation
  const schema = yup.object().shape({
    type: yup.string().required('Property type is required'),
    address: yup.object().shape({
      street: yup.string().required('Street address is required'),
      city: yup.string().required('City is required'),
      state: yup.string().required('State is required'),
      pincode: yup.string().required('Pincode is required'),
      landmark: yup.string()
    }),
    listingType: yup.string().required('Listing type is required'),
    price: yup.number().positive('Price must be positive').required('Price is required'),
    ownerDetails: yup.object().shape({
      name: yup.string().required('Owner name is required'),
      contact: yup.string().required('Owner contact is required'),
      email: yup.string().email('Invalid email format')
    }),
    isHotProperty: yup.boolean(),
    description: yup.string(),
    
    // Apartment fields
    towers: yup.number().when('type', {
      is: 'Apartment',
      then: (schema) => schema.positive().integer().required('Number of towers is required'),
      otherwise: (schema) => schema.notRequired()
    }),
    floorsPerTower: yup.number().when('type', {
      is: 'Apartment',
      then: (schema) => schema.positive().integer().required('Floors per tower is required'),
      otherwise: (schema) => schema.notRequired()
    }),
    totalUnits: yup.number().when('type', {
      is: 'Apartment',
      then: (schema) => schema.positive().integer().required('Total units is required'),
      otherwise: (schema) => schema.notRequired()
    }),
    parkingSpaces: yup.number().when('type', {
      is: 'Apartment',
      then: (schema) => schema.min(0).integer(),
      otherwise: (schema) => schema.notRequired()
    }),
    
    // Plot fields
    size: yup.string().when('type', {
      is: 'Plot',
      then: (schema) => schema.required('Plot size is required'),
      otherwise: (schema) => schema.notRequired()
    }),
    facing: yup.string().when('type', {
      is: 'Plot',
      then: (schema) => schema.required('Facing direction is required'),
      otherwise: (schema) => schema.notRequired()
    }),
    isCorner: yup.boolean(),
    hasGarden: yup.boolean(),
    vastuCompliant: yup.boolean(),
    
    // House fields
    floors: yup.number().when('type', {
      is: 'House',
      then: (schema) => schema.positive().integer().required('Number of floors is required'),
      otherwise: (schema) => schema.notRequired()
    }),
    builtUpArea: yup.string().when('type', {
      is: 'House',
      then: (schema) => schema.required('Built-up area is required'),
      otherwise: (schema) => schema.notRequired()
    }),
    furnishingStatus: yup.string().when('type', {
      is: 'House',
      then: (schema) => schema.required('Furnishing status is required'),
      otherwise: (schema) => schema.notRequired()
    }),
    hasParking: yup.boolean(),
  });

  const form = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: initialData || {
      type: '',
      address: { street: '', city: '', state: '', pincode: '', landmark: '' },
      listingType: '',
      price: '',
      ownerDetails: { name: '', contact: '', email: '' },
      isHotProperty: false,
      description: '',
    },
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
    clearErrors,
  } = form;

  const watchedType = watch('type');

  useEffect(() => {
    if (watchedType !== propertyType) {
      setPropertyType(watchedType);
    }
  }, [watchedType, propertyType]);

  const renderTypeSpecificFields = () => {
    switch (propertyType) {
      case 'Apartment':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Number of Towers *
              </label>
              <input
                type="number"
                {...register('towers')}
                className="input-field"
                placeholder="e.g., 2"
              />
              {errors.towers && (
                <p className="text-red-500 text-xs mt-1">{errors.towers.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Floors per Tower *
              </label>
              <input
                type="number"
                {...register('floorsPerTower')}
                className="input-field"
                placeholder="e.g., 15"
              />
              {errors.floorsPerTower && (
                <p className="text-red-500 text-xs mt-1">{errors.floorsPerTower.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Units *
              </label>
              <input
                type="number"
                {...register('totalUnits')}
                className="input-field"
                placeholder="e.g., 60"
              />
              {errors.totalUnits && (
                <p className="text-red-500 text-xs mt-1">{errors.totalUnits.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Parking Spaces
              </label>
              <input
                type="number"
                {...register('parkingSpaces')}
                className="input-field"
                placeholder="e.g., 80"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amenities
              </label>
              <input
                type="text"
                {...register('amenities')}
                className="input-field"
                placeholder="Swimming Pool, Gym, Club House (comma separated)"
              />
            </div>
          </div>
        );

      case 'Plot':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Plot Size *
              </label>
              <input
                type="text"
                {...register('size')}
                className="input-field"
                placeholder="e.g., 1200 sq ft"
              />
              {errors.size && (
                <p className="text-red-500 text-xs mt-1">{errors.size.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Facing Direction *
              </label>
              <select {...register('facing')} className="input-field">
                <option value="">Select Facing</option>
                <option value="North">North</option>
                <option value="South">South</option>
                <option value="East">East</option>
                <option value="West">West</option>
                <option value="North-East">North-East</option>
                <option value="North-West">North-West</option>
                <option value="South-East">South-East</option>
                <option value="South-West">South-West</option>
              </select>
              {errors.facing && (
                <p className="text-red-500 text-xs mt-1">{errors.facing.message}</p>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  {...register('isCorner')}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700">Corner Plot</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  {...register('hasGarden')}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700">Has Garden</span>
              </label>
            </div>
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  {...register('vastuCompliant')}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700">Vastu Compliant</span>
              </label>
            </div>
          </div>
        );

      case 'House':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Number of Floors *
              </label>
              <input
                type="number"
                {...register('floors')}
                className="input-field"
                placeholder="e.g., 2"
              />
              {errors.floors && (
                <p className="text-red-500 text-xs mt-1">{errors.floors.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Built-up Area *
              </label>
              <input
                type="text"
                {...register('builtUpArea')}
                className="input-field"
                placeholder="e.g., 2400 sq ft"
              />
              {errors.builtUpArea && (
                <p className="text-red-500 text-xs mt-1">{errors.builtUpArea.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Furnishing Status *
              </label>
              <select {...register('furnishingStatus')} className="input-field">
                <option value="">Select Status</option>
                <option value="Furnished">Furnished</option>
                <option value="Semi-Furnished">Semi-Furnished</option>
                <option value="Unfurnished">Unfurnished</option>
              </select>
              {errors.furnishingStatus && (
                <p className="text-red-500 text-xs mt-1">{errors.furnishingStatus.message}</p>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  {...register('hasParking')}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700">Has Parking</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  {...register('hasGarden')}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700">Has Garden</span>
              </label>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const handleFormSubmit = (data) => {
    // Process amenities if it's a string
    if (data.amenities && typeof data.amenities === 'string') {
      data.amenities = data.amenities.split(',').map(item => item.trim()).filter(Boolean);
    }
    onSubmit(data);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {initialData ? 'Edit Property' : 'Add New Property'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="p-6 space-y-6">
          {/* Property Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Property Type *
            </label>
            <select {...register('type')} className="input-field">
              <option value="">Select Property Type</option>
              <option value="Plot">Plot</option>
              <option value="Apartment">Apartment</option>
              <option value="House">House</option>
            </select>
            {errors.type && (
              <p className="text-red-500 text-xs mt-1">{errors.type.message}</p>
            )}
          </div>

          {/* Address Section */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Address Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  {...register('address.street')}
                  className="input-field"
                  placeholder="Enter street address"
                />
                {errors.address?.street && (
                  <p className="text-red-500 text-xs mt-1">{errors.address.street.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  {...register('address.city')}
                  className="input-field"
                  placeholder="Enter city"
                />
                {errors.address?.city && (
                  <p className="text-red-500 text-xs mt-1">{errors.address.city.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State *
                </label>
                <input
                  type="text"
                  {...register('address.state')}
                  className="input-field"
                  placeholder="Enter state"
                />
                {errors.address?.state && (
                  <p className="text-red-500 text-xs mt-1">{errors.address.state.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pincode *
                </label>
                <input
                  type="text"
                  {...register('address.pincode')}
                  className="input-field"
                  placeholder="Enter pincode"
                />
                {errors.address?.pincode && (
                  <p className="text-red-500 text-xs mt-1">{errors.address.pincode.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Landmark
                </label>
                <input
                  type="text"
                  {...register('address.landmark')}
                  className="input-field"
                  placeholder="Enter landmark"
                />
              </div>
            </div>
          </div>

          {/* Basic Property Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Property Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Listing Type *
                </label>
                <select {...register('listingType')} className="input-field">
                  <option value="">Select Type</option>
                  <option value="Sell">For Sale</option>
                  <option value="Rent">For Rent</option>
                </select>
                {errors.listingType && (
                  <p className="text-red-500 text-xs mt-1">{errors.listingType.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price *
                </label>
                <input
                  type="number"
                  {...register('price')}
                  className="input-field"
                  placeholder="Enter price"
                />
                {errors.price && (
                  <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Owner Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Owner Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Owner Name *
                </label>
                <input
                  type="text"
                  {...register('ownerDetails.name')}
                  className="input-field"
                  placeholder="Enter owner name"
                />
                {errors.ownerDetails?.name && (
                  <p className="text-red-500 text-xs mt-1">{errors.ownerDetails.name.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Owner Contact *
                </label>
                <input
                  type="text"
                  {...register('ownerDetails.contact')}
                  className="input-field"
                  placeholder="Enter contact number"
                />
                {errors.ownerDetails?.contact && (
                  <p className="text-red-500 text-xs mt-1">{errors.ownerDetails.contact.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Owner Email
                </label>
                <input
                  type="email"
                  {...register('ownerDetails.email')}
                  className="input-field"
                  placeholder="Enter email address"
                />
              </div>
            </div>
          </div>

          {/* Type-specific fields */}
          {propertyType && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {propertyType} Specific Details
              </h3>
              {renderTypeSpecificFields()}
            </div>
          )}

          {/* Additional Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Details</h3>
            <div className="space-y-4">
              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    {...register('isHotProperty')}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Mark as Hot Property</span>
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  {...register('description')}
                  rows={3}
                  className="input-field"
                  placeholder="Enter property description"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : initialData ? 'Update Property' : 'Add Property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PropertyForm;