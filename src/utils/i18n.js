import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      common: {
        home: 'Home',
        login: 'Login',
        register: 'Register',
        logout: 'Logout',
        profile: 'Profile',
        submit: 'Submit',
        cancel: 'Cancel',
        save: 'Save',
        edit: 'Edit',
        delete: 'Delete',
        loading: 'Loading...',
        error: 'Error',
        success: 'Success',
      },
      complaint: {
        register: 'Register Complaint',
        track: 'Track Complaint',
        status: 'Status',
        category: 'Category',
        description: 'Description',
        photo: 'Photo',
        submitComplaint: 'Submit Complaint',
      },
      pollution: {
        title: 'Pollution Monitoring',
        aqi: 'AQI',
        noise: 'Noise',
        water: 'Water Quality',
        forecast: 'Forecast',
      },
    },
  },
  hi: {
    translation: {
      common: {
        home: 'होम',
        login: 'लॉग इन',
        register: 'पंजीकरण',
        logout: 'लॉग आउट',
        profile: 'प्रोफ़ाइल',
        submit: 'जमा करें',
        cancel: 'रद्द करें',
        save: 'सहेजें',
        edit: 'संपादित करें',
        delete: 'हटाएं',
        loading: 'लोड हो रहा है...',
        error: 'त्रुटि',
        success: 'सफलता',
      },
      complaint: {
        register: 'शिकायत दर्ज करें',
        track: 'शिकायत ट्रैक करें',
        status: 'स्थिति',
        category: 'श्रेणी',
        description: 'विवरण',
        photo: 'फोटो',
        submitComplaint: 'शिकायत जमा करें',
      },
      pollution: {
        title: 'प्रदूषण निगरानी',
        aqi: 'AQI',
        noise: 'शोर',
        water: 'जल गुणवत्ता',
        forecast: 'पूर्वानुमान',
      },
    },
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;


