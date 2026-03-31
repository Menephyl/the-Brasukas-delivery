import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google'
import './index.css'
import App from './App.jsx'
import { Toaster } from 'react-hot-toast';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={googleClientId}>
      <App />
      <Toaster 
      position="top-right"           // ou bottom-right, top-center, etc.
      toastOptions={{
        duration: 3000,              // tempo em ms
        style: {
          borderRadius: '10px',
          background: '#333',
          color: '#fff',
        },
        success: {
          style: {
            background: '#10b981', // verde do seu tema
            color: 'white',
          },
          iconTheme: {
            primary: 'white',
            secondary: '#10b981',
          },
        },
        error: {
          style: {
            background: '#ef4444',
            color: 'white',
          },
        },
      }}
    />
    </GoogleOAuthProvider>
  </StrictMode>,
)
