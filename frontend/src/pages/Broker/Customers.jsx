import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { customersAPI } from '../../services/api';
import CustomerForm from '../../components/Forms/CustomerForm';
import { Users, Plus, Search, Phone, Mail } from 'lucide-react';
import toast from 'react-hot-toast';

const Customers = () => {
  const { t } = useLanguage();
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setIsLoading(true);
      const response = await customersAPI.getAll();
      setCustomers(response.data.customers);
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast.error('Failed to fetch customers');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCustomer = () => {
    setEditingCustomer(null);
    setShowForm(true);
  };

  const handleEditCustomer = (customer) => {
    setEditingCustomer(customer);
    setShowForm(true);
  };

  const handleFormSubmit = async (data) => {
    try {
      setFormLoading(true);
      if (editingCustomer) {
        await customersAPI.update(editingCustomer._id, data);
        toast.success('Customer updated successfully');
      } else {
        await customersAPI.create(data);
        toast.success('Customer added successfully');
      }
      setShowForm(false);
      fetchCustomers();
    } catch (error) {
      console.error('Error saving customer:', error);
      toast.error('Failed to save customer');
    } finally {
      setFormLoading(false);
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
      case 'Interested':
        return 'bg-green-100 text-green-800';
      case 'New Lead':
        return 'bg-blue-100 text-blue-800';
      case 'Contacted':
        return 'bg-yellow-100 text-yellow-800';
      case 'Deal Closed':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-600">Manage your customer relationships</p>
        </div>
        <button 
          onClick={handleAddCustomer}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search customers..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Customers List */}
      {customers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {customers.map((customer) => (
            <div key={customer._id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{customer.name}</h3>
                  <div className="flex items-center text-gray-600 text-sm mt-1">
                    <Phone className="h-4 w-4 mr-1" />
                    <span>{customer.contact.phone}</span>
                  </div>
                  {customer.contact.email && (
                    <div className="flex items-center text-gray-600 text-sm mt-1">
                      <Mail className="h-4 w-4 mr-1" />
                      <span>{customer.contact.email}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Budget:</span>
                  <span className="text-sm font-medium">
                    {formatCurrency(customer.budget.min)} - {formatCurrency(customer.budget.max)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Interest:</span>
                  <span className="text-sm">{customer.propertyInterest.join(', ')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Follow-up:</span>
                  <span className="text-sm">{new Date(customer.followUpDate).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(customer.status)}`}>
                  {customer.status}
                </span>
              </div>

              {customer.requirements && (
                <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                  {customer.requirements}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Users className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No customers</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by adding a new customer.</p>
          <div className="mt-6">
            <button onClick={handleAddCustomer} className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Customer
            </button>
          </div>
        </div>
      )}

      {/* Customer Form Modal */}
      {showForm && (
        <CustomerForm
          key={editingCustomer ? editingCustomer._id : 'new'}
          onSubmit={handleFormSubmit}
          onClose={() => setShowForm(false)}
          initialData={editingCustomer}
          isLoading={formLoading}
        />
      )}
    </div>
  );
};

export default Customers;