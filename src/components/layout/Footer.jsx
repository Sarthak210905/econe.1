import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">EcoOne</h3>
            <p className="text-gray-400">
              Smart City Management Platform for Raipur Municipal Corporation
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Citizen Services</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/complaint/new" className="hover:text-white">Register Complaint</Link></li>
              <li><Link to="/complaint/status" className="hover:text-white">Track Complaint</Link></li>
              <li><Link to="/pollution" className="hover:text-white">Pollution Tracker</Link></li>
              <li><Link to="/payments" className="hover:text-white">Pay Revenue</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Eco Initiatives</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/credits" className="hover:text-white">Green Credits</Link></li>
              <li><Link to="/plantations" className="hover:text-white">My Plantations</Link></li>
              <li><Link to="/solar" className="hover:text-white">Solar Feasibility</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <p className="text-gray-400">
              Raipur Municipal Corporation<br />
              Email: support@ecoone.raipur.gov.in<br />
              Phone: +91-XXXXXXXXXX
            </p>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2025 EcoOne. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;


