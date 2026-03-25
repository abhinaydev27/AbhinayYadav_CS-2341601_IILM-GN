import { createContext, useContext } from 'react';
import { Toaster, toast } from 'react-hot-toast';

export const ToastContext = createContext(null);

const toastConfig = {
  style: {
    background: 'rgba(15, 15, 26, 0.95)',
    color: '#f3f4f6',
    border: '1px solid rgba(139, 92, 246, 0.3)',
    borderRadius: '12px',
    backdropFilter: 'blur(12px)',
    fontSize: '14px',
    fontFamily: 'Inter, sans-serif',
  },
  success: {
    iconTheme: { primary: '#10B981', secondary: '#0F0F1A' },
  },
  error: {
    iconTheme: { primary: '#F43F5E', secondary: '#0F0F1A' },
  },
};

export function ToastProvider({ children }) {
  const notify = {
    success: (msg) => toast.success(msg, toastConfig),
    error: (msg) => toast.error(msg, toastConfig),
    info: (msg) => toast(msg, { ...toastConfig, icon: 'ℹ️' }),
    loading: (msg) => toast.loading(msg, toastConfig),
    dismiss: toast.dismiss,
  };

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: toastConfig.style,
          success: toastConfig.success,
          error: toastConfig.error,
        }}
      />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}
