import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getStoreById, updateStore } from '../../lib/storage';
import type { Store } from '../../types';

export default function Settings() {
  const { user } = useAuth();
  const [store, setStore] = useState<Store | null>(null);
  const [phone, setPhone] = useState('');
  const [phoneSaved, setPhoneSaved] = useState(false);

  const [pwdForm, setPwdForm] = useState({ current: '', newPwd: '', confirm: '' });
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  useEffect(() => {
    if (!user?.storeId) return;
    const s = getStoreById(user.storeId);
    if (s) { setStore(s); setPhone(s.phone ?? ''); }
  }, [user?.storeId]);

  function handleSavePhone() {
    if (!user?.storeId) return;
    updateStore(user.storeId, { phone });
    setPhoneSaved(true);
    setTimeout(() => setPhoneSaved(false), 3000);
  }

  function handleChangePassword() {
    if (!user?.storeId || !store) return;
    setPwdError('');
    setPwdSuccess(false);

    if (!pwdForm.current) { setPwdError('Joriy parolni kiriting'); return; }
    if (pwdForm.current !== store.password) { setPwdError('Joriy parol noto\'g\'ri'); return; }
    if (pwdForm.newPwd.length < 6) { setPwdError('Yangi parol kamida 6 ta belgi bo\'lishi kerak'); return; }
    if (pwdForm.newPwd !== pwdForm.confirm) { setPwdError('Yangi parollar mos kelmayapti'); return; }

    updateStore(user.storeId, { password: pwdForm.newPwd });
    setPwdForm({ current: '', newPwd: '', confirm: '' });
    setPwdSuccess(true);
    setTimeout(() => setPwdSuccess(false), 4000);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sozlamalar</h1>
          <p className="page-subtitle">Do'kon ma'lumotlari va hisobingizni boshqaring</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Store info */}
        <div className="card">
          <div className="card-header"><span className="card-title">Do'kon ma'lumotlari</span></div>
          <div className="card-body">
            <div className="form-group">
              <label className="form-label">Do'kon nomi</label>
              <input className="form-input" value={store?.name ?? ''} disabled
                style={{ background: 'var(--border-light)', color: 'var(--text-3)' }} />
              <div className="form-hint">Do'kon nomini o'zgartirish uchun Super Admin bilan bog'laning</div>
            </div>

            <div className="form-group">
              <label className="form-label">Login</label>
              <input className="form-input" value={store?.username ? `@${store.username}` : ''} disabled
                style={{ background: 'var(--border-light)', color: 'var(--text-3)', fontFamily: 'DM Mono, monospace' }} />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                📞 Telefon raqam
                <span style={{ marginLeft: 6, fontSize: 11, color: 'var(--danger)', fontWeight: 500 }}>* majburiy</span>
              </label>
              <input className="form-input" type="tel" placeholder="+998 90 123 45 67"
                value={phone} onChange={e => { setPhone(e.target.value); setPhoneSaved(false); }} />
              <div className="form-hint">Bu raqam chat ekranidagi telefon belgisiga bosganda ko'rinadi</div>
            </div>

            {phoneSaved && (
              <div style={{ marginTop: 10, background: 'var(--success-light)', color: 'var(--success)', padding: '8px 12px', borderRadius: 'var(--r-md)', fontSize: 13, border: '1px solid #6EE7B7' }}>
                ✅ Telefon raqam saqlandi
              </div>
            )}

            <button className="btn btn-primary btn-full" style={{ marginTop: 16 }}
              onClick={handleSavePhone} disabled={!phone.trim()}>
              Saqlash
            </button>
          </div>
        </div>

        {/* Change password */}
        <div className="card">
          <div className="card-header"><span className="card-title">Parolni o'zgartirish</span></div>
          <div className="card-body">
            {pwdError && (
              <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '10px 14px', borderRadius: 'var(--r-md)', fontSize: 13, marginBottom: 16, border: '1px solid #FFD6DA' }}>
                ⚠️ {pwdError}
              </div>
            )}
            {pwdSuccess && (
              <div style={{ background: 'var(--success-light)', color: 'var(--success)', padding: '10px 14px', borderRadius: 'var(--r-md)', fontSize: 13, marginBottom: 16, border: '1px solid #6EE7B7' }}>
                ✅ Parol muvaffaqiyatli o'zgartirildi
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Joriy parol</label>
              <input className="form-input" type={showPwd ? 'text' : 'password'}
                value={pwdForm.current} onChange={e => { setPwdForm(f => ({ ...f, current: e.target.value })); setPwdError(''); }}
                placeholder="••••••••" />
            </div>

            <div className="form-group">
              <label className="form-label">Yangi parol</label>
              <input className="form-input" type={showPwd ? 'text' : 'password'}
                value={pwdForm.newPwd} onChange={e => { setPwdForm(f => ({ ...f, newPwd: e.target.value })); setPwdError(''); }}
                placeholder="Kamida 6 ta belgi" />
            </div>

            <div className="form-group">
              <label className="form-label">Yangi parolni tasdiqlang</label>
              <input className="form-input" type={showPwd ? 'text' : 'password'}
                value={pwdForm.confirm} onChange={e => { setPwdForm(f => ({ ...f, confirm: e.target.value })); setPwdError(''); }}
                placeholder="Qaytaring" />
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 16 }}>
              <input type="checkbox" checked={showPwd} onChange={e => setShowPwd(e.target.checked)} />
              <span style={{ fontSize: 13, color: 'var(--text-3)' }}>Parolni ko'rish</span>
            </label>

            <button className="btn btn-primary btn-full" onClick={handleChangePassword}
              disabled={!pwdForm.current || !pwdForm.newPwd || !pwdForm.confirm}>
              Parolni o'zgartirish
            </button>
          </div>
        </div>
      </div>

      {/* Account info */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header"><span className="card-title">Hisob ma'lumotlari</span></div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>Do'kon ID</div>
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: 13, color: 'var(--text)' }}>{store?.id}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>Yaratilgan sana</div>
              <div style={{ fontSize: 13.5, color: 'var(--text)' }}>{store?.createdAt}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>Hisob holati</div>
              <span className="badge badge-success">✅ Faol</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
