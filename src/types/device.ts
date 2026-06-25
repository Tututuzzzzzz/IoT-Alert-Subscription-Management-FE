export interface Device {
  id: number;
  name: string;
  apiKey: string;
  isActive: boolean;
  createdAt: string;
}

export interface DeviceRequest {
  name: string;
}
