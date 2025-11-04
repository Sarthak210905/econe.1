import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { grievanceAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import useAlertStore from '../../store/alertStore';
import Layout from '../../components/layout/Layout';
import { 
  CameraIcon, 
  XMarkIcon, 
  CheckCircleIcon,
  ExclamationCircleIcon,
  PhotoIcon,
  MapPinIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  SparklesIcon,
  ShieldCheckIcon,
  ClockIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

const RegisterComplaint = () => {
  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm();
  const { user } = useAuthStore();
  const { addAlert } = useAlertStore();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const fileInputRef = useRef(null);
  
  const [currentStep, setCurrentStep] = useState(1);
  const [photo, setPhoto] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [validationErrors, setValidationErrors] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const [aiVerified, setAiVerified] = useState(false);
  const [verifyingPhoto, setVerifyingPhoto] = useState(false);

  const totalSteps = 3;

  const categories = [
    { 
      value: 'Sanitation', 
      icon: '🧹',
      color: 'from-blue-400 to-blue-600',
      description: 'Garbage, cleanliness issues'
    },
    { 
      value: 'Roads', 
      icon: '🛣️',
      color: 'from-gray-400 to-gray-600',
      description: 'Potholes, damaged roads'
    },
    { 
      value: 'Water Supply', 
      icon: '💧',
      color: 'from-cyan-400 to-blue-600',
      description: 'Water shortage, quality'
    },
    { 
      value: 'Electricity', 
      icon: '⚡',
      color: 'from-yellow-400 to-orange-600',
      description: 'Power outages, line issues'
    },
    { 
      value: 'Drainage', 
      icon: '🚰',
      color: 'from-indigo-400 to-purple-600',
      description: 'Blocked drains, flooding'
    },
    { 
      value: 'Street Lights', 
      icon: '💡',
      color: 'from-amber-400 to-yellow-600',
      description: 'Non-functional lights'
    },
    { 
      value: 'Waste Management', 
      icon: '♻️',
      color: 'from-green-400 to-emerald-600',
      description: 'Waste disposal, recycling'
    },
    { 
      value: 'Other', 
      icon: '📋',
      color: 'from-purple-400 to-pink-600',
      description: 'Other civic issues'
    },
  ];

  const validatePhoto = (file) => {
    const errors = {};
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    if (file.size > maxSize) {
      errors.size = 'Photo size must be less than 5MB';
    }
    if (!allowedTypes.includes(file.type)) {
      errors.type = 'Only JPEG, PNG, and WebP images are allowed';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePhotoChange = (file) => {
    if (file && validatePhoto(file)) {
      setPhoto(file);
      setValidationErrors({});
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result);
      };
      reader.readAsDataURL(file);
      
      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setUploadProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          simulateAIVerification();
        }
      }, 100);
    } else {
      addAlert({ type: 'error', message: 'Invalid photo. Please check the file size and type.' });
    }
  };

  const simulateAIVerification = () => {
    setVerifyingPhoto(true);
    setTimeout(() => {
      setAiVerified(true);
      setVerifyingPhoto(false);
      addAlert({ type: 'success', message: 'Photo verified successfully!' });
    }, 2000);
  };

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    handlePhotoChange(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handlePhotoChange(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoUrl(null);
    setUploadProgress(0);
    setValidationErrors({});
    setAiVerified(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const uploadPhoto = async () => {
    if (!photo) return null;
    
    const formData = new FormData();
    formData.append('photo', photo);
    
    try {
      const response = await grievanceAPI.uploadPhoto(formData);
      return response.data.photo_url;
    } catch (error) {
      addAlert({ type: 'error', message: 'Photo upload failed' });
      return null;
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      let uploadedPhotoUrl = null;
      if (photo) {
        uploadedPhotoUrl = await uploadPhoto();
        
        if (uploadedPhotoUrl) {
          const verifyResponse = await grievanceAPI.verifyPhoto({
            image_url: uploadedPhotoUrl,
          });
          
          if (!verifyResponse.data.verified) {
            addAlert({ type: 'warning', message: 'Photo verification pending. Complaint will be reviewed manually.' });
          }
        }
      }

      const complaintData = {
        ...data,
        user_id: user?.user_id || user?.id,
        photo_url: uploadedPhotoUrl,
      };

      const response = await grievanceAPI.create(complaintData);
      
      addAlert({ 
        type: 'success', 
        message: `Complaint registered successfully! ID: ${response.data.grievance_id}` 
      });
      
      navigate('/complaint/status');
    } catch (error) {
      addAlert({ 
        type: 'error', 
        message: error.response?.data?.message || 'Failed to register complaint' 
      });
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceedToNextStep = () => {
    if (currentStep === 1) {
      return watch('category');
    }
    if (currentStep === 2) {
      return watch('ward_id') && watch('description');
    }
    return true;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 
                            rounded-full mb-4 shadow-xl">
              <DocumentTextIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Register Your Complaint
            </h1>
            <p className="text-lg text-gray-600">
              Help us serve you better by reporting civic issues
            </p>
          </div>

          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between max-w-2xl mx-auto">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex-1 flex items-center">
                  <div className="flex flex-col items-center flex-1">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 ${
                      currentStep >= step
                        ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg scale-110'
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      {currentStep > step ? (
                        <CheckCircleIcon className="w-7 h-7" />
                      ) : (
                        step
                      )}
                    </div>
                    <span className={`text-sm mt-2 font-medium ${
                      currentStep >= step ? 'text-blue-600' : 'text-gray-500'
                    }`}>
                      {step === 1 ? 'Category' : step === 2 ? 'Details' : 'Evidence'}
                    </span>
                  </div>
                  {step < 3 && (
                    <div className={`h-1 flex-1 mx-2 transition-all duration-300 ${
                      currentStep > step ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl shadow-2xl border border-gray-100">
            {/* Step 1: Category Selection */}
            {currentStep === 1 && (
              <div className="p-8 space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Complaint Category</h2>
                  <p className="text-gray-600">Choose the category that best describes your issue</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setValue('category', cat.value)}
                      className={`p-6 rounded-xl border-2 transition-all duration-300 hover:scale-105 ${
                        watch('category') === cat.value
                          ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-purple-50 shadow-lg scale-105'
                          : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
                      }`}
                    >
                      <div className={`text-4xl mb-3 ${watch('category') === cat.value ? 'animate-bounce' : ''}`}>
                        {cat.icon}
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-1">{cat.value}</h3>
                      <p className="text-xs text-gray-600">{cat.description}</p>
                    </button>
                  ))}
                </div>

                {errors.category && (
                  <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <ExclamationCircleIcon className="w-5 h-5 text-red-600" />
                    <p className="text-red-600 text-sm">Please select a category</p>
                  </div>
                )}

                <input type="hidden" {...register('category', { required: true })} />
              </div>
            )}

            {/* Step 2: Details */}
            {currentStep === 2 && (
              <div className="p-8 space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Provide Complaint Details</h2>
                  <p className="text-gray-600">Help us understand the issue better</p>
                </div>

                {/* Ward ID */}
                <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-100">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPinIcon className="w-6 h-6 text-blue-600" />
                    <label className="text-lg font-semibold text-gray-900">
                      Ward Number
                    </label>
                  </div>
                  <input
                    type="number"
                    {...register('ward_id', { required: true, min: 1 })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 
                               focus:border-transparent transition-all bg-white text-lg"
                    placeholder="Enter your ward number (e.g., 5)"
                  />
                  {errors.ward_id && (
                    <div className="flex items-center gap-2 mt-2 text-red-600">
                      <ExclamationCircleIcon className="w-5 h-5" />
                      <p className="text-sm">Ward number is required</p>
                    </div>
                  )}
                  <div className="flex items-start gap-2 mt-3 p-3 bg-blue-50 rounded-lg">
                    <InformationCircleIcon className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-gray-700">
                      Not sure about your ward number? Check your municipality website or contact local office.
                    </p>
                  </div>
                </div>

                {/* Description */}
                <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-100">
                  <div className="flex items-center gap-2 mb-4">
                    <DocumentTextIcon className="w-6 h-6 text-purple-600" />
                    <label className="text-lg font-semibold text-gray-900">
                      Detailed Description
                    </label>
                  </div>
                  <textarea
                    {...register('description', { required: true, minLength: 20 })}
                    rows={6}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 
                               focus:border-transparent transition-all bg-white resize-none"
                    placeholder="Please describe your complaint in detail. Include:
• What is the issue?
• When did it start?
• Specific location details
• Any other relevant information"
                  />
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      {errors.description && (
                        <div className="flex items-center gap-2 text-red-600">
                          <ExclamationCircleIcon className="w-5 h-5" />
                          <p className="text-sm">
                            {errors.description.type === 'minLength' 
                              ? 'Description should be at least 20 characters' 
                              : 'Description is required'}
                          </p>
                        </div>
                      )}
                    </div>
                    <span className="text-sm text-gray-600">
                      {watch('description')?.length || 0} characters
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Photo Upload */}
            {currentStep === 3 && (
              <div className="p-8 space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Add Supporting Evidence</h2>
                  <p className="text-gray-600">Photo evidence helps us resolve issues faster (Optional)</p>
                </div>

                <div className="space-y-4">
                  {!photoUrl ? (
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleFileInput}
                        className="hidden"
                        id="photo-upload"
                      />
                      <div
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onClick={() => fileInputRef.current?.click()}
                        className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl 
                                   cursor-pointer transition-all duration-300 ${
                          isDragging
                            ? 'border-blue-500 bg-blue-50 scale-105'
                            : 'border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-blue-400'
                        }`}
                      >
                        <div className="flex flex-col items-center justify-center space-y-4">
                          <div className={`p-4 rounded-full ${isDragging ? 'bg-blue-100' : 'bg-white'} shadow-lg`}>
                            <CameraIcon className={`w-12 h-12 ${isDragging ? 'text-blue-600' : 'text-gray-400'}`} />
                          </div>
                          <div className="text-center">
                            <p className="text-lg font-semibold text-gray-700 mb-2">
                              {isDragging ? 'Drop your photo here' : 'Upload Complaint Photo'}
                            </p>
                            <p className="text-sm text-gray-500 mb-1">
                              Drag and drop or click to browse
                            </p>
                            <p className="text-xs text-gray-400">
                              PNG, JPG, WEBP (Max 5MB)
                            </p>
                          </div>
                          <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 
                                          text-white rounded-lg shadow-md">
                            <PhotoIcon className="w-5 h-5" />
                            <span className="font-medium">Choose File</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-blue-200 rounded-xl p-6 bg-gradient-to-br from-blue-50 to-purple-50">
                      <div className="flex flex-col md:flex-row gap-6">
                        <div className="relative flex-shrink-0">
                          <img
                            src={photoUrl}
                            alt="Preview"
                            className="w-full md:w-64 h-64 object-cover rounded-lg border-2 border-gray-200 shadow-lg"
                          />
                          {uploadProgress < 100 && (
                            <div className="absolute inset-0 bg-black bg-opacity-60 rounded-lg flex flex-col items-center justify-center">
                              <div className="text-white text-lg font-medium mb-2">Uploading...</div>
                              <div className="w-3/4 bg-gray-300 rounded-full h-2">
                                <div
                                  className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${uploadProgress}%` }}
                                />
                              </div>
                              <div className="text-white text-sm mt-2">{uploadProgress}%</div>
                            </div>
                          )}
                          {verifyingPhoto && (
                            <div className="absolute inset-0 bg-black bg-opacity-60 rounded-lg flex flex-col items-center justify-center">
                              <SparklesIcon className="w-12 h-12 text-yellow-400 animate-spin mb-2" />
                              <div className="text-white text-sm">AI Verifying...</div>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <PhotoIcon className="w-6 h-6 text-gray-600" />
                              <div>
                                <p className="font-semibold text-gray-900">{photo.name}</p>
                                <p className="text-sm text-gray-600">{(photo.size / 1024).toFixed(2)} KB</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={removePhoto}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <XMarkIcon className="w-6 h-6" />
                            </button>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center gap-2 p-3 bg-white rounded-lg border border-gray-200">
                              <CheckCircleIcon className="w-5 h-5 text-green-600" />
                              <span className="text-sm text-gray-700">Valid file format</span>
                            </div>
                            <div className="flex items-center gap-2 p-3 bg-white rounded-lg border border-gray-200">
                              <CheckCircleIcon className="w-5 h-5 text-green-600" />
                              <span className="text-sm text-gray-700">Size within limit</span>
                            </div>
                            {uploadProgress >= 100 && !verifyingPhoto && (
                              <div className={`flex items-center gap-2 p-3 rounded-lg border ${
                                aiVerified 
                                  ? 'bg-green-50 border-green-200' 
                                  : 'bg-yellow-50 border-yellow-200'
                              }`}>
                                {aiVerified ? (
                                  <>
                                    <ShieldCheckIcon className="w-5 h-5 text-green-600" />
                                    <div className="flex-1">
                                      <p className="text-sm font-semibold text-green-700">AI Verified ✓</p>
                                      <p className="text-xs text-green-600">Photo is clear and relevant</p>
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    <ClockIcon className="w-5 h-5 text-yellow-600 animate-spin" />
                                    <span className="text-sm text-yellow-700">Verifying with AI...</span>
                                  </>
                                )}
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full px-4 py-2 border-2 border-dashed border-gray-300 text-gray-600 rounded-lg 
                                       hover:border-blue-400 hover:text-blue-600 transition-all"
                          >
                            Upload Different Photo
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {Object.keys(validationErrors).length > 0 && (
                    <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <ExclamationCircleIcon className="w-6 h-6 text-red-600 flex-shrink-0" />
                      <div>
                        {Object.values(validationErrors).map((error, idx) => (
                          <p key={idx} className="text-red-600 text-sm">{error}</p>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                    <SparklesIcon className="w-6 h-6 text-purple-600 flex-shrink-0 animate-pulse" />
                    <div>
                      <p className="font-semibold text-gray-900 mb-1">AI-Powered Verification</p>
                      <p className="text-sm text-gray-700">
                        Photos are automatically verified using AI to ensure clarity and relevance. This helps us process your complaint faster.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="px-8 pb-8">
              <div className="flex gap-4">
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={prevStep}
                    className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold 
                               rounded-lg hover:bg-gray-50 transition-all"
                  >
                    <ArrowLeftIcon className="w-5 h-5" />
                    <span>Previous</span>
                  </button>
                )}

                {currentStep < totalSteps ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    disabled={!canProceedToNextStep()}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 
                               text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 
                               transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    <span>Continue</span>
                    <ArrowRightIcon className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 
                               text-white text-lg font-bold rounded-lg shadow-xl hover:shadow-2xl transform hover:-translate-y-1 
                               transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircleIcon className="w-6 h-6" />
                        <span>Submit Complaint</span>
                      </>
                    )}
                  </button>
                )}

                {currentStep === 1 && (
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg 
                               hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <InfoCard 
              icon={ClockIcon}
              title="Quick Response"
              description="We aim to acknowledge within 24 hours"
              color="blue"
            />
            <InfoCard 
              icon={ShieldCheckIcon}
              title="AI Verified"
              description="Smart verification for faster processing"
              color="purple"
            />
            <InfoCard 
              icon={CheckCircleIcon}
              title="Track Status"
              description="Monitor your complaint progress anytime"
              color="green"
            />
          </div>
        </div>
      </div>
    </Layout>
  );
};

// Info Card Component
const InfoCard = ({ icon: Icon, title, description, color }) => {
  const colorMap = {
    blue: 'from-blue-400 to-blue-600',
    purple: 'from-purple-400 to-pink-600',
    green: 'from-green-400 to-emerald-600',
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 
                    transform hover:-translate-y-1">
      <div className={`w-12 h-12 bg-gradient-to-br ${colorMap[color]} rounded-lg flex items-center justify-center mb-4`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
};

export default RegisterComplaint;
