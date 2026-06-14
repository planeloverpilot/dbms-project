import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Tours from './pages/Tours';
import AdminDestinations from './pages/AdminDestinations';
import AdminTours from './pages/AdminTours';
import AdminReviews from './pages/AdminReviews';
import Bookings from './pages/Bookings';
import MyReviews from './pages/MyReviews';
import Settings from './pages/Settings';

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        
        {/* Routes that use the Dashboard layout */}
        <Route path="/*" element={
          <Layout>
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/tours" element={<Tours />} />
              <Route path="/admin/tours" element={<AdminTours />} />
              <Route path="/admin/destinations" element={<AdminDestinations />} />
              <Route path="/admin/reviews" element={<AdminReviews />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/my-reviews" element={<MyReviews />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
