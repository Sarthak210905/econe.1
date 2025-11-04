import { useState, useEffect } from 'react';
import { grievanceAPI, revenueAPI, pollutionAPI, plantationAPI } from '../../services/api';
import useAlertStore from '../../store/alertStore';
import Loading from '../../components/common/Loading';
import Sidebar from '../../components/admin/Sidebar';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const AdminDashboard = () => {
  const { addAlert } = useAlertStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    grievances: { open: 0, closed: 0 },
    revenue: { total: 0, monthly: [] },
    pollution: { current_aqi: 0 },
    plantations: { survival_rate: 0 },
  });

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [grievancesRes, revenueRes, pollutionRes, plantationsRes] = await Promise.all([
        grievanceAPI.getStats(),
        revenueAPI.getSummary(),
        pollutionAPI.getLive(),
        plantationAPI.getSurvival(),
      ]);

      setStats({
        grievances: grievancesRes.data || { open: 0, closed: 0 },
        revenue: revenueRes.data || { total: 0, monthly: [] },
        pollution: { current_aqi: pollutionRes.data?.[0]?.aqi || 0 },
        plantations: plantationsRes.data || { survival_rate: 0 },
      });
    } catch {
      addAlert({ type: 'error', message: 'Failed to fetch dashboard data' });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  const grievanceData = [
    { name: 'Open', value: stats.grievances.open },
    { name: 'Closed', value: stats.grievances.closed },
  ];

  const COLORS = ['#ef4444', '#22c55e'];

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card bg-red-50 border-l-4 border-red-500">
            <p className="text-sm text-gray-600 mb-1">Open Complaints</p>
            <p className="text-3xl font-bold text-red-600">{stats.grievances.open}</p>
          </div>
          <div className="card bg-green-50 border-l-4 border-green-500">
            <p className="text-sm text-gray-600 mb-1">Closed Complaints</p>
            <p className="text-3xl font-bold text-green-600">{stats.grievances.closed}</p>
          </div>
          <div className="card bg-blue-50 border-l-4 border-blue-500">
            <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
            <p className="text-3xl font-bold text-blue-600">₹{stats.revenue.total.toLocaleString()}</p>
          </div>
          <div className="card bg-yellow-50 border-l-4 border-yellow-500">
            <p className="text-sm text-gray-600 mb-1">Current AQI</p>
            <p className="text-3xl font-bold text-yellow-600">{stats.pollution.current_aqi}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Grievance Stats */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Grievance Status</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={grievanceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {grievanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Revenue Chart */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Monthly Revenue</h2>
            {stats.revenue.monthly && stats.revenue.monthly.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.revenue.monthly}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="amount" fill="#22c55e" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-600 text-center py-12">No revenue data available</p>
            )}
          </div>

          {/* Plantation Survival */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Plantation Survival Rate</h2>
            <div className="text-center py-12">
              <p className="text-5xl font-bold text-primary-600 mb-2">
                {stats.plantations.survival_rate}%
              </p>
              <p className="text-gray-600">Plants Surviving</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <a href="/admin/grievances" className="block btn-primary text-center">
                Manage Grievances
              </a>
              <a href="/admin/pollution" className="block btn-secondary text-center">
                View Pollution Data
              </a>
              <a href="/admin/revenue" className="block btn-secondary text-center">
                Revenue Reports
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;



