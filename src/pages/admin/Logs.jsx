import { useState, useEffect } from 'react';
import useAlertStore from '../../store/alertStore';
import Loading from '../../components/common/Loading';
import Sidebar from '../../components/admin/Sidebar';

const AdminLogs = () => {
  const { addAlert } = useAlertStore();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ action: '', date: '' });

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 120000); // Refresh every 2 minutes
    return () => clearInterval(interval);
  }, [filters]);

  const fetchLogs = async () => {
    try {
      // This would be a real API call: const response = await adminAPI.getLogs(filters);
      // For now, using mock data
      setLogs([
        { id: 1, action: 'User Login', user: 'User123', timestamp: new Date().toISOString() },
        { id: 2, action: 'Grievance Created', user: 'User456', timestamp: new Date().toISOString() },
      ]);
    } catch {
      addAlert({ type: 'error', message: 'Failed to fetch logs' });
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    const headers = ['ID', 'Action', 'User', 'Timestamp'];
    const rows = logs.map((log) => [log.id, log.action, log.user, log.timestamp]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'system-logs.csv';
    a.click();
  };

  if (loading) return <Loading />;

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">System Logs</h1>
          <button onClick={exportCSV} className="btn-secondary">
            Export CSV
          </button>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Action</label>
              <input
                type="text"
                value={filters.action}
                onChange={(e) => setFilters({ ...filters, action: e.target.value })}
                className="input-field"
                placeholder="Filter by action"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={filters.date}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Logs Table */}
        <div className="card overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Action
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Timestamp
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                    No logs found
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {log.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{log.action}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{log.user}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminLogs;



