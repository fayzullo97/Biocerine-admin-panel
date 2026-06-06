import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SetPassword() {
  const { user, completeFirstLogin } = useAuth();
  const navigate = useNavigate();
  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  if (!user || user.role !== 'store_owner') {
    navigate('/login');
    return null;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pwd.length < 6) { setError('Parol kamida 6 ta belgidan iborat bo\'lishi kerak'); return; }
    if (pwd !== confirm) { setError('Parollar mos kelmayapti'); return; }
    completeFirstLogin(pwd);
    navigate('/store');
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-name">Biocerine</div>
          <div className="login-logo-sub">Admin Panel</div>
        </div>

        <div style={{ background: 'var(--warning-light)', border: '1px solid #FDE68A', borderRadius: 'var(--r-md)', padding: '12px 16px', marginBottom: 24 }}>
          <div style={{ fontWeight: 600, color: '#92400E', marginBottom: 4 }}>🔐 Vaqtinchalik parol</div>
          <div style={{ fontSize: 13, color: '#78350F' }}>
            Xavfsizlik maqsadida doimiy parol o'rnatishingiz kerak.
            Siz <strong>{user.storeName}</strong> do'koniga kiryapsiz.
          </div>
        </div>

        <h2 className="login-title">Yangi parol o'rnating</h2>
        <p className="login-sub">Bu parol keyingi kirishlar uchun ishlatiladi</p>

        {error && <div className="login-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label">Yangi parol</label>
            <input
              className="form-input"
              type={showPwd ? 'text' : 'password'}
              placeholder="Kamida 6 ta belgi"
              value={pwd}
              onChange={e => { setPwd(e.target.value); setError(''); }}
              autoFocus
              style={{ paddingRight: 40 }}
            />
            <button type="button" onClick={() => setShowPwd(v => !v)}
              style={{ position: 'absolute', right: 10, top: 33, background: 'none', border: 'none', color: 'var(--text-4)', fontSize: 16, padding: 4, cursor: 'pointer' }}>
              {showPwd ? '🙈' : '👁️'}
            </button>
          </div>

          <div className="form-group">
            <label className="form-label">Parolni tasdiqlang</label>
            <input
              className="form-input"
              type={showPwd ? 'text' : 'password'}
              placeholder="Parolni qaytaring"
              value={confirm}
              onChange={e => { setConfirm(e.target.value); setError(''); }}
            />
          </div>

          {pwd && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6 }}>Parol kuchi:</div>
              <div style={{ display: 'flex', gap: 4 }}>
                {[1,2,3,4].map(i => (
                  <div key={i} style={{
                    flex: 1, height: 4, borderRadius: 4,
                    background: pwd.length >= i * 2 ? (pwd.length >= 8 ? 'var(--success)' : 'var(--warning)') : 'var(--border)',
                    transition: 'background 0.2s'
                  }} />
                ))}
              </div>
            </div>
          )}

          <button className="btn btn-primary btn-lg btn-full" type="submit" style={{ marginTop: 4 }}>
            Parolni saqlash va kirish
          </button>
        </form>
      </div>
    </div>
  );
}
