import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useLanguage } from '../../context/LanguageContext';
import { X } from 'lucide-react';

const schema = yup.object().shape({
  name: yup.string().required('Customer name is required').min(2, 'Name must be at least 2 characters'),
  contact: yup.object().shape({
    phone: yup.string().required('Phone number is required'),
    email: yup.string().email('Invalid email format'),
    alternatePhone: yup.string()
  }),
  budget: yup.object().shape({
    min: yup.number().positive('Minimum budget must be positive').required('Minimum budget is required'),
    max: yup.number().positive('Maximum budget must be positive').required('Maximum budget is required')
  }).test('budget-range', 'Maximum budget must be greater than minimum budget', function(value) {
    return value.max > value.min;
  }),
  propertyInterest: yup.array().min(1, 'At least one property interest is required'),
  preferredLocations: yup.string(),
  requirements: yup.string().max(500, 'Requirements cannot exceed 500 characters'),
  followUpDate: yup.date().required('Follow-up date is required').min(new Date(), 'Follow-up date cannot be in the past'),
  source: yup.string().required('Lead source is required'),
  language: yup.string().required('Language is required')
});

const CustomerForm = ({ onSubmit, onClose, initialData, isLoading }) => {
  const { t } = useLanguage();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: initialData ? {
      ...initialData,
      preferredLocations: Array.isArray(initialData.preferredLocations) 
        ? initialData.preferredLocations.join(', ') 
        : initialData.preferredLocations || '',
      followUpDate: initialData.followUpDate 
        ? new Date(initialData.followUpDate).toISOString().split('T')[0] 
        : ''
    } : {
      name: '',
      contact: { phone: '', email: '', alternatePhone: '' },
      budget: { min: '', max: '' },
      propertyInterest: [],
      preferredLocations: '',
      requirements: '',
      followUpDate: '',
      source: 'Other',
      language: 'English'
    },
  });

  const watchedInterests = watch('propertyInterest') || [];

  const handleInterestChange = (interest, checked) => {
    const currentInterests = watchedInterests;
    if (checked) {
      setValue('propertyInterest', [...currentInterests, interest]);
    } else {
      setValue('propertyInterest', currentInterests.filter(item => item !== interest));
    }
  };

  const handleFormSubmit = (data) => {
    // Convert locations string to array
    const processedData = {
      ...data,
      preferredLocations: data.preferredLocations 
        ? data.preferredLocations.split(',').map(item => item.trim()).filter(Boolean)
        : [],
      // Ensure budget values are numbers
      budget: {
        min: parseFloat(data.budget.min),
        max: parseFloat(data.budget.max)
      }
    };
    
    onSubmit(processedData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {initialData ? 'Edit Customer' : 'Add New Customer'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  {...register('name')}
                  className="input-field"
                  placeholder="Enter customer name"
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  {...register('contact.phone')}
                  className="input-field"
                  placeholder="Enter phone number"
                />
                {errors.contact?.phone && (
                  <p className="text-red-500 text-xs mt-1">{errors.contact.phone.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  {...register('contact.email')}
                  className="input-field"
                  placeholder="Enter email address"
                />
                {errors.contact?.email && (
                  <p className="text-red-500 text-xs mt-1">{errors.contact.email.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Alternate Phone
                </label>
                <input
                  type="tel"
                  {...register('contact.alternatePhone')}
                  className="input-field"
                  placeholder="Enter alternate phone"
                />
              </div>
            </div>
          </div>

          {/* Budget Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Budget Range</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Budget *
                </label>
                <input
                  type="number"
                  {...register('budget.min')}
                  className="input-field"
                  placeholder="Enter minimum budget"
                />
                {errors.budget?.min && (
                  <p className="text-red-500 text-xs mt-1">{errors.budget.min.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Maximum Budget *
                </label>
                <input
                  type="number"
                  {...register('budget.max')}
                  className="input-field"
                  placeholder="Enter maximum budget"
                />
                {errors.budget?.max && (
                  <p className="text-red-500 text-xs mt-1">{errors.budget.max.message}</p>
                )}
              </div>
            </div>
            {errors.budget && (
              <p className="text-red-500 text-xs mt-1">{errors.budget.message}</p>
            )}
          </div>

          {/* Property Interest */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Property Interest *</h3>
            <div className="flex flex-wrap gap-4">
              {['Plot', 'Apartment', 'House'].map((interest) => (
                <label key={interest} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={watchedInterests.includes(interest)}
                    onChange={(e) => handleInterestChange(interest, e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">{interest}</span>
                </label>
              ))}
            </div>
            {errors.propertyInterest && (
              <p className="text-red-500 text-xs mt-1">{errors.propertyInterest.message}</p>
            )}
          </div>

          {/* Additional Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preferred Locations
                </label>
                <input
                  type="text"
                  {...register('preferredLocations')}
                  className="input-field"
                  placeholder="Enter preferred locations (comma separated)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Requirements
                </label>
                <textarea
                  {...register('requirements')}
                  rows={3}
                  className="input-field"
                  placeholder="Enter specific requirements"
                />
                {errors.requirements && (
                  <p className="text-red-500 text-xs mt-1">{errors.requirements.message}</p>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Follow-up Date *
                  </label>
                  <input
                    type="date"
                    {...register('followUpDate')}
                    className="input-field"
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {errors.followUpDate && (
                    <p className="text-red-500 text-xs mt-1">{errors.followUpDate.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lead Source *
                  </label>
                  <select {...register('source')} className="input-field">
                    <option value="Website">Website</option>
                    <option value="Referral">Referral</option>
                    <option value="Advertisement">Advertisement</option>
                    <option value="Walk-in">Walk-in</option>
                    <option value="Social Media">Social Media</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.source && (
                    <p className="text-red-500 text-xs mt-1">{errors.source.message}</p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preferred Language *
                </label>
                <select {...register('language')} className="input-field">
                  <option value="English">English</option>
                  <option value="Hindi">हिंदी</option>
                </select>
                {errors.language && (
                  <p className="text-red-500 text-xs mt-1">{errors.language.message}</p>
                )}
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
              {isLoading ? 'Saving...' : initialData ? 'Update Customer' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerForm;