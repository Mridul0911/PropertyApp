import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useLanguage } from '../../context/LanguageContext';
import { customersAPI, propertiesAPI, projectsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { X } from 'lucide-react';

const schema = yup.object().shape({
  customer: yup.string().required('Customer is required'),
  dealType: yup.string().required('Deal type is required'),
  property: yup.string().when('dealType', {
    is: (val) => val === 'Property Sale' || val === 'Property Rent',
    then: (schema) => schema.required('Property is required for property deals'),
    otherwise: (schema) => schema.notRequired()
  }),
  project: yup.string().when('dealType', {
    is: 'Project Unit Sale',
    then: (schema) => schema.required('Project is required for project deals'),
    otherwise: (schema) => schema.notRequired()
  }),
  dealValue: yup.number().positive('Deal value must be positive').required('Deal value is required'),
  commission: yup.object().shape({
    percentage: yup.number().min(0, 'Commission percentage cannot be negative').max(100, 'Commission percentage cannot exceed 100%'),
    amount: yup.number().min(0, 'Commission amount cannot be negative')
  }),
  paymentTerms: yup.string(),
  specialConditions: yup.string()
});

const DealForm = ({ onSubmit, onClose, initialData, isLoading }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: initialData || {
      customer: '',
      dealType: '',
      property: '',
      project: '',
      dealValue: '',
      commission: { percentage: '', amount: '' },
      paymentTerms: '',
      specialConditions: ''
    },
  });

  const watchedDealType = watch('dealType');
  const watchedDealValue = watch('dealValue');
  const watchedCommissionPercentage = watch('commission.percentage');

  useEffect(() => {
    fetchFormData();
  }, []);

  useEffect(() => {
    // Auto-calculate commission amount when percentage or deal value changes
    if (watchedDealValue && watchedCommissionPercentage) {
      const amount = (parseFloat(watchedDealValue) * parseFloat(watchedCommissionPercentage)) / 100;
      setValue('commission.amount', amount.toFixed(2));
    }
  }, [watchedDealValue, watchedCommissionPercentage, setValue]);

  const fetchFormData = async () => {
    try {
      setLoadingData(true);
      const promises = [customersAPI.getAll()];
      
      if (user.role === 'Broker') {
        promises.push(propertiesAPI.getAll());
      } else if (user.role === 'Builder') {
        promises.push(projectsAPI.getAll());
      }

      const responses = await Promise.all(promises);
      setCustomers(responses[0].data.customers || []);
      
      if (user.role === 'Broker' && responses[1]) {
        setProperties(responses[1].data.properties || []);
      } else if (user.role === 'Builder' && responses[1]) {
        setProjects(responses[1].data.projects || []);
      }
    } catch (error) {
      console.error('Error fetching form data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleFormSubmit = (data) => {
    // Clean up the data based on deal type
    const processedData = {
      ...data,
      dealValue: parseFloat(data.dealValue),
      commission: {
        percentage: data.commission.percentage ? parseFloat(data.commission.percentage) : undefined,
        amount: data.commission.amount ? parseFloat(data.commission.amount) : undefined
      }
    };

    // Remove property or project based on deal type
    if (data.dealType === 'Project Unit Sale') {
      delete processedData.property;
    } else {
      delete processedData.project;
    }

    onSubmit(processedData);
  };

  const getDealTypeOptions = () => {
    if (user.role === 'Broker') {
      return [
        { value: 'Property Sale', label: 'Property Sale' },
        { value: 'Property Rent', label: 'Property Rent' }
      ];
    } else if (user.role === 'Builder') {
      return [
        { value: 'Project Unit Sale', label: 'Project Unit Sale' }
      ];
    }
    return [];
  };

  if (loadingData) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-6">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="text-center mt-2">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {initialData ? 'Edit Deal' : 'Add New Deal'}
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
            <h3 className="text-lg font-medium text-gray-900 mb-4">Deal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer *
                </label>
                <select {...register('customer')} className="input-field">
                  <option value="">Select Customer</option>
                  {customers.map((customer) => (
                    <option key={customer._id} value={customer._id}>
                      {customer.name} - {customer.contact.phone}
                    </option>
                  ))}
                </select>
                {errors.customer && (
                  <p className="text-red-500 text-xs mt-1">{errors.customer.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deal Type *
                </label>
                <select {...register('dealType')} className="input-field">
                  <option value="">Select Deal Type</option>
                  {getDealTypeOptions().map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.dealType && (
                  <p className="text-red-500 text-xs mt-1">{errors.dealType.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Property/Project Selection */}
          {watchedDealType && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {watchedDealType === 'Project Unit Sale' ? 'Project Selection' : 'Property Selection'}
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {watchedDealType === 'Project Unit Sale' ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Project *
                    </label>
                    <select {...register('project')} className="input-field">
                      <option value="">Select Project</option>
                      {projects.map((project) => (
                        <option key={project._id} value={project._id}>
                          {project.name} - {project.location.city}
                        </option>
                      ))}
                    </select>
                    {errors.project && (
                      <p className="text-red-500 text-xs mt-1">{errors.project.message}</p>
                    )}
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Property *
                    </label>
                    <select {...register('property')} className="input-field">
                      <option value="">Select Property</option>
                      {properties.map((property) => (
                        <option key={property._id} value={property._id}>
                          {property.type} - {property.address.city} - ₹{property.price.toLocaleString()}
                        </option>
                      ))}
                    </select>
                    {errors.property && (
                      <p className="text-red-500 text-xs mt-1">{errors.property.message}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Financial Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Financial Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deal Value *
                </label>
                <input
                  type="number"
                  {...register('dealValue')}
                  className="input-field"
                  placeholder="Enter deal value"
                />
                {errors.dealValue && (
                  <p className="text-red-500 text-xs mt-1">{errors.dealValue.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Commission Percentage
                </label>
                <input
                  type="number"
                  step="0.01"
                  max="100"
                  {...register('commission.percentage')}
                  className="input-field"
                  placeholder="Enter commission %"
                />
                {errors.commission?.percentage && (
                  <p className="text-red-500 text-xs mt-1">{errors.commission.percentage.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Commission Amount
                </label>
                <input
                  type="number"
                  {...register('commission.amount')}
                  className="input-field"
                  placeholder="Auto-calculated or enter manually"
                />
                {errors.commission?.amount && (
                  <p className="text-red-500 text-xs mt-1">{errors.commission.amount.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Additional Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Terms
                </label>
                <textarea
                  {...register('paymentTerms')}
                  rows={2}
                  className="input-field"
                  placeholder="Enter payment terms"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Special Conditions
                </label>
                <textarea
                  {...register('specialConditions')}
                  rows={2}
                  className="input-field"
                  placeholder="Enter any special conditions"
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
              {isLoading ? 'Saving...' : initialData ? 'Update Deal' : 'Add Deal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DealForm;