import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { authAPI, creditsAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import useAlertStore from '../../store/alertStore';
import Layout from '../../components/layout/Layout';
import Loading from '../../components/common/Loading';
import { useTranslation } from 'react-i18next';

const Profile = () => {
  const { user, updateUser, logout } = useAuthStore();
  const { addAlert } = useAlertStore();
  const { t } = useTranslation();
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: user,
  });
  const [loading, setLoading] = useState(false);
  const [greenScore, setGreenScore] = useState(0);

  useEffect(() => {
    if (user) {
      fetchGreenScore();
    }
  }, [user]);

  const fetchGreenScore = async () => {
    try {
      const response = await creditsAPI.getUserCredits(user?.user_id || user?.id);
      setGreenScore(response.data.total_points || 0);
    } catch (error) {
      // Ignore error
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await authAPI.updateProfile(data);
      updateUser(response.data);
      addAlert({ type: 'success', message: 'Profile updated successfully!' });
    } catch (error) {
      addAlert({ type: 'error', message: error.response?.data?.message || 'Update failed' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <Layout><Loading /></Layout>;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          {t('common.profile')}
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Profile Summary */}
          <div className="card bg-gradient-to-br from-primary-500 to-primary-600 text-white">
            <div className="text-center">
              <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">{user.name?.[0]?.toUpperCase() || 'U'}</span>
              </div>
              <h2 className="text-2xl font-bold mb-2">{user.name}</h2>
              <p className="text-primary-100 mb-4">{user.role || 'Citizen'}</p>
              
              <div className="mt-6 pt-6 border-t border-primary-400">
                <p className="text-sm text-primary-100 mb-1">Green Score</p>
                <p className="text-3xl font-bold">{greenScore}</p>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="md:col-span-2">
            <form onSubmit={handleSubmit(onSubmit)} className="card space-y-6">
              <h2 className="text-xl font-semibold mb-4">Edit Profile</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  {...register('name', { required: true })}
                  className="input-field"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">Name is required</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  {...register('phone', { required: true })}
                  className="input-field"
                />
                {errors.phone && (
                  <p className="text-red-500 text-sm mt-1">Phone is required</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <textarea
                  {...register('address')}
                  rows={3}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ward ID
                </label>
                <input
                  type="number"
                  {...register('ward_id')}
                  className="input-field"
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex-1"
                >
                  {loading ? t('common.loading') : t('common.save')}
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="btn-secondary"
                >
                  {t('common.logout')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;



