import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import PrivateRoute from './routes/PrivateRoute';
import Layout from './components/Layout/Layout';
import ErrorBoundary from './components/ErrorBoundary';

// Auth Pages
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';

// Broker Pages
import BrokerDashboard from './pages/Broker/Dashboard';
import BrokerProperties from './pages/Broker/Properties';
import BrokerCustomers from './pages/Broker/Customers';
import BrokerDeals from './pages/Broker/Deals';
import BrokerAnalytics from './pages/Broker/Analytics';

// Builder Pages
import BuilderDashboard from './pages/Builder/Dashboard';
import BuilderProjects from './pages/Builder/Projects';
import BuilderCustomers from './pages/Builder/Customers';
import BuilderDeals from './pages/Builder/Deals';
import BuilderAnalytics from './pages/Builder/Analytics';

function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <Router>
          <div className="App">
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  theme: {
                    primary: '#4aed88',
                  },
                },
              }}
            />
            
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              
              {/* Broker Routes */}
              <Route
                path="/broker/dashboard"
                element={
                  <PrivateRoute requiredRole="Broker">
                    <Layout>
                      <BrokerDashboard />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/broker/properties"
                element={
                  <PrivateRoute requiredRole="Broker">
                    <Layout>
                      <BrokerProperties />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/broker/customers"
                element={
                  <PrivateRoute requiredRole="Broker">
                    <Layout>
                      <BrokerCustomers />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/broker/deals"
                element={
                  <PrivateRoute requiredRole="Broker">
                    <Layout>
                      <BrokerDeals />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/broker/analytics"
                element={
                  <PrivateRoute requiredRole="Broker">
                    <Layout>
                      <BrokerAnalytics />
                    </Layout>
                  </PrivateRoute>
                }
              />
              
              {/* Builder Routes */}
              <Route
                path="/builder/dashboard"
                element={
                  <PrivateRoute requiredRole="Builder">
                    <Layout>
                      <BuilderDashboard />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/builder/projects"
                element={
                  <PrivateRoute requiredRole="Builder">
                    <Layout>
                      <BuilderProjects />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/builder/customers"
                element={
                  <PrivateRoute requiredRole="Builder">
                    <Layout>
                      <BuilderCustomers />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/builder/deals"
                element={
                  <PrivateRoute requiredRole="Builder">
                    <Layout>
                      <BuilderDeals />
                    </Layout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/builder/analytics"
                element={
                  <PrivateRoute requiredRole="Builder">
                    <Layout>
                      <BuilderAnalytics />
                    </Layout>
                  </PrivateRoute>
                }
              />
              
              {/* Default Redirects */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </div>
          </Router>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;