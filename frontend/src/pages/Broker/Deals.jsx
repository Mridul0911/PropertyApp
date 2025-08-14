import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { dealsAPI } from '../../services/api';
import DealForm from '../../components/Forms/DealForm';
import { DollarSign, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const Deals = () => {
  const { t } = useLanguage();
  const [deals, setDeals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchDeals();
  }, []);

  const fetchDeals = async () => {
    try {
      setIsLoading(true);
      const response = await dealsAPI.getAll();
      setDeals(response.data.deals);
    } catch (error) {
      console.error('Error fetching deals:', error);
      toast.error('Failed to fetch deals');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddDeal = () => {
    setEditingDeal(null);
    setShowForm(true);
  };

  const handleEditDeal = (deal) => {
    setEditingDeal(deal);
    setShowForm(true);
  };

  const handleFormSubmit = async (data) => {
    try {
      setFormLoading(true);
      if (editingDeal) {
        await dealsAPI.update(editingDeal._id, data);
        toast.success('Deal updated successfully');
      } else {
        await dealsAPI.create(data);
        toast.success('Deal added successfully');
      }
      setShowForm(false);
      fetchDeals();
    } catch (error) {
      console.error('Error saving deal:', error);
      toast.error('Failed to save deal');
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
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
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
          <h1 className="text-2xl font-bold text-gray-900">Deals</h1>
          <p className="text-gray-600">Track your sales and commissions</p>
        </div>
        <button 
          onClick={handleAddDeal}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Deal</span>
        </button>
      </div>

      {/* Deals List */}
      {deals.length > 0 ? (
        <div className="space-y-4">
          {deals.map((deal) => (
            <div key={deal._id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {deal.customer.name}
                    </h3>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(deal.status)}`}>
                      {deal.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Deal Type</p>
                      <p className="font-medium">{deal.dealType}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Deal Value</p>
                      <div className="flex items-center text-primary-600 font-semibold">
                        <DollarSign className="h-4 w-4" />
                        <span>{formatCurrency(deal.dealValue)}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Commission</p>
                      <div className="flex items-center text-green-600 font-semibold">
                        <DollarSign className="h-4 w-4" />
                        <span>{formatCurrency(deal.commission?.amount || 0)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
                    <span>Deal Date: {new Date(deal.dealDate).toLocaleDateString()}</span>
                    {deal.completionDate && (
                      <span>Completed: {new Date(deal.completionDate).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <DollarSign className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No deals</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by adding a new deal.</p>
          <div className="mt-6">
            <button onClick={handleAddDeal} className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Deal
            </button>
          </div>
        </div>
      )}

      {/* Deal Form Modal */}
      {showForm && (
        <DealForm
          key={editingDeal ? editingDeal._id : 'new'}
          onSubmit={handleFormSubmit}
          onClose={() => setShowForm(false)}
          initialData={editingDeal}
          isLoading={formLoading}
        />
      )}
    </div>
  );
};

export default Deals;