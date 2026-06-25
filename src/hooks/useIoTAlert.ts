import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';
import { createAlertWebSocket } from '../services/socket';
import { Alert } from '../types/alert';

export const useIoTAlert = (userId: number | null) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const socketRef = useRef<WebSocket | null>(null);

  const fetchAlerts = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const response = await api.get<Alert[]>('/api/v1/alerts');
      setAlerts(response.data);
    } catch (err) {
      console.error('Failed to fetch historical alerts:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Connect to WebSocket alerts
  useEffect(() => {
    if (!userId) {
      setIsConnected(false);
      return;
    }

    // Fetch initial historical alerts first
    fetchAlerts();

    const connectSocket = () => {
      const ws = createAlertWebSocket(
        userId,
        (newAlert: Alert) => {
          // Prepend new alert to the top, keeping a max limit of e.g. 50
          setAlerts((prev) => {
            const updated = [newAlert, ...prev];
            return updated.slice(0, 50); // cap size at 50 for performance
          });
        },
        () => setIsConnected(true),
        () => {
          setIsConnected(false);
          // Simple auto-reconnect strategy after 5s
          setTimeout(() => {
            if (localStorage.getItem('userId')) {
              connectSocket();
            }
          }, 5000);
        }
      );
      socketRef.current = ws;
    };

    connectSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [userId, fetchAlerts]);

  const clearAlerts = () => {
    setAlerts([]);
  };

  return {
    alerts,
    loading,
    isConnected,
    fetchAlerts,
    clearAlerts,
  };
};
