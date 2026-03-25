import { Toaster } from 'react-hot-toast';

// Standalone Toaster component with custom theme styling
export default function Toast() {
  return (
    <Toaster
      position="top-right"
      gutter={12}
      containerStyle={{ top: 72 }}
      toastOptions={{
        duration: 4000,
        style: {
          background: 'rgba(15, 15, 26, 0.95)',
          color: '#f3f4f6',
          border: '1px solid rgba(139, 92, 246, 0.3)',
          borderRadius: '12px',
          backdropFilter: 'blur(12px)',
          fontSize: '14px',
          padding: '12px 16px',
          fontFamily: 'Inter, sans-serif',
          maxWidth: '380px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        },
        success: { iconTheme: { primary: '#10B981', secondary: '#0F0F1A' } },
        error: { iconTheme: { primary: '#F43F5E', secondary: '#0F0F1A' } },
      }}
    />
  );
}
