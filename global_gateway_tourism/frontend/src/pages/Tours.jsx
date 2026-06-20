import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { MapPin, Clock, IndianRupee, Star, X, Search, Filter, ThumbsUp, ThumbsDown, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const CustomDropdown = ({ icon, value, onChange, options, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedLabel = options.find(opt => opt.value === value)?.label || placeholder;

  return (
    <div className="relative flex-1 min-w-[140px]" ref={dropdownRef}>
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
        {icon}
      </div>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="block w-full pl-10 pr-3 py-3 border border-white/20 dark:border-gray-700/50 rounded-xl leading-5 bg-white/40 dark:bg-gray-800/40 backdrop-blur-md shadow-md hover:shadow-lg transition-all text-gray-900 dark:text-white sm:text-sm cursor-pointer flex items-center justify-between"
      >
        <span className="truncate">{selectedLabel}</span>
        <svg className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
      </div>
      
      {isOpen && (
        <div className="absolute z-50 mt-2 w-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border border-white/40 dark:border-gray-700/50 shadow-2xl rounded-xl overflow-hidden py-1 max-h-60 overflow-y-auto">
          <div
            onClick={() => { onChange(''); setIsOpen(false); }}
            className={`px-4 py-2 text-sm cursor-pointer transition-colors ${value === '' ? 'bg-primary-500/20 text-primary-700 dark:text-primary-300 font-semibold' : 'text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50'}`}
          >
            {placeholder}
          </div>
          {options.map((opt) => (
            <div
              key={opt.value}
              onClick={() => { onChange(opt.value); setIsOpen(false); }}
              className={`px-4 py-2 text-sm cursor-pointer transition-colors ${value === opt.value ? 'bg-primary-500/20 text-primary-700 dark:text-primary-300 font-semibold' : 'text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50'}`}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Tours = () => {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPlace, setFilterPlace] = useState('');
  const [filterStars, setFilterStars] = useState('');
  const [filterClimate, setFilterClimate] = useState('');
  const [filterPrice, setFilterPrice] = useState('');

  const { user, token } = useAuth();
  const navigate = useNavigate();

  // Booking Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTour, setSelectedTour] = useState(null);

  // Details Modal State
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedTourDetails, setSelectedTourDetails] = useState(null);
  const [tourReviews, setTourReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [tourAvailability, setTourAvailability] = useState(null);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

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

  const openDetailsModal = async (tour) => {
    setSelectedTourDetails(tour);
    setIsDetailsModalOpen(true);
    setLoadingReviews(true);
    setLoadingAvailability(true);
    setCurrentMonth(new Date());
    try {
      const [reviewsRes, availRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/v1/tours/${tour.TourID}/reviews`),
        axios.get(`http://localhost:5000/api/v1/tours/${tour.TourID}/availability`)
      ]);
      setTourReviews(reviewsRes.data.data || []);
      setTourAvailability(availRes.data.data);
    } catch (error) {
      console.error("Failed to load details", error);
      setTourReviews([]);
      setTourAvailability(null);
    } finally {
      setLoadingReviews(false);
      setLoadingAvailability(false);
    }
  };

  const closeDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setSelectedTourDetails(null);
  };

  const handleReaction = async (reviewId, type) => {
    if (!user) {
      toast.error('Please log in to react to reviews');
      return;
    }
    try {
      const res = await axios.post(`http://localhost:5000/api/v1/reviews/${reviewId}/react`, { type }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTourReviews(prev => prev.map(r => {
        if (r.ReviewID === reviewId) {
          return { ...r, LikesCount: res.data.data.LikesCount, DislikesCount: res.data.data.DislikesCount };
        }
        return r;
      }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update reaction');
    }
  };

  const openBookingModal = (tour, e) => {
    if (e) e.stopPropagation();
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

  // Derived filter values
  const uniquePlaces = [...new Set(tours.map(t => t.Destination?.Country).filter(Boolean))].sort();
  const uniqueClimates = [...new Set(tours.map(t => t.Destination?.ClimateType).filter(Boolean))].sort();

  const filteredTours = tours.filter(tour => {
    const matchesSearch = tour.TourTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlace = filterPlace === '' || tour.Destination?.Country === filterPlace;
    const matchesClimate = filterClimate === '' || tour.Destination?.ClimateType === filterClimate;
    const matchesPrice = filterPrice === '' || parseFloat(tour.PricePerPerson) <= parseFloat(filterPrice);

    const avgStars = tour.Reviews && tour.Reviews.length > 0
      ? (tour.Reviews.reduce((sum, r) => sum + r.StarRating, 0) / tour.Reviews.length)
      : 0;

    let matchesStars = true;
    if (filterStars) {
      matchesStars = avgStars >= parseFloat(filterStars);
    }

    return matchesSearch && matchesPlace && matchesStars && matchesClimate && matchesPrice;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-8">Explore Our Tours</h1>

      {/* Search and Filters */}
      <div className="mb-8 flex flex-col gap-4">
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-6 w-6 text-gray-500 dark:text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search tours by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-12 pr-4 py-4 border border-white/20 dark:border-gray-700/50 rounded-2xl leading-5 bg-white/60 dark:bg-gray-800/60 backdrop-blur-md shadow-lg hover:shadow-xl transition-all text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
          <CustomDropdown 
            icon={<MapPin className="h-4 w-4 text-gray-400" />}
            value={filterPlace}
            onChange={setFilterPlace}
            placeholder="All Places"
            options={uniquePlaces.map(p => ({ value: p, label: p }))}
          />

          <CustomDropdown 
            icon={<span className="text-gray-400 text-xs font-bold">☁️</span>}
            value={filterClimate}
            onChange={setFilterClimate}
            placeholder="All Climates"
            options={uniqueClimates.map(c => ({ value: c, label: c }))}
          />

          <div className="relative flex-1 min-w-[140px]">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <IndianRupee className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="number"
              placeholder="Max Price"
              value={filterPrice}
              onChange={(e) => setFilterPrice(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-white/20 dark:border-gray-700/50 rounded-xl leading-5 bg-white/40 dark:bg-gray-800/40 backdrop-blur-md shadow-md hover:shadow-lg transition-all text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-sm"
            />
          </div>

          <CustomDropdown 
            icon={<Filter className="h-4 w-4 text-gray-400" />}
            value={filterStars}
            onChange={setFilterStars}
            placeholder="All Ratings"
            options={[
              { value: "4.5", label: "4.5+ Stars" },
              { value: "4", label: "4.0+ Stars" },
              { value: "3", label: "3.0+ Stars" }
            ]}
          />
        </div>
      </div>

      {filteredTours.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 shadow rounded-lg border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">No tours found</h3>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTours.map((tour, index) => (
            <div
              key={tour.TourID}
              className="animate-slide-up bg-white/70 dark:bg-gray-900/40 backdrop-blur-md border border-white/40 dark:border-white/10 rounded-xl overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-primary-500/20 transition-all duration-300 flex flex-col cursor-pointer hover:-translate-y-2"
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => openDetailsModal(tour)}
            >
              <div className="relative h-48 bg-gray-200 dark:bg-gray-700">
                {/* Image */}
                <img
                  src={tour.ImageUrl || `https://loremflickr.com/800/600/${encodeURIComponent(tour.Destination?.CityName || 'city')},travel/all?lock=${tour.TourID}`}
                  alt={tour.TourTitle}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80'; }}
                />
                <div className="absolute top-4 right-4 bg-white dark:bg-gray-900 px-2 py-1 rounded-full text-sm font-bold text-gray-900 dark:text-white shadow">
                  ₹{tour.PricePerPerson}
                </div>
              </div>
              <div className="p-6 flex-grow flex flex-col">
                <div className="flex items-center text-sm text-primary-600 dark:text-primary-400 mb-2 font-medium">
                  <MapPin className="h-4 w-4 mr-1" />
                  {tour.Destination?.CityName || 'Global'}, {tour.Destination?.Country || 'Destination'}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{tour.TourTitle}</h3>
                <div className="flex justify-between items-center mb-2">
                  {tour.Host ? (
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Hosted by <span className="font-medium text-gray-700 dark:text-gray-300">{tour.Host.FullName}</span>
                    </div>
                  ) : <div />}
                  {tour.remainingCapacity !== undefined && (
                    <div className={`text-xs font-semibold px-2 py-0.5 rounded-full ${tour.remainingCapacity > 0 ? (tour.remainingCapacity <= 5 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400') : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                      {tour.remainingCapacity > 0 ? `Up to ${tour.remainingCapacity} spots/day` : 'Sold Out'}
                    </div>
                  )}
                </div>

                <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    {tour.DurationInDays} Days
                    {tour.StartDate && <span className="ml-2 px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs hidden sm:inline-block">Price Valid Until {new Date(tour.StartDate).toLocaleDateString()}</span>}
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
                    onClick={(e) => openBookingModal(tour, e)}
                    disabled={tour.remainingCapacity === 0}
                    className={`mt-4 w-full text-white py-2 rounded-md transition-all duration-200 shadow hover:shadow-md ${
                      tour.remainingCapacity === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700 hover:scale-[1.02] active:scale-95'
                    }`}
                  >
                    {tour.remainingCapacity === 0 ? 'Sold Out' : 'Book Now'}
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
            <div className="fixed inset-0 bg-gradient-to-br from-gray-900/90 via-slate-800/90 to-black/90 backdrop-blur-sm transition-opacity animate-fade-in" onClick={() => setIsModalOpen(false)}></div>
            <div className="relative bg-white dark:bg-gradient-to-br dark:from-gray-800 dark:to-gray-900 border border-gray-100 dark:border-gray-700 rounded-lg max-w-md w-full p-6 shadow-2xl animate-scale-in">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Book: {selectedTour.TourTitle}</h3>
                <button onClick={() => setIsModalOpen(false)}><X className="h-5 w-5 text-gray-400" /></button>
              </div>

              <div className="mb-4 text-sm text-gray-600 dark:text-gray-300">
                <p><strong>Price per person:</strong> ₹{selectedTour.PricePerPerson}</p>
                <p><strong>Total Estimate:</strong> ₹{selectedTour.PricePerPerson * numberOfPeople}</p>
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
                    max={selectedTour.remainingCapacity ?? selectedTour.MaxCapacity ?? 100}
                    required
                    value={numberOfPeople}
                    onChange={e => setNumberOfPeople(e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full bg-primary-600 text-white py-2 rounded-md hover:bg-primary-700 disabled:opacity-50 transition-all duration-200 hover:scale-[1.02] active:scale-95 shadow hover:shadow-md"
                >
                  {bookingLoading ? 'Confirming...' : 'Confirm Booking'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {isDetailsModalOpen && selectedTourDetails && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 py-8">
            <div className="fixed inset-0 bg-gradient-to-br from-gray-900/90 via-slate-800/90 to-black/90 backdrop-blur-sm transition-opacity animate-fade-in" onClick={closeDetailsModal}></div>
            <div className="relative bg-white dark:bg-gradient-to-br dark:from-gray-800 dark:to-gray-900 border border-gray-100 dark:border-gray-700 rounded-lg max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl transform transition-all animate-scale-in">

              <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white pr-4">
                    {selectedTourDetails.TourTitle}
                  </h3>
                  {selectedTourDetails.Host && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Hosted by <span className="font-semibold text-gray-700 dark:text-gray-300">{selectedTourDetails.Host.FullName}</span>
                    </p>
                  )}
                </div>
                <button
                  onClick={closeDetailsModal}
                  className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 focus:outline-none"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex-grow">
                {/* Image & Quick Info */}
                <div className="mb-6 rounded-lg overflow-hidden h-64 relative">
                  <img
                    src={selectedTourDetails.ImageUrl || `https://loremflickr.com/800/600/${encodeURIComponent(selectedTourDetails.Destination?.CityName || 'city')},travel/all?lock=${selectedTourDetails.TourID}`}
                    alt={selectedTourDetails.TourTitle}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80'; }}
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                    <div className="flex text-white gap-4 flex-wrap">
                      <span className="flex items-center text-sm font-medium"><MapPin className="h-4 w-4 mr-1" /> {selectedTourDetails.Destination?.CityName || 'Global'}</span>
                      <span className="flex items-center text-sm font-medium"><Clock className="h-4 w-4 mr-1" /> {selectedTourDetails.DurationInDays} Days</span>
                      {selectedTourDetails.StartDate && (
                        <span className="flex items-center text-sm font-medium whitespace-nowrap bg-black/40 px-2 py-0.5 rounded">
                          Valid Until {new Date(selectedTourDetails.StartDate).toLocaleDateString()}
                        </span>
                      )}
                      <span className="flex items-center text-sm font-medium ml-auto font-bold text-lg">₹{selectedTourDetails.PricePerPerson}</span>
                    </div>
                  </div>
                </div>

                <div className="mb-8">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Description</h4>
                  <p className="text-gray-600 dark:text-gray-300 whitespace-pre-line leading-relaxed">
                    {selectedTourDetails.Description || "No description provided for this tour. It's sure to be an adventure!"}
                  </p>
                </div>

                {/* Availability Section */}
                <div className="mb-8 border-t border-gray-100 dark:border-gray-700 pt-6">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary-500" />
                    Availability & Capacity
                  </h4>
                  {loadingAvailability ? (
                    <div className="text-gray-500 text-sm animate-pulse">Loading availability...</div>
                  ) : tourAvailability ? (
                    <div className="flex flex-col md:flex-row gap-8">
                      {/* Capacity Info */}
                      <div className="flex-1 bg-primary-50 dark:bg-primary-900/30 p-6 rounded-xl border border-primary-100 dark:border-primary-800 flex flex-col justify-center">
                        <div className="text-sm font-medium text-primary-600 dark:text-primary-400 mb-2 uppercase tracking-wide">Capacity per day</div>
                        <div className="text-5xl font-extrabold text-gray-900 dark:text-white">
                          {tourAvailability.remainingCapacity} <span className="text-2xl font-medium text-gray-400 dark:text-gray-500">spots max</span>
                        </div>
                      </div>

                      {/* Calendar */}
                      <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                          <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
                            <ChevronLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                          </button>
                          <div className="font-bold text-gray-900 dark:text-white">
                            {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                          </div>
                          <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
                            <ChevronRight className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                          </button>
                        </div>
                        <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
                          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                            <div key={d} className="font-semibold text-gray-400 dark:text-gray-500 uppercase">{d}</div>
                          ))}
                        </div>
                        <div className="grid grid-cols-7 gap-1 text-sm">
                          {Array.from({ length: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay() }).map((_, i) => (
                            <div key={`empty-${i}`} className="p-2" />
                          ))}
                          {Array.from({ length: new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate() }).map((_, i) => {
                            const dateNum = i + 1;
                            const currentD = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), dateNum);
                            const tzOffset = currentD.getTimezoneOffset() * 60000;
                            const localISOTime = (new Date(currentD - tzOffset)).toISOString().split('T')[0];
                            const isTaken = tourAvailability.bookedDates.includes(localISOTime);
                            
                            return (
                              <div 
                                key={dateNum} 
                                className={`relative h-10 w-10 mx-auto rounded-lg flex items-center justify-center font-medium transition-colors ${
                                  isTaken 
                                    ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 cursor-not-allowed' 
                                    : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                }`}
                                title={isTaken ? 'This date is taken' : 'Available'}
                              >
                                {dateNum}
                                {isTaken && (
                                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <X className="h-8 w-8 text-red-500 opacity-50" strokeWidth={2.5} />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
                          <X className="h-4 w-4 text-red-500" /> Dates marked with X are taken by other users.
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Reviews Section */}
                <div className="mt-8 border-t border-gray-100 dark:border-gray-700 pt-6">
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                    <Star className="h-6 w-6 text-yellow-500 fill-current" />
                    Guest Reviews
                  </h4>

                  {loadingReviews ? (
                    <div className="text-center py-8 text-gray-500">Loading reviews...</div>
                  ) : tourReviews.length === 0 ? (
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-6 text-center text-gray-500 dark:text-gray-400 italic">
                      No reviews yet for this tour. Be the first to book and review!
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {tourReviews.map((review) => (
                        <div key={review.ReviewID} className="bg-gray-50 dark:bg-gray-900/50 p-5 rounded-lg border border-gray-100 dark:border-gray-700">
                          <div className="flex justify-between items-start mb-2">
                            <div className="font-medium text-gray-900 dark:text-white">
                              {review.User?.FullName || 'Anonymous Traveler'}
                            </div>
                            <div className="flex text-yellow-500">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`h-4 w-4 ${i < review.StarRating ? 'fill-current' : 'text-gray-300 dark:text-gray-600'}`} />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                            {new Date(review.DateSubmitted).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                          </p>
                          <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-3">
                            {review.ReviewComment}
                          </p>
                          <div className="flex gap-4 border-t border-gray-100 dark:border-gray-800 pt-3 mt-2">
                            <button
                              onClick={() => handleReaction(review.ReviewID, 'LIKE')}
                              className="flex items-center gap-1 text-sm text-gray-500 hover:text-green-600 transition-colors"
                            >
                              <ThumbsUp className="h-4 w-4" /> <span>{review.LikesCount || 0}</span>
                            </button>
                            <button
                              onClick={() => handleReaction(review.ReviewID, 'DISLIKE')}
                              className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600 transition-colors"
                            >
                              <ThumbsDown className="h-4 w-4" /> <span>{review.DislikesCount || 0}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="p-6 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 rounded-b-lg flex justify-end gap-4">
                <button
                  onClick={closeDetailsModal}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors font-medium"
                >
                  Close
                </button>
                {user?.AccountRole !== 'Admin' && (
                  <button
                    onClick={() => {
                      closeDetailsModal();
                      openBookingModal(selectedTourDetails);
                    }}
                    disabled={tourAvailability?.remainingCapacity === 0}
                    className={`px-6 py-2 text-white rounded-md transition-all duration-200 font-medium shadow hover:shadow-md ${
                      tourAvailability?.remainingCapacity === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700 hover:scale-[1.02] active:scale-95'
                    }`}
                  >
                    {tourAvailability?.remainingCapacity === 0 ? 'Sold Out' : 'Book This Tour'}
                  </button>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Tours;
