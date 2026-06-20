import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const AdminTours = () => {
  const [tours, setTours] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token, user } = useAuth();

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${token}` }
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTour, setCurrentTour] = useState({ DestinationID: '', TourTitle: '', DurationInDays: '', PricePerPerson: '', MaxCapacity: '', StartDate: '' });
  const [isEditing, setIsEditing] = useState(false);

  const fetchTours = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/v1/tours?includePast=true&hostId=${user?.UserID || ''}`);
      setTours(res.data.data);
    } catch (err) {
      toast.error('Failed to fetch tours');
    }
  };

  const fetchDestinations = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/v1/destinations?limit=100&adminId=${user?.UserID || ''}`); // get all for dropdown
      setDestinations(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchTours();
      await fetchDestinations();
      setLoading(false);
    };
    init();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this tour?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/v1/tours/${id}`, getAuthHeaders());
      toast.success('Tour deleted!');
      fetchTours();
    } catch (err) {
      toast.error('Failed to delete tour');
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) { 
      toast.error("Image must be smaller than 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCurrentTour({ ...currentTour, ImageUrl: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await axios.put(`http://localhost:5000/api/v1/tours/${currentTour.TourID}`, currentTour, getAuthHeaders());
        toast.success('Tour updated!');
      } else {
        await axios.post(`http://localhost:5000/api/v1/tours`, currentTour, getAuthHeaders());
        toast.success('Tour created!');
      }
      setIsModalOpen(false);
      fetchTours();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving tour');
    }
  };

  const openCreateModal = () => {
    setCurrentTour({ DestinationID: destinations[0]?.DestinationID || '', TourTitle: '', DurationInDays: '', PricePerPerson: '', MaxCapacity: '', StartDate: '' });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const openEditModal = (tour) => {
    setCurrentTour(tour);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Tours</h1>
        <button 
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow hover:shadow-md"
        >
          <Plus className="h-5 w-5" /> Add Tour
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 shadow rounded-lg border border-gray-100 dark:border-gray-700 overflow-hidden animate-slide-up">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valid Until</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Destination</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacity</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr><td colSpan="5" className="text-center py-4 text-gray-500">Loading...</td></tr>
              ) : tours.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-4 text-gray-500">No tours found</td></tr>
              ) : (
                tours.map((tour) => (
                  <tr key={tour.TourID}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{tour.TourTitle}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{tour.StartDate || 'N/A'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{tour.Destination?.CityName || 'Unknown'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">₹{tour.PricePerPerson}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{tour.MaxCapacity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {(!tour.HostID || tour.HostID === user?.UserID) && (
                        <>
                          <button onClick={() => openEditModal(tour)} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 mr-4 transition-transform hover:scale-125 active:scale-90 inline-block">
                            <Edit2 className="h-4 w-4 inline" />
                          </button>
                          <button onClick={() => handleDelete(tour.TourID)} className="text-red-600 hover:text-red-900 dark:text-red-400 transition-transform hover:scale-125 active:scale-90 inline-block">
                            <Trash2 className="h-4 w-4 inline" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setIsModalOpen(false)}></div>
            <div className="relative z-10 bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">{isEditing ? 'Edit Tour' : 'Create Tour'}</h3>
                <button onClick={() => setIsModalOpen(false)}><X className="h-5 w-5 text-gray-400" /></button>
              </div>
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                  <input type="text" required value={currentTour?.TourTitle || ''} onChange={e => setCurrentTour({...currentTour, TourTitle: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Destination</label>
                  <select required value={currentTour?.DestinationID || ''} onChange={e => setCurrentTour({...currentTour, DestinationID: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                    <option value="">Select a Destination...</option>
                    {destinations.map(d => (
                      <option key={d.DestinationID} value={d.DestinationID}>{d.CityName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                  <textarea rows="4" value={currentTour?.Description || ''} onChange={e => setCurrentTour({...currentTour, Description: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="Write a nice description..."></textarea>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Valid Until</label>
                  <input type="date" required value={currentTour?.StartDate || ''} onChange={e => setCurrentTour({...currentTour, StartDate: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Custom Image Upload (Optional)</label>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="mt-1 block w-full text-sm text-gray-500 dark:text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-gray-700 dark:file:text-white" />
                  {currentTour?.ImageUrl && (
                    <div className="mt-2 text-sm text-green-600 dark:text-green-400">Image attached.</div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Duration (Days)</label>
                    <input type="number" required value={currentTour?.DurationInDays || ''} onChange={e => setCurrentTour({...currentTour, DurationInDays: e.target.value})} className="mt-1 block w-full rounded-md border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Price (₹)</label>
                    <input type="number" step="0.01" required value={currentTour?.PricePerPerson || ''} onChange={e => setCurrentTour({...currentTour, PricePerPerson: e.target.value})} className="mt-1 block w-full rounded-md border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Max Capacity</label>
                  <input type="number" required value={currentTour?.MaxCapacity || ''} onChange={e => setCurrentTour({...currentTour, MaxCapacity: e.target.value})} className="mt-1 block w-full rounded-md border p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                </div>
                <button type="submit" className="w-full bg-primary-600 text-white py-2 rounded-md hover:bg-primary-700 transition-all duration-200 hover:scale-[1.02] active:scale-95 shadow hover:shadow-md">
                  Save
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTours;
