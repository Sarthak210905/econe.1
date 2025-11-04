import { useState, useEffect } from 'react';
import { grievanceAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import useAlertStore from '../../store/alertStore';
import Layout from '../../components/layout/Layout';
import Loading from '../../components/common/Loading';
import { useTranslation } from 'react-i18next';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import {
  MagnifyingGlassIcon,
  DocumentArrowDownIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  PhotoIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';
import { isValidImageUrl } from '../../utils/validateUrl';

const TrackComplaint = () => {
  const { user } = useAuthStore();
  const [complaintId, setComplaintId] = useState('');
  const [complaint, setComplaint] = useState(null);
  const [myComplaints, setMyComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMyComplaints, setLoadingMyComplaints] = useState(false);
  const [showMyComplaints, setShowMyComplaints] = useState(true);
  const { addAlert } = useAlertStore();
  const { t } = useTranslation();

  useEffect(() => {
    fetchMyComplaints();
    // Auto-refresh every 30 seconds if complaint is loaded
    if (complaint && complaint.status !== 'Resolved') {
      const interval = setInterval(() => {
        if (complaintId) {
          fetchComplaint();
        }
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [complaint, complaintId]);

  const fetchMyComplaints = async () => {
    if (!user?.user_id && !user?.id) return;
    
    setLoadingMyComplaints(true);
    try {
      const response = await grievanceAPI.getUserGrievances(user?.user_id || user?.id);
      setMyComplaints(response.data || []);
    } catch (error) {
      console.error('Failed to fetch my complaints:', error);
    } finally {
      setLoadingMyComplaints(false);
    }
  };

  const fetchComplaint = async () => {
    if (!complaintId.trim()) {
      addAlert({ type: 'warning', message: 'Please enter a complaint ID' });
      return;
    }

    setLoading(true);
    try {
      const response = await grievanceAPI.getById(complaintId);
      setComplaint(response.data);
      setShowMyComplaints(false);
    } catch (error) {
      addAlert({ 
        type: 'error', 
        message: error.response?.data?.message || 'Complaint not found' 
      });
      setComplaint(null);
    } finally {
      setLoading(false);
    }
  };

  const downloadReceipt = () => {
    if (!complaint) return;

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Complaint Receipt', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text(`Complaint ID: ${complaint.grievance_id}`, 20, 40);
    doc.text(`Category: ${complaint.category}`, 20, 50);
    doc.text(`Status: ${complaint.status}`, 20, 60);
    doc.text(`Created: ${new Date(complaint.created_at).toLocaleString()}`, 20, 70);
    
    if (complaint.description) {
      doc.text('Description:', 20, 85);
      const splitDesc = doc.splitTextToSize(complaint.description, 170);
      doc.text(splitDesc, 20, 95);
    }

    doc.save(`complaint-${complaint.grievance_id}.pdf`);
  };

  const getStatusSteps = () => {
    const statuses = ['Pending', 'In Progress', 'Resolved'];
    const currentIndex = statuses.indexOf(complaint?.status || 'Pending');
    
    return statuses.map((status, index) => ({
      status,
      completed: index <= currentIndex,
      current: index === currentIndex,
    }));
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Resolved':
        return <CheckCircleIcon className="w-6 h-6 text-green-600" />;
      case 'In Progress':
        return <ClockIcon className="w-6 h-6 text-yellow-600" />;
      default:
        return <XCircleIcon className="w-6 h-6 text-red-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Resolved':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'In Progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-red-100 text-red-800 border-red-300';
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          {t('complaint.track') || 'Track Your Complaints'}
        </h1>

        {/* Search Bar */}
        <div className="card mb-6 shadow-lg">
          <div className="flex space-x-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={complaintId}
                onChange={(e) => setComplaintId(e.target.value)}
                placeholder="Enter Complaint ID (e.g., G1234) or search from your complaints below"
                className="input-field pl-10"
                onKeyPress={(e) => e.key === 'Enter' && fetchComplaint()}
              />
            </div>
            <button onClick={fetchComplaint} className="btn-primary flex items-center gap-2">
              <MagnifyingGlassIcon className="w-5 h-5" />
              Search
            </button>
            <button 
              onClick={() => {
                setShowMyComplaints(!showMyComplaints);
                if (!showMyComplaints) {
                  fetchMyComplaints();
                }
              }}
              className="btn-secondary"
            >
              {showMyComplaints ? 'Hide' : 'Show'} My Complaints
            </button>
          </div>
        </div>

        {/* My Complaints List */}
        {showMyComplaints && (
          <div className="card mb-6 shadow-lg">
            <h2 className="text-xl font-semibold mb-4">My Complaints</h2>
            {loadingMyComplaints ? (
              <Loading />
            ) : myComplaints.length === 0 ? (
              <p className="text-gray-600 text-center py-8">No complaints found. Register a new complaint to get started.</p>
            ) : (
              <div className="space-y-4">
                {myComplaints.map((comp) => (
                  <div
                    key={comp.grievance_id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => {
                      setComplaintId(comp.grievance_id);
                      setComplaint(comp);
                      setShowMyComplaints(false);
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        {getStatusIcon(comp.status)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900">
                              Complaint #{comp.grievance_id}
                            </h3>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(comp.status)}`}>
                              {comp.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{comp.category}</p>
                          <p className="text-sm text-gray-500 line-clamp-2">{comp.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <MapPinIcon className="w-4 h-4" />
                              Ward {comp.ward_id}
                            </span>
                            <span>
                              {new Date(comp.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {loading && <Loading />}

        {complaint && !loading && (
          <div className="card shadow-lg space-y-6">
            <div className="flex justify-between items-start border-b pb-4">
              <div className="flex items-start gap-4">
                {getStatusIcon(complaint.status)}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Complaint #{complaint.grievance_id}
                  </h2>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-gray-600">Category: <strong>{complaint.category}</strong></span>
                    <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(complaint.status)}`}>
                      {complaint.status}
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={downloadReceipt} 
                className="btn-secondary flex items-center gap-2"
              >
                <DocumentArrowDownIcon className="w-5 h-5" />
                Download Receipt
              </button>
            </div>

            {/* Status Timeline */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Status Timeline</h3>
              <div className="space-y-4">
                {getStatusSteps().map((step, index) => (
                  <div key={index} className="flex items-center space-x-4">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        step.completed
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {step.completed ? '✓' : index + 1}
                    </div>
                    <div className="flex-1">
                      <p
                        className={`font-medium ${
                          step.current ? 'text-primary-600' : 'text-gray-600'
                        }`}
                      >
                        {step.status}
                      </p>
                      {step.current && (
                        <p className="text-sm text-gray-500">
                          {step.status === 'Resolved' && complaint.resolved_at
                            ? `Resolved on ${new Date(complaint.resolved_at).toLocaleString()}`
                            : `Created on ${new Date(complaint.created_at).toLocaleString()}`}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Complaint Details */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Details</h3>
              <p className="text-gray-700">{complaint.description}</p>
            </div>

            {isValidImageUrl(complaint.photo_url) && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Photo</h3>
                <img
                  src={complaint.photo_url}
                  alt="Complaint"
                  className="max-w-md rounded-lg"
                />
              </div>
            )}

            {complaint.officer_assigned && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Assigned Officer</h3>
                <p className="text-gray-700">{complaint.officer_assigned.name}</p>
                <p className="text-sm text-gray-500">{complaint.officer_assigned.contact}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TrackComplaint;


