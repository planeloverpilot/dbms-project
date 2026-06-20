import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const AdminDestinations = () => {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { token, user } = useAuth();

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${token}` }
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentDest, setCurrentDest] = useState({ CityName: '', Country: '', Description: '', BestTimeToVisit: '', ClimateType: '' });
  const [isEditing, setIsEditing] = useState(false);

  const fetchDestinations = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/v1/destinations?page=${page}&limit=5&search=${search}&adminId=${user?.UserID || ''}`);
      setDestinations(res.data.data);
      setTotalPages(res.data.pagination.totalPages || 1);
    } catch (err) {
      toast.error('Failed to fetch destinations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDestinations();
  }, [page, search]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this destination?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/v1/destinations/${id}`, getAuthHeaders());
      toast.success('Destination deleted successfully!');
      fetchDestinations();
    } catch (err) {
      toast.error('Failed to delete destination');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await axios.put(`http://localhost:5000/api/v1/destinations/${currentDest.DestinationID}`, currentDest, getAuthHeaders());
        toast.success('Destination updated!');
      } else {
        await axios.post(`http://localhost:5000/api/v1/destinations`, currentDest, getAuthHeaders());
        toast.success('Destination created!');
      }
      setIsModalOpen(false);
      fetchDestinations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving destination');
    }
  };

  const openEditModal = (dest) => {
    setCurrentDest(dest);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setCurrentDest({ CityName: '', Country: '', Description: '', BestTimeToVisit: '', ClimateType: '' });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Destinations</h1>
        <button onClick={openCreateModal} className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-all duration-200 hover:scale-105 active:scale-95 shadow hover:shadow-md">
          <Plus className="h-4 w-4" /> Add Destination
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 border border-gray-100 dark:border-gray-700">
        <div className="mb-4 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by city or country..."
            className="pl-10 block w-full sm:w-1/3 rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm py-2 border"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">City</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Country</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Climate</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr><td colSpan="4" className="text-center py-4 text-gray-500">Loading...</td></tr>
              ) : destinations.length === 0 ? (
                <tr><td colSpan="4" className="text-center py-4 text-gray-500">No destinations found</td></tr>
              ) : (
                destinations.map((dest) => (
                  <tr key={dest.DestinationID}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{dest.CityName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{dest.Country}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{dest.ClimateType}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {(!dest.AdminID || dest.AdminID === user?.UserID) && (
                        <>
                          <button onClick={() => openEditModal(dest)} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 mr-4 transition-transform hover:scale-125 active:scale-90 inline-block">
                            <Edit2 className="h-4 w-4 inline" />
                          </button>
                          <button onClick={() => handleDelete(dest.DestinationID)} className="text-red-600 hover:text-red-900 dark:text-red-400 transition-transform hover:scale-125 active:scale-90 inline-block">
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
        
        {/* Pagination */}
        <div className="flex justify-between items-center mt-4">
          <button 
            disabled={page === 1} 
            onClick={() => setPage(p => p - 1)}
            className="px-4 py-2 border rounded-md disabled:opacity-50 dark:border-gray-600 dark:text-white"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600 dark:text-gray-300">Page {page} of {totalPages}</span>
          <button 
            disabled={page === totalPages || totalPages === 0} 
            onClick={() => setPage(p => p + 1)}
            className="px-4 py-2 border rounded-md disabled:opacity-50 dark:border-gray-600 dark:text-white"
          >
            Next
          </button>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setIsModalOpen(false)}></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="relative z-10 inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4 border-b dark:border-gray-700 flex justify-between items-center">
                <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">
                  {isEditing ? 'Edit Destination' : 'Create Destination'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-500"><X className="h-5 w-5" /></button>
              </div>
              <form onSubmit={handleSave}>
                <div className="px-4 py-5 sm:p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">City Name</label>
                    <input type="text" required value={currentDest?.CityName || ''} onChange={e => setCurrentDest({...currentDest, CityName: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white border p-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Country</label>
                    <input type="text" required value={currentDest?.Country || ''} onChange={e => setCurrentDest({...currentDest, Country: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white border p-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Climate Type</label>
                    <input type="text" value={currentDest?.ClimateType || ''} onChange={e => setCurrentDest({...currentDest, ClimateType: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white border p-2" />
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm transition-transform duration-200 hover:scale-[1.02] active:scale-95">
                    {isEditing ? 'Save Changes' : 'Create'}
                  </button>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-transform duration-200 hover:scale-[1.02] active:scale-95">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDestinations;
