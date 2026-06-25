import React, { useEffect, useState } from 'react';
import Layout from '../../components/layout/Layout';
import { useDevice } from '../../hooks/useDevice';
import { formatDate } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Table from '../../components/common/Table';
import Modal from '../../components/common/Modal';
import { Eye, EyeOff, Copy, Trash2, Cpu, AlertTriangle, ShieldCheck, Check } from 'lucide-react';
import api from '../../services/api';

const Devices: React.FC = () => {
  const { devices, loading, error, fetchDevices, registerDevice, toggleDevice, deleteDevice } = useDevice();
  
  // Modals state
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isApiKeyOpen, setIsApiKeyOpen] = useState(false);
  const [deviceName, setDeviceName] = useState('');
  const [newDeviceKey, setNewDeviceKey] = useState('');
  const [newDeviceName, setNewDeviceName] = useState('');
  const [registerError, setRegisterError] = useState<string | null>(null);
  
  // UI preferences
  const [showKeyId, setShowKeyId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [isCopiedSuccess, setIsCopiedSuccess] = useState(false);
  const [subLimit, setSubLimit] = useState(2);
  const [planName, setPlanName] = useState('FREE');

  // Load subscriptions & devices
  useEffect(() => {
    fetchDevices();
    
    // Fetch limit directly from billing status
    api.get('/api/v1/billing/status')
      .then(res => {
        setSubLimit(res.data.deviceLimit);
        setPlanName(res.data.planName || 'FREE');
      })
      .catch(err => console.error("Failed to load plan limit:", err));
  }, [fetchDevices]);

  // Handle register device submission
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deviceName.trim()) {
      setRegisterError('Device name is required');
      return;
    }

    setRegisterError(null);
    try {
      const dev = await registerDevice(deviceName);
      if (dev) {
        setNewDeviceName(dev.name);
        setNewDeviceKey(dev.apiKey);
        setDeviceName('');
        setIsRegisterOpen(false);
        setIsApiKeyOpen(true); // Open the display modal for the api key
      }
    } catch (err: any) {
      setRegisterError(err.message || 'Registration failed');
    }
  };

  const copyToClipboard = (text: string, id: number | 'new') => {
    navigator.clipboard.writeText(text);
    if (id === 'new') {
      setIsCopiedSuccess(true);
      setTimeout(() => setIsCopiedSuccess(false), 2000);
    } else {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // Setup columns for the devices list table
  const columns = [
    {
      header: 'Device Name',
      key: 'name',
      accessor: (row: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={iconWrapperStyle}>
            <Cpu size={16} color="var(--accent-primary)" />
          </div>
          <span style={{ fontWeight: 600 }}>{row.name}</span>
        </div>
      ),
    },
    {
      header: 'API Authorization Key',
      key: 'apiKey',
      accessor: (row: any) => {
        const isShown = showKeyId === row.id;
        const isCopied = copiedId === row.id;
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={apiKeyTextStyle}>
              {isShown ? row.apiKey : 'dev_••••••••••••••••••••••••••••••••'}
            </span>
            <button
              onClick={() => setShowKeyId(isShown ? null : row.id)}
              style={iconButtonStyle}
              title={isShown ? 'Hide Key' : 'Show Key'}
            >
              {isShown ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
            <button
              onClick={() => copyToClipboard(row.apiKey, row.id)}
              style={iconButtonStyle}
              title="Copy API Key"
            >
              {isCopied ? <Check size={14} color="var(--accent-success)" /> : <Copy size={14} />}
            </button>
          </div>
        );
      },
    },
    {
      header: 'Status',
      key: 'isActive',
      accessor: (row: any) => (
        <span className={`badge ${row.isActive ? 'badge-success' : 'badge-danger'}`}>
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      header: 'Registered At',
      key: 'createdAt',
      accessor: (row: any) => formatDate(row.createdAt),
    },
    {
      header: 'Actions',
      key: 'actions',
      accessor: (row: any) => (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button
            variant="secondary"
            onClick={() => toggleDevice(row.id)}
            style={{ padding: '0.375rem 0.75rem', fontSize: '0.75rem' }}
          >
            {row.isActive ? 'Disable' : 'Enable'}
          </Button>
          <button
            onClick={() => {
              if (window.confirm(`Are you sure you want to delete ${row.name}?`)) {
                deleteDevice(row.id);
              }
            }}
            style={deleteButtonStyle}
            title="Delete Device"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  const currentCount = devices.length;
  const isLimitReached = currentCount >= subLimit;

  return (
    <Layout
      title="Devices Management"
      subtitle="Register endpoints, secure credentials, and toggle status configurations."
    >
      {/* Alert if limit reached */}
      {isLimitReached && (
        <div style={warningBannerStyle}>
          <AlertTriangle size={20} style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '0.875rem', textAlign: 'left' }}>
            <strong>Device registration limit reached:</strong> You have registered {currentCount}/{subLimit} devices available on your current <strong>{planName}</strong> plan.
            To register more devices, please upgrade to <a href="/billing" style={{ color: '#fff', textDecoration: 'underline', fontWeight: 700 }}>PREMIUM</a> (up to 100 devices).
          </div>
        </div>
      )}

      {/* Main card */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>Registered Nodes</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Active quota: {currentCount} of {subLimit} nodes in service.
            </p>
          </div>
          
          <Button
            onClick={() => setIsRegisterOpen(true)}
            disabled={isLimitReached}
          >
            Register Device
          </Button>
        </div>

        {/* Global error block */}
        {error && (
          <div style={errorBannerStyle}>
            {error}
          </div>
        )}

        {/* Table view */}
        {loading && devices.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
            Retrieving assets details...
          </div>
        ) : (
          <Table
            columns={columns}
            data={devices}
            emptyMessage="No devices registered yet. Click 'Register Device' to get started."
          />
        )}
      </div>

      {/* Modal: Register Device form */}
      <Modal
        isOpen={isRegisterOpen}
        onClose={() => {
          setIsRegisterOpen(false);
          setRegisterError(null);
        }}
        title="Register New Device"
      >
        <form onSubmit={handleRegisterSubmit}>
          {registerError && (
            <div style={errorBannerStyle} className="mb-4">
              {registerError}
            </div>
          )}
          
          <Input
            label="Device Name"
            id="reg-deviceName"
            type="text"
            placeholder="e.g. Living Room Gateway, Arduino Node 1"
            value={deviceName}
            onChange={(e) => setDeviceName(e.target.value)}
            required
          />
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setIsRegisterOpen(false);
                setRegisterError(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              Generate credentials
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Display API Key success */}
      <Modal
        isOpen={isApiKeyOpen}
        onClose={() => setIsApiKeyOpen(false)}
        title="API Token Generated Successfully"
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textAlign: 'center' }}>
          <ShieldCheck size={48} color="var(--accent-success)" />
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Credentials for {newDeviceName}</h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              For security, this token will only be displayed <strong>once</strong>. Please copy and store it safely in your hardware code credentials.
            </p>
          </div>

          <div style={keyRevealCardStyle}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: '#fff', wordBreak: 'break-all' }}>
              {newDeviceKey}
            </span>
            <Button
              variant="secondary"
              onClick={() => copyToClipboard(newDeviceKey, 'new')}
              style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', flexShrink: 0 }}
            >
              {isCopiedSuccess ? <Check size={14} color="var(--accent-success)" /> : <Copy size={14} />}
              <span>{isCopiedSuccess ? 'Copied!' : 'Copy Key'}</span>
            </Button>
          </div>

          <Button
            onClick={() => {
              setIsApiKeyOpen(false);
              fetchDevices(); // Reload list to reflect limits
            }}
            style={{ marginTop: '1.5rem', width: '100%' }}
          >
            I have saved the key securely
          </Button>
        </div>
      </Modal>
    </Layout>
  );
};

const iconWrapperStyle: React.CSSProperties = {
  width: '32px',
  height: '32px',
  borderRadius: 'var(--radius-sm)',
  backgroundColor: 'var(--accent-primary-glow)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const apiKeyTextStyle: React.CSSProperties = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.8rem',
  color: 'var(--text-secondary)',
  backgroundColor: 'var(--bg-primary)',
  padding: '0.25rem 0.5rem',
  borderRadius: '4px',
  border: '1px solid var(--border-color)',
  minWidth: '220px',
  textAlign: 'center',
};

const iconButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--text-muted)',
  cursor: 'pointer',
  padding: '4px',
  display: 'flex',
  alignItems: 'center',
  transition: 'color var(--transition-fast)',
};

const deleteButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--accent-danger)',
  opacity: 0.7,
  cursor: 'pointer',
  padding: '4px',
  display: 'flex',
  alignItems: 'center',
  transition: 'opacity var(--transition-fast)',
};

const warningBannerStyle: React.CSSProperties = {
  backgroundColor: 'rgba(245, 158, 11, 0.1)',
  border: '1px solid rgba(245, 158, 11, 0.2)',
  color: 'var(--accent-warning)',
  padding: '1rem 1.25rem',
  borderRadius: 'var(--radius-md)',
  display: 'flex',
  gap: '0.75rem',
  alignItems: 'flex-start',
  marginBottom: '1.5rem',
};

const errorBannerStyle: React.CSSProperties = {
  backgroundColor: 'rgba(239, 68, 68, 0.1)',
  border: '1px solid rgba(239, 68, 68, 0.2)',
  color: 'var(--accent-danger)',
  padding: '0.75rem 1rem',
  borderRadius: 'var(--radius-md)',
  fontSize: '0.85rem',
  fontWeight: 600,
  marginBottom: '1.25rem',
  textAlign: 'center',
};

const keyRevealCardStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '1rem',
  width: '100%',
  backgroundColor: 'var(--bg-primary)',
  border: '1px solid var(--border-color)',
  padding: '1.25rem',
  borderRadius: 'var(--radius-md)',
};

export default Devices;
