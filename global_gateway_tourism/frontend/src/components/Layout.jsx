import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, Home, Map, BookOpen, Settings, Menu, X, Sun, Moon, Star } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import ErrorBoundary from './ErrorBoundary';

const Layout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { isDarkMode, toggleDarkMode } = useTheme();
  const { user } = useAuth();
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home, adminOnly: false },
    { name: 'Tours', href: '/tours', icon: Map, adminOnly: false },
    { name: 'Manage Tours', href: '/admin/tours', icon: Map, adminOnly: true },
    { name: 'Manage Destinations', href: '/admin/destinations', icon: Compass, adminOnly: true },
    { name: 'Manage Reviews', href: '/admin/reviews', icon: Star, adminOnly: true },
    { name: 'Bookings', href: '/bookings', icon: BookOpen, adminOnly: false },
    { name: 'My Reviews', href: '/my-reviews', icon: Star, adminOnly: false, customerOnly: true },
    { name: 'Settings', href: '/settings', icon: Settings, adminOnly: false },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
          <Link to="/" className="flex items-center gap-2">
            <Compass className="h-8 w-8 text-primary-600 dark:text-primary-400" />
            <span className="font-bold text-xl text-gray-900 dark:text-white">Gateway</span>
          </Link>
          <button className="lg:hidden text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white" onClick={() => setIsSidebarOpen(false)}>
            <X className="h-6 w-6" />
          </button>
        </div>
        <nav className="p-4 space-y-1">
          {navigation.map((item) => {
            if (item.adminOnly && user?.AccountRole !== 'Admin') return null;
            if (item.customerOnly && user?.AccountRole !== 'Customer') return null;
            const isActive = location.pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 ${
                  isActive 
                    ? 'bg-primary-50 dark:bg-gray-700 text-primary-600 dark:text-white shadow-sm' 
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <item.icon className={`h-5 w-5 ${isActive ? 'text-primary-600 dark:text-white' : 'text-gray-400 dark:text-gray-400'}`} />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="flex-shrink-0 h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <button className="lg:hidden text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white focus:outline-none" onClick={() => setIsSidebarOpen(true)}>
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="flex-1 flex justify-end items-center gap-4">
            <button onClick={toggleDarkMode} className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              {isDarkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>
            {user ? (
              <Link to="/settings" className="h-8 w-8 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold hover:bg-primary-700 hover:scale-105 transition-all shadow-sm" title={`${user.FullName} - Settings`}>
                {user.AccountRole === 'Admin' ? 'A' : 'U'}
              </Link>
            ) : (
              <Link to="/login" className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                Sign In
              </Link>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
};

export default Layout;
