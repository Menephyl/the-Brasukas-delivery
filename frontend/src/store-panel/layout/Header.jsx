import React, { useState, useEffect, useCallback } from 'react';
import { Menu, Search, Bell, X } from 'lucide-react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../../lib/api';

const Header = ({ onOpenMobileMenu }) => {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoadingNotifs(true);
    try {
      const res = await getNotifications();
      setNotifications(res.data?.notifications ?? []);
      setUnreadCount(res.data?.unreadCount ?? 0);
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Erro ao carregar notificações:', err);
      }
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoadingNotifs(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    if (isNotificationsOpen) {
      loadNotifications();
    }
  }, [isNotificationsOpen, loadNotifications]);

  useEffect(() => {
    const handleStoreNewNotification = () => {
      loadNotifications();
    };
    window.addEventListener('storeNewNotification', handleStoreNewNotification);
    return () => window.removeEventListener('storeNewNotification', handleStoreNewNotification);
  }, [loadNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      toast.error('Erro ao marcar notificação');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
      toast.success('Todas marcadas como lidas');
    } catch {
      toast.error('Erro ao marcar notificações');
    }
  };

  const formatNotifDate = (date) => {
    return new Date(date).toLocaleString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: 'short',
    });
  };

  return (
    <header className="h-20 border-b border-white/5 flex items-center justify-between px-4 md:px-8 bg-[#0c0c0c] sticky top-0 z-30">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 text-gray-500 hover:text-white transition-colors shrink-0"
        >
          <Menu size={24} />
        </button>
        <div className="hidden sm:flex items-center gap-3 bg-[#1a1a1a] border border-white/10 px-4 py-2.5 rounded-2xl w-full max-w-md">
          <Search className="w-4 h-4 text-gray-500 shrink-0" />
          <input
            type="text"
            placeholder="Buscar pedidos, clientes..."
            className="bg-transparent border-none focus:outline-none text-sm w-full placeholder:text-gray-500 text-white"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-4 shrink-0">
        <div className="relative">
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className={`p-2.5 border rounded-xl transition-colors relative ${isNotificationsOpen ? 'border-brand text-brand bg-brand/10' : 'border-white/10 text-gray-400 hover:text-white bg-[#161616]'}`}
            aria-label={unreadCount > 0 ? `${unreadCount} notificações não lidas` : 'Notificações'}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[8px] h-2 px-1 flex items-center justify-center text-[10px] font-bold bg-brand text-black rounded-full ring-2 ring-[#0c0c0c]">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {isNotificationsOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  aria-hidden
                  onClick={() => setIsNotificationsOpen(false)}
                />
                <Motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-3 w-80 z-50"
                >
                  <div className="absolute right-5 -top-1.5 h-3 w-3 rotate-45 bg-[#1a1a1a] border-l border-t border-white/10" />
                  <div className="rounded-2xl bg-[#1a1a1a] border border-white/10 shadow-xl shadow-black/40 overflow-hidden flex flex-col max-h-[70vh]">
                    <div className="px-4 py-3.5 border-b border-white/5 flex items-center justify-between bg-[#161616]/80 shrink-0">
                      <h3 className="font-bold text-sm text-white">
                        Notificações {unreadCount > 0 && `(${unreadCount})`}
                      </h3>
                      <div className="flex items-center gap-1">
                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllRead}
                            className="text-xs font-medium text-brand hover:text-brand/80"
                          >
                            Marcar todas
                          </button>
                        )}
                        <button
                          onClick={() => setIsNotificationsOpen(false)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-colors"
                          aria-label="Fechar"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="overflow-y-auto flex-1 min-h-0">
                      {loadingNotifs ? (
                        <div className="py-12 px-6 text-center text-gray-500 text-sm">
                          Carregando...
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="py-12 px-6 flex flex-col items-center justify-center text-center">
                          <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                            <Bell className="w-7 h-7 text-gray-500" />
                          </div>
                          <p className="text-sm font-medium text-gray-400">Nenhuma notificação</p>
                          <p className="text-xs text-gray-600 mt-1">Você está em dia com seus pedidos!</p>
                        </div>
                      ) : (
                        <ul className="divide-y divide-white/5">
                          {notifications.map((notif) => (
                            <li key={notif._id}>
                              <button
                                type="button"
                                onClick={() => handleMarkRead(notif._id)}
                                className={`w-full text-left px-4 py-3 hover:bg-white/5 transition-colors ${!notif.read ? 'bg-brand/10' : ''}`}
                              >
                                <div className="flex justify-between items-start gap-2">
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-white text-sm">{notif.title}</p>
                                    <p className="text-xs text-gray-400 mt-0.5 truncate">{notif.message}</p>
                                  </div>
                                  <span className="text-[10px] text-gray-500 whitespace-nowrap shrink-0">
                                    {formatNotifDate(notif.createdAt)}
                                  </span>
                                </div>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </Motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Header;
