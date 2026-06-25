export interface Alert {
  id: number;
  deviceId: number;
  deviceName: string;
  type: string;
  message: string;
  level: 'INFO' | 'WARNING' | 'CRITICAL';
  createdAt: string;
}
