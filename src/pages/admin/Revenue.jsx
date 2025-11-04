import { useState, useEffect } from 'react';
import { revenueAPI,  } from '../../services/api';
import useAlertStore from '../../store/alertStore';
import Loading from '../../components/common/Loading';
import Sidebar from '../../components/admin/Sidebar';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const AdminRevenue = () => {
  const { addAlert } = useAlertStore();
  const [summary, setSummary] = useState({ total: 0, ward_wise: [], monthly: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await revenueAPI.getSummary();
      setSummary(response.data || { total: 0, ward_wise: [], monthly: [] });
    } catch (error) {
      addAlert({ type: 'error', message: 'Failed to fetch revenue data' });
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    const headers = ['Ward', 'Amount'];
    const rows = summary.ward_wise.map((w) => [w.ward_id, w.amount]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'revenue-report.csv';
    a.click();
  };

  if (loading) return <Loading />;

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Revenue Dashboard</h1>
          <button onClick={exportCSV} className="btn-secondary">
            Export Report
          </button>
        </div>

        <div className="card mb-8 bg-gradient-to-r from-green-500 to-green-600 text-white">
          <p className="text-sm text-green-100 mb-2">Total Revenue Collection</p>
          <p className="text-4xl font-bold">₹{summary.total.toLocaleString()}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Ward-wise Chart */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Revenue by Ward</h2>
            {summary.ward_wise && summary.ward_wise.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={summary.ward_wise}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="ward_id" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="amount" fill="#22c55e" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-600 text-center py-12">No data available</p>
            )}
          </div>

          {/* Monthly Chart */}
          <div className="card shadow-lg">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Monthly Revenue Trend
            </h2>
            {summary.monthly && summary.monthly.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={summary.monthly} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="monthlyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.3}/>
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
                    label={{ value: 'Revenue (₹)', angle: -90, position: 'insideLeft', style: { fontSize: '12px' } }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}
                    formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                  />
                  <Legend />
                  <Bar 
                    dataKey="amount" 
                    fill="url(#monthlyGradient)" 
                    radius={[8, 8, 0, 0]}
                    name="Monthly Revenue"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-600 text-center py-12">No data available</p>
            )}
          </div>
        </div>

        {/* Ward-wise Table */}
        {summary.ward_wise && summary.ward_wise.length > 0 && (
          <div className="card mt-8">
            <h2 className="text-xl font-semibold mb-4">Ward-wise Breakdown</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Ward ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Amount (₹)
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {summary.ward_wise.map((ward) => (
                    <tr key={ward.ward_id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {ward.ward_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        ₹{ward.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminRevenue;


