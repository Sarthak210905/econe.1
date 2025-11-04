import { create } from 'zustand';

const useAlertStore = create((set) => ({
  alerts: [],
  
  addAlert: (alert) => {
    const id = Date.now();
    set((state) => ({
      alerts: [...state.alerts, { ...alert, id }],
    }));
    
    // Auto remove after 5 seconds
    if (alert.type !== 'error') {
      setTimeout(() => {
        set((state) => ({
          alerts: state.alerts.filter((a) => a.id !== id),
        }));
      }, 5000);
    }
  },
  
  removeAlert: (id) => {
    set((state) => ({
      alerts: state.alerts.filter((a) => a.id !== id),
    }));
  },
  
  clearAlerts: () => {
    set({ alerts: [] });
  },
}));

export default useAlertStore;


