import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEffect, useState } from 'react';
import { getChats } from '../../lib/storage';

const PAGE_TITLES: Record<string, string> = {
  '/store/dashboard': 'Dashboard',
  '/store/products': 'Mahsulotlar',
  '/store/orders': 'Buyurtmalar',
  '/store/reviews': 'Sharhlar',
  '/store/chat': 'Chat',
  '/store/settings': 'Sozlamalar',
};

export default function SOLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadChat, setUnreadChat] = useState(0);
  const [search, setSearch] = useState('');

  const path = window.location.pathname;
  const title = PAGE_TITLES[path] ?? 'Do\'kon Panel';
  const initials = user?.storeName ? user.storeName.slice(0, 2).toUpperCase() : 'SO';

  useEffect(() => {
    if (!user?.storeId) return;
    const chats = getChats(user.storeId);
    setUnreadChat(chats.reduce((s, c) => s + c.unread, 0));
  }, [user?.storeId, path]);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const NAV = [
    { to: '/store/dashboard', icon: '⊞', label: 'Dashboard', badge: null },
    { to: '/store/products', icon: '◫', label: 'Mahsulotlar', badge: null },
    { to: '/store/orders', icon: '◧', label: 'Buyurtmalar', badge: null },
    { to: '/store/reviews', icon: '◈', label: 'Sharhlar', badge: null },
    { to: '/store/chat', icon: '◻', label: 'Chat', badge: unreadChat > 0 ? unreadChat : null },
    { to: '/store/settings', icon: '⊙', label: 'Sozlamalar', badge: null },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon" style={{ fontSize: 13 }}>
            {initials[0]}
          </div>
          <span className="sidebar-logo-name">{user?.storeName ?? 'Do\'kon'}</span>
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
              <span style={{ flex: 1 }}>{n.label}</span>
              {n.badge !== null && (
                <span style={{
                  background: 'var(--danger)',
                  color: '#fff',
                  borderRadius: 10,
                  fontSize: 10,
                  padding: '1px 6px',
                  fontWeight: 700,
                  lineHeight: 1.6,
                }}>
                  {n.badge}
                </span>
              )}
            </NavLink>
          ))}
        </div>

        {/* Footer */}
        <div className="sidebar-footer">
          <button className="sidebar-item" onClick={handleLogout}>
            <span className="sidebar-icon">↩</span>
            Chiqish
          </button>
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
