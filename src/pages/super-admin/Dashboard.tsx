import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  getOrders, getProducts, getPromoCodes, getBanners,
  getStores, getReviews,
} from '../../lib/storage';
import type { Order, Product, PromoCode, Banner, Store } from '../../types';

/* ─── Analytics types ───────────────────────────────────────── */
interface TrendProduct { id: string; name: string; emoji: string; category: string; qty: number; revenue: number; }
interface TrendCategory { label: string; qty: number; revenue: number; pct: number; }
interface StorePerf { storeId: string; name: string; orders: number; revenue: number; revPct: number; }

interface Analytics {
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
  promoAdoption: number;
  trendProducts: TrendProduct[];
  trendCategories: TrendCategory[];
  statusCounts: Record<string, number>;
  storePerf: StorePerf[];
  unsoldProducts: Product[];
  reviewEngagement: number;
  cancelRate: number;
  topPromos: PromoCode[];
  activeEvents: Banner[];
  saleProducts: Product[];
}

/* ─── Data engine ───────────────────────────────────────────── */
function compute(
  orders: Order[], products: Product[], stores: Store[],
  promos: PromoCode[], banners: Banner[], reviewCount: number,
): Analytics {
  const totalRevenue   = orders.reduce((s, o) => s + o.total, 0);
  const totalOrders    = orders.length;
  const avgOrderValue  = totalOrders ? totalRevenue / totalOrders : 0;
  const promoAdoption  = totalOrders ? Math.round((orders.filter(o => o.promoCode).length / totalOrders) * 100) : 0;
  const cancelRate     = totalOrders ? Math.round((orders.filter(o => o.status === 'cancelled').length / totalOrders) * 100) : 0;

  // Trending products — aggregate qty + revenue across all orders
  const prodMap: Record<string, TrendProduct> = {};
  orders.forEach(o => {
    o.items.forEach(item => {
      if (!prodMap[item.productId]) {
        const p = products.find(p => p.id === item.productId);
        prodMap[item.productId] = { id: item.productId, name: item.name, emoji: item.emoji, category: p?.category ?? '—', qty: 0, revenue: 0 };
      }
      prodMap[item.productId].qty     += item.qty;
      prodMap[item.productId].revenue += item.price * item.qty;
    });
  });
  const trendProducts = Object.values(prodMap).sort((a, b) => b.qty - a.qty).slice(0, 6);

  // Trending categories
  const catMap: Record<string, { qty: number; revenue: number }> = {};
  let totalQty = 0;
  orders.forEach(o => {
    o.items.forEach(item => {
      const p = products.find(p => p.id === item.productId);
      if (p) {
        catMap[p.category] = catMap[p.category] ?? { qty: 0, revenue: 0 };
        catMap[p.category].qty     += item.qty;
        catMap[p.category].revenue += item.price * item.qty;
        totalQty += item.qty;
      }
    });
  });
  const trendCategories: TrendCategory[] = Object.entries(catMap)
    .map(([label, v]) => ({ label, ...v, pct: totalQty ? Math.round((v.qty / totalQty) * 100) : 0 }))
    .sort((a, b) => b.qty - a.qty);

  // Status breakdown
  const statusCounts: Record<string, number> = {};
  orders.forEach(o => { statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1; });

  // Store performance
  const storeMap: Record<string, { name: string; orders: number; revenue: number }> = {};
  orders.forEach(o => {
    if (!storeMap[o.storeId]) {
      const s = stores.find(s => s.id === o.storeId);
      storeMap[o.storeId] = { name: s?.name ?? o.storeId, orders: 0, revenue: 0 };
    }
    storeMap[o.storeId].orders++;
    storeMap[o.storeId].revenue += o.total;
  });
  const maxRev = Math.max(1, ...Object.values(storeMap).map(s => s.revenue));
  const storePerf: StorePerf[] = Object.entries(storeMap)
    .map(([id, v]) => ({ storeId: id, ...v, revPct: Math.round((v.revenue / maxRev) * 100) }))
    .sort((a, b) => b.revenue - a.revenue);

  // Unsold active products
  const soldIds = new Set(orders.flatMap(o => o.items.map(i => i.productId)));
  const unsoldProducts = products.filter(p => p.active && !soldIds.has(p.id));

  // Review engagement: reviews vs delivered orders
  const delivered = orders.filter(o => o.status === 'delivered').length;
  const reviewEngagement = delivered ? Math.min(100, Math.round((reviewCount / delivered) * 100)) : 0;

  // Top promos by use
  const topPromos = [...promos].sort((a, b) => b.uses - a.uses).slice(0, 5);

  // Ongoing events: active banners + products with sale badge
  const activeEvents = banners.filter(b => b.active);
  const saleProducts = products.filter(p => p.active && p.badge);

  return {
    totalRevenue, totalOrders, avgOrderValue, promoAdoption, cancelRate,
    trendProducts, trendCategories, statusCounts, storePerf,
    unsoldProducts, reviewEngagement, topPromos, activeEvents, saleProducts,
  };
}

/* ─── Visual helpers ────────────────────────────────────────── */
const CAT_COLORS = ['#4361EE', '#1DAF61', '#F59E0B', '#EC4899', '#8B5CF6', '#0EA5E9', '#EF4444', '#06B6D4'];

function Bar({ pct, color = 'var(--accent)', height = 6 }: { pct: number; color?: string; height?: number }) {
  return (
    <div style={{ height, background: 'var(--border-light)', borderRadius: 99, overflow: 'hidden', flex: 1 }}>
      <div style={{ height: '100%', width: `${Math.max(2, pct)}%`, background: color, borderRadius: 99, transition: 'width 0.4s ease' }} />
    </div>
  );
}

function SCard({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div className="card-header">
        <span className="card-title">{title}</span>
        {action}
      </div>
      <div>{children}</div>
    </div>
  );
}

const STATUS_META: Record<string, { label: string; color: string }> = {
  pending:    { label: 'Yangi',          color: '#D97706' },
  processing: { label: 'Tayyorlanmoqda', color: '#4361EE' },
  shipped:    { label: 'Yo\'lda',        color: '#EA580C' },
  delivered:  { label: 'Yetkazildi',     color: '#16A34A' },
  cancelled:  { label: 'Bekor qilindi',  color: '#DC2626' },
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Xayrli tong';
  if (h < 17) return 'Xayrli kun';
  return 'Xayrli kech';
}

/* ─── Dashboard ─────────────────────────────────────────────── */
export default function SADashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    const orders   = getOrders();
    const products = getProducts();
    const promos   = getPromoCodes();
    const banners  = getBanners();
    const stores   = getStores();
    const reviews  = getReviews();
    setData(compute(orders, products, stores, promos, banners, reviews.length));
  }, []);

  if (!data) return null;

  const maxTrendQty = Math.max(1, ...data.trendProducts.map(p => p.qty));

  return (
    <div>
      {/* Greeting */}
      <div className="page-header">
        <div className="page-heading">
          <h1 className="page-title">{greeting()}, {user?.username}! 👋</h1>
          <p className="page-subtitle">Biocerine platformasining umumiy tahlili</p>
        </div>
        <div className="page-actions">
          <Link to="/super-admin/promo-codes" className="btn btn-outline">+ Promo kod</Link>
          <Link to="/super-admin/stores" className="btn btn-primary">Do'kon qo'shish</Link>
        </div>
      </div>

      {/* ── KPI row ───────────────────────────────────────────── */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {[
          { icon: '💰', label: 'Umumiy daromad',    value: `$${data.totalRevenue}`,               bg: '#EEF2FF', iconColor: '#4361EE' },
          { icon: '📋', label: 'Jami buyurtmalar',  value: String(data.totalOrders),               bg: '#FFF7ED', iconColor: '#EA580C' },
          { icon: '⊘',  label: 'O\'rtacha buyurtma', value: `$${data.avgOrderValue.toFixed(1)}`,   bg: '#F0FDF4', iconColor: '#16A34A' },
          { icon: '🎁', label: 'Promo qo\'llanishi', value: `${data.promoAdoption}%`,               bg: '#FFFBEB', iconColor: '#D97706' },
        ].map(k => (
          <div key={k.label} className="stat-card">
            <div className="stat-icon" style={{ background: k.bg, color: k.iconColor, fontSize: 19 }}>{k.icon}</div>
            <div className="stat-value">{k.value}</div>
            <div className="stat-label">{k.label}</div>
          </div>
        ))}
      </div>

      {/* ── Row 1: Trending products + Trending categories ────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

        {/* Trending products */}
        <SCard title="🔥 Trending mahsulotlar" action={<span style={{ fontSize: 12, color: 'var(--text-3)' }}>sotib olinish bo'yicha</span>}>
          {data.trendProducts.length === 0 ? (
            <div className="empty-state" style={{ padding: 28 }}>
              <div className="empty-icon">📦</div>
              <div className="empty-title">Ma'lumot yetarli emas</div>
            </div>
          ) : data.trendProducts.map((p, i) => (
            <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 20px', borderBottom: i < data.trendProducts.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: i < 3 ? '#F59E0B' : 'var(--text-4)', width: 16, textAlign: 'center', flexShrink: 0 }}>
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
              </span>
              <span style={{ fontSize: 22, flexShrink: 0 }}>{p.emoji}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 5 }}>
                  <Bar pct={Math.round((p.qty / maxTrendQty) * 100)} color="#4361EE" height={5} />
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{p.qty} ta</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-3)' }}>${p.revenue}</div>
              </div>
            </div>
          ))}
        </SCard>

        {/* Trending categories */}
        <SCard title="📂 Trend kategoriyalar" action={<span style={{ fontSize: 12, color: 'var(--text-3)' }}>savdo ulushi</span>}>
          {data.trendCategories.length === 0 ? (
            <div className="empty-state" style={{ padding: 28 }}>
              <div className="empty-icon">🏷️</div>
              <div className="empty-title">Ma'lumot yetarli emas</div>
            </div>
          ) : data.trendCategories.map((c, i) => (
            <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 20px', borderBottom: i < data.trendCategories.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: CAT_COLORS[i % CAT_COLORS.length], flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text)' }}>{c.label}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: CAT_COLORS[i % CAT_COLORS.length] }}>{c.pct}%</span>
                </div>
                <Bar pct={c.pct} color={CAT_COLORS[i % CAT_COLORS.length]} height={5} />
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{c.qty} ta</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-3)' }}>${c.revenue}</div>
              </div>
            </div>
          ))}
        </SCard>
      </div>

      {/* ── Row 2: Ongoing events + Most used promos ──────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

        {/* Ongoing events & discounts */}
        <SCard title="🎯 Joriy aksiyalar va chegirmalar" action={<Link to="/super-admin/banners" style={{ fontSize: 12.5, color: 'var(--accent)', fontWeight: 500 }}>Boshqarish</Link>}>
          {data.activeEvents.length === 0 && data.saleProducts.length === 0 ? (
            <div className="empty-state" style={{ padding: 28 }}>
              <div className="empty-icon">🎯</div>
              <div className="empty-title">Faol aksiyalar yo'q</div>
            </div>
          ) : (
            <>
              {data.activeEvents.map(b => (
                <div key={b.id} style={{ margin: '12px 20px 0', borderRadius: 'var(--r-md)', overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <div style={{ height: 52, background: `linear-gradient(135deg, ${b.gradColors[0]}, ${b.gradColors[1]})`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', position: 'relative', overflow: 'hidden' }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{b.title}</span>
                    <span style={{ fontSize: 28, opacity: 0.7 }}>{b.glyph}</span>
                  </div>
                  <div style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--border-light)' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Faol banner</span>
                    <span className="badge badge-success">Faol</span>
                  </div>
                </div>
              ))}
              {data.saleProducts.length > 0 && (
                <div style={{ padding: '12px 20px 4px' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
                    Chegirmali mahsulotlar — {data.saleProducts.length} ta
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {data.saleProducts.map(p => (
                      <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--border-light)', borderRadius: 'var(--r-md)', padding: '5px 10px', border: '1px solid var(--border)' }}>
                        <span style={{ fontSize: 16 }}>{p.emoji}</span>
                        <span style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--text)' }}>{p.name}</span>
                        {p.badge && (
                          <span style={{ fontSize: 10.5, fontWeight: 700, background: p.badgeColor ?? 'var(--danger)', color: '#fff', borderRadius: 4, padding: '1px 5px' }}>
                            {p.badge}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ height: 12 }} />
            </>
          )}
        </SCard>

        {/* Most used promo codes */}
        <SCard title="🎁 Ko'p ishlatiladigan promo kodlar" action={<Link to="/super-admin/promo-codes" style={{ fontSize: 12.5, color: 'var(--accent)', fontWeight: 500 }}>Barchasini ko'rish</Link>}>
          {data.topPromos.length === 0 ? (
            <div className="empty-state" style={{ padding: 28 }}>
              <div className="empty-icon">🎁</div>
              <div className="empty-title">Promo kodlar yo'q</div>
            </div>
          ) : data.topPromos.map((pc, i) => {
            const usePct = pc.maxUses ? Math.round((pc.uses / pc.maxUses) * 100) : Math.min(100, pc.uses);
            const isExpired = pc.expiresAt ? new Date(pc.expiresAt) < new Date() : false;
            return (
              <div key={pc.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 20px', borderBottom: i < data.topPromos.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                <span className="code-chip" style={{ fontSize: 12, minWidth: 90 }}>{pc.code}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
                      {pc.uses} {pc.maxUses ? `/ ${pc.maxUses}` : 'foydalanish'}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>
                      {pc.type === 'percent' ? `${pc.discount}%` : `$${pc.discount}`}
                    </span>
                  </div>
                  <Bar
                    pct={usePct}
                    color={isExpired ? 'var(--danger)' : !pc.active ? 'var(--text-4)' : pc.maxUses && usePct > 80 ? '#F59E0B' : '#4361EE'}
                    height={5}
                  />
                </div>
                <span className={`badge ${isExpired ? 'badge-danger' : pc.active ? 'badge-success' : 'badge-gray'}`} style={{ fontSize: 11, flexShrink: 0 }}>
                  {isExpired ? 'Muddati o\'tgan' : pc.active ? 'Faol' : 'Nofaol'}
                </span>
              </div>
            );
          })}
        </SCard>
      </div>

      {/* ── Row 3: Order funnel + Store performance ───────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

        {/* Order status breakdown */}
        <SCard title="📊 Buyurtma holati tahlili" action={<span style={{ fontSize: 12, color: 'var(--text-3)' }}>{data.totalOrders} ta jami</span>}>
          <div style={{ padding: '4px 20px 16px' }}>
            {Object.entries(STATUS_META).map(([key, meta]) => {
              const count = data.statusCounts[key] ?? 0;
              const pct   = data.totalOrders ? Math.round((count / data.totalOrders) * 100) : 0;
              return (
                <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: meta.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: 'var(--text-2)', width: 140, flexShrink: 0 }}>{meta.label}</span>
                  <Bar pct={pct} color={meta.color} height={6} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', width: 24, textAlign: 'right', flexShrink: 0 }}>{count}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-3)', width: 32, flexShrink: 0 }}>{pct}%</span>
                </div>
              );
            })}
            {data.cancelRate > 20 && (
              <div style={{ marginTop: 14, background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 'var(--r-md)', padding: '8px 12px', fontSize: 12.5, color: '#DC2626' }}>
                ⚠️ Bekor qilish darajasi yuqori ({data.cancelRate}%) — sababi tekshirilsin
              </div>
            )}
          </div>
        </SCard>

        {/* Store performance */}
        <SCard title="🏪 Do'kon samaradorligi" action={<Link to="/super-admin/stores" style={{ fontSize: 12.5, color: 'var(--accent)', fontWeight: 500 }}>Do'konlar</Link>}>
          {data.storePerf.length === 0 ? (
            <div className="empty-state" style={{ padding: 28 }}>
              <div className="empty-icon">🏪</div>
              <div className="empty-title">Ma'lumot yo'q</div>
            </div>
          ) : data.storePerf.map((s, i) => (
            <div key={s.storeId} style={{ padding: '12px 20px', borderBottom: i < data.storePerf.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 'var(--r-sm)', background: 'var(--accent-light)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
                    {s.name[0]}
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text)' }}>{s.name}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text)' }}>${s.revenue}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-3)' }}>{s.orders} ta buyurtma</div>
                </div>
              </div>
              <Bar pct={s.revPct} color={CAT_COLORS[i % CAT_COLORS.length]} height={5} />
            </div>
          ))}
        </SCard>
      </div>

      {/* ── Row 4: Additional insights (my suggestions) ───────── */}
      <div style={{ marginBottom: 4 }}>
        <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 14 }}>
          💡 Qo'shimcha tahlil
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>

          {/* Unsold products */}
          <div className="card">
            <div className="card-header">
              <span className="card-title" style={{ fontSize: 13.5 }}>📦 Sotilmagan mahsulotlar</span>
            </div>
            <div className="card-body" style={{ paddingTop: 14, paddingBottom: 14 }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: data.unsoldProducts.length > 0 ? 'var(--warning)' : 'var(--success)', marginBottom: 4 }}>
                {data.unsoldProducts.length}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 10 }}>
                Birorta ham buyurtma olmaganlar
              </div>
              {data.unsoldProducts.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {data.unsoldProducts.slice(0, 4).map(p => (
                    <span key={p.id} title={p.name} style={{ fontSize: 18 }}>{p.emoji}</span>
                  ))}
                  {data.unsoldProducts.length > 4 && (
                    <span style={{ fontSize: 12, color: 'var(--text-3)', alignSelf: 'center' }}>+{data.unsoldProducts.length - 4} ta</span>
                  )}
                </div>
              )}
              {data.unsoldProducts.length === 0 && (
                <span className="badge badge-success">✓ Barcha mahsulotlar sotilgan</span>
              )}
            </div>
          </div>

          {/* Review engagement */}
          <div className="card">
            <div className="card-header">
              <span className="card-title" style={{ fontSize: 13.5 }}>⭐ Sharh faolligi</span>
            </div>
            <div className="card-body" style={{ paddingTop: 14, paddingBottom: 14 }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: data.reviewEngagement > 50 ? 'var(--success)' : data.reviewEngagement > 20 ? 'var(--warning)' : 'var(--danger)', marginBottom: 4 }}>
                {data.reviewEngagement}%
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 10 }}>
                Yetkazilgan buyurtmalardan sharh
              </div>
              <Bar
                pct={data.reviewEngagement}
                color={data.reviewEngagement > 50 ? '#16A34A' : data.reviewEngagement > 20 ? '#F59E0B' : '#DC2626'}
                height={6}
              />
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 6 }}>
                {data.reviewEngagement < 30 ? 'Mijozlarni sharh qoldirishga undash kerak' : 'Sharh darajasi yaxshi'}
              </div>
            </div>
          </div>

          {/* Promo effectiveness */}
          <div className="card">
            <div className="card-header">
              <span className="card-title" style={{ fontSize: 13.5 }}>🎯 Promo samaradorligi</span>
            </div>
            <div className="card-body" style={{ paddingTop: 14, paddingBottom: 14 }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--accent)', marginBottom: 4 }}>
                {data.promoAdoption}%
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 10 }}>
                Buyurtmalarda promo kod qo'llanishi
              </div>
              <Bar pct={data.promoAdoption} color="var(--accent)" height={6} />
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 6 }}>
                {data.promoAdoption < 20
                  ? 'Yangi promo kodlar e\'lon qiling'
                  : data.promoAdoption > 50
                  ? 'Promo kodlar juda mashhur'
                  : 'O\'rtacha darajada foydalanilmoqda'}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
