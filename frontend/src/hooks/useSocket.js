// src/hooks/useSocket.js
import { useEffect } from 'react';
import io from 'socket.io-client';
import toast from 'react-hot-toast';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const useSocket = (userId) => {
  useEffect(() => {
    if (!userId) return;

    const socket = io(SOCKET_URL, {
      auth: { token: localStorage.getItem('token') },
      reconnection: true,
    });

    // Listener de nova notificação (aqui dentro!)
    socket.on('newNotification', (notification) => {
      if (import.meta.env.DEV) {
        console.log('Nova notificação recebida via socket:', notification);
      }

      toast.success(notification.message, {
        duration: 6000,
        position: 'top-right',
        icon: '🔔',
        style: {
          background: '#10b981',
          color: 'white',
        },
      });

      window.dispatchEvent(new CustomEvent('newNotification', { detail: notification }));
    });

    // Listener de atualização de status do pedido (lista/detalhe do cliente)
    socket.on('orderStatusUpdated', (payload) => {
      window.dispatchEvent(new CustomEvent('orderStatusUpdated', { detail: payload }));
    });

    return () => {
      socket.disconnect();
    };
  }, [userId]);

  return null; // ou return socket se precisar em outros lugares
};

export default useSocket;