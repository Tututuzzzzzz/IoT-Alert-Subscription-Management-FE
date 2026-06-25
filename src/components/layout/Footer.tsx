import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer style={footerStyle}>
      <p style={footerTextStyle}>
        &copy; {new Date().getFullYear()} IoT Alerts SaaS. All rights reserved. Secure Cloud Integration.
      </p>
    </footer>
  );
};

const footerStyle: React.CSSProperties = {
  padding: '1.25rem 2rem',
  borderTop: '1px solid var(--border-color)',
  textAlign: 'center',
  backgroundColor: 'var(--bg-glass)',
  marginTop: 'auto',
};

const footerTextStyle: React.CSSProperties = {
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
};

export default Footer;
