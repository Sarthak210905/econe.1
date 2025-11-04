import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { pollutionAPI } from '../../services/api';
import useAlertStore from '../../store/alertStore';
import Loading from '../../components/common/Loading';
import Sidebar from '../../components/admin/Sidebar';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import 'leaflet/dist/leaflet.css';

const AdminPollution = () => {
  const { addAlert } = useAlertStore();
  const [liveData, setLiveData] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [threshold, setThreshold] = useState({ aqi: 200 });
  const [showThresholdModal, setShowThresholdModal] = useState(false);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [liveRes, forecastRes] = await Promise.all([
        pollutionAPI.getLive(),
        pollutionAPI.getForecast(),
      ]);
      setLiveData(liveRes.data || []);
      setForecast(forecastRes.data?.forecast || []);
    } catch (error) {
      addAlert({ type: 'error', message: 'Failed to fetch pollution data' });
    } finally {
      setLoading(false);
    }
  };

  const updateThreshold = async () => {
    try {
      await pollutionAPI.updateThreshold(threshold);
      addAlert({ type: 'success', message: 'Threshold updated successfully' });
      setShowThresholdModal(false);
    } catch (error) {
      addAlert({ type: 'error', message: 'Failed to update threshold' });
    }
  };

  const triggerAlert = async () => {
    try {
      await pollutionAPI.notify({ message: 'Pollution levels exceeded threshold!' });
      addAlert({ type: 'success', message: 'Alert sent to citizens' });
    } catch (error) {
      addAlert({ type: 'error', message: 'Failed to send alert' });
    }
  };

  if (loading) return <Loading />;

  const center = [21.2514, 81.6296];

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Pollution Dashboard</h1>
          <div className="space-x-4">
            <button onClick={() => setShowThresholdModal(true)} className="btn-secondary">
              Update Threshold
            </button>
            <button onClick={triggerAlert} className="btn-primary">
              Trigger Alert
            </button>
          </div>
        </div>

        {/* Live Data Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {liveData.map((data) => (
            <div key={data.ward_id} className="card">
              <h3 className="text-lg font-semibold mb-4">Ward {data.ward_id}</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>AQI</span>
                  <span className="font-bold">{data.aqi}</span>
                </div>
                <div className="flex justify-between">
                  <span>Noise</span>
                  <span className="font-semibold">{data.noise} dB</span>
                </div>
                <div className="flex justify-between">
                  <span>Water Quality</span>
                  <span className="font-semibold">{data.water_quality || 'N/A'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Forecast Chart */}
        {forecast.length > 0 && (
          <div className="card mb-8">
            <h2 className="text-xl font-semibold mb-4">48-Hour Forecast</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={forecast}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="aqi" stroke="#8884d8" name="AQI" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Map */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Pollution Map</h2>
          <div style={{ height: '500px', width: '100%' }}>
            <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              {liveData.map((data) => (
                <Marker key={data.ward_id} position={[data.lat || center[0], data.long || center[1]]}>
                  <Popup>
                    <div>
                      <strong>Ward {data.ward_id}</strong>
                      <br />
                      AQI: {data.aqi}
                      <br />
                      Noise: {data.noise} dB
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>

        {/* Threshold Modal */}
        {showThresholdModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-xl font-semibold mb-4">Update Threshold</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    AQI Threshold
                  </label>
                  <input
                    type="number"
                    value={threshold.aqi}
                    onChange={(e) => setThreshold({ ...threshold, aqi: parseInt(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div className="flex space-x-4">
                  <button onClick={updateThreshold} className="btn-primary flex-1">
                    Update
                  </button>
                  <button
                    onClick={() => setShowThresholdModal(false)}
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

export default AdminPollution;



