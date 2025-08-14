import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useLanguage } from '../../context/LanguageContext';
import { X } from 'lucide-react';

const schema = yup.object().shape({
  name: yup.string().required('Project name is required').min(2, 'Project name must be at least 2 characters').max(100, 'Project name cannot exceed 100 characters'),
  location: yup.object().shape({
    street: yup.string().required('Street address is required'),
    city: yup.string().required('City is required'),
    state: yup.string().required('State is required'),
    pincode: yup.string().required('Pincode is required'),
    landmark: yup.string()
  }),
  totalPlotCount: yup.number().positive('Total plot count must be positive').integer('Total plot count must be a whole number').required('Total plot count is required'),
  status: yup.string().required('Project status is required'),
  description: yup.string().max(500, 'Description cannot exceed 500 characters'),
  amenities: yup.string(),
  startDate: yup.date(),
  expectedCompletionDate: yup.date().min(yup.ref('startDate'), 'Completion date must be after start date'),
  approvals: yup.array().of(
    yup.object().shape({
      approvalType: yup.string().required('Approval type is required'),
      authority: yup.string().required('Authority is required'),
      approvalNumber: yup.string(),
      approvalDate: yup.date(),
      expiryDate: yup.date()
    })
  )
});

const ProjectForm = ({ onSubmit, onClose, initialData, isLoading }) => {
  const { t } = useLanguage();
  const [approvals, setApprovals] = useState(initialData?.approvals || []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: initialData ? {
      ...initialData,
      startDate: initialData.startDate ? new Date(initialData.startDate).toISOString().split('T')[0] : '',
      expectedCompletionDate: initialData.expectedCompletionDate ? new Date(initialData.expectedCompletionDate).toISOString().split('T')[0] : '',
      amenities: Array.isArray(initialData.amenities) ? initialData.amenities.join(', ') : initialData.amenities || ''
    } : {
      name: '',
      location: { street: '', city: '', state: '', pincode: '', landmark: '' },
      totalPlotCount: '',
      status: 'Planning',
      description: '',
      amenities: '',
      startDate: '',
      expectedCompletionDate: '',
      approvals: []
    },
  });

  const addApproval = () => {
    setApprovals([...approvals, {
      approvalType: '',
      authority: '',
      approvalNumber: '',
      approvalDate: '',
      expiryDate: ''
    }]);
  };

  const removeApproval = (index) => {
    setApprovals(approvals.filter((_, i) => i !== index));
  };

  const updateApproval = (index, field, value) => {
    const updatedApprovals = [...approvals];
    updatedApprovals[index][field] = value;
    setApprovals(updatedApprovals);
  };

  const handleFormSubmit = (data) => {
    // Process amenities
    const processedData = {
      ...data,
      amenities: data.amenities ? data.amenities.split(',').map(item => item.trim()).filter(Boolean) : [],
      totalPlotCount: parseInt(data.totalPlotCount),
      approvals: approvals.filter(approval => approval.approvalType && approval.authority)
    };

    onSubmit(processedData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {initialData ? 'Edit Project' : 'Add New Project'}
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
                  Project Name *
                </label>
                <input
                  type="text"
                  {...register('name')}
                  className="input-field"
                  placeholder="Enter project name"
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Plot Count *
                </label>
                <input
                  type="number"
                  {...register('totalPlotCount')}
                  className="input-field"
                  placeholder="Enter total number of plots"
                />
                {errors.totalPlotCount && (
                  <p className="text-red-500 text-xs mt-1">{errors.totalPlotCount.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Status *
                </label>
                <select {...register('status')} className="input-field">
                  <option value="Planning">Planning</option>
                  <option value="Under Construction">Under Construction</option>
                  <option value="Ready to Move">Ready to Move</option>
                  <option value="Completed">Completed</option>
                </select>
                {errors.status && (
                  <p className="text-red-500 text-xs mt-1">{errors.status.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Location Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  {...register('location.street')}
                  className="input-field"
                  placeholder="Enter street address"
                />
                {errors.location?.street && (
                  <p className="text-red-500 text-xs mt-1">{errors.location.street.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  {...register('location.city')}
                  className="input-field"
                  placeholder="Enter city"
                />
                {errors.location?.city && (
                  <p className="text-red-500 text-xs mt-1">{errors.location.city.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State *
                </label>
                <input
                  type="text"
                  {...register('location.state')}
                  className="input-field"
                  placeholder="Enter state"
                />
                {errors.location?.state && (
                  <p className="text-red-500 text-xs mt-1">{errors.location.state.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pincode *
                </label>
                <input
                  type="text"
                  {...register('location.pincode')}
                  className="input-field"
                  placeholder="Enter pincode"
                />
                {errors.location?.pincode && (
                  <p className="text-red-500 text-xs mt-1">{errors.location.pincode.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Landmark
                </label>
                <input
                  type="text"
                  {...register('location.landmark')}
                  className="input-field"
                  placeholder="Enter landmark"
                />
              </div>
            </div>
          </div>

          {/* Project Timeline */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Project Timeline</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  {...register('startDate')}
                  className="input-field"
                />
                {errors.startDate && (
                  <p className="text-red-500 text-xs mt-1">{errors.startDate.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Completion Date
                </label>
                <input
                  type="date"
                  {...register('expectedCompletionDate')}
                  className="input-field"
                />
                {errors.expectedCompletionDate && (
                  <p className="text-red-500 text-xs mt-1">{errors.expectedCompletionDate.message}</p>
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
                  Description
                </label>
                <textarea
                  {...register('description')}
                  rows={3}
                  className="input-field"
                  placeholder="Enter project description"
                />
                {errors.description && (
                  <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amenities
                </label>
                <input
                  type="text"
                  {...register('amenities')}
                  className="input-field"
                  placeholder="Enter amenities (comma separated)"
                />
                {errors.amenities && (
                  <p className="text-red-500 text-xs mt-1">{errors.amenities.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Approvals Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Approvals</h3>
              <button
                type="button"
                onClick={addApproval}
                className="btn-secondary text-sm"
              >
                Add Approval
              </button>
            </div>
            {approvals.map((approval, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-sm font-medium text-gray-700">Approval {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeApproval(index)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Approval Type
                    </label>
                    <input
                      type="text"
                      value={approval.approvalType}
                      onChange={(e) => updateApproval(index, 'approvalType', e.target.value)}
                      className="input-field"
                      placeholder="e.g., Building Permission"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Authority
                    </label>
                    <input
                      type="text"
                      value={approval.authority}
                      onChange={(e) => updateApproval(index, 'authority', e.target.value)}
                      className="input-field"
                      placeholder="e.g., PMC"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Approval Number
                    </label>
                    <input
                      type="text"
                      value={approval.approvalNumber}
                      onChange={(e) => updateApproval(index, 'approvalNumber', e.target.value)}
                      className="input-field"
                      placeholder="Enter approval number"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Approval Date
                    </label>
                    <input
                      type="date"
                      value={approval.approvalDate}
                      onChange={(e) => updateApproval(index, 'approvalDate', e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Expiry Date
                    </label>
                    <input
                      type="date"
                      value={approval.expiryDate}
                      onChange={(e) => updateApproval(index, 'expiryDate', e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>
              </div>
            ))}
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
              {isLoading ? 'Saving...' : initialData ? 'Update Project' : 'Add Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;