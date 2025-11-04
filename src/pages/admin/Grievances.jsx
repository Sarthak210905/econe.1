import { useState, useEffect } from 'react';
import { grievanceAPI } from '../../services/api';
import useAlertStore from '../../store/alertStore';
import Loading from '../../components/common/Loading';
import Sidebar from '../../components/admin/Sidebar';
import {
  PencilIcon,
  XMarkIcon,
  CheckCircleIcon,
  ClockIcon,
  ChatBubbleLeftRightIcon,
  ChartPieIcon
} from '@heroicons/react/24/outline';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { isValidImageUrl } from '../../utils/validateUrl';

// Fix for default marker icon in leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const AdminGrievances = () => {
  const { addAlert } = useAlertStore();
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ ward: '', status: '', category: '' });
  const [showMap, setShowMap] = useState(false);
  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [updateModal, setUpdateModal] = useState({ open: false, grievance: null, status: '', remarks: '' });
  const [categoryStats, setCategoryStats] = useState([]);
  const [showAnalytics, setShowAnalytics] = useState(false);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7300'];

  useEffect(() => {
    fetchGrievances();
  }, [filters]);

  // When showMap toggles on, ensure grievances are fetched (in case lat/long needed)
  useEffect(() => {
    if (showMap) fetchGrievances();
  }, [showMap]);

  const fetchGrievances = async () => {
    try {
      const response = await grievanceAPI.getAll();
      let data = response.data || [];

      // Apply filters
      if (filters.ward) {
        data = data.filter((g) => g.ward_id == filters.ward);
      }
      if (filters.status) {
        data = data.filter((g) => g.status === filters.status);
      }
      if (filters.category) {
        data = data.filter((g) => g.category === filters.category);
      }
      if (filters.department) {
        data = data.filter((g) => g.department === filters.department);
      }

      setGrievances(data);
      
      // Calculate category statistics
      const categoryCount = {};
      data.forEach((g) => {
        categoryCount[g.category] = (categoryCount[g.category] || 0) + 1;
      });
      const stats = Object.entries(categoryCount).map(([name, value]) => ({
        name,
        value
      }));
      setCategoryStats(stats);
    } catch {
      addAlert({ type: 'error', message: 'Failed to fetch grievances' });
    } finally {
      setLoading(false);
    }
  };

  const openUpdateModal = (grievance) => {
    setUpdateModal({
      open: true,
      grievance,
      status: grievance.status || 'Pending',
      remarks: grievance.remarks || ''
    });
  };

  const handleStatusUpdate = async () => {
    if (!updateModal.grievance) return;

    try {
      await grievanceAPI.updateStatus({
        grievance_id: updateModal.grievance.grievance_id,
        status: updateModal.status,
        remarks: updateModal.remarks
      });
      addAlert({ type: 'success', message: 'Status updated successfully' });
      setUpdateModal({ open: false, grievance: null, status: '', remarks: '' });
      fetchGrievances();
    } catch (error) {
      addAlert({ type: 'error', message: error.response?.data?.message || 'Failed to update status' });
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await grievanceAPI.updateStatus({ grievance_id: id, status });
      addAlert({ type: 'success', message: 'Status updated successfully' });
      fetchGrievances();
    } catch {
      addAlert({ type: 'error', message: 'Failed to update status' });
    }
  };

  const deleteGrievance = async (id) => {
    if (!window.confirm('Are you sure you want to delete this grievance?')) return;
    
    try {
      await grievanceAPI.delete(id);
      addAlert({ type: 'success', message: 'Grievance deleted successfully' });
      fetchGrievances();
    } catch {
      addAlert({ type: 'error', message: 'Failed to delete grievance' });
    }
  };

  const exportCSV = () => {
    const headers = ['ID', 'User', 'Category', 'Status', 'Ward', 'Created'];
    const rows = grievances.map((g) => [
      g.grievance_id,
      g.user_id,
      g.category,
      g.status,
      g.ward_id,
      new Date(g.created_at).toLocaleDateString(),
    ]);

    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grievances.csv';
    a.click();
  };

  if (loading) return <Loading />;

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Grievance Manager</h1>
          <div className="flex gap-4">
            <button 
              onClick={() => setShowAnalytics(!showAnalytics)} 
              className="btn-secondary flex items-center gap-2"
            >
              <ChartPieIcon className="w-5 h-5" />
              {showAnalytics ? 'Hide' : 'Show'} Analytics
            </button>
            <button onClick={exportCSV} className="btn-secondary">
              Export CSV
            </button>
          </div>
        </div>

        {/* Analytics Dashboard */}
        {showAnalytics && (
          <div className="card mb-8 shadow-lg">
            <div className="flex items-center gap-2 mb-6">
              <ChartPieIcon className="w-6 h-6 text-primary-600" />
              <h2 className="text-xl font-semibold">Complaints Analytics Dashboard</h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-medium mb-4">Complaints by Category</h3>
                {categoryStats.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryStats}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {categoryStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-600 text-center py-12">No data available</p>
                )}
              </div>
              <div>
                <h3 className="text-lg font-medium mb-4">Category Breakdown</h3>
                <div className="space-y-3">
                  {categoryStats.map((stat, index) => (
                    <div key={stat.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="font-medium text-gray-700">{stat.name}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">{stat.value} complaints</span>
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full transition-all"
                            style={{
                              width: `${(stat.value / categoryStats.reduce((sum, s) => sum + s.value, 0)) * 100}%`,
                              backgroundColor: COLORS[index % COLORS.length]
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-4 bg-primary-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    <strong>Total Complaints:</strong> {categoryStats.reduce((sum, s) => sum + s.value, 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Ward</label>
              <input
                type="number"
                value={filters.ward}
                onChange={(e) => setFilters({ ...filters, ward: e.target.value })}
                className="input-field"
                placeholder="Filter by ward"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
              <select
                value={filters.department || ''}
                onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                className="input-field"
              >
                <option value="">All</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Roads">Roads</option>
                <option value="Water Supply">Water Supply</option>
                <option value="Electricity">Electricity</option>
                <option value="Health">Health</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="input-field"
              >
                <option value="">All</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="input-field"
              >
                <option value="">All</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Roads">Roads</option>
                <option value="Water Supply">Water Supply</option>
                <option value="Electricity">Electricity</option>
              </select>
            </div>
            <div className="flex items-end">
              <label className="mr-3 text-sm text-gray-600">Show Map</label>
              <input type="checkbox" checked={showMap} onChange={(e) => setShowMap(e.target.checked)} />
            </div>
          </div>
        </div>

        {/* Grievances Table */}
        <div className="card overflow-x-auto">
          {showMap && (
            <div className="mb-6">
              <h3 className="text-lg font-medium mb-2">Map View</h3>
              <div style={{ height: '400px', width: '100%', borderRadius: 8, overflow: 'hidden' }}>
                <MapContainer center={[21.2514, 81.6296]} zoom={12} style={{ height: '100%', width: '100%' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  {grievances.filter(g => g.lat && g.long).map((g) => (
                    <Marker key={g.grievance_id} position={[g.lat, g.long]}>
                      <Popup>
                        <div>
                          <strong>#{g.grievance_id}</strong>
                          <div>{g.category}</div>
                          <div>Ward: {g.ward_id}</div>
                          <div>Status: {g.status}</div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            </div>
          )}
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ward</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {grievances.map((grievance) => (
                <tr key={grievance.grievance_id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {grievance.grievance_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {grievance.category}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        grievance.status === 'Resolved'
                          ? 'bg-green-100 text-green-800'
                          : grievance.status === 'In Progress'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {grievance.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {grievance.ward_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(grievance.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    <button
                      onClick={() => setSelectedGrievance(grievance)}
                      className="text-primary-600 hover:text-primary-800 px-2 py-1 rounded hover:bg-primary-50"
                    >
                      View
                    </button>
                    <button
                      onClick={() => openUpdateModal(grievance)}
                      className="text-blue-600 hover:text-blue-800 px-2 py-1 rounded hover:bg-blue-50 flex items-center gap-1"
                    >
                      <PencilIcon className="w-4 h-4" />
                      Update
                    </button>
                    <button
                      onClick={() => deleteGrievance(grievance.grievance_id)}
                      className="text-red-600 hover:text-red-800 px-2 py-1 rounded hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Detail Modal */}
        {selectedGrievance && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex justify-between items-start mb-4 border-b pb-4">
                <h2 className="text-2xl font-bold">Complaint #{selectedGrievance.grievance_id}</h2>
                <button
                  onClick={() => setSelectedGrievance(null)}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <strong className="text-gray-600">Category:</strong>
                    <p className="text-gray-900 font-medium">{selectedGrievance.category}</p>
                  </div>
                  <div>
                    <strong className="text-gray-600">Status:</strong>
                    <span className={`ml-2 px-3 py-1 text-sm rounded-full ${
                      selectedGrievance.status === 'Resolved' ? 'bg-green-100 text-green-800' :
                      selectedGrievance.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {selectedGrievance.status}
                    </span>
                  </div>
                  <div>
                    <strong className="text-gray-600">Ward:</strong>
                    <p className="text-gray-900">Ward {selectedGrievance.ward_id}</p>
                  </div>
                  <div>
                    <strong className="text-gray-600">Created:</strong>
                    <p className="text-gray-900">{new Date(selectedGrievance.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <div>
                  <strong className="text-gray-600">Description:</strong>
                  <p className="text-gray-700 mt-1 p-3 bg-gray-50 rounded-lg">{selectedGrievance.description}</p>
                </div>
                {isValidImageUrl(selectedGrievance.photo_url) && (
                  <div>
                    <strong className="text-gray-600">Photo:</strong>
                    <img
                      src={selectedGrievance.photo_url}
                      alt="Complaint"
                      className="mt-2 max-w-md rounded-lg border-2 border-gray-200"
                    />
                  </div>
                )}
                {selectedGrievance.remarks && (
                  <div>
                    <strong className="text-gray-600 flex items-center gap-2">
                      <ChatBubbleLeftRightIcon className="w-5 h-5" />
                      Officer Remarks:
                    </strong>
                    <p className="text-gray-700 mt-1 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      {selectedGrievance.remarks}
                    </p>
                  </div>
                )}
                <div className="pt-4 border-t">
                  <button
                    onClick={() => {
                      setSelectedGrievance(null);
                      openUpdateModal(selectedGrievance);
                    }}
                    className="btn-primary"
                  >
                    Update Status
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Update Status Modal with Remarks */}
        {updateModal.open && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold">Update Status & Remarks</h3>
                <button
                  onClick={() => setUpdateModal({ open: false, grievance: null, status: '', remarks: '' })}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Complaint #{updateModal.grievance?.grievance_id}
                  </label>
                  <p className="text-sm text-gray-600">{updateModal.grievance?.category}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    value={updateModal.status}
                    onChange={(e) => setUpdateModal({ ...updateModal, status: e.target.value })}
                    className="input-field"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <ChatBubbleLeftRightIcon className="w-5 h-5" />
                    Officer Remarks
                  </label>
                  <textarea
                    value={updateModal.remarks}
                    onChange={(e) => setUpdateModal({ ...updateModal, remarks: e.target.value })}
                    rows={4}
                    className="input-field"
                    placeholder="Add remarks or notes about this complaint..."
                  />
                </div>
                <div className="flex space-x-4 pt-4">
                  <button
                    onClick={handleStatusUpdate}
                    className="btn-primary flex-1"
                  >
                    Update Status
                  </button>
                  <button
                    onClick={() => setUpdateModal({ open: false, grievance: null, status: '', remarks: '' })}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminGrievances;


