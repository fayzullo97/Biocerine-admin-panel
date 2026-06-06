import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { getProducts, createProduct, updateProduct, getCategories } from '../../lib/storage';
import type { Product, Category } from '../../types';

const EMOJIS = ['🧴', '💧', '☀️', '🌙', '✨', '🫧', '🧼', '🌸', '💆', '🍃', '💎', '🌿'];

const TINT_PAIRS: [string, string][] = [
  ['#FFF1E6', '#FFE3CF'], ['#EAF3FF', '#D7E7FF'], ['#EAFBF4', '#D2F4E6'],
  ['#FFEDF4', '#FFD7E8'], ['#EFEAFB', '#DFD6F6'], ['#F0EFEA', '#E2E0D6'],
  ['#F1F4F8', '#E1E7F0'], ['#EAF7FF', '#D3EEFF'],
];

type FormState = {
  brand: string; name: string; description: string; price: string;
  originalPrice: string; category: string; emoji: string;
  tintIdx: number; active: boolean;
};

const EMPTY_FORM: FormState = {
  brand: 'Biocerine', name: '', description: '', price: '',
  originalPrice: '', category: '', emoji: '🧴', tintIdx: 0, active: true,
};

export default function Products() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [catFilter, setCatFilter] = useState('Hammasi');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'active' | 'inactive'>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<Product | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  function refresh() {
    if (!user?.storeId) return;
    setProducts(getProducts(user.storeId));
    setCategories(getCategories());
  }

  useEffect(() => { refresh(); }, [user?.storeId]);

  function openCreate() {
    setForm({ ...EMPTY_FORM, category: categories[1]?.label ?? '' });
    setFormError('');
    setEditTarget(null);
    setShowCreate(true);
  }

  function openEdit(p: Product) {
    setForm({
      brand: p.brand, name: p.name, description: p.description,
      price: String(p.price), originalPrice: p.originalPrice ? String(p.originalPrice) : '',
      category: p.category, emoji: p.emoji, tintIdx: TINT_PAIRS.findIndex(t => JSON.stringify(t) === JSON.stringify(p.tintColors)) ?? 0,
      active: p.active,
    });
    setFormError('');
    setEditTarget(p);
    setShowCreate(true);
  }

  function handleSave() {
    if (!form.name.trim()) { setFormError('Mahsulot nomi kiritilmagan'); return; }
    if (!form.price || Number(form.price) <= 0) { setFormError('Narx kiritilmagan'); return; }
    if (!form.category) { setFormError('Kategoriya tanlanmagan'); return; }

    const patch: Omit<Product, 'id' | 'storeId' | 'createdAt' | 'rating' | 'reviewCount'> = {
      brand: form.brand.trim(), name: form.name.trim(), description: form.description.trim(),
      price: Number(form.price), originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
      category: form.category, emoji: form.emoji, tintColors: TINT_PAIRS[form.tintIdx],
      active: form.active,
    };

    if (editTarget) {
      updateProduct(editTarget.id, patch);
    } else {
      createProduct({ ...patch, storeId: user!.storeId!, rating: 0, reviewCount: 0 });
    }
    refresh();
    setShowCreate(false);
  }

  function handleToggleActive() {
    if (!toggleTarget) return;
    updateProduct(toggleTarget.id, { active: !toggleTarget.active });
    refresh();
    setToggleTarget(null);
  }

  const allCats = ['Hammasi', ...categories.filter(c => !c.fixed).map(c => c.label)];

  const filtered = products.filter(p => {
    const matchTab = tab === 'all' || (tab === 'active' ? p.active : !p.active);
    const matchCat = catFilter === 'Hammasi' || p.category === catFilter;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.brand.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchCat && matchSearch;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mahsulotlar</h1>
          <p className="page-subtitle">{products.filter(p => p.active).length} ta faol · {products.length} ta jami</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Mahsulot qo'shish</button>
      </div>

      <div className="search-bar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Mahsulot nomi yoki brand..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="tabs">
        {([['all', 'Barchasi'], ['active', 'Faol'], ['inactive', 'Nofaol']] as const).map(([k, l]) => (
          <button key={k} className={`tab${tab === k ? ' active' : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {allCats.map(cat => (
          <button key={cat} type="button"
            onClick={() => setCatFilter(cat)}
            style={{
              padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer', border: '1.5px solid',
              background: catFilter === cat ? 'var(--primary)' : 'var(--card)',
              borderColor: catFilter === cat ? 'var(--primary)' : 'var(--border)',
              color: catFilter === cat ? '#fff' : 'var(--text-3)',
              transition: 'all 0.13s',
            }}>
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <div className="empty-title">{search ? 'Hech narsa topilmadi' : 'Mahsulotlar yo\'q'}</div>
          {!search && <p className="empty-sub">«Mahsulot qo'shish» tugmasini bosing</p>}
        </div>
      ) : (
        <div className="product-grid">
          {filtered.map(p => (
            <div key={p.id} className={`product-item${p.active ? '' : ' inactive'}`}>
              <div className="product-thumb" style={{ background: `linear-gradient(135deg, ${p.tintColors[0]}, ${p.tintColors[1]})` }}>
                {p.emoji}
              </div>
              <div className="product-body">
                <div className="product-brand">{p.brand}</div>
                <div className="product-name">{p.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <span className="badge badge-gray" style={{ fontSize: 11 }}>{p.category}</span>
                  <span className={`badge ${p.active ? 'badge-success' : 'badge-gray'}`} style={{ fontSize: 11 }}>
                    {p.active ? 'Faol' : 'Nofaol'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="product-price">${p.price}</span>
                  {p.originalPrice && <span style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'line-through' }}>${p.originalPrice}</span>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 3 }}>
                  ⭐ {p.rating} · {p.reviewCount} ta sharh
                </div>
                <div className="product-actions">
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => openEdit(p)}>✏️ Tahrirlash</button>
                  <button className={`btn btn-sm ${p.active ? 'btn-danger' : 'btn-success'}`} onClick={() => setToggleTarget(p)}>
                    {p.active ? '⏸' : '▶️'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit modal */}
      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title={editTarget ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}
        size="lg"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Bekor qilish</button>
            <button className="btn btn-primary" onClick={handleSave}>{editTarget ? 'Saqlash' : 'Qo\'shish'}</button>
          </>
        }
      >
        {formError && <div className="login-error" style={{ marginBottom: 16 }}>⚠️ {formError}</div>}

        <div className="form-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Brand</label>
            <input className="form-input" value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Kategoriya</label>
            <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option value="">Tanlang...</option>
              {categories.filter(c => !c.fixed).map(c => <option key={c.id} value={c.label}>{c.emoji} {c.label}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group" style={{ marginTop: 14 }}>
          <label className="form-label">Mahsulot nomi</label>
          <input className="form-input" placeholder="C Vitamin Zardobi" value={form.name} onChange={e => { setForm(f => ({ ...f, name: e.target.value })); setFormError(''); }} autoFocus={!editTarget} />
        </div>

        <div className="form-group">
          <label className="form-label">Tavsif</label>
          <textarea className="form-textarea" placeholder="Mahsulot haqida qisqacha ma'lumot..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
        </div>

        <div className="form-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Narx ($)</label>
            <input className="form-input" type="number" min={0} step="0.01" placeholder="24" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Asl narx (chegirmadan oldin, ixtiyoriy)</label>
            <input className="form-input" type="number" min={0} step="0.01" placeholder="30" value={form.originalPrice} onChange={e => setForm(f => ({ ...f, originalPrice: e.target.value }))} />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: 14 }}>
          <label className="form-label">Emoji</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {EMOJIS.map(e => (
              <button key={e} type="button" onClick={() => setForm(f => ({ ...f, emoji: e }))}
                style={{ width: 40, height: 40, borderRadius: 'var(--r-sm)', fontSize: 20, background: form.emoji === e ? 'var(--primary-light)' : 'var(--border-light)', border: form.emoji === e ? '2px solid var(--primary)' : '1.5px solid var(--border)', cursor: 'pointer' }}>
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Fon rangi</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {TINT_PAIRS.map((t, i) => (
              <button key={i} type="button" onClick={() => setForm(f => ({ ...f, tintIdx: i }))}
                style={{ width: 48, height: 32, borderRadius: 'var(--r-sm)', background: `linear-gradient(135deg, ${t[0]}, ${t[1]})`, border: form.tintIdx === i ? '3px solid var(--primary)' : '2px solid var(--border)', cursor: 'pointer' }}
              />
            ))}
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <label className="toggle">
              <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} />
              <span className="toggle-track" />
            </label>
            <span className="form-label" style={{ margin: 0 }}>Faol (ilovada ko'rinadigan)</span>
          </label>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!toggleTarget}
        title={toggleTarget?.active ? `"${toggleTarget?.name}" nofaol qilinsinmi?` : `"${toggleTarget?.name}" faol qilinsinmi?`}
        message={toggleTarget?.active ? 'Mahsulot ilovada ko\'rinmay qoladi.' : 'Mahsulot ilovada yana ko\'rinadigan bo\'ladi.'}
        onConfirm={handleToggleActive}
        onCancel={() => setToggleTarget(null)}
        danger={toggleTarget?.active ?? false}
        icon={toggleTarget?.active ? '⏸' : '▶️'}
      />
    </div>
  );
}
