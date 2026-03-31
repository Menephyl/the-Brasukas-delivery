// src/components/NotificationDropdown.jsx
import React from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { X } from 'lucide-react';

const NotificationDropdown = ({ isOpen, onClose, notifications, unreadCount, onRefresh }) => {
  if (!isOpen) return null;

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      onRefresh(); // recarrega lista e badge
    } catch (err) {
      toast.error("Erro ao marcar notificação");
      if (process.env.NODE_ENV === 'development') {
        console.error('Erro ao marcar como lida:', err);
      }
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      onRefresh();
    } catch (err) {
      toast.error("Erro ao marcar notificações");
      if (process.env.NODE_ENV === 'development') {
        console.error('Erro ao marcar todas:', err);
      }
    }
  };

  return (
    <div className="absolute top-12 right-0 w-80 sm:w-96 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl overflow-hidden z-50 max-h-[80vh] flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Notificações {unreadCount > 0 && `(${unreadCount})`}
        </h3>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="text-sm text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 font-medium"
          >
            Marcar todas como lidas
          </button>
        )}
        <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
          <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
        </button>
      </div>

      {/* Lista */}
      <div className="overflow-y-auto flex-1">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            Nenhuma notificação no momento
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif._id}
              onClick={() => handleMarkRead(notif._id)}
              className={`p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer ${
                !notif.read ? 'bg-green-50/30 dark:bg-green-900/20' : ''
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                    {notif.title}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {notif.message}
                  </p>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap ml-2">
                  {new Date(notif.createdAt).toLocaleString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    day: '2-digit',
                    month: 'short',
                  })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationDropdown;