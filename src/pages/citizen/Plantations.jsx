import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { plantationAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import useAlertStore from '../../store/alertStore';
import Layout from '../../components/layout/Layout';
import Loading from '../../components/common/Loading';
import { useTranslation } from 'react-i18next';
import { 
  PlusIcon, 
  MapPinIcon, 
  CheckCircleIcon,
  ClockIcon,
  MagnifyingGlassIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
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

const Plantations = () => {
  const { user } = useAuthStore();
  const { addAlert } = useAlertStore();
  const { t } = useTranslation();
  const [plantations, setPlantations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, alive, verified, pending

  useEffect(() => {
    fetchPlantations();
  }, []);

  const fetchPlantations = async () => {
    try {
      const response = await plantationAPI.getUserPlantations(user?.user_id || user?.id);
      setPlantations(response.data || []);
    } catch (error) {
      addAlert({ type: 'error', message: 'Failed to fetch plantations' });
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const stats = useMemo(() => {
    const total = plantations.length;
    const alive = plantations.filter(p => p.survived).length;
    const verified = plantations.filter(p => p.verified && !p.survived).length;
    const pending = plantations.filter(p => !p.verified && !p.survived).length;
    
    return { total, alive, verified, pending };
  }, [plantations]);

  // Filter plantations
  const filteredPlantations = useMemo(() => {
    return plantations.filter(plant => {
      const matchesSearch = searchTerm === '' || 
        plant.plant_id.toString().includes(searchTerm) ||
        plant.ward_id.toString().includes(searchTerm);
      
      const matchesFilter = filterStatus === 'all' ||
        (filterStatus === 'alive' && plant.survived) ||
        (filterStatus === 'verified' && plant.verified && !plant.survived) ||
        (filterStatus === 'pending' && !plant.verified && !plant.survived);
      
      return matchesSearch && matchesFilter;
    });
  }, [plantations, searchTerm, filterStatus]);

  const center = plantations.length > 0 
    ? [plantations[0].lat || 21.2514, plantations[0].long || 81.6296]
    : [21.2514, 81.6296];

  // Custom marker icons
  const createCustomIcon = (color) => {
    return L.divIcon({
      className: 'custom-marker',
      html: `
        <div class="relative">
          <div class="absolute -top-10 -left-4 w-8 h-8 bg-${color}-500 rounded-full border-4 border-white shadow-lg 
                      flex items-center justify-center transform transition-transform hover:scale-110">
            <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" />
            </svg>
          </div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });
  };

  if (loading) return <Layout><Loading /></Layout>;

  return (
    <Layout>
      
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 mt-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  {t('common.myPlantations') || 'My Plantations'}
                </h1>
                <p className="text-gray-600">Track and manage your planted trees</p>
              </div>
              <Link 
                to="/plantations/add" 
                className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 
                           text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 
                           transition-all duration-200 space-x-2"
              >
                <PlusIcon className="w-5 h-5" />
                <span>Add New Plantation</span>
              </Link>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard 
              title="Total Planted" 
              value={stats.total} 
              icon={MapPinIcon}
              color="blue"
              bgColor="from-blue-500 to-blue-600"
            />
            <StatCard 
              title="Alive & Thriving" 
              value={stats.alive} 
              icon={CheckCircleIcon}
              color="green"
              bgColor="from-green-500 to-emerald-600"
            />
            <StatCard 
              title="Verified" 
              value={stats.verified} 
              icon={CheckCircleIcon}
              color="yellow"
              bgColor="from-yellow-500 to-amber-600"
            />
            <StatCard 
              title="Pending" 
              value={stats.pending} 
              icon={ClockIcon}
              color="gray"
              bgColor="from-gray-500 to-gray-600"
            />
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by Plant ID or Ward..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 
                             focus:border-transparent transition-all"
                />
              </div>
              <div className="flex items-center gap-2">
                <FunnelIcon className="w-5 h-5 text-gray-500" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 
                             focus:border-transparent bg-white"
                >
                  <option value="all">All Status</option>
                  <option value="alive">Alive</option>
                  <option value="verified">Verified</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Plantations List */}
            <div className="lg:col-span-2 space-y-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
              {filteredPlantations.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MapPinIcon className="w-10 h-10 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {searchTerm || filterStatus !== 'all' ? 'No results found' : 'No plantations yet'}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {searchTerm || filterStatus !== 'all' 
                      ? 'Try adjusting your search or filter' 
                      : 'Start your green journey by planting your first tree'}
                  </p>
                  {!searchTerm && filterStatus === 'all' && (
                    <Link 
                      to="/plantations/add" 
                      className="inline-flex items-center px-6 py-3 bg-green-600 text-white font-medium rounded-lg 
                                 hover:bg-green-700 transition-colors space-x-2"
                    >
                      <PlusIcon className="w-5 h-5" />
                      <span>Add Your First Plantation</span>
                    </Link>
                  )}
                </div>
              ) : (
                filteredPlantations.map((plant) => (
                  <PlantationCard key={plant.plant_id} plant={plant} />
                ))
              )}
            </div>

            {/* Map */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 sticky top-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Plantation Locations</h2>
                  <span className="text-sm text-gray-600">
                    {filteredPlantations.length} location{filteredPlantations.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="rounded-xl overflow-hidden border border-gray-200" style={{ height: '700px' }}>
                  <MapContainer 
                    center={center} 
                    zoom={12} 
                    style={{ height: '100%', width: '100%' }}
                    className="z-0"
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    />
                    {filteredPlantations.map((plant) => {
                      const color = plant.survived ? 'green' : plant.verified ? 'yellow' : 'gray';
                      const greenIcon = L.divIcon({
                        className: 'custom-marker-icon',
                        html: `
                          <div class="relative animate-bounce-slow">
                            <div class="w-10 h-10 bg-${color === 'green' ? 'green' : color === 'yellow' ? 'yellow' : 'gray'}-500 
                                        rounded-full border-4 border-white shadow-xl flex items-center justify-center 
                                        transform transition-all hover:scale-110 cursor-pointer">
                              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                              </svg>
                            </div>
                            <div class="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-${color === 'green' ? 'green' : color === 'yellow' ? 'yellow' : 'gray'}-500 
                                        rounded-full opacity-50"></div>
                          </div>
                        `,
                        iconSize: [40, 40],
                        iconAnchor: [20, 40],
                      });
                      
                      return (
                        <Marker
                          key={plant.plant_id}
                          position={[plant.lat, plant.long]}
                          icon={greenIcon}
                        >
                          <Popup className="custom-popup" minWidth={200}>
                            <div className="p-1">
                              <div className="flex items-center justify-between mb-3">
                                <h3 className="text-lg font-bold text-gray-900">
                                  Plant #{plant.plant_id}
                                </h3>
                                <StatusBadge plant={plant} />
                              </div>
                              {isValidImageUrl(plant.photo_url) && (
                                <img
                                  src={plant.photo_url}
                                  alt="Plantation"
                                  className="w-full h-32 object-cover rounded-lg mb-3"
                                />
                              )}
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between items-center py-1 border-b border-gray-100">
                                  <span className="font-medium text-gray-700">Ward:</span>
                                  <span className="text-gray-900 font-semibold">Ward {plant.ward_id}</span>
                                </div>
                                <div className="flex justify-between items-center py-1 border-b border-gray-100">
                                  <span className="font-medium text-gray-700">Planted:</span>
                                  <span className="text-gray-900">{new Date(plant.date_planted).toLocaleDateString()}</span>
                                </div>
                                {plant.verified && (
                                  <div className="flex items-center gap-1 text-green-600 text-xs mt-2 bg-green-50 px-2 py-1 rounded">
                                    <CheckCircleIcon className="w-4 h-4" />
                                    <span className="font-medium">Verified by AI</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </Popup>
                        </Marker>
                      );
                    })}
                  </MapContainer>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #10b981;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #059669;
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s infinite;
        }
      `}</style>
    </Layout>
  );
};

// Plantation Card Component
const PlantationCard = ({ plant }) => (
  <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-5 border border-gray-100 
                  transform hover:-translate-y-1 cursor-pointer group">
    <div className="flex gap-4">
      {isValidImageUrl(plant.photo_url) ? (
        <div className="relative flex-shrink-0">
          <img
            src={plant.photo_url}
            alt="Plantation"
            className="w-28 h-28 object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-lg"></div>
        </div>
      ) : (
        <div className="w-28 h-28 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg flex items-center 
                        justify-center flex-shrink-0">
          <MapPinIcon className="w-12 h-12 text-green-600" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-bold text-lg text-gray-900 group-hover:text-green-600 transition-colors">
            Plant #{plant.plant_id}
          </h3>
          <StatusBadge plant={plant} />
        </div>
        <div className="space-y-2">
          <div className="flex items-center text-sm text-gray-600">
            <MapPinIcon className="w-4 h-4 mr-2 text-gray-400" />
            <span>Ward {plant.ward_id}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <ClockIcon className="w-4 h-4 mr-2 text-gray-400" />
            <span>{new Date(plant.date_planted).toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'short', 
              day: 'numeric' 
            })}</span>
          </div>
          {plant.verified && (
            <div className="flex items-center text-xs text-green-600 bg-green-50 px-2 py-1 rounded-md w-fit">
              <CheckCircleIcon className="w-4 h-4 mr-1" />
              <span className="font-medium">AI Verified</span>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);

// Status Badge Component
const StatusBadge = ({ plant }) => {
  if (plant.survived) {
    return (
      <span className="flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-sm">
        <CheckCircleIcon className="w-3.5 h-3.5" />
        Alive
      </span>
    );
  }
  if (plant.verified) {
    return (
      <span className="flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-gradient-to-r from-yellow-400 to-amber-500 text-white shadow-sm">
        <CheckCircleIcon className="w-3.5 h-3.5" />
        Verified
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-gray-200 text-gray-700">
      <ClockIcon className="w-3.5 h-3.5" />
      Pending
    </span>
  );
};

// Stat Card Component
const StatCard = ({ title, value, icon: Icon, color, bgColor }) => (
  <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 
                  transform hover:-translate-y-1 group">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
      </div>
      <div className={`w-14 h-14 bg-gradient-to-br ${bgColor} rounded-xl flex items-center justify-center 
                      shadow-lg group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="w-7 h-7 text-white" />
      </div>
    </div>
  </div>
);

export default Plantations;
