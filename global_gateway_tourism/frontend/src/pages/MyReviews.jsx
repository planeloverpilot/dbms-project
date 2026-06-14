import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Star, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token, user } = useAuth();

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${token}` }
  });

  const fetchReviews = async () => {
    if (!user) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/v1/reviews?userId=${user.UserID}`, getAuthHeaders());
      setReviews(res.data.data);
    } catch (err) {
      toast.error('Failed to fetch your reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete your review?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/v1/reviews/${id}`, getAuthHeaders());
      toast.success('Review deleted successfully');
      fetchReviews();
    } catch (err) {
      toast.error('Failed to delete review');
    }
  };

  if (!user) {
    return <div className="text-center py-20 dark:text-white">Please log in to view your reviews.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">My Reviews</h1>

      <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tour</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Rating</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Comment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr><td colSpan="5" className="text-center py-4 text-gray-500">Loading...</td></tr>
              ) : reviews.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-4 text-gray-500">You haven't written any reviews yet.</td></tr>
              ) : (
                reviews.map((review) => (
                  <tr key={review.ReviewID}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{review.Tour?.TourTitle || 'Unknown Tour'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center text-yellow-500">
                        {review.StarRating} <Star className="h-4 w-4 ml-1 fill-current" />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300 max-w-xs truncate">{review.ReviewComment}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(review.DateSubmitted).toLocaleDateString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleDelete(review.ReviewID)} className="text-red-600 hover:text-red-900 dark:text-red-400">
                        <Trash2 className="h-4 w-4 inline" />
                      </button>
                    </td>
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

export default MyReviews;
