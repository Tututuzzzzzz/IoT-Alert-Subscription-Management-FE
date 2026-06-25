import React from 'react';
import { Wifi, WifiOff, Bell, Sun, Moon, Languages } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

interface HeaderProps {
  title: string;
  subtitle?: string;
  isWsConnected?: boolean;
  alertCount?: number;
}

const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  isWsConnected = false,
  alertCount = 0,
}) => {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <header style={headerStyle}>
      <div>
        <h2 style={titleStyle}>{title}</h2>
        {subtitle && <p style={subtitleStyle}>{subtitle}</p>}
      </div>

      <div style={statusGroupStyle}>
        {/* WebSocket status */}
        <div
          style={{
            ...statusBadgeStyle,
            backgroundColor: isWsConnected ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            borderColor: isWsConnected ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
            color: isWsConnected ? 'var(--accent-success)' : 'var(--accent-danger)',
          }}
        >
          {isWsConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>{isWsConnected ? t('realtimeConnected') : t('offlineMode')}</span>
        </div>

        {alertCount > 0 && (
          <div style={alertBadgeStyle}>
            <Bell size={14} />
            <span>{alertCount} {t('alerts')}</span>
          </div>
        )}

        {/* Language toggle */}
        <button
          onClick={toggleLanguage}
          style={iconButtonStyle}
          title={language === 'en' ? 'Switch to Vietnamese' : 'Chuyển sang Tiếng Anh'}
        >
          <Languages size={16} />
          <span style={{ fontSize: '0.7rem', fontWeight: 700 }}>{language.toUpperCase()}</span>
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          style={iconButtonStyle}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
};

const headerStyle: React.CSSProperties = {
  padding: '1.25rem 2rem',
  borderBottom: '1px solid var(--border-color)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  backgroundColor: 'var(--bg-glass)',
  backdropFilter: 'blur(8px)',
  position: 'sticky',
  top: 0,
  zIndex: 100,
};

const titleStyle: React.CSSProperties = {
  fontSize: '1.25rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
};

const subtitleStyle: React.CSSProperties = {
  fontSize: '0.8125rem',
  color: 'var(--text-muted)',
  marginTop: '0.125rem',
};

const statusGroupStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.625rem',
};

const statusBadgeStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.375rem',
  fontSize: '0.75rem',
  fontWeight: 600,
  padding: '0.375rem 0.75rem',
  borderRadius: 'var(--radius-full)',
  border: '1px solid transparent',
};

const alertBadgeStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.375rem',
  fontSize: '0.75rem',
  fontWeight: 600,
  padding: '0.375rem 0.75rem',
  borderRadius: 'var(--radius-full)',
  backgroundColor: 'var(--accent-danger-glow)',
  color: 'var(--accent-danger)',
  border: '1px solid rgba(239, 68, 68, 0.2)',
};

const iconButtonStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.25rem',
  background: 'var(--bg-tertiary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  padding: '0.375rem 0.625rem',
  transition: 'all var(--transition-fast)',
};

export default Header;
