import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { dealsAPI, propertiesAPI, customersAPI } from '../../services/api';
import { 
  Building, 
  Users, 
  DollarSign, 
  TrendingUp,
  Plus,
  Eye
} from 'lucide-react';

const Dashboard = () => {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    totalProperties: 0,
    totalCustomers: 0,
    totalDeals: 0,
    totalValue: 0,
    monthlyDeals: 0,
    monthlyValue: 0,
  });
  const [recentProperties, setRecentProperties] = useState([]);
  const [todayFollowups, setTodayFollowups] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch dashboard statistics
      const [dealsResponse, propertiesResponse, customersResponse, followupsResponse] = await Promise.all([
        dealsAPI.getStats(),
        propertiesAPI.getAll({ limit: 5 }),
        customersAPI.getAll({ limit: 1 }),
        customersAPI.getTodayFollowups(),
      ]);

      const dealStats = dealsResponse.data;
      setStats({
        totalProperties: propertiesResponse.data.pagination.totalProperties,
        totalCustomers: customersResponse.data.pagination.totalCustomers,
        totalDeals: dealStats.overall.totalDeals,
        totalValue: dealStats.overall.totalValue,
        monthlyDeals: dealStats.monthly.monthlyDeals,
        monthlyValue: dealStats.monthly.monthlyValue,
      });

      setRecentProperties(propertiesResponse.data.properties);
      setTodayFollowups(followupsResponse.data.customers);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const StatCard = ({ title, value, icon: Icon, color, link }) => (
    <div className="card">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4 flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
        </div>
        {link && (
          <Link to={link} className="text-primary-600 hover:text-primary-700">
            <Eye className="h-5 w-5" />
          </Link>
        )}
      </div>
    </div>
  );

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
          <h1 className="text-2xl font-bold text-gray-900">{t('dashboard')}</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your business.</p>
        </div>
        <div className="flex space-x-3">
          <Link to="/broker/properties" className="btn-primary flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add Property</span>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Properties"
          value={stats.totalProperties}
          icon={Building}
          color="bg-blue-500"
          link="/broker/properties"
        />
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers}
          icon={Users}
          color="bg-green-500"
          link="/broker/customers"
        />
        <StatCard
          title="Total Deals"
          value={stats.totalDeals}
          icon={DollarSign}
          color="bg-purple-500"
          link="/broker/deals"
        />
        <StatCard
          title="Total Value"
          value={formatCurrency(stats.totalValue)}
          icon={TrendingUp}
          color="bg-orange-500"
        />
      </div>

      {/* Monthly Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard
          title="This Month Deals"
          value={stats.monthlyDeals}
          icon={DollarSign}
          color="bg-indigo-500"
        />
        <StatCard
          title="This Month Value"
          value={formatCurrency(stats.monthlyValue)}
          icon={TrendingUp}
          color="bg-pink-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Properties */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Properties</h2>
            <Link to="/broker/properties" className="text-primary-600 hover:text-primary-700 text-sm">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {recentProperties.length > 0 ? (
              recentProperties.map((property) => (
                <div key={property._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{property.type}</p>
                    <p className="text-sm text-gray-600">
                      {property.address.city}, {property.address.state}
                    </p>
                    <p className="text-sm text-primary-600">{formatCurrency(property.price)}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      property.status === 'Available' 
                        ? 'bg-green-100 text-green-800'
                        : property.status === 'Sold'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {property.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No properties yet</p>
            )}
          </div>
        </div>

        {/* Today's Follow-ups */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Today's Follow-ups</h2>
            <Link to="/broker/customers" className="text-primary-600 hover:text-primary-700 text-sm">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {todayFollowups.length > 0 ? (
              todayFollowups.map((customer) => (
                <div key={customer._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{customer.name}</p>
                    <p className="text-sm text-gray-600">{customer.contact.phone}</p>
                    <p className="text-sm text-gray-500">
                      Budget: {formatCurrency(customer.budget.min)} - {formatCurrency(customer.budget.max)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      customer.status === 'Interested' 
                        ? 'bg-green-100 text-green-800'
                        : customer.status === 'New Lead'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {customer.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No follow-ups for today</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/broker/properties"
            className="flex items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <Building className="h-8 w-8 text-blue-600" />
            <div className="ml-3">
              <p className="font-medium text-blue-900">Manage Properties</p>
              <p className="text-sm text-blue-600">Add, edit, or view properties</p>
            </div>
          </Link>
          <Link
            to="/broker/customers"
            className="flex items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
          >
            <Users className="h-8 w-8 text-green-600" />
            <div className="ml-3">
              <p className="font-medium text-green-900">Manage Customers</p>
              <p className="text-sm text-green-600">Track leads and follow-ups</p>
            </div>
          </Link>
          <Link
            to="/broker/deals"
            className="flex items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <DollarSign className="h-8 w-8 text-purple-600" />
            <div className="ml-3">
              <p className="font-medium text-purple-900">Manage Deals</p>
              <p className="text-sm text-purple-600">Track sales and commissions</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;