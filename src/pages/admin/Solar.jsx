import { useState, useEffect } from 'react';
import { solarAPI } from '../../services/api';
import useAlertStore from '../../store/alertStore';
import Loading from '../../components/common/Loading';
import Sidebar from '../../components/admin/Sidebar';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { 
  SunIcon, 
  ChartBarIcon,
  BuildingOfficeIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';

const AdminSolar = () => {
  const { addAlert } = useAlertStore();
  const [analytics, setAnalytics] = useState({ 
    adoption_by_ward: [], 
    total_output: 0,
    monthly_adoptions: [],
    energy_generation: []
  });
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [vendorForm, setVendorForm] = useState({ name: '', location: '', contact: '', rating: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [analyticsRes, vendorsRes] = await Promise.all([
        solarAPI.getAnalytics(),
        solarAPI.getVendors(),
      ]);
      setAnalytics(analyticsRes.data || { adoption_by_ward: [], total_output: 0 });
      setVendors(vendorsRes.data || []);
    } catch (error) {
      addAlert({ type: 'error', message: 'Failed to fetch solar data' });
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterVendor = async () => {
    try {
      const payload = {
        name: vendorForm.name,
        location: vendorForm.location,
        contact: vendorForm.contact,
        rating: vendorForm.rating ? Number(vendorForm.rating) : undefined,
      };
      await solarAPI.registerVendor(payload);
      addAlert({ type: 'success', message: 'Vendor registered successfully' });
      setShowVendorModal(false);
      setVendorForm({ name: '', location: '', contact: '', rating: '' });
      fetchData();
    } catch (err) {
      addAlert({ type: 'error', message: err.response?.data?.message || 'Failed to register vendor' });
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex justify-end mb-4">
          <button onClick={() => setShowVendorModal(true)} className="btn-primary">Register Vendor</button>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Renewable Energy Insights</h1>

        <div className="card mb-8 bg-gradient-to-br from-yellow-400 via-yellow-500 to-orange-500 text-white shadow-2xl border-4 border-yellow-300">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <SunIcon className="w-8 h-8 text-yellow-200" />
                <p className="text-yellow-100 text-lg font-medium">Total Energy Output</p>
              </div>
              <p className="text-6xl font-bold mb-2">{analytics.total_output?.toLocaleString() || 0}</p>
              <p className="text-yellow-100 text-xl font-semibold">kWh/year</p>
              <p className="text-yellow-200 mt-2 text-sm">Renewable energy generated across the city</p>
            </div>
            <SunIcon className="w-32 h-32 opacity-30" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Adoption Chart */}
          <div className="card shadow-lg">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <ChartBarIcon className="w-6 h-6 text-yellow-600" />
              Adoption by Ward
            </h2>
            {analytics.adoption_by_ward && analytics.adoption_by_ward.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={analytics.adoption_by_ward} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="adoptionGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#eab308" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#eab308" stopOpacity={0.3}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis 
                    dataKey="ward_id" 
                    stroke="#6b7280"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis 
                    stroke="#6b7280"
                    label={{ value: 'Adoptions', angle: -90, position: 'insideLeft', style: { fontSize: '12px' } }}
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
                  <Bar 
                    dataKey="count" 
                    fill="url(#adoptionGradient)" 
                    radius={[8, 8, 0, 0]}
                    name="Solar Adoptions"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-600 text-center py-12">No data available</p>
            )}
          </div>

          {/* Energy Generation Trend */}
          {(analytics.energy_generation && analytics.energy_generation.length > 0) ? (
            <div className="card shadow-lg">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <SunIcon className="w-6 h-6 text-yellow-600" />
                Energy Generation Trend
              </h2>
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={analytics.energy_generation} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="energyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis 
                    dataKey="month" 
                    stroke="#6b7280"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis 
                    stroke="#6b7280"
                    label={{ value: 'kWh', angle: -90, position: 'insideLeft', style: { fontSize: '12px' } }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}
                    formatter={(value) => [`${value} kWh`, 'Energy']}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="energy" 
                    stroke="#f59e0b" 
                    fillOpacity={1} 
                    fill="url(#energyGradient)" 
                    strokeWidth={2}
                    name="Energy (kWh)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : null}

          {/* Monthly Adoptions */}
          {analytics.monthly_adoptions && analytics.monthly_adoptions.length > 0 && (
            <div className="card shadow-lg">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <BuildingOfficeIcon className="w-6 h-6 text-blue-600" />
                Monthly Adoption Trend
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.monthly_adoptions} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis 
                    dataKey="month" 
                    stroke="#6b7280"
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis 
                    stroke="#6b7280"
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    dot={{ fill: '#3b82f6', r: 5 }}
                    activeDot={{ r: 8 }}
                    name="New Adoptions"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Vendors List */}
          <div className="card shadow-lg">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <BuildingOfficeIcon className="w-6 h-6 text-gray-600" />
              Registered Vendors
            </h2>
            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {vendors.length === 0 ? (
                <p className="text-gray-600 text-center py-12">No vendors registered</p>
              ) : (
                vendors.map((vendor) => (
                  <div key={vendor.vendor_id} className="border-2 border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow hover:border-yellow-300">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{vendor.name}</h3>
                        <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                          <MapPinIcon className="w-4 h-4" />
                          {vendor.location}
                        </p>
                        <p className="text-sm text-gray-500">{vendor.contact}</p>
                      </div>
                      <div className="text-right ml-4">
                        <div className="flex items-center gap-1 text-yellow-600 mb-1">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          <span className="font-bold text-lg">{vendor.rating || 'N/A'}</span>
                        </div>
                        <p className="text-xs text-gray-500">Rating</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
        {/* Vendor registration modal */}
        {showVendorModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4 shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">Register New Vendor</h3>
                <button onClick={() => setShowVendorModal(false)} className="text-gray-400 hover:text-gray-600">Close</button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input value={vendorForm.name} onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input value={vendorForm.location} onChange={(e) => setVendorForm({ ...vendorForm, location: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact</label>
                  <input value={vendorForm.contact} onChange={(e) => setVendorForm({ ...vendorForm, contact: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rating (optional)</label>
                  <input value={vendorForm.rating} onChange={(e) => setVendorForm({ ...vendorForm, rating: e.target.value })} type="number" min={0} max={5} className="input-field" />
                </div>
                <div className="flex gap-4 pt-2">
                  <button onClick={handleRegisterVendor} className="btn-primary">Register</button>
                  <button onClick={() => setShowVendorModal(false)} className="btn-secondary">Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSolar;


