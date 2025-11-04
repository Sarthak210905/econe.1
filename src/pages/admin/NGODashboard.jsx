import { useState, useEffect } from 'react';
import { ngoAPI, plantationAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import useAlertStore from '../../store/alertStore';
import Loading from '../../components/common/Loading';
import Sidebar from '../../components/admin/Sidebar';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import {
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  MapPinIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { isValidImageUrl } from '../../utils/validateUrl';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Green marker icon
const createGreenIcon = () => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="background-color: #22c55e; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
};

const NGODashboard = () => {
  const { user } = useAuthStore();
  const { addAlert } = useAlertStore();
  const [assignments, setAssignments] = useState([]);
  const [verificationQueue, setVerificationQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', ward: '' });

  // We intentionally only trigger fetchData when filters change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    try {
      // Fetch assigned areas (plantations assigned to this NGO)
      const assignmentsRes = await ngoAPI.getPlantations(user?.ngo_id || user?.id);
      setAssignments(assignmentsRes.data?.assignments || []);

      // Fetch verification queue
      const queueRes = await plantationAPI.list({ 
        verified: false,
        ...(filters.ward && { ward_id: filters.ward })
      });
      setVerificationQueue(queueRes.data || []);
      } catch {
        addAlert({ type: 'error', message: 'Failed to fetch NGO data' });
    } finally {
      setLoading(false);
    }
  };

  const verifyPlantation = async (plantId, verified) => {
    try {
      if (verified) {
        await plantationAPI.verify({ plant_id: plantId });
        addAlert({ type: 'success', message: 'Plantation verified successfully' });
      } else {
        addAlert({ type: 'info', message: 'Plantation marked as unverified' });
      }
      fetchData();
    } catch {
      addAlert({ type: 'error', message: 'Failed to verify plantation' });
    }
  };

  if (loading) return <Loading />;

  const center = assignments.length > 0 && assignments[0].lat
    ? [assignments[0].lat, assignments[0].long]
    : [21.2514, 81.6296];

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">NGO Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg">
            <p className="text-green-100 mb-2">Assigned Areas</p>
            <p className="text-4xl font-bold">{assignments.length}</p>
          </div>
          <div className="card bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg">
            <p className="text-yellow-100 mb-2">Pending Verification</p>
            <p className="text-4xl font-bold">{verificationQueue.length}</p>
          </div>
          <div className="card bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg">
            <p className="text-blue-100 mb-2">Verified Today</p>
            <p className="text-4xl font-bold">
              {verificationQueue.filter(p => p.verified).length}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="input-field"
              >
                <option value="">All</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Verification Queue */}
          <div className="card shadow-lg">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <ClockIcon className="w-6 h-6 text-yellow-600" />
              Verification Queue
            </h2>
            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {verificationQueue.length === 0 ? (
                <p className="text-gray-600 text-center py-8">No plantations pending verification</p>
              ) : (
                verificationQueue.map((plant) => (
                  <div
                    key={plant.plant_id}
                    className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">
                          Plant #{plant.plant_id}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPinIcon className="w-4 h-4" />
                          <span>Ward {plant.ward_id}</span>
                          <span className="mx-2">•</span>
                          <span>{new Date(plant.date_planted).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                        plant.verified
                          ? 'bg-green-100 text-green-800 border border-green-300'
                          : 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                      }`}>
                        {plant.verified ? 'Verified' : 'Pending'}
                      </span>
                    </div>
                    {isValidImageUrl(plant.photo_url) && (
                      <div className="mb-3">
                        <img
                          src={plant.photo_url}
                          alt="Plantation"
                          className="w-full h-32 object-cover rounded-lg border border-gray-200"
                        />
                      </div>
                    )}
                    {!plant.verified && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => verifyPlantation(plant.plant_id, true)}
                          className="btn-primary flex-1 flex items-center justify-center gap-2"
                        >
                          <CheckCircleIcon className="w-5 h-5" />
                          Verify
                        </button>
                        <button
                          onClick={() => verifyPlantation(plant.plant_id, false)}
                          className="btn-secondary flex items-center justify-center gap-2"
                        >
                          <XCircleIcon className="w-5 h-5" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Assigned Areas Map */}
          <div className="card shadow-lg">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <MapPinIcon className="w-6 h-6 text-green-600" />
              Assigned Areas
            </h2>
            <div style={{ height: '600px', width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
              <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                {assignments.map((assignment) => (
                  <Marker
                    key={assignment.plant_id || assignment.assignment_id}
                    position={[assignment.lat || 21.2514, assignment.long || 81.6296]}
                    icon={createGreenIcon()}
                  >
                    <Popup>
                      <div className="p-2">
                        <div className="flex items-center gap-2 mb-2">
                          <strong className="text-lg">Assignment #{assignment.assignment_id || assignment.plant_id}</strong>
                        </div>
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span className="font-medium">Ward:</span>
                            <span>{assignment.ward_id}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium">Status:</span>
                            <span className={assignment.verified ? 'text-green-600 font-bold' : 'text-yellow-600'}>
                              {assignment.verified ? 'Verified' : 'Pending'}
                            </span>
                          </div>
                          {assignment.date_planted && (
                            <div className="flex justify-between">
                              <span className="font-medium">Date:</span>
                              <span>{new Date(assignment.date_planted).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NGODashboard;

