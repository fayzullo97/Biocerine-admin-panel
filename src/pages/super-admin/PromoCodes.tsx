import { useState, useEffect } from 'react';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { getPromoCodes, createPromoCode, updatePromoCode, deletePromoCode } from '../../lib/storage';
import type { PromoCode } from '../../types';

function genCode(): string {
  const words = ['SUMMER', 'BEAUTY', 'GLOW', 'SKIN', 'CARE', 'LOVE', 'FRESH', 'BCR'];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(10 + Math.random() * 90);
  return word + num;
}

export default function PromoCodes() {
  const [codes, setCodes] = useState<PromoCode[]>([]);
  const [tab, setTab] = useState<'all' | 'active' | 'inactive'>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PromoCode | null>(null);

  const emptyForm = { code: genCode(), discount: 10, type: 'percent' as 'percent' | 'fixed', minOrder: '', maxUses: '', expiresAt: '', active: true };
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');

  function refresh() { setCodes(getPromoCodes()); }
  useEffect(() => { refresh(); }, []);

  function openCreate() {
    setForm({ ...emptyForm, code: genCode() });
    setFormError('');
    setShowCreate(true);
  }

  function handleCreate() {
    if (!form.code.trim()) { setFormError('Promo kod kiritilmagan'); return; }
    if (form.discount <= 0) { setFormError('Chegirma musbat bo\'lishi kerak'); return; }
    if (codes.some(c => c.code.toLowerCase() === form.code.trim().toUpperCase())) {
      setFormError('Bu kod allaqachon mavjud'); return;
    }
    createPromoCode({
      code: form.code.trim().toUpperCase(),
      discount: Number(form.discount),
      type: form.type,
      minOrder: form.minOrder ? Number(form.minOrder) : undefined,
      maxUses: form.maxUses ? Number(form.maxUses) : undefined,
      expiresAt: form.expiresAt || undefined,
      active: form.active,
    });
    refresh();
    setShowCreate(false);
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deletePromoCode(deleteTarget.id);
    refresh();
    setDeleteTarget(null);
  }

  function handleToggle(c: PromoCode) {
    updatePromoCode(c.id, { active: !c.active });
    refresh();
  }

  const filtered = codes.filter(c =>
    tab === 'all' ? true : tab === 'active' ? c.active : !c.active
  );

  const activeCnt = codes.filter(c => c.active).length;
  const totalUses = codes.reduce((s, c) => s + c.uses, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Promo Kodlar</h1>
          <p className="page-subtitle">{activeCnt} ta faol · {totalUses} ta foydalanilgan</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Yangi kod</button>
      </div>

      <div className="tabs">
        {([['all', 'Barchasi'], ['active', 'Faol'], ['inactive', 'Nofaol']] as const).map(([k, l]) => (
          <button key={k} className={`tab${tab === k ? ' active' : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Kod</th>
              <th>Chegirma</th>
              <th>Turi</th>
              <th>Min buyurtma</th>
              <th>Foydalanish</th>
              <th>Muddati</th>
              <th>Holat</th>
              <th>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <div className="empty-state">
                    <div className="empty-icon">🎁</div>
                    <div className="empty-title">Promo kodlar yo'q</div>
                  </div>
                </td>
              </tr>
            ) : filtered.map(c => (
              <tr key={c.id}>
                <td><span className="code-chip">{c.code}</span></td>
                <td style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>
                  {c.type === 'percent' ? `${c.discount}%` : `$${c.discount}`}
                </td>
                <td>
                  <span className={`badge ${c.type === 'percent' ? 'badge-primary' : 'badge-orange'}`}>
                    {c.type === 'percent' ? 'Foiz' : 'Aniq'}
                  </span>
                </td>
                <td style={{ color: 'var(--text-3)' }}>{c.minOrder ? `$${c.minOrder}` : '—'}</td>
                <td>
                  <span style={{ fontWeight: 500 }}>{c.uses}</span>
                  {c.maxUses && <span style={{ color: 'var(--text-3)', fontSize: 12 }}> / {c.maxUses}</span>}
                </td>
                <td style={{ color: 'var(--text-3)', fontSize: 13 }}>
                  {c.expiresAt ? (new Date(c.expiresAt) < new Date() ? <span style={{ color: 'var(--danger)' }}>Muddati o'tgan</span> : c.expiresAt) : '—'}
                </td>
                <td>
                  <label className="toggle">
                    <input type="checkbox" checked={c.active} onChange={() => handleToggle(c)} />
                    <span className="toggle-track" />
                  </label>
                </td>
                <td>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(c)}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create modal */}
      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Yangi promo kod"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Bekor qilish</button>
            <button className="btn btn-primary" onClick={handleCreate}>Yaratish</button>
          </>
        }
      >
        {formError && <div className="login-error" style={{ marginBottom: 16 }}>⚠️ {formError}</div>}

        <div className="form-group">
          <label className="form-label">Promo kod</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="form-input" value={form.code}
              onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase().replace(/\s/g, '') }))}
              style={{ fontFamily: 'DM Mono, monospace', letterSpacing: 2, textTransform: 'uppercase' }}
              autoFocus
            />
            <button className="btn btn-ghost btn-sm" type="button"
              onClick={() => setForm(f => ({ ...f, code: genCode() }))} style={{ flexShrink: 0, padding: '0 12px' }}>
              🔄
            </button>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Chegirma miqdori</label>
            <input className="form-input" type="number" min={1} max={form.type === 'percent' ? 100 : undefined}
              value={form.discount} onChange={e => setForm(f => ({ ...f, discount: Number(e.target.value) }))} />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Turi</label>
            <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as 'percent' | 'fixed' }))}>
              <option value="percent">Foiz (%)</option>
              <option value="fixed">Aniq miqdor ($)</option>
            </select>
          </div>
        </div>

        <div className="form-row" style={{ marginTop: 14 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Min buyurtma ($)</label>
            <input className="form-input" type="number" min={0} placeholder="Ixtiyoriy"
              value={form.minOrder} onChange={e => setForm(f => ({ ...f, minOrder: e.target.value }))} />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Maks foydalanish</label>
            <input className="form-input" type="number" min={1} placeholder="Ixtiyoriy"
              value={form.maxUses} onChange={e => setForm(f => ({ ...f, maxUses: e.target.value }))} />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: 14 }}>
          <label className="form-label">Muddat (ixtiyoriy)</label>
          <input className="form-input" type="date" value={form.expiresAt}
            onChange={e => setForm(f => ({ ...f, expiresAt: e.target.value }))} />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <label className="toggle">
              <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} />
              <span className="toggle-track" />
            </label>
            <span className="form-label" style={{ margin: 0 }}>Faol holda yaratilsin</span>
          </label>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`"${deleteTarget?.code}" o'chirilsinmi?`}
        message="Promo kod o'chib ketadi va endi ishlatib bo'lmaydi."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        icon="🎁"
      />
    </div>
  );
}
