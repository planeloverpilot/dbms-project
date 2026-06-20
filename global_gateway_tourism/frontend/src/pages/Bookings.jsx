import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { X, CreditCard, Star } from 'lucide-react';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, token } = useAuth();
  
  // Payment Modal State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [paymentLoading, setPaymentLoading] = useState(false);

  // Review Modal State
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  const [reviewedTourIds, setReviewedTourIds] = useState(new Set());

  // Setup axios default auth header if not already set globally
  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${token}` }
  });

  const fetchData = async () => {
    try {
      const [bookingsRes, reviewsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/v1/bookings', getAuthHeaders()),
        axios.get(`http://localhost:5000/api/v1/reviews?userId=${user.UserID}`, getAuthHeaders())
      ]);
      
      setBookings(bookingsRes.data.data);
      
      const reviewSet = new Set(reviewsRes.data.data.map(r => r.TourID));
      setReviewedTourIds(reviewSet);
    } catch (err) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const openPaymentModal = (booking) => {
    setSelectedBooking(booking);
    setIsPaymentModalOpen(true);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setPaymentLoading(true);
    try {
      await axios.post('http://localhost:5000/api/v1/payments', {
        BookingID: selectedBooking.BookingID,
        PaymentMethod: paymentMethod
      }, getAuthHeaders());
      
      toast.success('Payment successful! Your booking is now Confirmed.');
      setIsPaymentModalOpen(false);
      fetchData(); // Refresh the list
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setPaymentLoading(false);
    }
  };

  const openReviewModal = (booking) => {
    setSelectedBooking(booking);
    setReviewRating(5);
    setReviewComment('');
    setIsReviewModalOpen(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewLoading(true);
    try {
      await axios.post('http://localhost:5000/api/v1/reviews', {
        TourID: selectedBooking.TourID,
        StarRating: Number(reviewRating),
        ReviewComment: reviewComment
      }, getAuthHeaders());
      
      toast.success('Review submitted successfully! Thank you.');
      setIsReviewModalOpen(false);
      fetchData(); // Refresh reviews
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setReviewLoading(false);
    }
  };

  if (!user) {
    return <div className="text-center py-20 dark:text-white">Please log in to view your bookings.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">My Bookings</h1>

      <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tour</th>
                {user?.AccountRole === 'Admin' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Customer</th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Travel Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">People</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr><td colSpan="6" className="text-center py-4 text-gray-500">Loading...</td></tr>
              ) : bookings.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-4 text-gray-500">You have no bookings yet.</td></tr>
              ) : (
                bookings.map((booking) => (
                  <tr key={booking.BookingID}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {booking.Tour?.TourTitle || 'Unknown Tour'}
                    </td>
                    {user?.AccountRole === 'Admin' && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                        {booking.User?.FullName || 'Unknown User'}
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {booking.TravelDate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {booking.NumberOfPeople}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-gray-300">
                      ₹{booking.TotalAmount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        booking.BookingStatus === 'Confirmed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        booking.BookingStatus === 'Cancelled' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      }`}>
                        {booking.BookingStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {booking.BookingStatus === 'Pending' && user?.AccountRole !== 'Admin' && (
                        <button 
                          onClick={() => openPaymentModal(booking)}
                          className="text-white bg-primary-600 hover:bg-primary-700 px-3 py-1 rounded-md transition-colors"
                        >
                          Pay Now
                        </button>
                      )}
                      {booking.BookingStatus === 'Confirmed' && user?.AccountRole !== 'Admin' && !reviewedTourIds.has(booking.TourID) && (
                        <button 
                          onClick={() => openReviewModal(booking)}
                          className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 font-medium"
                        >
                          Write Review
                        </button>
                      )}
                      {booking.BookingStatus === 'Confirmed' && user?.AccountRole !== 'Admin' && reviewedTourIds.has(booking.TourID) && (
                        <span className="text-gray-500 dark:text-gray-400 italic text-sm">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Modal */}
      {isPaymentModalOpen && selectedBooking && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setIsPaymentModalOpen(false)}></div>
            <div className="relative bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="h-6 w-6 text-primary-600" />
                  Complete Payment
                </h3>
                <button onClick={() => setIsPaymentModalOpen(false)}>
                  <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                </button>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-700 rounded-md p-4 mb-6">
                <p className="text-sm text-gray-600 dark:text-gray-300">Tour: <strong>{selectedBooking.Tour?.TourTitle}</strong></p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Amount Due: <strong className="text-lg text-gray-900 dark:text-white">₹{selectedBooking.TotalAmount}</strong></p>
              </div>

              <form onSubmit={handlePayment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Payment Method</label>
                  <select 
                    value={paymentMethod}
                    onChange={e => setPaymentMethod(e.target.value)}
                    className="block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="Credit Card">Credit Card</option>
                    <option value="PayPal">PayPal</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
                
                {/* Mock Card Input fields to look realistic */}
                {paymentMethod === 'Credit Card' && (
                  <div className="space-y-3">
                    <input type="text" placeholder="Card Number" className="block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm" />
                    <div className="grid grid-cols-2 gap-3">
                      <input type="text" placeholder="MM/YY" className="block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm" />
                      <input type="text" placeholder="CVC" className="block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm" />
                    </div>
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={paymentLoading}
                  className="w-full bg-primary-600 text-white py-2 mt-4 rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50"
                >
                  {paymentLoading ? 'Processing...' : `Pay ₹${selectedBooking.TotalAmount}`}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
                {/* Review Modal */}
      {isReviewModalOpen && selectedBooking && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setIsReviewModalOpen(false)}></div>
            <div className="relative z-10 bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Star className="h-6 w-6 text-yellow-500" />
                  Write a Review
                </h3>
                <button onClick={() => setIsReviewModalOpen(false)}>
                  <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                </button>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">Share your experience about <strong>{selectedBooking.Tour?.TourTitle}</strong></p>
              </div>

              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rating (1-5 Stars)</label>
                  <select 
                    value={reviewRating}
                    onChange={e => setReviewRating(e.target.value)}
                    className="block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Very Good</option>
                    <option value="3">3 - Average</option>
                    <option value="2">2 - Poor</option>
                    <option value="1">1 - Terrible</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Comment</label>
                  <textarea 
                    rows="4"
                    required
                    value={reviewComment}
                    onChange={e => setReviewComment(e.target.value)}
                    className="block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Tell us what you loved (or didn't like)..."
                  ></textarea>
                </div>
                
                <button 
                  type="submit" 
                  disabled={reviewLoading}
                  className="w-full bg-primary-600 text-white py-2 mt-4 rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50"
                >
                  {reviewLoading ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;
