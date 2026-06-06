import { useState, useEffect } from 'react';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../lib/storage';
import type { Category } from '../../types';

const EMOJIS = ['🌿', '💧', '🫧', '💎', '☀️', '🌸', '✨', '🌙', '🧼', '💆', '🌺', '🎋', '🫐', '🍃', '🌾'];

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [form, setForm] = useState({ label: '', emoji: '🌿' });
  const [formError, setFormError] = useState('');

  function refresh() { setCategories(getCategories()); }
  useEffect(() => { refresh(); }, []);

  function openCreate() {
    setForm({ label: '', emoji: '🌿' });
    setFormError('');
    setEditTarget(null);
    setShowCreate(true);
  }

  function openEdit(c: Category) {
    setForm({ label: c.label, emoji: c.emoji });
    setFormError('');
    setEditTarget(c);
    setShowCreate(true);
  }

  function handleSave() {
    if (!form.label.trim()) { setFormError('Kategoriya nomi kiritilmagan'); return; }
    if (!editTarget && categories.some(c => c.label.toLowerCase() === form.label.trim().toLowerCase())) {
      setFormError('Bu kategoriya allaqachon mavjud'); return;
    }
    if (editTarget) {
      updateCategory(editTarget.id, { label: form.label.trim(), emoji: form.emoji });
    } else {
      const maxOrder = Math.max(0, ...categories.map(c => c.order));
      createCategory({ label: form.label.trim(), emoji: form.emoji, order: maxOrder + 1 });
    }
    refresh();
    setShowCreate(false);
  }

  function moveUp(c: Category) {
    const idx = categories.findIndex(x => x.id === c.id);
    if (idx <= 1) return; // can't move above "Hammasi"
    const prev = categories[idx - 1];
    updateCategory(c.id, { order: prev.order });
    updateCategory(prev.id, { order: c.order });
    refresh();
  }

  function moveDown(c: Category) {
    const idx = categories.findIndex(x => x.id === c.id);
    if (idx >= categories.length - 1) return;
    const next = categories[idx + 1];
    updateCategory(c.id, { order: next.order });
    updateCategory(next.id, { order: c.order });
    refresh();
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteCategory(deleteTarget.id);
    refresh();
    setDeleteTarget(null);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Kategoriyalar</h1>
          <p className="page-subtitle">Mahsulot filterlari va kategoriyalari</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Yangi kategoriya</button>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Barcha kategoriyalar</span>
          <span style={{ fontSize: 12.5, color: 'var(--text-3)' }}>{categories.length} ta</span>
        </div>
        <div>
          {categories.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏷️</div>
              <div className="empty-title">Kategoriyalar yo'q</div>
            </div>
          ) : categories.map((c, i) => (
            <div key={c.id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 20px', borderBottom: i < categories.length - 1 ? '1px solid var(--border-light)' : 'none',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--r-md)', background: 'var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                  {c.emoji}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>{c.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)' }}>Tartib: {c.order}</div>
                </div>
                {c.fixed && <span className="badge badge-gray">Asosiy</span>}
              </div>

              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {!c.fixed && (
                  <>
                    <button className="btn btn-ghost btn-sm" onClick={() => moveUp(c)} title="Yuqoriga" disabled={i <= 1}>↑</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => moveDown(c)} title="Pastga" disabled={i >= categories.length - 1}>↓</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>✏️ Tahrirlash</button>
                    <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(c)}>🗑️</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create/Edit modal */}
      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title={editTarget ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya'}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Bekor qilish</button>
            <button className="btn btn-primary" onClick={handleSave}>
              {editTarget ? 'Saqlash' : 'Qo\'shish'}
            </button>
          </>
        }
      >
        {formError && <div className="login-error" style={{ marginBottom: 16 }}>⚠️ {formError}</div>}

        <div className="form-group">
          <label className="form-label">Kategoriya nomi</label>
          <input className="form-input" placeholder="Zardoblar, Namlovchi..." value={form.label}
            onChange={e => { setForm(f => ({ ...f, label: e.target.value })); setFormError(''); }} autoFocus />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Emoji</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {EMOJIS.map(e => (
              <button key={e} type="button"
                onClick={() => setForm(f => ({ ...f, emoji: e }))}
                style={{
                  width: 40, height: 40, borderRadius: 'var(--r-sm)', fontSize: 20,
                  background: form.emoji === e ? 'var(--primary-light)' : 'var(--border-light)',
                  border: form.emoji === e ? '2px solid var(--primary)' : '1.5px solid var(--border)',
                  cursor: 'pointer',
                }}>
                {e}
              </button>
            ))}
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`"${deleteTarget?.label}" o'chirilsinmi?`}
        message="Bu kategoriya mahsulot filtridan o'chib ketadi."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        icon="🏷️"
      />
    </div>
  );
}
