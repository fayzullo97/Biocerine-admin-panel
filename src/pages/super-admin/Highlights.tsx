import { useState, useEffect } from 'react';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import {
  getHighlights, createHighlight, updateHighlight, deleteHighlight,
  addStory, removeStory,
} from '../../lib/storage';
import type { Highlight, StorySlide } from '../../types';

const RING_COLORS: [string, string][] = [
  ['#EAF3FF', '#D7E7FF'], ['#FFF1E6', '#FFE3CF'], ['#EAFBF4', '#D2F4E6'],
  ['#FFEDF4', '#FFD7E8'], ['#FFEBEC', '#FFD5D8'], ['#F5F0FF', '#E8DAFF'],
];

export default function Highlights() {
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Highlight | null>(null);
  const [storiesTarget, setStoriesTarget] = useState<Highlight | null>(null);
  const [showAddStory, setShowAddStory] = useState(false);
  const [removeStoryTarget, setRemoveStoryTarget] = useState<{ h: Highlight; s: StorySlide } | null>(null);

  const [form, setForm] = useState({ label: '', emoji: '✨', ring: true, colorIdx: 0 });
  const [storyForm, setStoryForm] = useState({ headline: '', sub: '' });

  function refresh() { setHighlights(getHighlights()); }
  useEffect(() => { refresh(); }, []);

  function handleCreate() {
    if (!form.label.trim()) return;
    createHighlight({
      label: form.label.trim(),
      emoji: form.emoji || '✨',
      ring: form.ring,
      tintColors: RING_COLORS[form.colorIdx],
    });
    refresh();
    setShowCreate(false);
  }

  function handleToggleRing(h: Highlight) {
    updateHighlight(h.id, { ring: !h.ring });
    refresh();
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteHighlight(deleteTarget.id);
    refresh();
    setDeleteTarget(null);
  }

  function handleAddStory() {
    if (!storiesTarget || !storyForm.headline.trim()) return;
    addStory(storiesTarget.id, {
      headline: storyForm.headline.trim(),
      sub: storyForm.sub.trim(),
      tintColors: storiesTarget.tintColors,
    });
    refresh();
    const updated = getHighlights().find(h => h.id === storiesTarget.id);
    if (updated) setStoriesTarget(updated);
    setStoryForm({ headline: '', sub: '' });
    setShowAddStory(false);
  }

  function handleRemoveStory() {
    if (!removeStoryTarget) return;
    removeStory(removeStoryTarget.h.id, removeStoryTarget.s.id);
    refresh();
    const updated = getHighlights().find(h => h.id === removeStoryTarget.h.id);
    if (updated) setStoriesTarget(updated);
    setRemoveStoryTarget(null);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Highlightlar</h1>
          <p className="page-subtitle">{highlights.length} ta highlight boshqarilmoqda</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setForm({ label: '', emoji: '✨', ring: true, colorIdx: 0 }); setShowCreate(true); }}>
          + Yangi highlight
        </button>
      </div>

      {highlights.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">✨</div>
          <div className="empty-title">Highlightlar yo'q</div>
          <p className="empty-sub">Yangi highlight qo'shing</p>
        </div>
      ) : (
        <div className="highlight-grid">
          {highlights.map(h => (
            <div key={h.id} className="highlight-card" style={{ background: `linear-gradient(145deg, ${h.tintColors[0]}, ${h.tintColors[1]})` }}>
              <div className="highlight-emoji">{h.emoji}</div>
              <div className="highlight-label">{h.label}</div>
              <div className="highlight-count">{h.stories.length} ta story</div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10 }}>
                <span className={`badge ${h.ring ? 'badge-primary' : 'badge-gray'}`}>{h.ring ? '🔵 Ring' : 'Ring yo\'q'}</span>
              </div>

              <div className="highlight-actions" style={{ flexWrap: 'wrap' }}>
                <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.7)', color: 'var(--text)', fontSize: 12 }}
                  onClick={() => { const updated = highlights.find(x => x.id === h.id); if (updated) setStoriesTarget({ ...updated }); }}>
                  📖 Storylar
                </button>
                <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.7)', color: 'var(--text)', fontSize: 12 }}
                  onClick={() => handleToggleRing(h)}>
                  {h.ring ? '⭕ Ring off' : '🔵 Ring on'}
                </button>
                <button className="btn btn-sm" style={{ background: 'rgba(255,80,80,0.15)', color: 'var(--danger)', fontSize: 12 }}
                  onClick={() => setDeleteTarget(h)}>
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create highlight modal */}
      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Yangi highlight"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Bekor qilish</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={!form.label.trim()}>Qo'shish</button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Nom</label>
          <input className="form-input" placeholder="Yangi, Chegirma, Parvarish..." value={form.label}
            onChange={e => setForm(f => ({ ...f, label: e.target.value }))} autoFocus />
        </div>

        <div className="form-group">
          <label className="form-label">Emoji</label>
          <input className="form-input" placeholder="✨" value={form.emoji}
            onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))} style={{ fontSize: 20 }} />
        </div>

        <div className="form-group">
          <label className="form-label">Rang</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {RING_COLORS.map((c, i) => (
              <button key={i} type="button"
                onClick={() => setForm(f => ({ ...f, colorIdx: i }))}
                style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: `linear-gradient(135deg, ${c[0]}, ${c[1]})`,
                  border: form.colorIdx === i ? '3px solid var(--primary)' : '2px solid var(--border)',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <label className="toggle">
              <input type="checkbox" checked={form.ring} onChange={e => setForm(f => ({ ...f, ring: e.target.checked }))} />
              <span className="toggle-track" />
            </label>
            <span className="form-label" style={{ margin: 0 }}>Ring ko'rsatilsin</span>
          </label>
        </div>
      </Modal>

      {/* Stories manager modal */}
      <Modal
        open={!!storiesTarget}
        onClose={() => setStoriesTarget(null)}
        title={`${storiesTarget?.emoji} ${storiesTarget?.label} — Storylar`}
        size="lg"
        footer={
          <button className="btn btn-primary" onClick={() => setShowAddStory(true)}>+ Story qo'shish</button>
        }
      >
        {storiesTarget && (
          storiesTarget.stories.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 20px' }}>
              <div className="empty-icon">📖</div>
              <div className="empty-title">Storylar yo'q</div>
              <p className="empty-sub">«Story qo'shish» tugmasini bosing</p>
            </div>
          ) : (
            <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--r-md)', overflow: 'hidden' }}>
              {storiesTarget.stories.map(s => (
                <div key={s.id} className="story-item">
                  <div className="story-thumb" style={{ background: `linear-gradient(135deg, ${s.tintColors[0]}, ${s.tintColors[1]})` }}>
                    📸
                  </div>
                  <div className="story-info">
                    <div className="story-headline">{s.headline}</div>
                    {s.sub && <div className="story-sub">{s.sub}</div>}
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => setRemoveStoryTarget({ h: storiesTarget, s })}>
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </Modal>

      {/* Add story modal */}
      <Modal
        open={showAddStory}
        onClose={() => setShowAddStory(false)}
        title="Yangi story qo'shish"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowAddStory(false)}>Bekor qilish</button>
            <button className="btn btn-primary" onClick={handleAddStory} disabled={!storyForm.headline.trim()}>Qo'shish</button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Sarlavha</label>
          <input className="form-input" placeholder="Endi sotuvda" value={storyForm.headline}
            onChange={e => setStoryForm(f => ({ ...f, headline: e.target.value }))} autoFocus />
        </div>
        <div className="form-group">
          <label className="form-label">Qo'shimcha matn (ixtiyoriy)</label>
          <input className="form-input" placeholder="Mineral SPF 50" value={storyForm.sub}
            onChange={e => setStoryForm(f => ({ ...f, sub: e.target.value }))} />
        </div>
      </Modal>

      {/* Delete highlight */}
      <ConfirmDialog
        open={!!deleteTarget}
        title={`"${deleteTarget?.label}" o'chirilsinmi?`}
        message="Bu highlight va undagi barcha storylar o'chib ketadi."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Remove story */}
      <ConfirmDialog
        open={!!removeStoryTarget}
        title="Story o'chirilsinmi?"
        message={`"${removeStoryTarget?.s.headline}" story o'chib ketadi.`}
        onConfirm={handleRemoveStory}
        onCancel={() => setRemoveStoryTarget(null)}
      />
    </div>
  );
}
