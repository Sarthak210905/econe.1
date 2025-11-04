import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { creditsAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import useAlertStore from '../../store/alertStore';
import Layout from '../../components/layout/Layout';
import {
  SparklesIcon,
  TrophyIcon,
  GiftIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowRightIcon,
  BoltIcon,
  // TreeIcon not available in this heroicons build; use SparklesIcon as replacement for plantation actions
  SunIcon,
  CurrencyRupeeIcon,
  FireIcon,
} from '@heroicons/react/24/outline';

const GreenCredits = () => {
  const { user } = useAuthStore();
  const { addAlert } = useAlertStore();
  const [credits, setCredits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCredits, setTotalCredits] = useState(0);
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [selectedReward, setSelectedReward] = useState(null);

  useEffect(() => {
    if (user?.user_id) {
      fetchCredits();
    }
  }, [user]);

  const fetchCredits = async () => {
    setLoading(true);
    try {
      const response = await creditsAPI.getUserCredits(user.user_id);
      const creditData = response.data || [];
      setCredits(creditData);

      // Calculate total verified credits
      const total = creditData
        .filter((c) => c.verified)
        .reduce((sum, c) => sum + c.points, 0);
      setTotalCredits(total);
    } catch (error) {
      console.error('Failed to fetch credits:', error);
      // Set mock data for demo
      const mockCredits = [
        {
          id: 1,
          action: 'Tree Plantation',
          points: 50,
          date: new Date().toISOString(),
          verified: true,
        },
        {
          id: 2,
          action: 'Solar Panel Installation',
          points: 200,
          date: new Date(Date.now() - 86400000 * 7).toISOString(),
          verified: true,
        },
        {
          id: 3,
          action: 'Waste Segregation',
          points: 25,
          date: new Date(Date.now() - 86400000 * 3).toISOString(),
          verified: false,
        },
      ];
      setCredits(mockCredits);
      setTotalCredits(250);
    } finally {
      setLoading(false);
    }
  };

  const rewardOptions = [
    {
      id: 1,
      title: 'Property Tax Rebate',
      description: '10% discount on next property tax payment',
      points: 500,
      icon: CurrencyRupeeIcon,
      color: 'from-green-500 to-emerald-600',
      category: 'Tax Benefits',
    },
    {
      id: 2,
      title: 'Water Bill Discount',
      description: '₹200 off on water bill',
      points: 300,
      icon: BoltIcon,
      color: 'from-blue-500 to-blue-600',
      category: 'Utilities',
    },
    {
      id: 3,
      title: 'Free Saplings',
      description: 'Get 5 free tree saplings for home plantation',
      points: 100,
      // TreeIcon not available in this heroicons version; use SparklesIcon as a friendly placeholder
      icon: SparklesIcon,
      color: 'from-green-600 to-green-700',
      category: 'Environment',
    },
    {
      id: 4,
      title: 'Solar Subsidy',
      description: 'Additional 5% subsidy on solar installation',
      points: 1000,
      icon: SunIcon,
      color: 'from-yellow-500 to-orange-600',
      category: 'Green Energy',
    },
    {
      id: 5,
      title: 'Eco-Friendly Gift Hamper',
      description: 'Sustainable products worth ₹1000',
      points: 750,
      icon: GiftIcon,
      color: 'from-purple-500 to-pink-600',
      category: 'Rewards',
    },
    {
      id: 6,
      title: 'Premium Citizen Badge',
      description: 'Priority service at municipal offices',
      points: 2000,
      icon: TrophyIcon,
      color: 'from-amber-500 to-orange-600',
      category: 'Recognition',
    },
  ];

  const handleRedeem = async (reward) => {
    if (totalCredits < reward.points) {
      addAlert({
        type: 'error',
        message: `Insufficient credits. You need ${reward.points - totalCredits} more points.`,
      });
      return;
    }

    setSelectedReward(reward);
    setShowRedeemModal(true);
  };

  const confirmRedeem = async () => {
    try {
      await creditsAPI.redeem({
        user_id: user.user_id,
        points: selectedReward.points,
        reward_name: selectedReward.title,
      });

      addAlert({
        type: 'success',
        message: `Successfully redeemed ${selectedReward.title}!`,
      });

      setTotalCredits(totalCredits - selectedReward.points);
      setShowRedeemModal(false);
      fetchCredits();
    } catch (error) {
      addAlert({
        type: 'error',
        message: error.response?.data?.message || 'Redemption failed. Please try again.',
      });
    }
  };

  const getStatusBadge = (verified) => {
    if (verified) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircleIcon className="h-4 w-4 mr-1" />
          Verified
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
        <ClockIcon className="h-4 w-4 mr-1" />
        Pending
      </span>
    );
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-green-700 rounded-2xl shadow-xl p-8 mb-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              }}
            ></div>
          </div>

          <div className="relative">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center mb-2">
                  <SparklesIcon className="h-8 w-8 mr-3" />
                  <h1 className="text-3xl font-bold">Green Credits Dashboard</h1>
                </div>
                <p className="text-green-50 text-lg">
                  Earn rewards by contributing to a sustainable Raipur
                </p>
              </div>

              <div className="text-center bg-white/20 backdrop-blur-sm rounded-xl p-6 min-w-[200px]">
                <div className="text-5xl font-extrabold mb-2">{totalCredits}</div>
                <div className="text-green-50 font-medium flex items-center justify-center">
                  <FireIcon className="h-5 w-5 mr-1" />
                  Total Points
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
          <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
            <BoltIcon className="h-6 w-6 mr-2" />
            How to Earn Green Credits
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4">
              <div className="text-green-600 font-bold text-2xl mb-1">+50</div>
              <div className="text-sm text-gray-700 font-medium">Plant a Tree</div>
            </div>
            <div className="bg-white rounded-lg p-4">
              <div className="text-green-600 font-bold text-2xl mb-1">+200</div>
              <div className="text-sm text-gray-700 font-medium">Install Solar Panels</div>
            </div>
            <div className="bg-white rounded-lg p-4">
              <div className="text-green-600 font-bold text-2xl mb-1">+25</div>
              <div className="text-sm text-gray-700 font-medium">Waste Segregation</div>
            </div>
            <div className="bg-white rounded-lg p-4">
              <div className="text-green-600 font-bold text-2xl mb-1">+100</div>
              <div className="text-sm text-gray-700 font-medium">Report Pollution</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Credits History */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <TrophyIcon className="h-6 w-6 mr-2 text-yellow-500" />
                Recent Activities
              </h2>

              {credits.length === 0 ? (
                <div className="text-center py-8">
                  <SparklesIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No credits earned yet</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Start participating in eco-initiatives!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {credits.map((credit) => (
                    <div
                      key={credit.id}
                      className="border border-gray-200 rounded-lg p-4 hover:border-green-300 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-medium text-gray-900">{credit.action}</div>
                        <div className="text-green-600 font-bold text-lg">
                          +{credit.points}
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500">
                          {new Date(credit.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                        {getStatusBadge(credit.verified)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Redemption Options */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <GiftIcon className="h-6 w-6 mr-2 text-purple-500" />
                Redeem Your Credits
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                {rewardOptions.map((reward) => (
                  <div
                    key={reward.id}
                    className="border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-all duration-200 group relative overflow-hidden"
                  >
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${reward.color} opacity-0 group-hover:opacity-5 transition-opacity`}
                    ></div>

                    <div className="relative">
                      <div className="flex items-start justify-between mb-3">
                        <div
                          className={`p-3 rounded-lg bg-gradient-to-br ${reward.color} flex-shrink-0`}
                        >
                          <reward.icon className="h-6 w-6 text-white" />
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-gray-900">
                            {reward.points}
                          </div>
                          <div className="text-xs text-gray-500">points</div>
                        </div>
                      </div>

                      <h3 className="font-semibold text-gray-900 mb-2">
                        {reward.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">{reward.description}</p>

                      <button
                        onClick={() => handleRedeem(reward)}
                        disabled={totalCredits < reward.points}
                        className={`w-full py-2 px-4 rounded-lg font-medium text-sm transition-all ${
                          totalCredits >= reward.points
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        {totalCredits >= reward.points ? 'Redeem Now' : 'Insufficient Points'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-8 bg-gradient-to-r from-emerald-500 to-green-600 rounded-xl p-8 text-white text-center">
          <h3 className="text-2xl font-bold mb-3">Want to Earn More Credits?</h3>
          <p className="text-emerald-50 mb-6 text-lg">
            Participate in tree plantation drives and green initiatives
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link
              to="/plantations/add"
              className="inline-flex items-center px-6 py-3 bg-white text-green-600 rounded-lg font-semibold hover:bg-green-50 transition-colors shadow-lg"
            >
              <TreeIcon className="h-5 w-5 mr-2" />
              Add Plantation
              <ArrowRightIcon className="h-4 w-4 ml-2" />
            </Link>
            <Link
              to="/solar"
              className="inline-flex items-center px-6 py-3 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800 transition-colors border-2 border-white/30"
            >
              <SunIcon className="h-5 w-5 mr-2" />
              Check Solar Options
              <ArrowRightIcon className="h-4 w-4 ml-2" />
            </Link>
          </div>
        </div>
      </div>

      {/* Redemption Modal */}
      {showRedeemModal && selectedReward && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <div className="text-center mb-6">
              <div
                className={`inline-flex p-4 rounded-full bg-gradient-to-br ${selectedReward.color} mb-4`}
              >
                <selectedReward.icon className="h-12 w-12 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Confirm Redemption
              </h3>
              <p className="text-gray-600">{selectedReward.title}</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Points Required:</span>
                <span className="font-bold text-lg">{selectedReward.points}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Your Balance:</span>
                <span className="font-bold text-lg text-green-600">{totalCredits}</span>
              </div>
              <div className="border-t border-gray-200 pt-2 mt-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Balance After:</span>
                  <span className="font-bold text-lg">
                    {totalCredits - selectedReward.points}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowRedeemModal(false)}
                className="flex-1 py-3 px-4 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmRedeem}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-medium hover:from-green-700 hover:to-emerald-700 transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default GreenCredits;
