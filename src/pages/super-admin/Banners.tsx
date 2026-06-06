import { useState, useEffect } from 'react';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { getBanners, createBanner, updateBanner, deleteBanner } from '../../lib/storage';
import type { Banner } from '../../types';

const PRESET_GRADS: [string, string][] = [
  ['#335CFF', '#8FA5FF'], ['#1DAF61', '#7CE0AC'], ['#FB3748', '#FF8FA3'],
  ['#F59E0B', '#FCD34D'], ['#8B5CF6', '#C4B5FD'], ['#0EA5E9', '#7DD3FC'],
];

const GLYPHS = ['✦', '☀️', '🌙', '⭐', '💫', '✨', '🌸', '🎁', '🔥', '💎'];

function BannerPreview({ banner }: { banner: Partial<Banner> }) {
  return (
    <div className="banner-preview" style={{ background: `linear-gradient(135deg, ${banner.gradColors?.[0] ?? '#335CFF'}, ${banner.gradColors?.[1] ?? '#8FA5FF'})` }}>
      <span className="banner-preview-text">{banner.title || 'Banner nomi'}</span>
      <span className="banner-preview-glyph">{banner.glyph || '✦'}</span>
    </div>
  );
}

export default function Banners() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<Banner | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Banner | null>(null);

  const emptyForm = { title: '', gradColors: PRESET_GRADS[0] as [string, string], glyph: '✦', active: true };
  const [form, setForm] = useState<{ title: string; gradColors: [string, string]; glyph: string; active: boolean }>(emptyForm);

  function refresh() { setBanners(getBanners()); }
  useEffect(() => { refresh(); }, []);

  function openCreate() {
    setForm(emptyForm);
    setEditTarget(null);
    setShowCreate(true);
  }

  function openEdit(b: Banner) {
    setForm({ title: b.title, gradColors: b.gradColors, glyph: b.glyph, active: b.active });
    setEditTarget(b);
    setShowCreate(true);
  }

  function handleSave() {
    if (!form.title.trim()) return;
    if (editTarget) {
      updateBanner(editTarget.id, { title: form.title.trim(), gradColors: form.gradColors, glyph: form.glyph, active: form.active });
    } else {
      createBanner({ title: form.title.trim(), gradColors: form.gradColors, glyph: form.glyph, active: form.active });
    }
    refresh();
    setShowCreate(false);
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteBanner(deleteTarget.id);
    refresh();
    setDeleteTarget(null);
  }

  function handleToggle(b: Banner) {
    updateBanner(b.id, { active: !b.active });
    refresh();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bannerlar</h1>
          <p className="page-subtitle">Bosh ekranda ko'rinadigan bannerlar</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Yangi banner</button>
      </div>

      {banners.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎨</div>
          <div className="empty-title">Bannerlar yo'q</div>
          <p className="empty-sub">Yangi banner qo'shing</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
          {banners.map(b => (
            <div key={b.id} className="banner-card" style={{ opacity: b.active ? 1 : 0.6 }}>
              <BannerPreview banner={b} />
              <div className="banner-meta">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text)' }}>{b.title}</span>
                  <span className={`badge ${b.active ? 'badge-success' : 'badge-gray'}`}>{b.active ? 'Faol' : 'Nofaol'}</span>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <label className="toggle">
                    <input type="checkbox" checked={b.active} onChange={() => handleToggle(b)} />
                    <span className="toggle-track" />
                  </label>
                  <button className="btn btn-secondary btn-sm" onClick={() => openEdit(b)}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(b)}>🗑️</button>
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
        title={editTarget ? 'Bannerni tahrirlash' : 'Yangi banner'}
        size="lg"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Bekor qilish</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={!form.title.trim()}>
              {editTarget ? 'Saqlash' : 'Qo\'shish'}
            </button>
          </>
        }
      >
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Ko'rinishi</div>
          <BannerPreview banner={form} />
        </div>

        <div className="form-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Sarlavha</label>
            <input className="form-input" placeholder="Yozgi sotuv" value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Glyph / Emoji</label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
              {GLYPHS.map(g => (
                <button key={g} type="button"
                  onClick={() => setForm(f => ({ ...f, glyph: g }))}
                  style={{
                    width: 36, height: 36, borderRadius: 'var(--r-sm)', fontSize: 18,
                    background: form.glyph === g ? 'var(--primary-light)' : 'var(--border-light)',
                    border: form.glyph === g ? '2px solid var(--primary)' : '1.5px solid var(--border)',
                    cursor: 'pointer',
                  }}>
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="form-group" style={{ marginTop: 16 }}>
          <label className="form-label">Rang sxemasi</label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {PRESET_GRADS.map((c, i) => (
              <button key={i} type="button"
                onClick={() => setForm(f => ({ ...f, gradColors: c }))}
                style={{
                  width: 48, height: 28, borderRadius: 'var(--r-sm)',
                  background: `linear-gradient(90deg, ${c[0]}, ${c[1]})`,
                  border: JSON.stringify(form.gradColors) === JSON.stringify(c) ? '3px solid var(--text)' : '2px solid transparent',
                  cursor: 'pointer',
                }}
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
            <span className="form-label" style={{ margin: 0 }}>Faol (bosh ekranda ko'rsatilsin)</span>
          </label>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`"${deleteTarget?.title}" o'chirilsinmi?`}
        message="Banner ilovadan o'chib ketadi."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        icon="🎨"
      />
    </div>
  );
}
