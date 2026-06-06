import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/Modal';
import { getOrders, updateOrderStatus } from '../../lib/storage';
import type { Order, OrderStatus } from '../../types';

const STATUS_CONFIG: Record<OrderStatus, { label: string; badge: string; next?: OrderStatus; nextLabel?: string }> = {
  pending:    { label: 'Yangi',          badge: 'badge-warning', next: 'processing', nextLabel: 'Tayyorlanishga o\'tkazish' },
  processing: { label: 'Tayyorlanmoqda', badge: 'badge-primary', next: 'shipped',    nextLabel: 'Jo\'natildi deb belgilash' },
  shipped:    { label: 'Yo\'lda',        badge: 'badge-orange',  next: 'delivered',  nextLabel: 'Yetkazildi deb belgilash' },
  delivered:  { label: 'Yetkazildi',     badge: 'badge-success' },
  cancelled:  { label: 'Bekor qilindi',  badge: 'badge-danger' },
};

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [detailTarget, setDetailTarget] = useState<Order | null>(null);

  function refresh() {
    if (!user?.storeId) return;
    setOrders(getOrders(user.storeId));
  }

  useEffect(() => { refresh(); }, [user?.storeId]);

  function handleUpdateStatus(orderId: string, status: OrderStatus) {
    updateOrderStatus(orderId, status);
    refresh();
    if (detailTarget?.id === orderId) {
      setDetailTarget(prev => prev ? { ...prev, status } : null);
    }
  }

  const filtered = orders.filter(o => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchSearch = o.id.toLowerCase().includes(search.toLowerCase()) || o.customerName.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = orders.reduce((acc, o) => ({ ...acc, [o.status]: (acc[o.status] ?? 0) + 1 }), {} as Record<string, number>);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Buyurtmalar</h1>
          <p className="page-subtitle">{orders.length} ta buyurtma · {(counts.pending ?? 0) + (counts.processing ?? 0)} ta faol</p>
        </div>
      </div>

      <div className="search-bar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Buyurtma ID yoki mijoz ismi..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {([['all', 'Barchasi', orders.length], ...Object.entries(STATUS_CONFIG).map(([k, v]) => [k, v.label, counts[k] ?? 0])] as [string, string, number][]).map(([k, l, n]) => (
          <button key={k} type="button"
            onClick={() => setStatusFilter(k as OrderStatus | 'all')}
            style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer', border: '1.5px solid',
              background: statusFilter === k ? 'var(--primary)' : 'var(--card)',
              borderColor: statusFilter === k ? 'var(--primary)' : 'var(--border)',
              color: statusFilter === k ? '#fff' : 'var(--text-3)',
              transition: 'all 0.13s',
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
            {l}
            {n > 0 && <span style={{ background: statusFilter === k ? 'rgba(255,255,255,0.25)' : 'var(--border-light)', borderRadius: 10, padding: '0 6px', fontSize: 11 }}>{n}</span>}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Buyurtma</th>
              <th>Mijoz</th>
              <th>Mahsulotlar</th>
              <th>Jami</th>
              <th>Promo</th>
              <th>Holat</th>
              <th>Sana</th>
              <th>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <div className="empty-state">
                    <div className="empty-icon">📋</div>
                    <div className="empty-title">{search ? 'Hech narsa topilmadi' : 'Buyurtmalar yo\'q'}</div>
                  </div>
                </td>
              </tr>
            ) : filtered.map(order => {
              const cfg = STATUS_CONFIG[order.status];
              return (
                <tr key={order.id} style={{ cursor: 'pointer' }} onClick={() => setDetailTarget(order)}>
                  <td><span style={{ fontFamily: 'DM Mono, monospace', fontWeight: 600, color: 'var(--text)', fontSize: 13 }}>{order.id}</span></td>
                  <td style={{ fontWeight: 500, color: 'var(--text)' }}>{order.customerName}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 2 }}>
                      {order.items.map(item => (
                        <span key={item.productId} title={`${item.name} ×${item.qty}`} style={{ fontSize: 16 }}>{item.emoji}</span>
                      ))}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{order.items.reduce((s, i) => s + i.qty, 0)} ta</div>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--text)' }}>${order.total}</td>
                  <td>
                    {order.promoCode
                      ? <span className="code-chip" style={{ fontSize: 11 }}>{order.promoCode}</span>
                      : <span style={{ color: 'var(--text-4)' }}>—</span>}
                  </td>
                  <td><span className={`badge ${cfg.badge}`}>{cfg.label}</span></td>
                  <td style={{ fontSize: 12.5, color: 'var(--text-3)' }}>{order.createdAt}</td>
                  <td onClick={e => e.stopPropagation()}>
                    {cfg.next && (
                      <button className="btn btn-secondary btn-sm" onClick={() => handleUpdateStatus(order.id, cfg.next!)}>
                        {cfg.nextLabel}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Order detail modal */}
      <Modal
        open={!!detailTarget}
        onClose={() => setDetailTarget(null)}
        title={`Buyurtma ${detailTarget?.id}`}
        size="lg"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <span className={`badge ${detailTarget ? STATUS_CONFIG[detailTarget.status].badge : ''}`} style={{ fontSize: 12.5, padding: '5px 12px' }}>
              {detailTarget ? STATUS_CONFIG[detailTarget.status].label : ''}
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              {detailTarget && STATUS_CONFIG[detailTarget.status].next && (
                <button className="btn btn-primary" onClick={() => { handleUpdateStatus(detailTarget.id, STATUS_CONFIG[detailTarget.status].next!); }}>
                  {STATUS_CONFIG[detailTarget.status].nextLabel}
                </button>
              )}
              <button className="btn btn-ghost" onClick={() => setDetailTarget(null)}>Yopish</button>
            </div>
          </div>
        }
      >
        {detailTarget && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>Mijoz</div>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>{detailTarget.customerName}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>Sana</div>
                <div style={{ fontSize: 14, color: 'var(--text)' }}>{detailTarget.createdAt}</div>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Yetkazish manzili</div>
              <div style={{ background: 'var(--border-light)', borderRadius: 'var(--r-md)', padding: '12px 14px', fontSize: 14, color: 'var(--text)' }}>
                📍 {detailTarget.shippingAddress}
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Buyurtma tarkibi</div>
              <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--r-md)', overflow: 'hidden' }}>
                {detailTarget.items.map((item, i) => (
                  <div key={item.productId} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderBottom: i < detailTarget.items.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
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

            <div style={{ background: 'var(--border-light)', borderRadius: 'var(--r-md)', padding: '14px 16px' }}>
              {detailTarget.promoCode && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 13.5, color: 'var(--text-3)' }}>Promo kod: <span className="code-chip">{detailTarget.promoCode}</span></span>
                  <span style={{ fontSize: 13.5, color: 'var(--success)', fontWeight: 500 }}>−${detailTarget.discount ?? 0}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 15 }}>
                <span>Jami</span>
                <span>${detailTarget.total}</span>
              </div>
            </div>

            <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 13, color: 'var(--text-3)' }}>ETA:</span>
              <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text)' }}>{detailTarget.eta}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
