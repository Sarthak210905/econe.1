import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { plantationAPI } from '../../services/api';
import useAlertStore from '../../store/alertStore';
import Loading from '../../components/common/Loading';
import Sidebar from '../../components/admin/Sidebar';
import 'leaflet/dist/leaflet.css';
import { isValidImageUrl } from '../../utils/validateUrl';

const AdminPlantations = () => {
  const { addAlert } = useAlertStore();
  const [plantations, setPlantations] = useState([]);
  const [survival, setSurvival] = useState({ rate: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ ward: '', verified: '' });

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    try {
      const params = {};
      if (filters.ward) params.ward_id = filters.ward;
      if (filters.verified !== '') params.verified = filters.verified === 'true';

      const [listRes, survivalRes] = await Promise.all([
        plantationAPI.list(params),
        plantationAPI.getSurvival(),
      ]);

      setPlantations(listRes.data || []);
      setSurvival(survivalRes.data || { rate: 0 });
    } catch (error) {
      addAlert({ type: 'error', message: 'Failed to fetch plantation data' });
    } finally {
      setLoading(false);
    }
  };

  const verifyPlantation = async (id) => {
    try {
      await plantationAPI.verify({ plant_id: id });
      addAlert({ type: 'success', message: 'Plantation verified' });
      fetchData();
    } catch (error) {
      addAlert({ type: 'error', message: 'Failed to verify plantation' });
    }
  };

  if (loading) return <Loading />;

  const center = plantations.length > 0
    ? [plantations[0].lat || 21.2514, plantations[0].long || 81.6296]
    : [21.2514, 81.6296];

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Plantation Tracker</h1>

        {/* Survival Stats */}
        <div className="card mb-6 bg-gradient-to-r from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 mb-2">Overall Survival Rate</p>
              <p className="text-4xl font-bold">{survival.rate}%</p>
            </div>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Verified</label>
              <select
                value={filters.verified}
                onChange={(e) => setFilters({ ...filters, verified: e.target.value })}
                className="input-field"
              >
                <option value="">All</option>
                <option value="true">Verified</option>
                <option value="false">Not Verified</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Plantations List */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Plantations ({plantations.length})</h2>
            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {plantations.map((plant) => (
                <div key={plant.plant_id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold">Plant #{plant.plant_id}</h3>
                      <p className="text-sm text-gray-600">Ward {plant.ward_id}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(plant.date_planted).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          plant.survived
                            ? 'bg-green-100 text-green-800'
                            : plant.verified
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {plant.survived ? 'Alive' : plant.verified ? 'Verified' : 'Pending'}
                      </span>
                    </div>
                  </div>
                  {isValidImageUrl(plant.photo_url) && (
                    <img
                      src={plant.photo_url}
                      alt="Plant"
                      className="w-full h-32 object-cover rounded-lg mt-2"
                    />
                  )}
                  {!plant.verified && (
                    <button
                      onClick={() => verifyPlantation(plant.plant_id)}
                      className="btn-primary mt-2 w-full text-sm"
                    >
                      Verify
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Map */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Plantation Map</h2>
            <div style={{ height: '600px', width: '100%' }}>
              <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                {plantations.map((plant) => (
                  <Marker key={plant.plant_id} position={[plant.lat, plant.long]}>
                    <Popup>
                      <div>
                        <strong>Plant #{plant.plant_id}</strong>
                        <br />
                        Status: {plant.survived ? 'Alive' : 'Pending'}
                        <br />
                        Date: {new Date(plant.date_planted).toLocaleDateString()}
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

export default AdminPlantations;



