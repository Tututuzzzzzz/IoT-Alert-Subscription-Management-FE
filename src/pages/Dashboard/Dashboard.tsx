import React, { useState } from 'react';
import Layout from '../../components/layout/Layout';
import { useIoTAlert } from '../../hooks/useIoTAlert';
import { formatDate } from '../../utils/formatters';
import { AlertCircle, ShieldAlert, Info, Trash2, Code, ArrowUpRight, Radio } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie
} from 'recharts';

const Dashboard: React.FC = () => {
  const userIdStr = localStorage.getItem('userId');
  const userId = userIdStr ? parseInt(userIdStr) : null;
  const { alerts, isConnected, clearAlerts } = useIoTAlert(userId);
  const [activeTab, setActiveTab] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'INFO'>('ALL');

  // Filter alerts by active tab
  const filteredAlerts = alerts.filter(a => activeTab === 'ALL' || a.level === activeTab);

  // Statistics calculation
  const totalCount = alerts.length;
  const criticalCount = alerts.filter(a => a.level === 'CRITICAL').length;
  const warningCount = alerts.filter(a => a.level === 'WARNING').length;
  const infoCount = alerts.filter(a => a.level === 'INFO').length;

  // Chart data 1: Alert Level distribution
  const levelData = [
    { name: 'Critical', value: criticalCount, color: 'var(--accent-danger)' },
    { name: 'Warning', value: warningCount, color: 'var(--accent-warning)' },
    { name: 'Info', value: infoCount, color: 'var(--accent-primary)' },
  ].filter(d => d.value > 0);

  // Chart data 2: Alerts by Device (grouped)
  const deviceCounts: { [key: string]: number } = {};
  alerts.forEach(a => {
    deviceCounts[a.deviceName] = (deviceCounts[a.deviceName] || 0) + 1;
  });
  const deviceData = Object.entries(deviceCounts).map(([name, count]) => ({
    name,
    count,
  }));

  // Guide curl command to simulate alert ingestion
  const curlExample = `curl -X POST http://localhost:8085/api/v1/events \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: YOUR_DEVICE_API_KEY" \\
  -d '{
    "type": "Temperature Sensor",
    "value": "89.5 C",
    "status": "CRITICAL"
  }'`;

  return (
    <Layout
      title="System Dashboard"
      subtitle="Monitor IoT devices and realtime security anomalies."
      isWsConnected={isConnected}
      alertCount={criticalCount + warningCount}
    >
      {/* Realtime Status Alerts */}
      <div className="stats-grid">
        <div className="glass-card stat-card">
          <div className="stat-title">Total Incidents</div>
          <div className="stat-value">{totalCount}</div>
          <div className="stat-footer" style={{ color: 'var(--text-muted)' }}>
            <Radio size={12} className={isConnected ? "animate-pulse" : ""} color={isConnected ? "var(--accent-success)" : "var(--accent-danger)"} />
            {isConnected ? 'Actively streaming live events' : 'WebSocket connection offline'}
          </div>
        </div>

        <div className="glass-card stat-card" style={{ borderLeft: '3px solid var(--accent-danger)' }}>
          <div className="stat-title">Critical Alerts</div>
          <div className="stat-value" style={{ color: 'var(--accent-danger)' }}>{criticalCount}</div>
          <div className="stat-footer">Requires immediate attention</div>
        </div>

        <div className="glass-card stat-card" style={{ borderLeft: '3px solid var(--accent-warning)' }}>
          <div className="stat-title">Warning Anomalies</div>
          <div className="stat-value" style={{ color: 'var(--accent-warning)' }}>{warningCount}</div>
          <div className="stat-footer">Device metrics exceeding limits</div>
        </div>

        <div className="glass-card stat-card" style={{ borderLeft: '3px solid var(--accent-primary)' }}>
          <div className="stat-title">Information Logs</div>
          <div className="stat-value" style={{ color: 'var(--accent-primary)' }}>{infoCount}</div>
          <div className="stat-footer">Routine heartbeat signals</div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="dashboard-layout" style={{ marginBottom: '2rem' }}>
        {/* Alerts by Level Distribution */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', minHeight: '340px' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>Incident Threat Level Distribution</span>
          </h3>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {levelData.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No alerts received yet. Spark some alerts to view analytics!</div>
            ) : (
              <div style={{ width: '100%', height: '220px', display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={levelData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {levelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
                      itemStyle={{ color: 'var(--text-primary)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                
                {/* Legend list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingLeft: '1rem' }}>
                  {levelData.map((item, index) => (
                    <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: item.color }} />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.name} ({item.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Device Alert Load Bar Chart */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', minHeight: '340px' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '1.5rem' }}>Incidents by Device</h3>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {deviceData.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No active device anomalies.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deviceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                  />
                  <Bar dataKey="count" fill="var(--accent-primary)" radius={[4, 4, 0, 0]}>
                    {deviceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="var(--accent-primary)" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Main Alert Log & Event Simulators */}
      <div className="dashboard-layout">
        {/* Dynamic Alerts Feed */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem' }}>Anomaly Event Feed</h3>
            {alerts.length > 0 && (
              <button onClick={clearAlerts} style={clearButtonStyle}>
                <Trash2 size={14} />
                <span>Clear Feed</span>
              </button>
            )}
          </div>

          {/* Filter tabs */}
          <div style={tabContainerStyle}>
            {(['ALL', 'CRITICAL', 'WARNING', 'INFO'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  ...tabItemStyle,
                  color: activeTab === tab ? '#fff' : 'var(--text-secondary)',
                  backgroundColor: activeTab === tab ? 'var(--bg-tertiary)' : 'transparent',
                  borderColor: activeTab === tab ? 'var(--border-color)' : 'transparent',
                }}
              >
                {tab}
                <span style={{
                  ...tabBadgeStyle,
                  backgroundColor: tab === 'CRITICAL' ? 'var(--accent-danger-glow)' : tab === 'WARNING' ? 'var(--accent-warning-glow)' : 'var(--accent-primary-glow)',
                  color: tab === 'CRITICAL' ? 'var(--accent-danger)' : tab === 'WARNING' ? 'var(--accent-warning)' : 'var(--accent-primary)'
                }}>
                  {tab === 'ALL' ? totalCount : tab === 'CRITICAL' ? criticalCount : tab === 'WARNING' ? warningCount : infoCount}
                </span>
              </button>
            ))}
          </div>

          {/* Alerts List */}
          <div style={alertsListStyle}>
            {filteredAlerts.length === 0 ? (
              <div style={emptyFeedStyle}>
                <Info size={28} style={{ marginBottom: '0.5rem', color: 'var(--text-muted)' }} />
                <span>No active events in this scope.</span>
              </div>
            ) : (
              filteredAlerts.map(alert => (
                <div key={alert.id || Math.random()} style={{
                  ...alertRowStyle,
                  borderLeft: `3px solid ${
                    alert.level === 'CRITICAL' ? 'var(--accent-danger)' : alert.level === 'WARNING' ? 'var(--accent-warning)' : 'var(--accent-primary)'
                  }`
                }}>
                  {alert.level === 'CRITICAL' ? (
                    <ShieldAlert size={20} color="var(--accent-danger)" style={{ marginTop: '2px' }} />
                  ) : alert.level === 'WARNING' ? (
                    <AlertCircle size={20} color="var(--accent-warning)" style={{ marginTop: '2px' }} />
                  ) : (
                    <Info size={20} color="var(--accent-primary)" style={{ marginTop: '2px' }} />
                  )}
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={alertDeviceNameStyle}>{alert.deviceName}</span>
                      <span style={alertTimeStyle}>{formatDate(alert.createdAt)}</span>
                    </div>
                    <div style={alertTypeStyle}>{alert.type}</div>
                    <div style={alertMsgStyle}>{alert.message}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Simulating guides */}
        <div className="glass-card" style={{ height: 'fit-content' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Code size={18} color="var(--accent-primary)" />
            <span>Simulator Sandbox</span>
          </h3>
          <p style={{ fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            Simulate your hardware IoT node to verify the real-time processing and pipeline logic (Spring Boot → Kafka → Redis → WebSockets).
          </p>

          <div style={codeWrapperStyle}>
            <div style={codeHeaderStyle}>
              <span>Bash script / Postman Curl</span>
              <button
                onClick={() => navigator.clipboard.writeText(curlExample)}
                style={copyButtonStyle}
              >
                Copy
              </button>
            </div>
            <pre style={codeBlockStyle}>{curlExample}</pre>
          </div>

          <div style={noticeBoxStyle}>
            <ArrowUpRight size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ fontSize: '0.8rem' }}>
              <strong>How to test:</strong> Create a device in the <strong>Devices</strong> section, copy its unique API Key, substitute it in <code>YOUR_DEVICE_API_KEY</code>, and fire the request in a terminal!
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

const clearButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--text-secondary)',
  fontSize: '0.8rem',
  fontWeight: 600,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '0.25rem',
  transition: 'color var(--transition-fast)',
};

const tabContainerStyle: React.CSSProperties = {
  display: 'flex',
  gap: '0.375rem',
  borderBottom: '1px solid var(--border-color)',
  paddingBottom: '0.75rem',
  marginBottom: '1rem',
  overflowX: 'auto',
};

const tabItemStyle: React.CSSProperties = {
  border: '1px solid transparent',
  borderRadius: 'var(--radius-sm)',
  padding: '0.375rem 0.75rem',
  fontSize: '0.75rem',
  fontWeight: 700,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.375rem',
  transition: 'all var(--transition-fast)',
};

const tabBadgeStyle: React.CSSProperties = {
  fontSize: '0.65rem',
  fontWeight: 800,
  padding: '1px 5px',
  borderRadius: 'var(--radius-full)',
};

const alertsListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
  maxHeight: '440px',
  overflowY: 'auto',
  paddingRight: '4px',
};

const emptyFeedStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '4rem 1rem',
  color: 'var(--text-secondary)',
  fontSize: '0.85rem',
};

const alertRowStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-tertiary)',
  padding: '0.875rem 1rem',
  borderRadius: 'var(--radius-md)',
  display: 'flex',
  gap: '0.75rem',
  alignItems: 'flex-start',
  boxShadow: 'var(--shadow-sm)',
};

const alertDeviceNameStyle: React.CSSProperties = {
  fontSize: '0.875rem',
  fontWeight: 700,
  color: '#fff',
};

const alertTimeStyle: React.CSSProperties = {
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
};

const alertTypeStyle: React.CSSProperties = {
  fontSize: '0.75rem',
  fontWeight: 600,
  color: 'var(--accent-primary)',
  marginTop: '0.125rem',
};

const alertMsgStyle: React.CSSProperties = {
  fontSize: '0.825rem',
  color: 'var(--text-secondary)',
  marginTop: '0.25rem',
  wordBreak: 'break-word',
};

const codeWrapperStyle: React.CSSProperties = {
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border-color)',
  overflow: 'hidden',
  marginBottom: '1rem',
};

const codeHeaderStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-secondary)',
  padding: '0.5rem 0.75rem',
  fontSize: '0.75rem',
  fontWeight: 600,
  color: 'var(--text-secondary)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid var(--border-color)',
};

const copyButtonStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid var(--border-color)',
  borderRadius: '4px',
  color: 'var(--text-primary)',
  fontSize: '0.7rem',
  fontWeight: 600,
  padding: '2px 8px',
  cursor: 'pointer',
};

const codeBlockStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-primary)',
  padding: '0.875rem 1rem',
  fontFamily: 'var(--font-mono)',
  fontSize: '0.75rem',
  color: 'var(--text-primary)',
  overflowX: 'auto',
  margin: 0,
  lineHeight: 1.5,
};

const noticeBoxStyle: React.CSSProperties = {
  display: 'flex',
  gap: '0.5rem',
  backgroundColor: 'var(--accent-primary-glow)',
  border: '1px solid rgba(99, 102, 241, 0.2)',
  padding: '0.75rem 1rem',
  borderRadius: 'var(--radius-md)',
  color: 'var(--text-primary)',
};

export default Dashboard;
