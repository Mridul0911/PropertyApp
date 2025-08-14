import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { propertiesAPI, exportAPI } from '../../services/api';
import PropertyForm from '../../components/Forms/PropertyForm';
import { 
  Plus, 
  Search, 
  Download, 
  Edit, 
  Trash2,
  MapPin,
  DollarSign,
  Building
} from 'lucide-react';
import toast from 'react-hot-toast';

const Properties = () => {
  const { t } = useLanguage();
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    type: '',
    listingType: '',
    status: '',
    city: '',
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProperties: 0,
  });

  useEffect(() => {
    fetchProperties();
  }, [filters, searchTerm]);

  const fetchProperties = async (page = 1) => {
    try {
      setIsLoading(true);
      const params = {
        page,
        limit: 10,
      };
      
      // Only add non-empty filter values
      Object.keys(filters).forEach(key => {
        if (filters[key] && filters[key].trim() !== '') {
          params[key] = filters[key];
        }
      });
      
      if (searchTerm && searchTerm.trim() !== '') {
        params.keyword = searchTerm;
      }

      const response = await propertiesAPI.getAll(params);
      setProperties(response.data.properties);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching properties:', error);
      toast.error('Failed to fetch properties');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddProperty = () => {
    setEditingProperty(null);
    setShowForm(true);
  };

  const handleEditProperty = (property) => {
    setEditingProperty(property);
    setShowForm(true);
  };

  const handleDeleteProperty = async (propertyId) => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      try {
        await propertiesAPI.delete(propertyId);
        toast.success('Property deleted successfully');
        fetchProperties(pagination.currentPage);
      } catch (error) {
        console.error('Error deleting property:', error);
        toast.error('Failed to delete property');
      }
    }
  };

  const handleFormSubmit = async (data) => {
    try {
      if (editingProperty) {
        await propertiesAPI.update(editingProperty._id, data);
        toast.success('Property updated successfully');
      } else {
        await propertiesAPI.create(data);
        toast.success('Property added successfully');
      }
      setShowForm(false);
      fetchProperties(pagination.currentPage);
    } catch (error) {
      console.error('Error saving property:', error);
      toast.error('Failed to save property');
    }
  };

  const handleExport = async () => {
    try {
      const response = await exportAPI.properties();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `properties_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Properties exported successfully');
    } catch (error) {
      console.error('Error exporting properties:', error);
      toast.error('Failed to export properties');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available':
        return 'bg-green-100 text-green-800';
      case 'Sold':
        return 'bg-red-100 text-red-800';
      case 'Rented':
        return 'bg-blue-100 text-blue-800';
      case 'Under Negotiation':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Properties</h1>
          <p className="text-gray-600">Manage your property listings</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleExport}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
          <button
            onClick={handleAddProperty}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Property</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search properties..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="input-field"
          >
            <option value="">All Types</option>
            <option value="Plot">Plot</option>
            <option value="Apartment">Apartment</option>
            <option value="House">House</option>
          </select>
          <select
            value={filters.listingType}
            onChange={(e) => setFilters({ ...filters, listingType: e.target.value })}
            className="input-field"
          >
            <option value="">All Listings</option>
            <option value="Sell">For Sale</option>
            <option value="Rent">For Rent</option>
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="input-field"
          >
            <option value="">All Status</option>
            <option value="Available">Available</option>
            <option value="Sold">Sold</option>
            <option value="Rented">Rented</option>
            <option value="Under Negotiation">Under Negotiation</option>
          </select>
        </div>
      </div>

      {/* Properties Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center min-h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : properties.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => (
            <div key={property._id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{property.type}</h3>
                  <div className="flex items-center text-gray-600 text-sm mt-1">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{property.address.city}, {property.address.state}</span>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => handleEditProperty(property)}
                    className="p-1 text-gray-400 hover:text-primary-600"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteProperty(property._id)}
                    className="p-1 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Price:</span>
                  <div className="flex items-center text-primary-600 font-semibold">
                    <DollarSign className="h-4 w-4" />
                    <span>{formatCurrency(property.price)}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Listing:</span>
                  <span className="text-sm font-medium">{property.listingType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Owner:</span>
                  <span className="text-sm">{property.ownerDetails.name}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(property.status)}`}>
                  {property.status}
                </span>
                {property.isHotProperty && (
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800">
                    🔥 Hot
                  </span>
                )}
              </div>

              {property.description && (
                <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                  {property.description}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Building className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No properties</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by adding a new property.</p>
          <div className="mt-6">
            <button onClick={handleAddProperty} className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Property
            </button>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing {((pagination.currentPage - 1) * 10) + 1} to {Math.min(pagination.currentPage * 10, pagination.totalProperties)} of {pagination.totalProperties} properties
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => fetchProperties(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => fetchProperties(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Property Form Modal */}
      {showForm && (
        <PropertyForm
          onSubmit={handleFormSubmit}
          onClose={() => setShowForm(false)}
          initialData={editingProperty}
          isLoading={false}
        />
      )}
    </div>
  );
};

export default Properties;