import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  isWsConnected?: boolean;
  alertCount?: number;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  title,
  subtitle,
  isWsConnected = false,
  alertCount = 0,
}) => {
  return (
    <div className="app-container">
      {/* Left Sidebar */}
      <Sidebar />

      {/* Right Column Content Wrapper */}
      <div className="main-content">
        {/* Sticky Header */}
        <Header
          title={title}
          subtitle={subtitle}
          isWsConnected={isWsConnected}
          alertCount={alertCount}
        />

        {/* Dynamic Page Content */}
        <main className="page-wrapper">{children}</main>

        {/* Global Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
