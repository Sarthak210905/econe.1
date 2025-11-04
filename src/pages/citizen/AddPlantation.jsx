import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { plantationAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import useAlertStore from '../../store/alertStore';
import Layout from '../../components/layout/Layout';
import { useTranslation } from 'react-i18next';
import { MapPinIcon, PhotoIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Clickable map component
function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });

  return position === null ? null : (
    <Marker position={position}>
    </Marker>
  );
}

const AddPlantation = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { user } = useAuthStore();
  const { addAlert } = useAlertStore();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [photo, setPhoto] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState(null);
  const [verified, setVerified] = useState(false);
  const [mapCenter] = useState([21.2514, 81.6296]); // Raipur default

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setVerified(false);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(6);
          const lng = pos.coords.longitude.toFixed(6);
          // Set form values
          document.getElementById('lat').value = lat;
          document.getElementById('long').value = lng;
          setPosition([parseFloat(lat), parseFloat(lng)]);
          addAlert({ type: 'success', message: 'Location detected successfully!' });
        },
        (error) => {
          addAlert({ type: 'error', message: 'Failed to get location. Please click on the map or enter manually.' });
        }
      );
    } else {
      addAlert({ type: 'warning', message: 'Geolocation not supported. Please use the map picker.' });
    }
  };

  const handleMapClick = (lat, lng) => {
    setPosition([lat, lng]);
    document.getElementById('lat').value = lat.toFixed(6);
    document.getElementById('long').value = lng.toFixed(6);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('user_id', user?.user_id || user?.id);
      formData.append('ward_id', data.ward_id);
      formData.append('lat', data.lat);
      formData.append('long', data.long);
      formData.append('date_planted', data.date_planted);
      if (photo) {
        formData.append('photo', photo);
      }

      const response = await plantationAPI.add(formData);
      
      // Auto-verify if photo provided
      if (photo && response.data.plant_id) {
        try {
          const verifyRes = await plantationAPI.verify({
            plant_id: response.data.plant_id,
            image_url: response.data.photo_url,
          });
          if (verifyRes.data?.verified) {
            setVerified(true);
          }
        } catch (error) {
          // Verification failed, but plantation is still created
        }
      }

      addAlert({ 
        type: 'success', 
        message: `Plantation registered! Plant ID: ${response.data.plant_id}` 
      });
      
      navigate('/plantations');
    } catch (error) {
      addAlert({ 
        type: 'error', 
        message: error.response?.data?.message || 'Failed to register plantation' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Add New Plantation
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} className="card space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ward ID
            </label>
            <input
              type="number"
              {...register('ward_id', { required: true })}
              className="input-field"
              placeholder="Enter ward number"
            />
            {errors.ward_id && (
              <p className="text-red-500 text-sm mt-1">Ward ID is required</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <MapPinIcon className="w-5 h-5" />
              Location (Click on map or use GPS)
            </label>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <input
                    id="lat"
                    type="number"
                    {...register('lat', { required: true })}
                    className="input-field"
                    placeholder="Latitude (21.2514)"
                    step="0.000001"
                  />
                  {errors.lat && (
                    <p className="text-red-500 text-sm mt-1">Latitude is required</p>
                  )}
                </div>
                <div>
                  <input
                    id="long"
                    type="number"
                    {...register('long', { required: true })}
                    className="input-field"
                    placeholder="Longitude (81.6296)"
                    step="0.000001"
                  />
                  {errors.long && (
                    <p className="text-red-500 text-sm mt-1">Longitude is required</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={getCurrentLocation}
                className="btn-secondary w-full flex items-center justify-center gap-2"
              >
                <MapPinIcon className="w-5 h-5" />
                Use GPS Location
              </button>
              <div style={{ height: '300px', width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
                <MapContainer 
                  center={position || mapCenter} 
                  zoom={13} 
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  <LocationMarker position={position} setPosition={(pos) => {
                    setPosition(pos);
                    if (pos) {
                      document.getElementById('lat').value = pos[0].toFixed(6);
                      document.getElementById('long').value = pos[1].toFixed(6);
                    }
                  }} />
                </MapContainer>
              </div>
              <p className="text-xs text-gray-500">
                Click anywhere on the map to set the plantation location
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date Planted
            </label>
            <input
              type="date"
              {...register('date_planted', { required: true })}
              className="input-field"
              defaultValue={new Date().toISOString().split('T')[0]}
            />
            {errors.date_planted && (
              <p className="text-red-500 text-sm mt-1">Date is required</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Photo (Optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="input-field"
            />
            {photoUrl && (
              <div className="mt-4 p-4 border-2 border-primary-200 rounded-lg bg-gray-50">
                <div className="flex items-start gap-4">
                  <img src={photoUrl} alt="Preview" className="w-48 h-48 object-cover rounded-lg border-2 border-gray-200" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <PhotoIcon className="w-5 h-5 text-gray-400" />
                        <span className="text-sm font-medium text-gray-700">{photo.name}</span>
                      </div>
                    </div>
                    {verified && (
                      <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                        <CheckCircleIcon className="w-5 h-5" />
                        <span>Photo verified by AI</span>
                      </div>
                    )}
                    {!verified && photo && (
                      <div className="text-sm text-gray-600">
                        Photo will be automatically verified by AI after submission
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            <p className="text-sm text-gray-500 mt-1">
              Upload a clear photo of your plantation for automatic AI verification
            </p>
          </div>

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1"
            >
              {loading ? t('common.loading') : 'Submit Plantation'}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default AddPlantation;


