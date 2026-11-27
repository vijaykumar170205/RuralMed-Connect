import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { syncOfflineRequests } from '../services/offlineQueue';

const SocketContext = createContext();

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [unreadCount, setUnreadCount] = useState(0);
  const [liveAlert, setLiveAlert] = useState(null);

  // Monitor online / offline network status
  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      // Auto sync queued offline requests
      const result = await syncOfflineRequests((item, serverData) => {
        setLiveAlert({
          title: 'Offline Request Synced!',
          message: `Your medicine inquiry for "${item.data.medicineName}" was submitted to network servers.`,
          type: 'success',
        });
      });
      if (result.syncedCount > 0) {
        console.log(`Auto-synced ${result.syncedCount} offline requests.`);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setLiveAlert({
        title: 'Network Disconnected',
        message: 'Operating in Rural Offline Mode. Your medicine requests will be queued in local storage.',
        type: 'warning',
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Initialize Socket.io
  useEffect(() => {
    const s = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    s.on('connect', () => {
      console.log('[Socket Connected]:', s.id);
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, []);

  // Join personal user room when logged in
  useEffect(() => {
    if (socket && user?.id) {
      socket.emit('join_user_room', user.id);

      socket.on('notification_alert', (notif) => {
        setLiveAlert(notif);
        setUnreadCount((c) => c + 1);
      });

      socket.on('order_update', (orderData) => {
        setLiveAlert({
          title: `Order Update: ${orderData.status}`,
          message: `Your medicine order status was updated to ${orderData.status}.`,
          type: 'info',
        });
      });
    }

    return () => {
      if (socket) {
        socket.off('notification_alert');
        socket.off('order_update');
      }
    };
  }, [socket, user]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        isOnline,
        liveAlert,
        clearLiveAlert: () => setLiveAlert(null),
        unreadCount,
        setUnreadCount,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
