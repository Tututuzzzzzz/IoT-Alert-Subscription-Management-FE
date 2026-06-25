import React, { useEffect, useState } from 'react';
import Layout from '../../components/layout/Layout';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import Button from '../../components/common/Button';
import { Check, ShieldAlert, CreditCard, Sparkles, XCircle } from 'lucide-react';

interface SubscriptionData {
  id: number;
  planName: string;
  status: string;
  deviceLimit: number;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
}

const Billing: React.FC = () => {
  const [sub, setSub] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [showUpgradeSuccess, setShowUpgradeSuccess] = useState<boolean>(false);

  const fetchSubscription = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<SubscriptionData>('/api/v1/billing/status');
      setSub(response.data);
    } catch (err: any) {
      setError('Failed to fetch subscription status');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscription();
  }, []);

  const handleUpgrade = async () => {
    setActionLoading(true);
    setError(null);
    try {
      const response = await api.post<SubscriptionData>('/api/v1/billing/upgrade');
      setSub(response.data);
      setShowUpgradeSuccess(true);
    } catch (err: any) {
      setError('Payment processing simulated failure.');
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel your Premium subscription? Your device limit will be reduced to 2.')) {
      return;
    }
    setActionLoading(true);
    setError(null);
    try {
      const response = await api.post<SubscriptionData>('/api/v1/billing/cancel');
      setSub(response.data);
    } catch (err: any) {
      setError('Failed to cancel subscription.');
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const isPremium = sub?.planName === 'PREMIUM';

  return (
    <Layout
      title="Billing & Subscriptions"
      subtitle="Upgrade quotas, configure billing payments, and verify limits."
    >
      {/* Dynamic Alerts */}
      {error && <div style={errorBannerStyle}>{error}</div>}
      
      {showUpgradeSuccess && (
        <div style={successBannerStyle}>
          <Sparkles size={20} color="var(--accent-success)" style={{ flexShrink: 0 }} />
          <div style={{ flex: 1, textAlign: 'left', fontSize: '0.875rem' }}>
            <strong>Upgrade successful!</strong> Welcome to <strong>PREMIUM</strong>. Your device limit has been expanded to 100 devices.
          </div>
          <button onClick={() => setShowUpgradeSuccess(false)} style={closeSuccessButtonStyle}>
            &times;
          </button>
        </div>
      )}

      {/* Quota Indicator */}
      <div className="glass-card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '1.25rem' }}>Subscription Information</h3>
        {loading ? (
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Loading subscription...</div>
        ) : sub ? (
          <div style={infoGridStyle}>
            <div>
              <div style={infoLabelStyle}>Active Plan</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                <span className={`badge ${isPremium ? 'badge-primary' : 'badge-secondary'}`} style={{ fontSize: '0.85rem', padding: '0.35rem 0.75rem' }}>
                  {sub.planName || 'FREE'}
                </span>
                {isPremium && <Sparkles size={16} color="var(--accent-primary)" />}
              </div>
            </div>
            
            <div>
              <div style={infoLabelStyle}>Registered Quota Limit</div>
              <div style={infoValueStyle}>{sub.deviceLimit} Device nodes</div>
            </div>

            <div>
              <div style={infoLabelStyle}>Subscription Status</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem', color: sub.status === 'active' ? 'var(--accent-success)' : 'var(--text-secondary)' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: sub.status === 'active' ? 'var(--accent-success)' : 'var(--text-muted)' }} />
                <span style={{ fontSize: '0.9rem', fontWeight: 600, textTransform: 'capitalize' }}>{sub.status || 'Active'}</span>
              </div>
            </div>

            <div>
              <div style={infoLabelStyle}>Billing Period Ends</div>
              <div style={infoValueStyle}>
                {sub.currentPeriodEnd ? formatDate(sub.currentPeriodEnd) : 'Lifetime Free'}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No active subscription found.</div>
        )}
      </div>

      {/* Plan Cards Grid */}
      <div style={plansGridStyle}>
        {/* Plan 1: Free */}
        <div className="glass-card" style={{
          ...planCardStyle,
          borderColor: !isPremium ? 'var(--accent-primary-glow)' : 'var(--border-color)',
          boxShadow: !isPremium ? 'var(--shadow-glow), var(--shadow-lg)' : 'var(--shadow-lg)',
        }}>
          <div>
            <h4 style={planTitleStyle}>Developer Starter</h4>
            <div style={priceContainerStyle}>
              <span style={currencyStyle}>$</span>
              <span style={priceStyle}>0</span>
              <span style={periodStyle}>/mo</span>
            </div>
            <p style={planDescStyle}>Perfect for exploring IoT connections or hobbyist integrations.</p>
          </div>

          <div style={dividerStyle} />

          <ul style={featuresListStyle}>
            <li style={featureItemStyle}>
              <Check size={16} color="var(--accent-success)" style={{ flexShrink: 0 }} />
              <span>Up to 2 registered devices</span>
            </li>
            <li style={featureItemStyle}>
              <Check size={16} color="var(--accent-success)" style={{ flexShrink: 0 }} />
              <span>Real-time WebSocket event feed</span>
            </li>
            <li style={featureItemStyle}>
              <Check size={16} color="var(--accent-success)" style={{ flexShrink: 0 }} />
              <span>Basic analytics dashboard</span>
            </li>
            <li style={featureItemStyle} className="disabled">
              <XCircle size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              <span style={{ color: 'var(--text-muted)' }}>Advanced Redis caching</span>
            </li>
            <li style={featureItemStyle} className="disabled">
              <XCircle size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              <span style={{ color: 'var(--text-muted)' }}>Dedicated support line</span>
            </li>
          </ul>

          <Button
            variant="secondary"
            disabled={!isPremium}
            onClick={handleCancel}
            isLoading={actionLoading}
            style={{ width: '100%', marginTop: 'auto' }}
          >
            {!isPremium ? 'Current Plan' : 'Downgrade Plan'}
          </Button>
        </div>

        {/* Plan 2: Premium */}
        <div className="glass-card" style={{
          ...planCardStyle,
          borderColor: isPremium ? 'var(--accent-primary)' : 'var(--border-color)',
          boxShadow: isPremium ? 'var(--shadow-glow), var(--shadow-lg)' : 'var(--shadow-lg)',
          backgroundImage: 'linear-gradient(to bottom, rgba(99, 102, 241, 0.05) 0%, transparent 100%)',
        }}>
          {isPremium && (
            <div style={popularBadgeStyle}>
              <Sparkles size={12} color="#fff" />
              <span>Active Premium</span>
            </div>
          )}
          <div>
            <h4 style={{ ...planTitleStyle, color: 'var(--accent-primary)' }}>Enterprise Pro</h4>
            <div style={priceContainerStyle}>
              <span style={currencyStyle}>$</span>
              <span style={priceStyle}>29</span>
              <span style={periodStyle}>/mo</span>
            </div>
            <p style={planDescStyle}>Full-throttle SaaS telemetry logs with multi-device scalability.</p>
          </div>

          <div style={dividerStyle} />

          <ul style={featuresListStyle}>
            <li style={featureItemStyle}>
              <Check size={16} color="var(--accent-success)" style={{ flexShrink: 0 }} />
              <span><strong>Up to 100 registered devices</strong></span>
            </li>
            <li style={featureItemStyle}>
              <Check size={16} color="var(--accent-success)" style={{ flexShrink: 0 }} />
              <span>Real-time WebSocket event feed</span>
            </li>
            <li style={featureItemStyle}>
              <Check size={16} color="var(--accent-success)" style={{ flexShrink: 0 }} />
              <span>Advanced telemetry analytics (Recharts)</span>
            </li>
            <li style={featureItemStyle}>
              <Check size={16} color="var(--accent-success)" style={{ flexShrink: 0 }} />
              <span>Redis database caching (High speed)</span>
            </li>
            <li style={featureItemStyle}>
              <Check size={16} color="var(--accent-success)" style={{ flexShrink: 0 }} />
              <span>24/7 dedicated support</span>
            </li>
          </ul>

          <Button
            variant={isPremium ? 'secondary' : 'primary'}
            disabled={isPremium}
            onClick={handleUpgrade}
            isLoading={actionLoading}
            style={{ width: '100%', marginTop: 'auto' }}
          >
            {isPremium ? 'Current Plan' : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CreditCard size={16} />
                <span>Simulate Upgrade</span>
              </div>
            )}
          </Button>
        </div>
      </div>
    </Layout>
  );
};

const infoGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: '1.5rem',
  textAlign: 'left',
};

const infoLabelStyle: React.CSSProperties = {
  fontSize: '0.75rem',
  fontWeight: 600,
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const infoValueStyle: React.CSSProperties = {
  fontSize: '1rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
  marginTop: '0.25rem',
};

const plansGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
  gap: '2rem',
  marginTop: '1rem',
};

const planCardStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  padding: '2.5rem 2rem',
  minHeight: '520px',
  position: 'relative',
};

const planTitleStyle: React.CSSProperties = {
  fontSize: '1.25rem',
  fontWeight: 800,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: '0.75rem',
};

const priceContainerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
  marginBottom: '1rem',
};

const currencyStyle: React.CSSProperties = {
  fontSize: '1.5rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
};

const priceStyle: React.CSSProperties = {
  fontSize: '3rem',
  fontWeight: 800,
  color: '#fff',
  lineHeight: 1,
};

const periodStyle: React.CSSProperties = {
  fontSize: '0.875rem',
  color: 'var(--text-secondary)',
  fontWeight: 600,
  marginLeft: '0.25rem',
};

const planDescStyle: React.CSSProperties = {
  fontSize: '0.85rem',
  color: 'var(--text-secondary)',
  marginBottom: '1.5rem',
  lineHeight: '1.5',
};

const dividerStyle: React.CSSProperties = {
  height: '1px',
  backgroundColor: 'var(--border-color)',
  margin: '1.5rem 0',
};

const featuresListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
  listStyle: 'none',
  marginBottom: '2.5rem',
  textAlign: 'left',
};

const featureItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  fontSize: '0.875rem',
  color: 'var(--text-primary)',
};

const popularBadgeStyle: React.CSSProperties = {
  position: 'absolute',
  top: '1rem',
  right: '1.25rem',
  backgroundColor: 'var(--accent-primary)',
  color: '#fff',
  fontSize: '0.7rem',
  fontWeight: 700,
  padding: '0.25rem 0.75rem',
  borderRadius: 'var(--radius-full)',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.375rem',
  boxShadow: '0 4px 10px rgba(99, 102, 241, 0.3)',
};

const successBannerStyle: React.CSSProperties = {
  backgroundColor: 'var(--accent-success-glow)',
  border: '1px solid rgba(16, 185, 129, 0.2)',
  color: 'var(--accent-success)',
  padding: '1rem 1.25rem',
  borderRadius: 'var(--radius-md)',
  display: 'flex',
  gap: '0.75rem',
  alignItems: 'center',
  marginBottom: '1.5rem',
};

const closeSuccessButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--accent-success)',
  fontSize: '1.25rem',
  cursor: 'pointer',
  padding: '0 4px',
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

export default Billing;
