import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Navbar({ stats }) {
  const navigate = useNavigate();
  const location = useLocation();
  const onList = location.pathname === '/';

  return (
    <nav className="navbar">
      <div className="navbar-logo" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 11l3 3L22 4"/>
          <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
        </svg>
        Checkify
      </div>
      <div className="navbar-spacer" />
      {stats && onList && (
        <div className="navbar-stats">
          {stats.active} remaining · {stats.total} total
        </div>
      )}
    </nav>
  );
}
