import { useState, useCallback } from 'react';
import api from '../services/api';
import { Device } from '../types/device';

export const useDevice = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDevices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<Device[]>('/api/v1/devices');
      setDevices(response.data);
    } catch (err: any) {
      const msg = err.response?.data || 'Failed to fetch devices';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  }, []);

  const registerDevice = async (name: string): Promise<Device | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post<Device>('/api/v1/devices', { name });
      setDevices((prev) => [response.data, ...prev]);
      return response.data;
    } catch (err: any) {
      const msg = err.response?.data || 'Failed to register device';
      const errorString = typeof msg === 'string' ? msg : (msg.message || JSON.stringify(msg));
      setError(errorString);
      throw new Error(errorString);
    } finally {
      setLoading(false);
    }
  };

  const toggleDevice = async (id: number): Promise<Device | null> => {
    setError(null);
    try {
      const response = await api.patch<Device>(`/api/v1/devices/${id}/toggle`);
      setDevices((prev) =>
        prev.map((d) => (d.id === id ? { ...d, isActive: response.data.isActive } : d))
      );
      return response.data;
    } catch (err: any) {
      const msg = err.response?.data || 'Failed to toggle device';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
      return null;
    }
  };

  const deleteDevice = async (id: number): Promise<boolean> => {
    setError(null);
    try {
      await api.delete(`/api/v1/devices/${id}`);
      setDevices((prev) => prev.filter((d) => d.id !== id));
      return true;
    } catch (err: any) {
      const msg = err.response?.data || 'Failed to delete device';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
      return false;
    }
  };

  return {
    devices,
    loading,
    error,
    fetchDevices,
    registerDevice,
    toggleDevice,
    deleteDevice,
  };
};
