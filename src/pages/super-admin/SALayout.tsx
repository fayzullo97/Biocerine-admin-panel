import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';

const NAV = [
  { to: '/super-admin/dashboard', icon: '⊞', label: 'Dashboard' },
  { to: '/super-admin/stores', icon: '🏪', label: 'Do\'konlar' },
  { to: '/super-admin/highlights', icon: '✦', label: 'Highlightlar' },
  { to: '/super-admin/banners', icon: '▣', label: 'Bannerlar' },
  { to: '/super-admin/categories', icon: '◈', label: 'Kategoriyalar' },
  { to: '/super-admin/promo-codes', icon: '⊛', label: 'Promo Kodlar' },
];

const PAGE_TITLES: Record<string, string> = {
  '/super-admin/dashboard': 'Dashboard',
  '/super-admin/stores': 'Do\'konlar',
  '/super-admin/highlights': 'Highlightlar',
  '/super-admin/banners': 'Bannerlar',
  '/super-admin/categories': 'Kategoriyalar',
  '/super-admin/promo-codes': 'Promo Kodlar',
};

export default function SALayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const path = window.location.pathname;
  const title = PAGE_TITLES[path] ?? 'Admin Panel';
  const initials = 'SA';

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">✦</div>
          <span className="sidebar-logo-name">Biocerine</span>
        </div>

        {/* Search */}
        <div className="sidebar-search">
          <span className="sidebar-search-icon">⌕</span>
          <input
            type="text"
            placeholder="Qidirish..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <span className="sidebar-search-kbd">/</span>
        </div>

        {/* Nav */}
        <div className="sidebar-section">
          <div className="sidebar-section-label">Boshqaruv</div>
          {NAV.map(n => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}
            >
              <span className="sidebar-icon" style={{ fontStyle: 'normal', fontSize: 14 }}>{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </div>

        {/* Footer */}
        <div className="sidebar-footer">
          <button className="sidebar-item" onClick={handleLogout}>
            <span className="sidebar-icon">↩</span>
            Chiqish
          </button>
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="sidebar-user-name">{user?.username}</div>
              <div className="sidebar-user-role">Super Admin</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-content">
        <header className="header">
          <span className="header-title">{title}</span>
          <div className="header-right">
            <button className="header-bell">🔔</button>
            <div className="header-avatar-wrap">{initials}</div>
          </div>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
