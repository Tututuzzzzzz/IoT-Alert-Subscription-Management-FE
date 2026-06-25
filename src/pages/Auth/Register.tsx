import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { isValidEmail, isValidPassword, getPasswordStrength } from '../../utils/validators';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { BellRing, Sun, Moon, Languages } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const strengthColors = {
  weak: 'var(--accent-danger)',
  fair: 'var(--accent-warning)',
  strong: '#3b82f6',
  very_strong: 'var(--accent-success)',
};

const strengthWidths = { weak: '25%', fair: '50%', strong: '75%', very_strong: '100%' };

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const strength = password.length > 0 ? getPasswordStrength(password) : null;

  const handleSubmit = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password) {
      setError(t('allFieldsRequired'));
      return;
    }
    if (!isValidEmail(email)) {
      setError(t('invalidEmail'));
      return;
    }
    if (!isValidPassword(password)) {
      setError(t('passwordWeak'));
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/api/v1/auth/register', { username, email, password });
      const { id, token, username: resUser, email: resEmail, role } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('userId', id.toString());
      localStorage.setItem('username', resUser);
      localStorage.setItem('email', resEmail);
      localStorage.setItem('role', role);

      navigate('/');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data || 'Registration failed';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      {/* Top-right controls */}
      <div style={topControlsStyle}>
        <button onClick={toggleLanguage} style={controlBtnStyle} title="Toggle language">
          <Languages size={16} />
          <span style={{ fontSize: '0.7rem', fontWeight: 700 }}>{language.toUpperCase()}</span>
        </button>
        <button onClick={toggleTheme} style={controlBtnStyle} title="Toggle theme">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      <div className="glass-card" style={cardStyle}>
        <div style={logoContainerStyle}>
          <BellRing size={40} color="var(--accent-primary)" />
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{t('appName')}</h2>
        </div>
        <p style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--text-secondary)' }}>
          {t('registerSubtitle')}
        </p>

        {error && <div style={errorBannerStyle}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <Input
            label={t('username')}
            id="username"
            type="text"
            placeholder={t('usernamePlaceholder2')}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
          />
          <Input
            label={t('emailAddress')}
            id="email"
            type="email"
            placeholder={t('emailPlaceholder')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
          <Input
            label={t('password')}
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />

          {/* Password strength indicator */}
          {strength && (
            <div style={{ marginTop: '-0.75rem', marginBottom: '1.25rem' }}>
              <div style={strengthBarTrackStyle}>
                <div
                  style={{
                    ...strengthBarFillStyle,
                    width: strengthWidths[strength],
                    backgroundColor: strengthColors[strength],
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {t('passwordRequirements')}
                </span>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: strengthColors[strength] }}>
                  {t(strength === 'very_strong' ? 'veryStrong' : strength)}
                </span>
              </div>
            </div>
          )}

          <Button type="submit" style={{ width: '100%', marginTop: '0.5rem' }} isLoading={loading}>
            {t('createAccount')}
          </Button>
        </form>

        <div style={footerTextStyle}>
          {t('alreadyAccount')} <Link to="/login" style={linkStyle}>{t('signIn')}</Link>
        </div>
      </div>
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  width: '100vw',
  backgroundColor: 'var(--bg-primary)',
  backgroundImage: 'radial-gradient(circle at 90% 80%, rgba(99, 102, 241, 0.05) 0%, transparent 40%)',
  position: 'relative',
};

const topControlsStyle: React.CSSProperties = {
  position: 'absolute',
  top: '1.25rem',
  right: '1.25rem',
  display: 'flex',
  gap: '0.5rem',
};

const controlBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.25rem',
  background: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  padding: '0.375rem 0.625rem',
};

const cardStyle: React.CSSProperties = {
  maxWidth: '440px',
  width: '100%',
  padding: '2.5rem',
};

const logoContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '0.75rem',
  marginBottom: '1rem',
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

const strengthBarTrackStyle: React.CSSProperties = {
  height: '4px',
  backgroundColor: 'var(--bg-tertiary)',
  borderRadius: '2px',
  overflow: 'hidden',
};

const strengthBarFillStyle: React.CSSProperties = {
  height: '100%',
  borderRadius: '2px',
  transition: 'width 0.3s ease, background-color 0.3s ease',
};

const footerTextStyle: React.CSSProperties = {
  marginTop: '1.5rem',
  textAlign: 'center',
  fontSize: '0.875rem',
  color: 'var(--text-secondary)',
};

const linkStyle: React.CSSProperties = {
  color: 'var(--accent-primary)',
  fontWeight: 600,
  textDecoration: 'none',
};

export default Register;
