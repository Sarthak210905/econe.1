import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { pollutionAPI } from '../../services/api';
import useAlertStore from '../../store/alertStore';
import Layout from '../../components/layout/Layout';
import Loading from '../../components/common/Loading';
import { useTranslation } from 'react-i18next';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { 
  ExclamationTriangleIcon, 
  CheckCircleIcon,
  ClockIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom colored marker icons
const createCustomIcon = (color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="background-color: ${color}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
};

const PollutionTracker = () => {
  const [liveData, setLiveData] = useState([]);
  const [forecastData, setForecastData] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [isMock, setIsMock] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);
  const { addAlert } = useAlertStore();
  const { t } = useTranslation();

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [liveResponse, forecastResponse] = await Promise.all([
        pollutionAPI.getLive(),
        pollutionAPI.getForecast(),
      ]);
      const live = liveResponse?.data || [];
      const forecast = forecastResponse?.data?.forecast || [];

      // Determine effective data (use mock Raipur data if API returned nothing)
      let effectiveLive = live;
      let effectiveForecast = forecast;
      let usingMock = false;

      if (!live || live.length === 0) {
        effectiveLive = generateFakeRaipurLive();
        effectiveForecast = generateFakeRaipurForecast();
        usingMock = true;
      }

      setLiveData(effectiveLive);
      setForecastData(effectiveForecast);
      setIsMock(usingMock);

      // Prepare chart data with timestamps from the effective dataset
      const now = new Date();
      const chartPoints = effectiveLive.map((d) => ({
        time: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`,
        ward: `Ward ${d.ward_id}`,
        aqi: d.aqi,
        noise: d.noise,
      }));
      setChartData(chartPoints);
      setLastUpdate(now);
    } catch (err) {
      // On error, fall back to simulated Raipur data so the frontend still shows something
      console.error('Pollution fetch error:', err);
      addAlert({ type: 'warning', message: 'Live pollution data unavailable — showing simulated Raipur data' });
      const fake = generateFakeRaipurLive();
      const fakeForecast = generateFakeRaipurForecast();
      setLiveData(fake);
      setForecastData(fakeForecast);
      setIsMock(true);
      // Also prepare chart data from the fake dataset so charts render
      const now = new Date();
      const chartPoints = fake.map((d) => ({
        time: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`,
        ward: `Ward ${d.ward_id}`,
        aqi: d.aqi,
        noise: d.noise,
      }));
      setChartData(chartPoints);
      setLastUpdate(now);
    } finally {
      setLoading(false);
    }
  };

  // --- Mock data generators for Raipur ---
  const generateFakeRaipurLive = () => {
    // A few wards around Raipur with synthetic AQI/noise/water values
    const baseLat = 21.2514;
    const baseLong = 81.6296;
    const wards = Array.from({ length: 9 }, (_, i) => {
      const aqi = Math.round(40 + Math.random() * 180); // 40-220
      const noise = Math.round(45 + Math.random() * 30); // 45-75 dB
      const water_quality = ['Good', 'Moderate', 'Poor'][Math.floor(Math.random() * 3)];
      return {
        ward_id: i + 1,
        aqi,
        noise,
        water_quality,
        lat: baseLat + (Math.random() - 0.5) * 0.05,
        long: baseLong + (Math.random() - 0.5) * 0.06,
      };
    });
    setLastUpdate(new Date());
    return wards;
  };

  const generateFakeRaipurForecast = () => {
    const now = new Date();
    const points = Array.from({ length: 24 }, (_, i) => {
      const ts = new Date(now.getTime() + i * 60 * 60 * 1000);
      const aqi = Math.round(60 + 40 * Math.sin(i / 3) + Math.random() * 30);
      const risk = aqi > 150 ? 2 : aqi > 100 ? 1 : 0;
      return {
        time: ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        aqi: Math.max(20, Math.min(300, aqi)),
        risk,
      };
    });
    return points;
  };

  const getAQIColor = (aqi) => {
    if (aqi <= 50) return '#22c55e'; // green
    if (aqi <= 100) return '#eab308'; // yellow
    if (aqi <= 150) return '#f97316'; // orange
    if (aqi <= 200) return '#ef4444'; // red
    return '#a855f7'; // purple
  };

  const getAQILabel = (aqi) => {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive';
    if (aqi <= 200) return 'Unhealthy';
    return 'Very Unhealthy';
  };

  const getAQIBadgeColor = (aqi) => {
    if (aqi <= 50) return 'bg-green-100 text-green-800 border-green-300';
    if (aqi <= 100) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    if (aqi <= 150) return 'bg-orange-100 text-orange-800 border-orange-300';
    if (aqi <= 200) return 'bg-red-100 text-red-800 border-red-300';
    return 'bg-purple-100 text-purple-800 border-purple-300';
  };

  if (loading && liveData.length === 0) return <Layout><Loading /></Layout>;

  // Default center for Raipur
  const center = [21.2514, 81.6296];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {t('pollution.title') || 'Real-Time Pollution Tracker'}
            </h1>
            {isMock && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-sm px-2 py-1 rounded bg-yellow-100 text-yellow-800 border border-yellow-300">Simulated data · Raipur</span>
                <small className="text-xs text-gray-500">For demo only</small>
              </div>
            )}
            {lastUpdate && (
              <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                <ClockIcon className="w-4 h-4" />
                Last updated: {lastUpdate.toLocaleTimeString()} (Auto-refresh every 5s)
              </p>
            )}
          </div>
          <div className={`px-4 py-2 rounded-lg border-2 ${getAQIBadgeColor(liveData[0]?.aqi || 0)}`}>
            <div className="text-xs font-medium">Overall Status</div>
            <div className="text-lg font-bold">
              {getAQILabel(liveData[0]?.aqi || 0)}
            </div>
          </div>
        </div>

        {/* Real-time Chart */}
        {chartData.length > 0 && (
          <div className="card mb-8 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <ChartBarIcon className="w-6 h-6 text-primary-600" />
              <h2 className="text-xl font-semibold">Real-Time Pollution Levels</h2>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAqi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="ward" />
                <YAxis />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="aqi" 
                  stroke="#8884d8" 
                  fillOpacity={1} 
                  fill="url(#colorAqi)" 
                  name="AQI"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Live Data Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {liveData.map((data) => (
            <div key={data.ward_id} className="card hover:shadow-xl transition-shadow duration-300 border-l-4" style={{ borderLeftColor: getAQIColor(data.aqi) }}>
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold">Ward {data.ward_id}</h3>
                <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getAQIBadgeColor(data.aqi)}`}>
                  {getAQILabel(data.aqi)}
                </span>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600 font-medium">AQI</span>
                    <span className="font-bold text-lg" style={{ color: getAQIColor(data.aqi) }}>
                      {data.aqi}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-3 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${Math.min((data.aqi / 300) * 100, 100)}%`,
                        backgroundColor: getAQIColor(data.aqi)
                      }}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-200">
                  <div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 text-sm">Noise</span>
                      <span className="font-semibold text-sm">{data.noise} dB</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 text-sm">Water</span>
                      <span className="font-semibold text-sm">{data.water_quality || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* AI Forecast Section */}
        {forecastData.length > 0 && (
          <div className="card mb-8 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
            <div className="flex items-center gap-2 mb-6">
              <ExclamationTriangleIcon className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold">AI-Predicted Forecast (48 Hours)</h2>
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={forecastData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis 
                  dataKey="time" 
                  stroke="#6b7280"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke="#6b7280"
                  label={{ value: 'AQI', angle: -90, position: 'insideLeft', style: { fontSize: '12px' } }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="aqi" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', r: 5 }}
                  activeDot={{ r: 8 }}
                  name="Predicted AQI"
                />
                <Line 
                  type="monotone" 
                  dataKey="risk" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ fill: '#f59e0b', r: 4 }}
                  name="Risk Level"
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-4 p-4 bg-white rounded-lg border border-blue-200">
              <p className="text-sm text-gray-700">
                <strong>Note:</strong> These predictions are generated using AI models analyzing historical data, 
                weather patterns, and current pollution levels. Updates every 5 seconds.
              </p>
            </div>
          </div>
        )}

        {/* Interactive Map with Colored Pins */}
        <div className="card shadow-lg">
          <h2 className="text-xl font-semibold mb-4">Interactive Pollution Map</h2>
          <div className="mb-4 flex flex-wrap gap-2">
            <div className="flex items-center gap-2 px-3 py-1 bg-green-100 rounded-full text-sm">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Good (0-50)</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-yellow-100 rounded-full text-sm">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span>Moderate (51-100)</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-orange-100 rounded-full text-sm">
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
              <span>Unhealthy for Sensitive (101-150)</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-red-100 rounded-full text-sm">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span>Unhealthy (151-200)</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-purple-100 rounded-full text-sm">
              <div className="w-3 h-3 rounded-full bg-purple-500"></div>
              <span>Very Unhealthy (200+)</span>
            </div>
          </div>
          <div style={{ height: '600px', width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
            <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              {liveData.map((data) => {
                const color = getAQIColor(data.aqi);
                return (
                  <Marker
                    key={data.ward_id}
                    position={[data.lat || center[0], data.long || center[1]]}
                    icon={createCustomIcon(color)}
                  >
                    <Popup className="custom-popup">
                      <div className="p-2">
                        <div className="flex items-center gap-2 mb-2">
                          <strong className="text-lg">Ward {data.ward_id}</strong>
                          <span className={`px-2 py-1 text-xs rounded-full ${getAQIBadgeColor(data.aqi)}`}>
                            {getAQILabel(data.aqi)}
                          </span>
                        </div>
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span className="font-medium">AQI:</span>
                            <span className="font-bold" style={{ color }}>{data.aqi}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium">Noise:</span>
                            <span>{data.noise} dB</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium">Water Quality:</span>
                            <span>{data.water_quality || 'N/A'}</span>
                          </div>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>
        </div>

        <div className="mt-6 card bg-primary-50">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Subscribe for Alerts</h3>
              <p className="text-gray-600">Get notified when pollution levels exceed safe thresholds</p>
            </div>
            <a
              href="https://wa.me/1234567890?text=Subscribe%20to%20pollution%20alerts"
              className="btn-primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              Subscribe via WhatsApp
            </a>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PollutionTracker;


