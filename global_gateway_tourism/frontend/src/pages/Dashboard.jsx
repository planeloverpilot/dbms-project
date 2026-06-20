import React, { useEffect, useState } from 'react';
import { BookOpen, Map, Star, CreditCard } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { token, user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const bookingsRes = await axios.get('http://localhost:5000/api/v1/bookings', { headers });
        setBookings(bookingsRes.data.data);

        let reviewsUrl = 'http://localhost:5000/api/v1/reviews';
        if (user.AccountRole !== 'Admin') {
          reviewsUrl += `?userId=${user.UserID}`;
        }
        const reviewsRes = await axios.get(reviewsUrl, { headers });
        setReviewsCount(reviewsRes.data.data.length);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchDashboardData();
  }, [user, token]);

  const activeBookings = bookings.filter(b => b.BookingStatus !== 'Cancelled').length;
  const totalAmount = bookings.reduce((sum, b) => {
    if (b.BookingStatus === 'Pending' || b.BookingStatus === 'Cancelled') return sum;
    return sum + Number(b.TotalAmount);
  }, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Welcome back, {user?.FullName || 'User'}!</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { name: 'Total Bookings', stat: bookings.length, icon: BookOpen, color: 'text-blue-500' },
          { name: 'Active Bookings', stat: activeBookings, icon: Map, color: 'text-green-500' },
          { name: user?.AccountRole === 'Admin' ? 'Total Earned' : 'Total Spent', stat: `₹${totalAmount}`, icon: CreditCard, color: 'text-yellow-500' },
          { name: 'Reviews', stat: reviewsCount, icon: Star, color: 'text-purple-500' },
        ].map((item, index) => (
          <div 
            key={item.name} 
            className="animate-slide-up bg-white/70 dark:bg-gray-900/40 backdrop-blur-md overflow-hidden shadow-lg rounded-xl border border-white/40 dark:border-white/10 hover:shadow-xl hover:shadow-primary-500/10 hover:-translate-y-1 transition-all duration-300"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <item.icon className={`h-6 w-6 ${item.color} transform transition-transform duration-300 group-hover:scale-110`} aria-hidden="true" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{item.name}</dt>
                    <dd className="text-2xl font-semibold text-gray-900 dark:text-white">{item.stat}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white/70 dark:bg-gray-900/40 backdrop-blur-md shadow-xl rounded-xl p-6 border border-white/40 dark:border-white/10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">Recent Bookings</h2>
          <Link to="/bookings" className="text-primary-600 hover:text-primary-500 text-sm font-medium">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-white/50 dark:bg-black/20">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tour</th>
                {user?.AccountRole === 'Admin' && (
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Customer</th>
                )}
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">People</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200/50 dark:divide-white/10">
              {loading ? (
                <tr><td colSpan="5" className="text-center py-4 text-gray-500">Loading data...</td></tr>
              ) : bookings.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-4 text-gray-500">No recent bookings.</td></tr>
              ) : (
                bookings.slice(0, 5).map(b => (
                  <tr key={b.BookingID}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{b.Tour?.TourTitle || 'Unknown'}</td>
                    {user?.AccountRole === 'Admin' && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{b.User?.FullName || 'Unknown User'}</td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{b.TravelDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{b.NumberOfPeople}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">{b.BookingStatus}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">₹{b.TotalAmount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
