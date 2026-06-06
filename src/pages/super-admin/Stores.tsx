import { useState, useEffect } from 'react';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { getStores, createStore, deleteStore, genId } from '../../lib/storage';
import type { Store } from '../../types';

function genTempPassword(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('') + '@' + Math.floor(10 + Math.random() * 90);
}

export default function Stores() {
  const [stores, setStores] = useState<Store[]>([]);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [showCreds, setShowCreds] = useState<Store | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Store | null>(null);

  const [form, setForm] = useState({ name: '', username: '', tempPassword: genTempPassword() });
  const [formError, setFormError] = useState('');

  useEffect(() => { setStores(getStores()); }, []);

  function refresh() { setStores(getStores()); }

  function openCreate() {
    setForm({ name: '', username: '', tempPassword: genTempPassword() });
    setFormError('');
    setShowCreate(true);
  }

  function handleCreate() {
    if (!form.name.trim()) { setFormError('Do\'kon nomi kiritilmagan'); return; }
    if (!form.username.trim()) { setFormError('Login kiritilmagan'); return; }
    if (stores.some(s => s.username.toLowerCase() === form.username.trim().toLowerCase())) {
      setFormError('Bu login allaqachon ishlatilgan'); return;
    }
    const newStore = createStore({
      name: form.name.trim(),
      username: form.username.trim().toLowerCase(),
      password: '',
      tempPassword: form.tempPassword,
      isFirstLogin: true,
      phone: '',
    });
    refresh();
    setShowCreate(false);
    setShowCreds(newStore);
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteStore(deleteTarget.id);
    refresh();
    setDeleteTarget(null);
  }

  const filtered = stores.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Do'konlar</h1>
          <p className="page-subtitle">{stores.length} ta do'kon boshqarilmoqda</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Yangi do'kon</button>
      </div>

      <div className="search-bar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Do'kon nomi yoki login bo'yicha qidirish..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Do'kon</th>
              <th>Login</th>
              <th>Holat</th>
              <th>Telefon</th>
              <th>Yaratilgan</th>
              <th>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="empty-state">
                    <div className="empty-icon">🏪</div>
                    <div className="empty-title">{search ? 'Hech narsa topilmadi' : 'Do\'konlar yo\'q'}</div>
                    {!search && <p className="empty-sub">«Yangi do'kon» tugmasini bosing</p>}
                  </div>
                </td>
              </tr>
            ) : filtered.map(store => (
              <tr key={store.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 'var(--r-md)', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: 'var(--primary)', flexShrink: 0 }}>
                      {store.name[0]}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text)' }}>{store.name}</div>
                      {store.phone && <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{store.phone}</div>}
                    </div>
                  </div>
                </td>
                <td><span className="code-chip">@{store.username}</span></td>
                <td>
                  <span className={`badge ${store.isFirstLogin ? 'badge-warning' : 'badge-success'}`}>
                    {store.isFirstLogin ? '⏳ Birinchi kirish kutilmoqda' : '✅ Faol'}
                  </span>
                </td>
                <td style={{ color: 'var(--text-3)' }}>{store.phone || '—'}</td>
                <td style={{ color: 'var(--text-3)' }}>{store.createdAt}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => setShowCreds(store)}>
                      🔑 Kirish
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(store)}>
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create store modal */}
      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Yangi do'kon yaratish"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Bekor qilish</button>
            <button className="btn btn-primary" onClick={handleCreate}>Do'kon yaratish</button>
          </>
        }
      >
        {formError && <div className="login-error" style={{ marginBottom: 16 }}>⚠️ {formError}</div>}

        <div className="form-group">
          <label className="form-label">Do'kon nomi</label>
          <input className="form-input" placeholder="Biocerine Official Store" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} autoFocus />
        </div>

        <div className="form-group">
          <label className="form-label">Login (username)</label>
          <input className="form-input" placeholder="biocerine_store" value={form.username}
            onChange={e => setForm(f => ({ ...f, username: e.target.value.replace(/\s/g, '_').toLowerCase() }))} />
          <div className="form-hint">Faqat lotin harflari, raqamlar va _ belgisi</div>
        </div>

        <div className="form-group">
          <label className="form-label">Vaqtinchalik parol</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="form-input" value={form.tempPassword} onChange={e => setForm(f => ({ ...f, tempPassword: e.target.value }))} style={{ fontFamily: 'DM Mono, monospace', letterSpacing: 1 }} />
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => setForm(f => ({ ...f, tempPassword: genTempPassword() }))} style={{ flexShrink: 0, padding: '0 12px' }}>
              🔄
            </button>
          </div>
          <div className="form-hint">Do'kon egasi birinchi kirishda bu parolni ishlatadi, so'ng yangi parol o'rnatadi</div>
        </div>
      </Modal>

      {/* Show credentials modal */}
      <Modal
        open={!!showCreds}
        onClose={() => setShowCreds(null)}
        title="Do'kon kirish ma'lumotlari"
        size="sm"
        footer={<button className="btn btn-primary btn-full" onClick={() => setShowCreds(null)}>Tushunarli</button>}
      >
        {showCreds && (
          <>
            <div style={{ background: 'var(--success-light)', border: '1px solid #6EE7B7', borderRadius: 'var(--r-md)', padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#065F46' }}>
              ✅ Do'kon muvaffaqiyatli yaratildi! Quyidagi ma'lumotlarni do'kon egasiga yuboring.
            </div>

            <div style={{ marginBottom: 6, fontSize: 13.5, fontWeight: 600, color: 'var(--text)' }}>
              {showCreds.name}
            </div>

            <div className="cred-box">
              <div className="cred-row">
                <span className="cred-label">Login</span>
                <span className="cred-value">{showCreds.username}</span>
              </div>
              <div className="cred-row">
                <span className="cred-label">Vaqtinchalik parol</span>
                <span className="cred-value">{showCreds.tempPassword}</span>
              </div>
            </div>

            <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-3)', lineHeight: 1.5 }}>
              ⚠️ Do'kon egasi birinchi kirishda yangi doimiy parol o'rnatishi kerak bo'ladi.
            </div>
          </>
        )}
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title={`"${deleteTarget?.name}" o'chirilsinmi?`}
        message="Bu amal qaytarib bo'lmaydi. Do'kon va uning barcha ma'lumotlari o'chib ketadi."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
