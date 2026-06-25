import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Cpu, CreditCard, LogOut, BellRing } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const username = localStorage.getItem('username') || 'User';
  const role = localStorage.getItem('role') || 'ROLE_USER';

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <aside style={sidebarStyle}>
      <div style={logoContainerStyle}>
        <BellRing size={28} color="var(--accent-primary)" />
        <span style={logoTextStyle}>{t('appName')}</span>
      </div>

      <nav style={navStyle}>
        <NavLink to="/" style={({ isActive }) => getNavLinkStyle(isActive)}>
          <LayoutDashboard size={20} />
          <span>{t('dashboard')}</span>
        </NavLink>

        <NavLink to="/devices" style={({ isActive }) => getNavLinkStyle(isActive)}>
          <Cpu size={20} />
          <span>{t('devices')}</span>
        </NavLink>

        <NavLink to="/billing" style={({ isActive }) => getNavLinkStyle(isActive)}>
          <CreditCard size={20} />
          <span>{t('billing')}</span>
        </NavLink>
      </nav>

      <div style={userProfileStyle}>
        <div style={avatarStyle}>
          {username.substring(0, 2).toUpperCase()}
        </div>
        <div style={userInfoStyle}>
          <div style={usernameStyle}>{username}</div>
          <div style={roleStyle}>{role.replace('ROLE_', '')}</div>
        </div>
        <button onClick={handleLogout} style={logoutButtonStyle} title={t('signOut')}>
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
};

const sidebarStyle: React.CSSProperties = {
  width: '280px',
  backgroundColor: 'var(--bg-secondary)',
  borderRight: '1px solid var(--border-color)',
  display: 'flex',
  flexDirection: 'column',
  padding: '1.75rem 1.25rem',
  height: '100vh',
  position: 'sticky',
  top: 0,
};

const logoContainerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  marginBottom: '2.5rem',
  paddingLeft: '0.5rem',
};

const logoTextStyle: React.CSSProperties = {
  fontSize: '1.25rem',
  fontWeight: 800,
  background: 'linear-gradient(135deg, #fff 0%, var(--accent-primary) 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
};

const navStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
  flex: 1,
};

const getNavLinkStyle = (isActive: boolean): React.CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  gap: '0.875rem',
  padding: '0.75rem 1rem',
  borderRadius: 'var(--radius-md)',
  textDecoration: 'none',
  fontSize: '0.925rem',
  fontWeight: 600,
  color: isActive ? '#fff' : 'var(--text-secondary)',
  backgroundColor: isActive ? 'var(--accent-primary)' : 'transparent',
  transition: 'all var(--transition-fast)',
  boxShadow: isActive ? '0 4px 12px rgba(99, 102, 241, 0.25)' : 'none',
});

const userProfileStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  padding: '1rem 0.75rem',
  backgroundColor: 'var(--bg-tertiary)',
  borderRadius: 'var(--radius-lg)',
  border: '1px solid var(--border-color)',
  marginTop: 'auto',
};

const avatarStyle: React.CSSProperties = {
  width: '38px',
  height: '38px',
  borderRadius: 'var(--radius-md)',
  backgroundColor: 'var(--accent-primary-glow)',
  color: 'var(--accent-primary)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 700,
  fontSize: '0.875rem',
  border: '1px solid rgba(99, 102, 241, 0.2)',
  flexShrink: 0,
};

const userInfoStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
};

const usernameStyle: React.CSSProperties = {
  fontSize: '0.875rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const roleStyle: React.CSSProperties = {
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
  fontWeight: 500,
};

const logoutButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--text-muted)',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '4px',
  transition: 'color var(--transition-fast)',
};

export default Sidebar;
