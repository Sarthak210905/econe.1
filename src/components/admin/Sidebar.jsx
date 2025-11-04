import { Link, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CreditCardIcon,
  GlobeAltIcon,
  SunIcon,
  UsersIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { path: '/admin', icon: HomeIcon, label: 'Dashboard' },
    { path: '/admin/grievances', icon: DocumentTextIcon, label: 'Grievances' },
    { path: '/admin/pollution', icon: ChartBarIcon, label: 'Pollution' },
    { path: '/admin/revenue', icon: CreditCardIcon, label: 'Revenue' },
    { path: '/admin/plantations', icon: GlobeAltIcon, label: 'Plantations' },
    { path: '/admin/solar', icon: SunIcon, label: 'Solar' },
    { path: '/admin/users', icon: UsersIcon, label: 'Users' },
    { path: '/admin/logs', icon: ClipboardDocumentListIcon, label: 'Logs' },
  ];

  return (
    <div className="w-64 bg-gray-800 text-white min-h-screen">
      <div className="p-4">
        <Link to="/admin" className="flex items-center space-x-2">
          <span className="text-xl font-bold">🌱 EcoOne Admin</span>
        </Link>
      </div>
      <nav className="mt-8">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 mx-2 rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;

