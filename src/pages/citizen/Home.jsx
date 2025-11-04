import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  DocumentTextIcon,
  ChartBarIcon,
  CreditCardIcon,
  SunIcon,
  GlobeAltIcon,
  BoltIcon,
} from '@heroicons/react/24/outline';

const Home = () => {
  const { t } = useTranslation();

  const features = [
    {
      title: 'Register Complaint',
      description: 'File grievances with photo evidence',
      icon: DocumentTextIcon,
      link: '/complaint/new',
      color: 'bg-red-100 text-red-600',
    },
    {
      title: 'Track Complaint',
      description: 'Check status of your complaints',
      icon: ChartBarIcon,
      link: '/complaint/status',
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Pollution Tracker',
      description: 'Real-time air quality and pollution data',
      icon: BoltIcon,
      link: '/pollution',
      color: 'bg-orange-100 text-orange-600',
    },
    {
      title: 'Pay Revenue',
      description: 'Pay taxes and bills online',
      icon: CreditCardIcon,
      link: '/payments',
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Solar Feasibility',
      description: 'Check if your rooftop is suitable for solar',
      icon: SunIcon,
      link: '/solar',
      color: 'bg-yellow-100 text-yellow-600',
    },
    {
      title: 'My Plantations',
      description: 'Track your tree plantations',
      icon: GlobeAltIcon,
      link: '/plantations',
      color: 'bg-emerald-100 text-emerald-600',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to EcoOne
        </h1>
        <p className="text-xl text-gray-600">
          Smart City Management Platform for Raipur
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Link
              key={feature.title}
              to={feature.link}
              className="card hover:shadow-xl transition-shadow"
            >
              <div className={`${feature.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">{feature.description}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-12 card bg-gradient-to-r from-primary-500 to-primary-600 text-white">
        <h2 className="text-2xl font-bold mb-4">Earn Green Credits</h2>
        <p className="mb-4">
          Participate in eco-friendly initiatives and earn credits that can be redeemed for rebates!
        </p>
        <Link to="/credits" className="inline-block bg-white text-primary-600 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
          View My Credits
        </Link>
      </div>
    </div>
  );
};

export default Home;

