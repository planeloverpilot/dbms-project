import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { MapPin, Clock, DollarSign, Star, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Tours = () => {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { user } = useAuth();
  const navigate = useNavigate();

  // Booking Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTour, setSelectedTour] = useState(null);
  const [travelDate, setTravelDate] = useState('');
  const [numberOfPeople, setNumberOfPeople] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const fetchTours = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/v1/tours?limit=50');
        setTours(response.data.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching tours:", err);
        setError("Could not connect to the backend server.");
        setLoading(false);
      }
    };
    fetchTours();
  }, []);

  const openBookingModal = (tour) => {
    if (!user) {
      toast.error('Please log in to book a tour');
      navigate('/login');
      return;
    }
    setSelectedTour(tour);
    setTravelDate('');
    setNumberOfPeople(1);
    setIsModalOpen(true);
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setBookingLoading(true);
    try {
      await axios.post('http://localhost:5000/api/v1/bookings', {
        TourID: selectedTour.TourID,
        TravelDate: travelDate,
        NumberOfPeople: parseInt(numberOfPeople)
      });
      toast.success('Tour booked successfully!');
      setIsModalOpen(false);
      navigate('/bookings'); // Redirect to their bookings dashboard
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to book tour');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-500 dark:text-gray-400">Loading amazing tours...</div>;
  if (error) return <div className="text-center py-20 text-red-500">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-8">Explore Our Tours</h1>
      
      {tours.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 shadow rounded-lg border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">No tours available right now</h3>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Please check back later or contact support.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tours.map((tour) => (
            <div key={tour.TourID} className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow border border-gray-100 dark:border-gray-700 flex flex-col">
              <div className="h-48 bg-gray-200 dark:bg-gray-700 w-full relative">
                <img 
                  src={`https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80`} 
                  alt={tour.TourTitle}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 right-4 bg-white dark:bg-gray-900 px-2 py-1 rounded-full text-sm font-bold text-gray-900 dark:text-white shadow">
                  ${tour.PricePerPerson}
                </div>
              </div>
              <div className="p-6 flex-grow flex flex-col">
                <div className="flex items-center text-sm text-primary-600 dark:text-primary-400 mb-2 font-medium">
                  <MapPin className="h-4 w-4 mr-1" />
                  {tour.Destination?.CityName || 'Global'}, {tour.Destination?.Country || 'Destination'}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{tour.TourTitle}</h3>
                
                <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    {tour.DurationInDays} Days
                  </div>
                  <div className="flex items-center text-yellow-500">
                    <Star className="h-4 w-4 mr-1 fill-current" />
                    {tour.Reviews && tour.Reviews.length > 0 
                      ? (tour.Reviews.reduce((sum, r) => sum + r.StarRating, 0) / tour.Reviews.length).toFixed(1)
                      : 'New'}
                    <span className="text-gray-400 ml-1 text-xs">({tour.Reviews ? tour.Reviews.length : 0})</span>
                  </div>
                </div>
                
                {user?.AccountRole !== 'Admin' && (
                  <button 
                    onClick={() => openBookingModal(tour)}
                    className="mt-4 w-full bg-primary-600 text-white py-2 rounded-md hover:bg-primary-700 transition-colors"
                  >
                    Book Now
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {isModalOpen && selectedTour && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setIsModalOpen(false)}></div>
            <div className="relative bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Book: {selectedTour.TourTitle}</h3>
                <button onClick={() => setIsModalOpen(false)}><X className="h-5 w-5 text-gray-400" /></button>
              </div>
              
              <div className="mb-4 text-sm text-gray-600 dark:text-gray-300">
                <p><strong>Price per person:</strong> ${selectedTour.PricePerPerson}</p>
                <p><strong>Total Estimate:</strong> ${selectedTour.PricePerPerson * numberOfPeople}</p>
              </div>

              <form onSubmit={handleBooking} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Travel Date</label>
                  <input 
                    type="date" 
                    required 
                    value={travelDate} 
                    onChange={e => setTravelDate(e.target.value)} 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Number of People</label>
                  <input 
                    type="number" 
                    min="1"
                    max={selectedTour.MaxCapacity || 100}
                    required 
                    value={numberOfPeople} 
                    onChange={e => setNumberOfPeople(e.target.value)} 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={bookingLoading}
                  className="w-full bg-primary-600 text-white py-2 rounded-md hover:bg-primary-700 disabled:opacity-50"
                >
                  {bookingLoading ? 'Confirming...' : 'Confirm Booking'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tours;
