import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getProducts, getOrders, getReviews, getChats, getStoreById, updateOrderStatus } from '../../lib/storage';
import Modal from '../../components/Modal';
import type { Order, OrderStatus } from '../../types';

/* ── Inline SVG icons ─────────────────────────────────────────── */
function IconBox({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
      <line x1="12" y1="22.08" x2="12" y2="12"/>
    </svg>
  );
}

function IconClipboard({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
      <rect x="9" y="3" width="6" height="4" rx="1" ry="1"/>
      <line x1="9" y1="12" x2="15" y2="12"/>
      <line x1="9" y1="16" x2="13" y2="16"/>
    </svg>
  );
}

function IconStar({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  );
}

function IconMessage({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  );
}

function IconSettings({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  );
}

/* ── Order status config ──────────────────────────────────────── */
const STATUS_CONFIG: Record<OrderStatus, { label: string; badge: string; next?: OrderStatus; nextLabel?: string }> = {
  pending:    { label: 'Yangi',          badge: 'badge-warning', next: 'processing', nextLabel: 'Tayyorlanishga o\'tkazish' },
  processing: { label: 'Tayyorlanmoqda', badge: 'badge-primary', next: 'shipped',    nextLabel: 'Jo\'natildi deb belgilash' },
  shipped:    { label: 'Yo\'lda',        badge: 'badge-orange',  next: 'delivered',  nextLabel: 'Yetkazildi deb belgilash' },
  delivered:  { label: 'Yetkazildi',     badge: 'badge-success' },
  cancelled:  { label: 'Bekor',          badge: 'badge-danger' },
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Xayrli tong';
  if (h < 17) return 'Xayrli kun';
  return 'Xayrli kech';
}

/* ── Component ────────────────────────────────────────────────── */
export default function SODashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ products: 0, activeProducts: 0, orders: 0, newOrders: 0, reviews: 0, unreplied: 0, unreadChat: 0 });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [phone, setPhone] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  function load() {
    if (!user?.storeId) return;
    const products = getProducts(user.storeId);
    const orders   = getOrders(user.storeId);
    const reviews  = getReviews(user.storeId);
    const chats    = getChats(user.storeId);
    const store    = getStoreById(user.storeId);
    setPhone(store?.phone ?? '');
    setStats({
      products: products.length,
      activeProducts: products.filter(p => p.active).length,
      orders: orders.length,
      newOrders: orders.filter(o => o.status === 'pending' || o.status === 'processing').length,
      reviews: reviews.length,
      unreplied: reviews.filter(r => !r.reply).length,
      unreadChat: chats.reduce((s, c) => s + c.unread, 0),
    });
    setRecentOrders(orders.slice(0, 6));
  }

  useEffect(() => { load(); }, [user?.storeId]);

  function handleStatusUpdate(orderId: string, status: OrderStatus) {
    updateOrderStatus(orderId, status);
    load();
    setSelectedOrder(prev => prev?.id === orderId ? { ...prev, status } : prev);
  }

  const sections: { to: string; icon: React.ReactNode; label: string; count: string; bg: string; iconColor: string; alert: boolean }[] = [
    {
      to: '/store/products', bg: '#EEF2FF', iconColor: '#4361EE', alert: false,
      icon: <IconBox />, label: 'Mahsulotlar',
      count: `${stats.activeProducts} ta faol`,
    },
    {
      to: '/store/orders', bg: '#FFF7ED', iconColor: '#EA580C', alert: stats.newOrders > 0,
      icon: <IconClipboard />, label: 'Buyurtmalar',
      count: stats.newOrders > 0 ? `${stats.newOrders} ta yangi` : `${stats.orders} ta jami`,
    },
    {
      to: '/store/reviews', bg: '#FFFBEB', iconColor: '#D97706', alert: stats.unreplied > 0,
      icon: <IconStar />, label: 'Sharhlar',
      count: stats.unreplied > 0 ? `${stats.unreplied} ta javobsiz` : `${stats.reviews} ta`,
    },
    {
      to: '/store/chat', bg: '#F0FDF4', iconColor: '#16A34A', alert: stats.unreadChat > 0,
      icon: <IconMessage />, label: 'Chat',
      count: stats.unreadChat > 0 ? `${stats.unreadChat} ta yangi` : 'Xabarlar',
    },
    {
      to: '/store/settings', bg: '#F5F5F5', iconColor: '#6B7280', alert: !phone,
      icon: <IconSettings />, label: 'Sozlamalar',
      count: phone ? 'Sozlangan' : '⚠️ Telefon yo\'q',
    },
  ];

  return (
    <div>
      {/* Greeting */}
      <div className="page-header">
        <div className="page-heading">
          <h1 className="page-title">{greeting()}, {user?.storeName}! 👋</h1>
          <p className="page-subtitle">Do'koningizni boshqaring</p>
        </div>
        <div className="page-actions">
          <Link to="/store/products" className="btn btn-outline">
            + Mahsulot qo'shish
          </Link>
          <Link to="/store/orders" className="btn btn-primary">
            Buyurtmalar →
          </Link>
        </div>
      </div>

      {/* Phone warning */}
      {!phone && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
          background: 'var(--warning-light)', border: '1px solid #FDE68A',
          borderRadius: 'var(--r-lg)', padding: '12px 18px', marginBottom: 24,
        }}>
          <div>
            <div style={{ fontWeight: 600, color: '#92400E', fontSize: 13.5, marginBottom: 2 }}>
              📞 Telefon raqam kiritilmagan
            </div>
            <div style={{ fontSize: 13, color: '#78350F' }}>
              Mijozlar chat ekranida telefon raqamingizni ko'ra olishi uchun sozlamalarga o'ting
            </div>
          </div>
          <Link to="/store/settings" className="btn btn-sm" style={{ background: '#F59E0B', color: '#fff', border: 'none', flexShrink: 0 }}>
            Sozlamalar →
          </Link>
        </div>
      )}

      {/* Section cards */}
      <div className="section-cards">
        {sections.map(s => (
          <Link key={s.to} to={s.to} className="section-card" style={{ position: 'relative' }}>
            {s.alert && (
              <div style={{ position: 'absolute', top: 12, right: 12, width: 8, height: 8, background: 'var(--danger)', borderRadius: '50%' }} />
            )}
            <div className="section-card-icon" style={{ background: s.bg, color: s.iconColor }}>
              {s.icon}
            </div>
            <div className="section-card-name">{s.label}</div>
            <div className="section-card-count" style={{ color: s.alert ? 'var(--danger)' : 'var(--text-3)' }}>
              {s.count}
            </div>
          </Link>
        ))}
      </div>

      {/* Recent orders — rows are clickable */}
      <div className="table-wrap">
        <div className="table-header">
          <span className="table-title">So'nggi buyurtmalar</span>
          <Link to="/store/orders" style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 500 }}>
            Barchasini ko'rish
          </Link>
        </div>
        <table>
          <thead>
            <tr>
              <th>Buyurtma</th>
              <th>Mijoz</th>
              <th>Mahsulotlar</th>
              <th>Jami</th>
              <th>Holat</th>
              <th>Sana</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="empty-state" style={{ padding: '32px 20px' }}>
                    <div className="empty-icon">📋</div>
                    <div className="empty-title">Buyurtmalar yo'q</div>
                  </div>
                </td>
              </tr>
            ) : recentOrders.map(order => (
              <tr
                key={order.id}
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedOrder(order)}
              >
                <td>
                  <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 12.5, fontWeight: 600, color: 'var(--text)' }}>
                    {order.id}
                  </span>
                </td>
                <td style={{ fontWeight: 500 }}>{order.customerName}</td>
                <td>
                  <div style={{ display: 'flex', gap: 2 }}>
                    {order.items.map(item => (
                      <span key={item.productId} title={`${item.name} ×${item.qty}`} style={{ fontSize: 15 }}>
                        {item.emoji}
                      </span>
                    ))}
                  </div>
                </td>
                <td style={{ fontWeight: 700 }}>${order.total}</td>
                <td>
                  <span className={`badge ${STATUS_CONFIG[order.status]?.badge ?? 'badge-gray'}`}>
                    {STATUS_CONFIG[order.status]?.label}
                  </span>
                </td>
                <td style={{ color: 'var(--text-3)', fontSize: 13 }}>{order.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {recentOrders.length > 0 && (
          <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border-light)', fontSize: 12.5, color: 'var(--text-3)' }}>
            {stats.orders} ta buyurtma jami · {stats.newOrders} ta faol
          </div>
        )}
      </div>

      {/* Order detail modal */}
      <Modal
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Buyurtma ${selectedOrder?.id}`}
        size="lg"
        footer={
          selectedOrder && (
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <span className={`badge ${STATUS_CONFIG[selectedOrder.status].badge}`} style={{ fontSize: 12.5, padding: '5px 12px' }}>
                {STATUS_CONFIG[selectedOrder.status].label}
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                {STATUS_CONFIG[selectedOrder.status].next && (
                  <button
                    className="btn btn-primary"
                    onClick={() => handleStatusUpdate(selectedOrder.id, STATUS_CONFIG[selectedOrder.status].next!)}
                  >
                    {STATUS_CONFIG[selectedOrder.status].nextLabel}
                  </button>
                )}
                <button className="btn btn-ghost" onClick={() => setSelectedOrder(null)}>Yopish</button>
              </div>
            </div>
          )
        }
      >
        {selectedOrder && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-3)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>Mijoz</div>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>{selectedOrder.customerName}</div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-3)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>Sana</div>
                <div style={{ fontSize: 14, color: 'var(--text)' }}>{selectedOrder.createdAt}</div>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Yetkazish manzili</div>
              <div style={{ background: 'var(--border-light)', borderRadius: 'var(--r-md)', padding: '11px 14px', fontSize: 14, color: 'var(--text)', border: '1px solid var(--border)' }}>
                📍 {selectedOrder.shippingAddress}
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Buyurtma tarkibi</div>
              <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--r-md)', overflow: 'hidden' }}>
                {selectedOrder.items.map((item, i) => (
                  <div key={item.productId} style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                    borderBottom: i < selectedOrder.items.length - 1 ? '1px solid var(--border-light)' : 'none',
                  }}>
                    <span style={{ fontSize: 28 }}>{item.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{item.name}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-3)' }}>${item.price} × {item.qty}</div>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--text)' }}>${item.price * item.qty}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: 'var(--border-light)', borderRadius: 'var(--r-md)', padding: '14px 16px', border: '1px solid var(--border)' }}>
              {selectedOrder.promoCode && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 13.5, color: 'var(--text-3)' }}>
                    Promo kod: <span className="code-chip">{selectedOrder.promoCode}</span>
                  </span>
                  <span style={{ fontSize: 13.5, color: 'var(--success)', fontWeight: 500 }}>−${selectedOrder.discount ?? 0}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 15 }}>
                <span>Jami</span>
                <span>${selectedOrder.total}</span>
              </div>
            </div>

            <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 13, color: 'var(--text-3)' }}>ETA:</span>
              <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text)' }}>{selectedOrder.eta}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
